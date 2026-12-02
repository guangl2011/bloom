/**
 * Per-engine scan exercise for the weekly lead-quality check (spec §7 Layer
 * 2): the check runs the deployment's configured scan engines ONE AT A TIME —
 * primary and fallback separately — so a rotting fallback cannot hide behind
 * a healthy primary (spec v3.2).
 *
 * Engine selection is config, never code (locked decision 3): the engine list
 * comes from the deployment's own workflow config. Today's v3.1 reference
 * config selects Obvious primary / Deepline fallback; when the v3.2 engine
 * PR flips the config to Deepline / treg.to, this check covers treg.to with
 * zero edits here. A config that names an engine no adapter can build fails
 * LOUDLY — an unexercisable fallback is exactly the rot this check hunts.
 */

import { finding, type CheckFinding } from './check-report'
import type { ScanEngineId, ScanEngineWithDiagnostics, ScanQuery } from '@bloom/adapter-scan-engine'
import {
  intentScoreFromInternalV1,
  routeIntentSignal,
  ROUTING_TABLE,
  routingTableFindings,
  routingTableProblems,
  type IntentRoute,
} from './intent-routing'
import { scoreLead, type ScoringTuning } from '@bloom/svc-agents/scoring'
import { REFERENCE_INTENT_TABLE, referenceEngineRegistry } from './reference-source'

export interface EngineExerciseOptions {
  readonly engines: readonly ScanEngineId[]
  readonly query: ScanQuery
  readonly tuning: ScoringTuning
  readonly now: Date
}

export interface EngineOutcome {
  readonly engineId: ScanEngineId
  readonly findings: readonly CheckFinding[]
}

function engineFindings(
  engineId: ScanEngineId,
  engine: ScanEngineWithDiagnostics,
  options: EngineExerciseOptions,
): Promise<CheckFinding[]> {
  const perEngine: CheckFinding[] = []
  return engine
    .scanWithDiagnostics(options.query)
    .then((run) => {
      const servedOk = run.servedBy === engineId
      perEngine.push(
        finding(
          `scan.served.${engineId}`,
          servedOk ? 'pass' : 'fail',
          servedOk
            ? `scan engine '${engineId}' served the run (${run.signals.length} signals)`
            : `scan run was served by '${run.servedBy}' but this exercise targets '${engineId}'`,
        ),
      )

      const byUrl = new Map(REFERENCE_INTENT_TABLE.map((entry) => [entry.record.url, entry]))
      for (const signal of run.signals) {
        const entry = byUrl.get(signal.url)
        if (!entry) {
          perEngine.push(
            finding(
              `scan.signals.${engineId}`,
              'fail',
              `engine '${engineId}' returned an unknown signal '${signal.url}' — reference source drifted`,
            ),
          )
          continue
        }
        // The intent score is DERIVED from the live source's signal strengths
        // through internal_v1 with the deployment's own tuning — then
        // cross-checked against the static truth-table score, so fixture
        // scores and the scoring model cannot drift apart silently.
        const intentScore = intentScoreFromInternalV1(scoreLead(entry.candidate.signals, options.tuning))
        const tableEntry = ROUTING_TABLE.find((caseEntry) => caseEntry.signal.title === entry.record.title)
        const actual: IntentRoute = routeIntentSignal({
          title: signal.title,
          intentScore,
          stage: entry.stage,
          crmMatch: entry.crmMatch,
        })
        if (tableEntry === undefined) {
          perEngine.push(
            finding(
              `scan.signals.${engineId}`,
              'fail',
              `signal '${entry.record.title}' has no routing-table entry — the truth table must cover every monitored signal`,
            ),
          )
          continue
        }
        const scoreCoherent = intentScore === tableEntry.signal.intentScore
        perEngine.push(
          finding(
            `scan.score.${engineId}`,
            scoreCoherent ? 'pass' : 'fail',
            `engine '${engineId}', signal '${entry.record.title}': derived intent ${intentScore}${scoreCoherent ? '' : ` != truth-table score ${tableEntry.signal.intentScore} — source fixture or scoring model drifted`}`,
          ),
        )
        // A real routing cross-check: the derived route must equal the truth
        // table's INDEPENDENTLY recorded expectation, not a re-run of the
        // same function on the same inputs.
        perEngine.push(
          finding(
            `scan.routing.${engineId}`,
            actual === tableEntry.expectRoute ? 'pass' : 'fail',
            `engine '${engineId}', signal '${entry.record.title}': intent ${intentScore}, stage ${entry.stage}, crmMatch ${entry.crmMatch} → '${actual}'${actual === tableEntry.expectRoute ? '' : ` (expected '${tableEntry.expectRoute}': ${tableEntry.why})`}`,
          ),
        )
      }
      const surfaced = run.signals.length === REFERENCE_INTENT_TABLE.length
      perEngine.push(
        finding(
          `scan.complete.${engineId}`,
          surfaced ? 'pass' : 'fail',
          surfaced
            ? `engine '${engineId}' surfaced all ${REFERENCE_INTENT_TABLE.length} reference signals`
            : `engine '${engineId}' surfaced ${run.signals.length} of ${REFERENCE_INTENT_TABLE.length} reference signals — records dropped by normalization, windowing, or dedupe`,
        ),
      )
      return perEngine
    })
    .catch((error: unknown) => {
      return [
        finding(
          `scan.exercise.${engineId}`,
          'fail',
          `scan engine '${engineId}' FAILED its exercise run: ${error instanceof Error ? error.message : String(error)} — a rotting engine cannot hide behind the other`,
        ),
      ]
    })
}

/**
 * Runs the scan exercise once per engine, plus the routing truth-table
 * self-audit. Engines run sequentially by design — the report names each
 * engine's own outcome.
 */
export async function exerciseEngines(options: EngineExerciseOptions): Promise<CheckFinding[]> {
  const findings: CheckFinding[] = []
  for (const problem of routingTableProblems()) {
    findings.push(finding('routing.coverage', 'fail', problem))
  }
  findings.push(...routingTableFindings())

  const registry = referenceEngineRegistry(options.now)
  for (const engineId of options.engines) {
    const build = registry[engineId]
    if (!build) {
      findings.push(
        finding(
          'scan.registry',
          'fail',
          `deployment config selects engine '${engineId}' but no adapter can exercise it — the fallback is unexercisable (rotting fallback)`,
        ),
      )
      continue
    }
    findings.push(...(await engineFindings(engineId, build(), { ...options, engines: [engineId] })))
  }
  return findings
}

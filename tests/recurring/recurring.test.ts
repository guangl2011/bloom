/**
 * Unit tests for the Layer-2 recurring checks' pure logic (spec §7 Layer 2).
 * The live-stack runners are exercised separately against the reference
 * deployment; here every assertion branch of the checks is covered without
 * a database or a stack.
 */

import { describe, expect, it } from 'vitest'
import { finalizeReport, finding } from './lib/check-report'
import {
  MIN_INTENT_SCORE,
  intentScoreFromInternalV1,
  routeIntentSignal,
  ROUTING_TABLE,
  routingTableFindings,
  routingTableProblems,
} from './lib/intent-routing'
import { verifyLeadQuality, type SourceCandidate, type StoredLead } from './lib/lead-quality'
import { verifyCreditReconciliation, type WorkspaceCreditFacts } from './lib/credit-reconcile'
import { REFERENCE_CANDIDATES, REFERENCE_INTENT_TABLE, REFERENCE_PRICE_CATALOG } from './lib/reference-source'
import type { ScoringTuning } from '@bloom/svc-agents/scoring'
import type { WorkspaceReconciliation } from '@bloom/svc-credits/credits'

// ---------------------------------------------------------------------------
// check-report
// ---------------------------------------------------------------------------

describe('check reports', () => {
  it('passes when no finding failed and warnings do not flip the verdict', () => {
    const report = finalizeReport('credit-reconcile', 'target', 't0', [
      finding('a', 'pass', 'ok'),
      finding('b', 'warn', 'noted'),
    ])
    expect(report.passed).toBe(true)
  })

  it('fails when any finding failed', () => {
    const report = finalizeReport('deploy-smoke', 'target', 't0', [finding('a', 'fail', 'broken')])
    expect(report.passed).toBe(false)
  })
})

// ---------------------------------------------------------------------------
// Intent Signal routing (v3.2)
// ---------------------------------------------------------------------------

describe('intent signal routing (v3.2)', () => {
  it('routes research-stage signals to watch regardless of score or CRM match', () => {
    expect(routeIntentSignal({ title: 'x', intentScore: 100, stage: 'research', crmMatch: true })).toBe('watch')
    expect(routeIntentSignal({ title: 'x', intentScore: 10, stage: 'research', crmMatch: false })).toBe('watch')
  })

  it('keeps below-threshold signals on watch', () => {
    expect(routeIntentSignal({ title: 'x', intentScore: MIN_INTENT_SCORE - 1, stage: 'decision', crmMatch: true })).toBe('watch')
  })

  it('routes at-threshold signals by CRM match — inclusive boundary', () => {
    expect(routeIntentSignal({ title: 'x', intentScore: MIN_INTENT_SCORE, stage: 'comparison', crmMatch: true })).toBe('outreach')
    expect(routeIntentSignal({ title: 'x', intentScore: MIN_INTENT_SCORE, stage: 'decision', crmMatch: false })).toBe('icp-discovery')
  })

  it('converts internal_v1 [0,1] scores to the 0–100 intent scale', () => {
    expect(intentScoreFromInternalV1(0.65)).toBe(65)
    expect(intentScoreFromInternalV1(0.8577777777777778)).toBe(86)
  })

  it('covers every route and branch in its own truth table', () => {
    expect(routingTableProblems()).toEqual([])
    for (const entry of routingTableFindings()) {
      expect(entry.level, entry.detail).toBe('pass')
    }
  })

  it('derives every truth-table score from the reference source through the recorded tuning', () => {
    // Weights as runtime-config maps them from the reference intake's tuning
    // text (purchase volume 40%, role seniority 30%, market match 20%,
    // certifications 10% dropped — no runtime feature keys it).
    const tuning: ScoringTuning = { product_fit: 4 / 9, growth_signal: 2 / 9, decision_chain: 3 / 9 }
    for (const entry of ROUTING_TABLE) {
      const record = REFERENCE_INTENT_TABLE.find((candidate) => candidate.record.title === entry.signal.title)
      if (!record) continue // the boundary probe has no source record by design
      const signals: Record<string, number> = record.candidate.signals
      const derived = intentScoreFromInternalV1(
        Object.entries(signals).reduce((sum, [id, strength]) => sum + (tuning[id] ?? 0) * strength, 0),
      )
      expect(derived, entry.signal.title).toBe(entry.signal.intentScore)
      expect(routeIntentSignal({ ...entry.signal, intentScore: derived })).toBe(entry.expectRoute)
    }
  })
})

// ---------------------------------------------------------------------------
// Lead-quality verification
// ---------------------------------------------------------------------------

const TIERS = {
  A: { min: 0.8 },
  B: { min: 0.5, max: 0.8 },
  C: { min: 0.3, max: 0.5 },
}

const TUNING: ScoringTuning = { product_fit: 4 / 9, growth_signal: 2 / 9, decision_chain: 3 / 9 }

function storedFrom(candidate: SourceCandidate, tier: string): StoredLead {
  const signals: Record<string, number> = candidate.signals
  const score = Object.entries(signals).reduce((sum, [id, strength]) => sum + (TUNING[id] ?? 0) * strength, 0)
  return { company: candidate.company, contact: candidate.contact, country: candidate.country, score, tier }
}

function reconciliation(overrides: Partial<WorkspaceReconciliation>): WorkspaceReconciliation {
  return {
    workspaceId: 'ws',
    usageCostSum: 0,
    usageDeltaSum: 0,
    transactionDeltaSum: 0,
    reportedBalance: 0,
    usageMatches: true,
    balanceMatches: true,
    balanced: true,
    ...overrides,
  }
}

describe('lead-quality verification', () => {
  it('verifies a clean sample of the reference pool', () => {
    const sampled = REFERENCE_CANDIDATES.map((candidate) => {
      const lead = storedFrom(candidate, 'B') // tier recomputed below from the score
      return { ...lead, tier: lead.score >= 0.8 ? 'A' : 'B' }
    })
    const findings = verifyLeadQuality({
      sampled,
      sourceCandidates: REFERENCE_CANDIDATES,
      tuning: TUNING,
      tiers: TIERS,
      quota: 50,
    })
    const failed = findings.filter((entry) => entry.level === 'fail')
    expect(failed, JSON.stringify(failed)).toEqual([])
    // The reference pool (4) is below the 50/month quota — a warning naming both, not a failure.
    expect(findings.find((entry) => entry.id === 'pool.quota')?.level).toBe('warn')
    expect(findings.find((entry) => entry.id === 'lead.a-tier-accuracy')?.level).toBe('pass')
  })

  it('fails on missing contact fields', () => {
    const findings = verifyLeadQuality({
      sampled: [{ company: 'X GmbH', contact: '', country: 'DE', score: 0.9, tier: 'A' }],
      sourceCandidates: REFERENCE_CANDIDATES,
      tuning: TUNING,
      tiers: TIERS,
      quota: 50,
    })
    expect(findings.filter((entry) => entry.level === 'fail').map((entry) => entry.id)).toContain('lead.fields')
  })

  it('fails when a stored score no longer reproduces from the live source', () => {
    const drifted = { ...storedFrom(REFERENCE_CANDIDATES[0]!, 'A'), score: 0.11 }
    const findings = verifyLeadQuality({
      sampled: [drifted],
      sourceCandidates: REFERENCE_CANDIDATES,
      tuning: TUNING,
      tiers: TIERS,
      quota: 50,
    })
    expect(findings.find((entry) => entry.id === 'lead.verify-source')?.level).toBe('fail')
    expect(findings.find((entry) => entry.id === 'lead.a-tier-accuracy')?.level).toBe('fail') // 0/1 A-tier verified
  })

  it('fails when a stored tier disagrees with the recomputed tier', () => {
    const mistiered = { ...storedFrom(REFERENCE_CANDIDATES[0]!, 'A'), tier: 'C' }
    const findings = verifyLeadQuality({
      sampled: [mistiered],
      sourceCandidates: REFERENCE_CANDIDATES,
      tuning: TUNING,
      tiers: TIERS,
      quota: 50,
    })
    expect(findings.find((entry) => entry.id === 'lead.verify-source')?.level).toBe('fail')
  })

  it('fails on an empty pool', () => {
    const findings = verifyLeadQuality({
      sampled: [],
      sourceCandidates: REFERENCE_CANDIDATES,
      tuning: TUNING,
      tiers: TIERS,
      quota: 50,
    })
    expect(findings.find((entry) => entry.id === 'pool.sampled')?.level).toBe('fail')
  })

  it('warns when the source pool fills the quota but fails below 85% A-tier accuracy', () => {
    // 4 A-tier leads, 1 of them unverifiable → 75% accuracy < 85% floor.
    const sampled = REFERENCE_CANDIDATES.map((candidate) => storedFrom(candidate, 'A'))
    sampled[1] = { ...sampled[1]!, contact: 'drifted@source.example' }
    const findings = verifyLeadQuality({
      sampled,
      sourceCandidates: REFERENCE_CANDIDATES,
      tuning: TUNING,
      tiers: TIERS,
      quota: 2,
    })
    expect(findings.find((entry) => entry.id === 'pool.quota')?.level).toBe('pass')
    expect(findings.find((entry) => entry.id === 'lead.a-tier-accuracy')?.level).toBe('fail')
  })
})

// ---------------------------------------------------------------------------
// Credit reconciliation verification
// ---------------------------------------------------------------------------

const CATALOG = REFERENCE_PRICE_CATALOG

function facts(overrides: Partial<WorkspaceReconciliation> & { usageRows?: WorkspaceCreditFacts['usageRows'] }): WorkspaceCreditFacts {
  const { usageRows: rows, ...reconciliationOverrides } = overrides
  return {
    workspaceId: 'ws-a',
    reconciliation: reconciliation(reconciliationOverrides),
    usageRows: rows ?? [{ tool: 'icp', model: 'default', units: 1, costCredits: CATALOG['icp']! }],
  }
}

describe('credit reconciliation verification', () => {
  it('fails when no workspace has ledger activity', () => {
    const findings = verifyCreditReconciliation({ workspaces: [], catalog: CATALOG })
    expect(findings[0]?.level).toBe('fail')
  })

  it('passes a balanced, fully priced workspace', () => {
    const findings = verifyCreditReconciliation({
      workspaces: [
        facts({
          usageCostSum: 0.1,
          usageDeltaSum: -0.1,
          transactionDeltaSum: 99.9,
          reportedBalance: 99.9,
        }),
      ],
      catalog: CATALOG,
    })
    const failed = findings.filter((entry) => entry.level === 'fail')
    expect(failed, JSON.stringify(failed)).toEqual([])
  })

  it('fails on balance drift (usage credits != balance delta)', () => {
    const findings = verifyCreditReconciliation({
      workspaces: [
        facts({
          usageCostSum: 0.1,
          usageDeltaSum: -0.1,
          transactionDeltaSum: 90,
          reportedBalance: 90,
          balanceMatches: false,
          balanced: false,
        }),
      ],
      catalog: CATALOG,
    })
    expect(findings.filter((entry) => entry.level === 'fail').some((entry) => entry.id.startsWith('credits.balanced'))).toBe(true)
  })

  it('prices variant records by the tool:model key before the bare tool key', () => {
    // The reference deployment priced scan-engine at the obvious-test rate —
    // the exact drift shape the live check caught on its first run.
    const findings = verifyCreditReconciliation({
      workspaces: [
        facts({
          usageRows: [{ tool: 'scan-engine', model: 'obvious-test', units: 3, costCredits: 1.2 }],
        }),
      ],
      catalog: CATALOG,
    })
    const failed = findings.filter((entry) => entry.level === 'fail')
    expect(failed, JSON.stringify(failed)).toEqual([])
  })

  it('fails on unpriced tool calls and on cost/units mismatches', () => {
    const findings = verifyCreditReconciliation({
      workspaces: [
        facts({
          usageRows: [
            { tool: 'mystery-tool', model: 'mystery', units: 1, costCredits: 0.01 },
            { tool: 'icp', model: 'default', units: 2, costCredits: CATALOG['icp']! }, // 2 units priced as 1
          ],
        }),
      ],
      catalog: CATALOG,
    })
    const failed = findings.filter((entry) => entry.level === 'fail')
    expect(failed.map((entry) => entry.id)).toContain('credits.unpriced.ws-a')
    expect(failed.map((entry) => entry.id)).toContain('credits.cost-match.ws-a')
  })
})

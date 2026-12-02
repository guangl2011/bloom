/**
 * Intent Signal routing — spec v3.2, Agent 01 (Intent Signal Agent).
 *
 * The v3.2 routing contract, as one machine-checkable function the weekly
 * lead-quality check asserts against every scan engine's output:
 *
 * - research-stage signals stay on watch (never routed to work),
 * - below `min_intent_score` (65) a signal also stays on watch,
 * - at 65+ on a comparison/decision stage signal: existing CRM account →
 *   Outreach automation, new company → ICP Discovery.
 *
 * Routing only hands work to the next agent — no sends, no CRM writes
 * (outreach itself stays approval-gated downstream).
 */

import { finding, type CheckFinding } from './check-report'

export const MIN_INTENT_SCORE = 65

export type IntentStage = 'research' | 'comparison' | 'decision'

export type IntentRoute = 'outreach' | 'icp-discovery' | 'watch'

export interface IntentSignal {
  readonly title: string
  /** Buyer-intent score on the 0–100 scale `min_intent_score` speaks. */
  readonly intentScore: number
  readonly stage: IntentStage
  /** Existing CRM account (read-only CRM monitor) — routes to Outreach. */
  readonly crmMatch: boolean
}

export function routeIntentSignal(signal: IntentSignal): IntentRoute {
  if (signal.stage === 'research') return 'watch'
  if (signal.intentScore < MIN_INTENT_SCORE) return 'watch'
  return signal.crmMatch ? 'outreach' : 'icp-discovery'
}

/**
 * internal_v1 scores leads in [0, 1]; the v3.2 intent threshold is on a 0–100
 * scale. One conversion point so the two scales never drift apart silently.
 */
export function intentScoreFromInternalV1(internalV1Score: number): number {
  return Math.round(internalV1Score * 100)
}

export interface RoutingCase {
  readonly signal: IntentSignal
  /** The v3.2-correct route for this case — asserted against routeIntentSignal. */
  readonly expectRoute: IntentRoute
  readonly why: string
}

/**
 * The routing truth table, enumerated on the reference customer's own intent
 * table (Display Factory Wholesale). Every branch is represented — a check
 * that never sees a branch cannot detect its regression.
 */
export const ROUTING_TABLE: readonly RoutingCase[] = [
  {
    signal: {
      title: 'Deutsche retail group tenders shelving for 40-store refit',
      intentScore: 86,
      stage: 'decision',
      crmMatch: true,
    },
    expectRoute: 'outreach',
    why: 'decision stage, 86 ≥ 65, existing CRM account → Outreach automation',
  },
  {
    signal: {
      title: 'Netherlands supermarket chain requests quotation for modular displays',
      intentScore: 74,
      stage: 'comparison',
      crmMatch: false,
    },
    expectRoute: 'icp-discovery',
    why: 'comparison stage, 74 ≥ 65, new company → ICP Discovery',
  },
  {
    signal: {
      title: 'HandelsPro AG shortlisted in retail fixture buyer study',
      intentScore: 89,
      stage: 'research',
      crmMatch: true,
    },
    expectRoute: 'watch',
    why: 'research stage stays on watch even at 89 with a CRM match',
  },
  {
    signal: {
      title: 'Polish DIY chain opens supplier day for shop racking',
      intentScore: 51,
      stage: 'comparison',
      crmMatch: false,
    },
    expectRoute: 'watch',
    why: 'comparison stage but 51 < 65 — below intent threshold, stays on watch',
  },
  {
    signal: {
      title: 'Boundary probe: exactly at the intent threshold',
      intentScore: 65,
      stage: 'decision',
      crmMatch: false,
    },
    expectRoute: 'icp-discovery',
    why: 'min_intent_score is inclusive — exactly 65 routes',
  },
]

/** Coverage guard: the routing table must exercise every route and every branch. */
export function routingTableProblems(): string[] {
  const problems: string[] = []
  const routes = new Set(ROUTING_TABLE.map((entry) => entry.expectRoute))
  for (const route of ['outreach', 'icp-discovery', 'watch'] as const) {
    if (!routes.has(route)) {
      problems.push(`routing table never exercises route '${route}' — assertions would be vacuous`)
    }
  }
  if (!ROUTING_TABLE.some((entry) => entry.signal.stage === 'research')) {
    problems.push("routing table never exercises stage 'research'")
  }
  if (!ROUTING_TABLE.some((entry) => entry.signal.intentScore < MIN_INTENT_SCORE)) {
    problems.push('routing table never exercises the below-threshold branch')
  }
  if (!ROUTING_TABLE.some((entry) => entry.signal.intentScore === MIN_INTENT_SCORE)) {
    problems.push('routing table never exercises the inclusive boundary at the threshold')
  }
  return problems
}

/**
 * Asserts the enumerated truth table against the routing function. Used by
 * the unit suite AND re-asserted at check time, so a drift in either the
 * table or the function fails the weekly check by name.
 */
export function routingTableFindings(): CheckFinding[] {
  return ROUTING_TABLE.map((entry) => {
    const actual = routeIntentSignal(entry.signal)
    const ok = actual === entry.expectRoute
    return finding(
      'routing.table',
      ok ? 'pass' : 'fail',
      ok
        ? `${entry.why} — routed '${actual}'`
        : `routing drift: '${entry.signal.title}' expected '${entry.expectRoute}' (${entry.why}) but routed '${actual}'`,
    )
  })
}

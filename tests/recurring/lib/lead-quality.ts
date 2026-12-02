/**
 * Lead-pool quality verification (spec §7 Layer 2, weekly) — pure logic.
 *
 * Samples the reference deployment's stored scored leads (read from its run
 * records), verifies each against the deployment's live lead source, and
 * asserts the spec's quality bar: contact fields present, A-tier accuracy
 * ≥ 85%, pool vs quota reported. Score/tier recomputation uses the internal_v1
 * model and the deployment's own tuning — a stored score that no longer
 * reproduces from its source is exactly the drift this check exists to catch.
 */

import { finding, type CheckFinding } from './check-report'
import type { TierBound } from '@bloom/interfaces'
import { scoreLead, tierForScore, type LeadSignals, type ScoringTuning } from '@bloom/svc-agents/scoring'

export const A_TIER_ACCURACY_FLOOR = 0.85

/** A scored lead as the deployment stores it (workflow run result). */
export interface StoredLead {
  readonly company: string
  readonly contact: string
  readonly country: string
  readonly score: number
  readonly tier: string
}

/** The lead's record at the live source, with the signal strengths behind the score. */
export interface SourceCandidate {
  readonly company: string
  readonly contact: string
  readonly country: string
  readonly signals: LeadSignals
}

export type TierBounds = { readonly A: TierBound; readonly B: TierBound; readonly C: TierBound }

export interface LeadQualityInput {
  readonly sampled: readonly StoredLead[]
  readonly sourceCandidates: readonly SourceCandidate[]
  readonly tuning: ScoringTuning
  readonly tiers: TierBounds
  readonly quota: number
}

const SCORE_TOLERANCE = 1e-6

function byCompany(candidates: readonly SourceCandidate[]): Map<string, SourceCandidate> {
  return new Map(candidates.map((candidate) => [candidate.company, candidate]))
}

export function verifyLeadQuality(input: LeadQualityInput): CheckFinding[] {
  const findings: CheckFinding[] = []
  const { sampled, sourceCandidates, tuning, tiers, quota } = input

  // Pool ≥ quota is the service commitment (≥50 leads/mo) — reported against
  // the deployment's source. On the reference deployment the canned source
  // pool is deliberately smaller than the quota, so a shortfall is a warning
  // naming both numbers; a real deployment treats it the same signal.
  if (sourceCandidates.length < quota) {
    findings.push(
      finding(
        'pool.quota',
        'warn',
        `source pool has ${sourceCandidates.length} candidates against a monthly quota of ${quota} — below commitment capacity`,
      ),
    )
  } else {
    findings.push(
      finding('pool.quota', 'pass', `source pool ${sourceCandidates.length} ≥ quota ${quota}`),
    )
  }

  if (sampled.length === 0) {
    findings.push(finding('pool.sampled', 'fail', 'no scored leads found in the deployment — the pool is empty'))
    return findings
  }

  const candidates = byCompany(sourceCandidates)
  let aTierVerified = 0
  const mismatches: string[] = []

  for (const lead of sampled) {
    const id = lead.company || '(unnamed lead)'
    if (!lead.company || !lead.contact) {
      findings.push(finding('lead.fields', 'fail', `lead '${id}' is missing company or contact fields`))
      continue
    }
    const source = candidates.get(lead.company)
    if (!source) {
      mismatches.push(`${lead.company}: not found at the live source`)
      continue
    }
    if (source.contact !== lead.contact || source.country !== lead.country) {
      mismatches.push(`${lead.company}: stored contact/country '${lead.contact}/${lead.country}' != source '${source.contact}/${source.country}'`)
      continue
    }
    const recomputedScore = scoreLead(source.signals, tuning)
    if (Math.abs(recomputedScore - lead.score) > SCORE_TOLERANCE) {
      mismatches.push(`${lead.company}: stored score ${lead.score.toFixed(4)} != internal_v1 recomputation ${recomputedScore.toFixed(4)}`)
      continue
    }
    const recomputedTier = tierForScore(recomputedScore, tiers)
    if (recomputedTier !== lead.tier) {
      mismatches.push(`${lead.company}: stored tier '${lead.tier}' != recomputed '${recomputedTier}'`)
      continue
    }
    if (lead.tier === 'A') {
      aTierVerified += 1
    }
  }

  if (mismatches.length > 0) {
    findings.push(
      finding(
        'lead.verify-source',
        'fail',
        `${mismatches.length} of ${sampled.length} sampled leads failed live-source verification: ${mismatches.join('; ')}`,
      ),
    )
  } else {
    findings.push(
      finding(
        'lead.verify-source',
        'pass',
        `all ${sampled.length} sampled leads verified against the live source (contact fields, score, tier)`,
      ),
    )
  }

  // A-tier accuracy: every sampled A-tier lead that survived source
  // verification counts as accurate — an A-tier lead that failed any check
  // above is an accuracy miss (spec bar: ≥ 85%).
  const sampledA = sampled.filter((lead) => lead.tier === 'A').length
  if (sampledA > 0) {
    const accuracy = aTierVerified / sampledA
    if (accuracy < A_TIER_ACCURACY_FLOOR) {
      findings.push(
        finding(
          'lead.a-tier-accuracy',
          'fail',
          `A-tier accuracy ${(accuracy * 100).toFixed(1)}% is below the ${A_TIER_ACCURACY_FLOOR * 100}% floor (${aTierVerified}/${sampledA} verified)`,
        ),
      )
    } else {
      findings.push(
        finding(
          'lead.a-tier-accuracy',
          'pass',
          `A-tier accuracy ${(accuracy * 100).toFixed(1)}% ≥ ${(A_TIER_ACCURACY_FLOOR * 100).toFixed(0)}% floor (${aTierVerified}/${sampledA} verified)`,
        ),
      )
    }
  } else {
    findings.push(
      finding('lead.a-tier-accuracy', 'fail', 'no A-tier leads in the sample — top-tier quality is unassessable'),
    )
  }

  return findings
}

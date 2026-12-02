/**
 * The reference deployment's live sources at the transport seam (spec v3.2
 * Buyer Intent Library shape): the curated intent table for Display Factory
 * Wholesale — the monitored signals, each with its buying stage, CRM match,
 * and the ICP signal strengths behind its internal_v1 score.
 *
 * Mocks live ONLY at the network transport seam — identical to the e2e and
 * the live-cycle runner. Zero external sends: scanning is read-only and the
 * seam is canned, so the check never touches a real platform.
 */

import type { RawSignalRecord, ScanEngineId, ScanEngineWithDiagnostics } from '@bloom/adapter-scan-engine'
import {
  createDeeplineScanEngine,
  createObviousScanEngine,
  type DeeplineTransport,
  type ObviousResearchTransport,
} from '@bloom/adapter-scan-engine'
import { DFW_CANDIDATES } from '../../e2e/reference-fixtures'
import type { SourceCandidate } from './lead-quality'
import type { IntentStage } from './intent-routing'

/** Raw record + its curated intent classification (the Buyer Intent Library entry). */
export interface ReferenceIntentRecord {
  readonly record: Omit<RawSignalRecord, 'observedAt'> & { observedAt?: string }
  readonly stage: IntentStage
  readonly crmMatch: boolean
  readonly candidate: SourceCandidate
}

const DAY_MS = 86_400_000

/**
 * The reference deployment's lead-source pool — THE canonical pool, imported
 * from the pure e2e fixture module (no copies; a drifted copy is exactly the
 * mismatch the lead-quality check exists to catch).
 */
export const REFERENCE_CANDIDATES: readonly SourceCandidate[] = DFW_CANDIDATES

/** Looks up a pool candidate for an intent-table entry — throws when absent. */
function poolCandidate(company: string): SourceCandidate {
  const found = REFERENCE_CANDIDATES.find((candidate) => candidate.company === company)
  if (!found) {
    throw new Error(`reference intent table references '${company}', which is not in the reference lead-source pool`)
  }
  return found
}

/**
 * The reference intent table. Expected routes are NOT stored here — they are
 * derived with routeIntentSignal and asserted in the unit suite and at check
 * time, so the table and the routing function cannot drift apart silently.
 * Every routing branch is represented (see ROUTING_TABLE coverage guard).
 */
export const REFERENCE_INTENT_TABLE: readonly ReferenceIntentRecord[] = [
  {
    record: {
      sourcePlatform: 'tender-portal',
      signalType: 'purchase_request',
      title: 'Deutsche retail group tenders shelving for 40-store refit',
      url: 'https://tenders.example/dfw/de-refit',
      snippet: 'Retail display shelving and checkout gondolas, delivery across DE regions in 2027',
      organization: 'Nordhandel GmbH',
      sellerAttribution: 'display-factory-wholesale',
    },
    stage: 'decision',
    crmMatch: true, // Nordhandel is the reference CRM account (opp-dfw-1)
    candidate: poolCandidate('Nordhandel GmbH'),
  },
  {
    record: {
      sourcePlatform: 'wholesale-portal',
      signalType: 'purchase_request',
      title: 'Netherlands supermarket chain requests quotation for modular displays',
      url: 'https://news.example/dfw/nl-fresh',
      snippet: 'Procurement of modular display systems planned for new stores in NL regions',
      organization: 'Bloemen Markt BV',
      sellerAttribution: 'display-factory-wholesale',
    },
    stage: 'comparison',
    crmMatch: false,
    candidate: poolCandidate('Bloemen Markt BV'),
  },
  {
    record: {
      sourcePlatform: 'buyer-study',
      signalType: 'research_finding',
      title: 'HandelsPro AG shortlisted in retail fixture buyer study',
      url: 'https://research.example/dfw/de-study',
      snippet: 'Ongoing evaluation study, no purchasing action yet',
      organization: 'HandelsPro AG',
      sellerAttribution: 'display-factory-wholesale',
    },
    stage: 'research', // stays on watch even at high intent with a CRM match
    crmMatch: true, // HandelsPro is a reference CRM account (opp-dfw-3)
    candidate: {
      company: 'HandelsPro AG',
      contact: 'einkauf@handelspro.example',
      country: 'DE',
      signals: { product_fit: 0.95, growth_signal: 0.9, decision_chain: 0.8 },
    },
  },
  {
    record: {
      sourcePlatform: 'trade-show',
      signalType: 'listing',
      title: 'Polish DIY chain opens supplier day for shop racking',
      url: 'https://trade.example/dfw/pl-racking',
      snippet: 'Sourcing warehouse and shopfloor racking suppliers in PL regions',
      organization: 'Bałtyk Sklep Sp. z o.o.',
      sellerAttribution: 'display-factory-wholesale',
    },
    stage: 'comparison',
    crmMatch: false,
    candidate: poolCandidate('Bałtyk Sklep Sp. z o.o.'),
  },
]

/**
 * Instantiates the intent table with observedAt dates inside the scan's
 * rolling window relative to `now` — a weekly check must not age out of the
 * window it is asserting against.
 */
export function referenceIntentRecords(now: Date): readonly RawSignalRecord[] {
  return REFERENCE_INTENT_TABLE.map((entry, index) => ({
    ...entry.record,
    observedAt: new Date(now.getTime() - (index + 1) * DAY_MS).toISOString(),
  }))
}

/**
 * Per-engine factories around the canned transport — the REAL engine code
 * (normalization, dedupe, methodology) with the network edge mocked. Both
 * engines see the same source; the check runs each engine SEPARATELY so a
 * rotting fallback cannot hide behind a healthy primary (v3.2).
 *
 * Each adapter owns its transport contract (Obvious: ResearchRunResult
 * `{ records }`; Deepline: an untyped research-run response `{ results }`),
 * so the wrapper is per engine. A new engine adapter (e.g. treg.to) is added
 * here together with its factory when it lands.
 */
export function referenceEngineRegistry(now: Date): Readonly<Record<ScanEngineId, () => ScanEngineWithDiagnostics>> {
  const records = referenceIntentRecords(now)
  // Each adapter owns its transport contract — Obvious: ResearchRunResult
  // `{ records }`; Deepline: an untyped research-run response `{ results }`.
  const obviousTransport: ObviousResearchTransport = async () => ({ records })
  const deeplineTransport: DeeplineTransport = async () => ({ results: records })
  return {
    obvious: () => createObviousScanEngine({ transport: obviousTransport, now: () => now.getTime() }),
    deepline: () => createDeeplineScanEngine({ transport: deeplineTransport, now: () => now.getTime() }),
  }
}

/**
 * The reference deployment's per-unit price catalog (credits) — the catalog
 * the live-cycle runner priced every stage against. Overridable per run via
 * BLOOM_PRICE_CATALOG (JSON) if a deployment's catalog changes.
 */
export const REFERENCE_PRICE_CATALOG: Record<string, number> = {
  'scan-engine': 0.5,
  'scan-engine:obvious-test': 0.4,
  'icp': 0.1,
  'lead-source': 0.2,
  'outreach-email': 0.05,
  'conversion-crm': 0.05,
  'ads-status': 0.01,
}

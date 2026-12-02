/**
 * Reference-customer fixture data — PURE, side-effect-free (the live-cycle
 * runner bootstraps a stack at import time; fixture consumers like the
 * recurring checks import from here instead so they stay inert).
 *
 * Same transport-seam canned externals as the vitest e2e. Zero external sends.
 */

import type { ScanSignal } from '@bloom/interfaces'
import type { MockCampaign, MockCandidate } from '@bloom/svc-agents/tools'

/** Per-unit credit prices — the catalog the reference cycle priced every stage against. */
export const PRICE_CATALOG: Record<string, number> = {
  'scan-engine': 0.5,
  'scan-engine:obvious-test': 0.4,
  'icp': 0.1,
  'lead-source': 0.2,
  'outreach-email': 0.05,
  'conversion-crm': 0.05,
  'ads-status': 0.01,
}

export const DFW_SIGNALS: readonly ScanSignal[] = [
  {
    title: 'Deutsche retail group tenders shelving for 40-store refit',
    url: 'https://tenders.example/dfw/de-refit',
    source: 'obvious',
    snippet: 'Retail display shelving and checkout gondolas, delivery across DE regions in 2027',
  },
  {
    title: 'Netherlands supermarket chain plans fresh-format expansion',
    url: 'https://news.example/dfw/nl-fresh',
    source: 'obvious',
    snippet: 'Procurement of modular display systems planned for new stores in NL regions',
  },
  {
    title: 'Polish DIY chain opens supplier day for shop racking',
    url: 'https://trade.example/dfw/pl-racking',
    source: 'obvious',
    snippet: 'Sourcing warehouse and shopfloor racking suppliers in PL regions',
  },
]

/** The canonical reference lead-source pool — every consumer imports this; no copies. */
export const DFW_CANDIDATES: readonly MockCandidate[] = [
  { company: 'Nordhandel GmbH', contact: 'einkauf@nordhandel.example', country: 'DE', signals: { product_fit: 0.92, growth_signal: 0.85, decision_chain: 0.78 } },
  { company: 'Bloemen Markt BV', contact: 'inkoop@bloemenmarkt.example', country: 'NL', signals: { product_fit: 0.86, growth_signal: 0.7, decision_chain: 0.62 } },
  { company: 'Malmö Butiks AB', contact: 'inkop@malmo-butiks.example', country: 'SE', signals: { product_fit: 0.7, growth_signal: 0.66, decision_chain: 0.52 } },
  { company: 'Bałtyk Sklep Sp. z o.o.', contact: 'zakupy@baltysklep.example', country: 'PL', signals: { product_fit: 0.58, growth_signal: 0.55, decision_chain: 0.4 } },
]

export const DFW_CAMPAIGNS: readonly MockCampaign[] = [
  { platform: 'google', campaignId: 'g-1', name: 'DE display shelving', status: 'active', budgetMonthly: 1000, spendMtd: 950 },
  { platform: 'linkedin', campaignId: 'li-1', name: 'EU retail buyers', status: 'limited', budgetMonthly: 800, spendMtd: 300 },
]

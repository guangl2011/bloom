/**
 * UI-layer agent catalog for the v3.2 dashboard IA (spec §4.1).
 *
 * Backend agent ids stay unchanged (packages/interfaces AGENT_IDS) — the v3.2
 * display names (Intent Signal, ICP Discovery) are a presentation concern and
 * live only here. No backend agent, scan-engine, or workflow-config code is
 * touched (v3.2 code alignment is a separate follow-up).
 */
import type { AgentId } from '@bloom/interfaces'

export interface AgentCatalogEntry {
  id: AgentId
  /** v3.2 display name (spec §4). */
  name: string
  /** Roster number (spec §4). */
  number: string
  /** One-line mission from the spec §4 roster. */
  mission: string
  /** Sidebar route for the agent page. */
  href: string
  /**
   * Whether this agent's page carries an approval-gate panel. ICP Discovery
   * has no gate in the design; the other five raise gated actions.
   */
  hasApprovalGate: boolean
}

export const AGENT_CATALOG: readonly AgentCatalogEntry[] = [
  {
    id: 'revenue-intelligence',
    name: 'Intent Signal',
    number: '01',
    mission:
      'Monitors live purchase signals from the Buyer Intent Library; scores each signal (≥ 65) and routes it — existing CRM account → Outreach, new company → ICP Discovery. No sends, no CRM writes.',
    href: '/intent-signal',
    hasApprovalGate: true,
  },
  {
    id: 'icp',
    name: 'ICP Discovery',
    number: '02',
    mission:
      'Tunes the internal scoring model from the intake ICP sheet; discovers and scores new companies routed from Intent Signal. No outreach or ad execution.',
    href: '/icp-discovery',
    hasApprovalGate: false,
  },
  {
    id: 'lead',
    name: 'Lead',
    number: '03',
    mission:
      'Discovers and scores companies and contacts to the monthly quota; enriches and maintains the lead pool. No auto-contact, no direct CRM updates.',
    href: '/lead',
    hasApprovalGate: true,
  },
  {
    id: 'outreach',
    name: 'Outreach',
    number: '04',
    mission:
      'Drafts email sequences and queues them for approval; executes approved sends. Nothing sends without a human approval decision.',
    href: '/outreach',
    hasApprovalGate: true,
  },
  {
    id: 'ad',
    name: 'Ad',
    number: '05',
    mission:
      'Read-only Google Ads / LinkedIn Ads status and campaign recommendations. Never spends or modifies campaigns in v1.0.',
    href: '/ad',
    hasApprovalGate: true,
  },
  {
    id: 'conversion',
    name: 'Conversion',
    number: '06',
    mission:
      'Tracks opportunities via approval-queued CRM writes and attributes closed revenue to the originating signal. No CRM record changes without sign-off.',
    href: '/conversion',
    hasApprovalGate: true,
  },
] as const

const CATALOG_BY_ID = new Map(AGENT_CATALOG.map((entry) => [entry.id, entry]))

/** v3.2 display name for a backend agent id — falls back to the raw id for unknown agents. */
export function agentDisplayName(agentId: string): string {
  return CATALOG_BY_ID.get(agentId as AgentId)?.name ?? agentId
}

export function agentByHref(href: string): AgentCatalogEntry | undefined {
  return AGENT_CATALOG.find((entry) => entry.href === href)
}

/** Runs raised by one agent, in the order the data source returned them. */
export function runsForAgent<T extends { agentId: string }>(runs: readonly T[], agentId: string): T[] {
  return runs.filter((run) => run.agentId === agentId)
}

/**
 * Gate items raised by one agent — the agent page's approval-gate panel.
 * An unknown agent id matches nothing; no silent cross-agent leakage.
 */
export function approvalsForAgent<T extends { requestedBy: string }>(
  items: readonly T[],
  agentId: string,
): T[] {
  return items.filter((item) => item.requestedBy === agentId)
}

/** Sidebar section 1 — Dashboard group. */
export const DASHBOARD_NAV: ReadonlyArray<{ href: string; label: string }> = [
  { href: '/', label: 'Overview' },
  { href: '/pipeline', label: 'Pipeline' },
  { href: '/agents', label: 'Agents' },
]

/** Sidebar section 2 — Revenue Workforce group (one page per agent, in roster order). */
export const WORKFORCE_NAV: ReadonlyArray<{ href: string; label: string }> = AGENT_CATALOG.map(
  ({ href, name }) => ({ href, label: name }),
)

/** Sidebar bottom — Settings group. */
export const SETTINGS_NAV: ReadonlyArray<{ href: string; label: string }> = [
  { href: '/settings/icp-config', label: 'ICP Config' },
  { href: '/settings/integrations', label: 'Integrations' },
  { href: '/settings/credits', label: 'Credits & Billing' },
]

/** Sidebar bottom — user menu. Display-only entries render as inert items. */
export const USER_MENU: ReadonlyArray<{ href?: string; label: string }> = [
  { label: 'Profile' },
  { label: 'Language · EN / 中文' },
  { label: 'Sign out' },
]

/**
 * UI-layer agent catalog for the v3.2 dashboard IA (spec §4.1).
 *
 * Backend agent ids stay unchanged (packages/interfaces AGENT_IDS) — the v3.2
 * display names (Intent Signal, ICP Discovery) are a presentation concern and
 * live only here, now keyed through the i18n dictionary so both languages get
 * them (spec art_FqHbxDaa). No backend agent, scan-engine, or workflow-config
 * code is touched (v3.2 code alignment is a separate follow-up).
 */
import type { AgentId } from '@bloom/interfaces'
import { dictionaryForLocale, type Locale, type TranslationKey, type Translator } from './i18n'

export interface AgentCatalogEntry {
  id: AgentId
  /** Dictionary key for the v3.2 display name (spec §4). */
  nameKey: TranslationKey
  /** Roster number (spec §4). */
  number: string
  /** Workforce layer shown on the agent card ('AGENT 0X · LAYER N'). */
  layer: string
  /** Card top-stripe colour (reference design agent grid). */
  accentColor: string
  /** Dictionary key for the one-line mission from the spec §4 roster. */
  missionKey: TranslationKey
  /** Dictionary key for the amber '⚠ limit' line on the agent card. */
  limitKey: TranslationKey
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
    nameKey: 'agents.revenue-intelligence.name',
    number: '01',
    layer: '1',
    accentColor: '#F97316',
    missionKey: 'agents.revenue-intelligence.mission',
    limitKey: 'agents.revenue-intelligence.limit',
    href: '/intent-signal',
    hasApprovalGate: true,
  },
  {
    id: 'icp',
    nameKey: 'agents.icp.name',
    number: '02',
    layer: '2',
    accentColor: '#10B981',
    missionKey: 'agents.icp.mission',
    limitKey: 'agents.icp.limit',
    href: '/icp-discovery',
    hasApprovalGate: false,
  },
  {
    id: 'lead',
    nameKey: 'agents.lead.name',
    number: '03',
    layer: '2–3',
    accentColor: '#F59E0B',
    missionKey: 'agents.lead.mission',
    limitKey: 'agents.lead.limit',
    href: '/lead',
    hasApprovalGate: true,
  },
  {
    id: 'outreach',
    nameKey: 'agents.outreach.name',
    number: '04',
    layer: '3',
    accentColor: '#EC4899',
    missionKey: 'agents.outreach.mission',
    limitKey: 'agents.outreach.limit',
    href: '/outreach',
    hasApprovalGate: true,
  },
  {
    id: 'ad',
    nameKey: 'agents.ad.name',
    number: '05',
    layer: '3',
    accentColor: '#A855F7',
    missionKey: 'agents.ad.mission',
    limitKey: 'agents.ad.limit',
    href: '/ad',
    hasApprovalGate: true,
  },
  {
    id: 'conversion',
    nameKey: 'agents.conversion.name',
    number: '06',
    layer: '3',
    accentColor: '#14B8A6',
    missionKey: 'agents.conversion.mission',
    limitKey: 'agents.conversion.limit',
    href: '/conversion',
    hasApprovalGate: true,
  },
] as const

const CATALOG_BY_ID = new Map(AGENT_CATALOG.map((entry) => [entry.id, entry]))

/** Localized v3.2 display name for a backend agent id — raw id fallback for unknown agents. */
export function agentDisplayName(agentId: string, locale: Locale = 'en'): string {
  const entry = CATALOG_BY_ID.get(agentId as AgentId)
  if (!entry) return agentId
  return dictionaryForLocale(locale)[entry.nameKey]
}

/** Same lookup with a caller-bound translator (client components). */
export function agentDisplayNameWithT(t: Translator, agentId: string): string {
  const entry = CATALOG_BY_ID.get(agentId as AgentId)
  if (!entry) return agentId
  return t(entry.nameKey)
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

/** Sidebar section 1 — Dashboard group. Hrefs are routes; labels are dictionary keys. */
export const DASHBOARD_NAV: ReadonlyArray<{ href: string; labelKey: TranslationKey }> = [
  { href: '/', labelKey: 'nav.overview' },
  { href: '/pipeline', labelKey: 'nav.pipeline' },
  { href: '/agents', labelKey: 'nav.agents' },
]

/** Sidebar section 2 — Revenue Workforce group (one page per agent, in roster order). */
export const WORKFORCE_NAV: ReadonlyArray<{ href: string; labelKey: TranslationKey }> = AGENT_CATALOG.map(
  ({ href, nameKey }) => ({ href, labelKey: nameKey }),
)

/** Sidebar bottom — Settings group. */
export const SETTINGS_NAV: ReadonlyArray<{ href: string; labelKey: TranslationKey }> = [
  { href: '/settings/icp-config', labelKey: 'nav.settings.icpConfig' },
  { href: '/settings/integrations', labelKey: 'nav.settings.integrations' },
  { href: '/settings/credits', labelKey: 'nav.settings.credits' },
]

/**
 * User-menu entry kinds: inert display entries vs the wired language toggle.
 * The Language item is no longer decorative — it carries a `kind: 'language'`
 * marker the Sidebar renders as a real EN / 中文 switch (spec art_FqHbxDaa).
 */
export type UserMenuItem =
  | { kind: 'display'; labelKey: TranslationKey }
  | { kind: 'language' }

export const USER_MENU: readonly UserMenuItem[] = [
  { kind: 'display', labelKey: 'userMenu.profile' },
  { kind: 'language' },
  { kind: 'display', labelKey: 'userMenu.signOut' },
]

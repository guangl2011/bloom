import { describe, expect, it } from 'vitest'
import { AGENT_IDS } from '@bloom/interfaces'
import {
  AGENT_CATALOG,
  DASHBOARD_NAV,
  SETTINGS_NAV,
  USER_MENU,
  WORKFORCE_NAV,
  agentDisplayName,
  approvalsForAgent,
  runsForAgent,
} from './agents'
import { SAMPLE_APPROVALS, SAMPLE_RUNS } from './fixtures'

describe('agent catalog (v3.2 UI-layer display names — spec §4)', () => {
  it('maps every backend agent id to exactly one catalog entry, in roster order', () => {
    expect(AGENT_CATALOG.map((agent) => agent.id)).toEqual([...AGENT_IDS])
  })

  it('uses the v3.2 display names for agents 01 and 02', () => {
    expect(agentDisplayName('revenue-intelligence')).toBe('Intent Signal')
    expect(agentDisplayName('icp')).toBe('ICP Discovery')
    expect(agentDisplayName('outreach')).toBe('Outreach')
  })

  it('falls back to the raw id for an unknown agent instead of inventing a name', () => {
    expect(agentDisplayName('some-new-agent')).toBe('some-new-agent')
  })

  it('gives every agent a unique href', () => {
    const hrefs = AGENT_CATALOG.map((agent) => agent.href)
    expect(new Set(hrefs).size).toBe(hrefs.length)
  })

  it('carries an approval gate on every agent except ICP Discovery', () => {
    const gated = AGENT_CATALOG.filter((agent) => agent.hasApprovalGate).map((agent) => agent.id)
    expect(gated).toEqual(['revenue-intelligence', 'lead', 'outreach', 'ad', 'conversion'])
  })
})

describe('sidebar navigation constants (spec §4.1 table)', () => {
  it('Dashboard group is Overview · Pipeline · Agents', () => {
    expect(DASHBOARD_NAV.map((item) => item.labelKey)).toEqual(['nav.overview', 'nav.pipeline', 'nav.agents'])
  })

  it('Revenue Workforce group lists the six agents in roster order', () => {
    expect(WORKFORCE_NAV.map((item) => item.labelKey)).toEqual([
      'agents.revenue-intelligence.name',
      'agents.icp.name',
      'agents.lead.name',
      'agents.outreach.name',
      'agents.ad.name',
      'agents.conversion.name',
    ])
    expect(WORKFORCE_NAV.map((item) => item.href)).toEqual(AGENT_CATALOG.map((agent) => agent.href))
  })

  it('Settings group is ICP Config · Integrations · Credits & Billing', () => {
    expect(SETTINGS_NAV.map((item) => item.labelKey)).toEqual([
      'nav.settings.icpConfig',
      'nav.settings.integrations',
      'nav.settings.credits',
    ])
  })

  it('user menu is Profile · Language (wired toggle) · Sign out', () => {
    // Spec art_FqHbxDaa: the Language entry is a real toggle, not a label.
    expect(USER_MENU).toEqual([
      { kind: 'display', labelKey: 'userMenu.profile' },
      { kind: 'language' },
      { kind: 'display', labelKey: 'userMenu.signOut' },
    ])
  })
})

describe('per-agent filtering for agent pages', () => {
  it('keeps only the agent’s own runs', () => {
    const outreachRuns = runsForAgent(SAMPLE_RUNS, 'outreach')
    expect(outreachRuns.length).toBeGreaterThan(0)
    expect(outreachRuns.every((run) => run.agentId === 'outreach')).toBe(true)
    expect(runsForAgent(SAMPLE_RUNS, 'icp')).toEqual([])
  })

  it('keeps only gate items the agent raised — no cross-agent leakage', () => {
    const outreachGates = approvalsForAgent(SAMPLE_APPROVALS, 'outreach')
    expect(outreachGates.map((item) => item.id)).toEqual(['apr-0001'])
    const conversionGates = approvalsForAgent(SAMPLE_APPROVALS, 'conversion')
    expect(conversionGates.map((item) => item.id)).toEqual(['apr-0002'])
    expect(approvalsForAgent(SAMPLE_APPROVALS, 'ad')).toEqual([])
  })
})

/**
 * Deterministic fixture data for the reference deployment (Display Factory
 * Wholesale, Lead Generation Pro). These are the fetch-less mock data paths
 * the spec calls for while the agent service (D3b) and approval gates (D3f)
 * are still being wired — the dashboard renders identically against compose
 * Postgres with zero external sends.
 *
 * Fixture contents mirror the reference deployment contract: 50-lead monthly
 * quota, A/B/C scoring from internal_v1, obvious-primary/deepline-fallback
 * scan engines, and the hard gate actions.
 */
import type { ApprovalItemView, CreditsView, LeadQualityView, TransactionView, WorkflowRunView } from './view-models'
import { aTierAccuracy, usageBreakdown } from './view-models'
import type {
  AdAccountView,
  CampaignDraftView,
  DealView,
  DiscoveredCompanyView,
  EnrichedLeadView,
  IntentSignalView,
  OutreachDraftView,
  SequenceStatView,
} from './agent-content'

export const REFERENCE_WORKSPACE_ID = 'display-factory-wholesale'

export const SAMPLE_RUNS: WorkflowRunView[] = [
  {
    id: 'run-2026-11-02-001',
    workspaceId: REFERENCE_WORKSPACE_ID,
    workflowId: 'purchase_signals',
    agentId: 'revenue-intelligence',
    trigger: 'schedule',
    status: 'success',
    startedAt: '2026-11-02T06:00:04Z',
    durationMs: 214_000,
    retries: 0,
    auditEvents: [
      { id: 'aud-1001', kind: 'workflow_started', at: '2026-11-02T06:00:04Z', detail: 'weekly purchase-signal scan' },
      { id: 'aud-1002', kind: 'step_completed', at: '2026-11-02T06:01:40Z', detail: 'scan (engine: obvious)' },
      { id: 'aud-1003', kind: 'step_completed', at: '2026-11-02T06:03:18Z', detail: 'score (internal_v1)' },
      { id: 'aud-1004', kind: 'run_finished', at: '2026-11-02T06:03:38Z', detail: '42 signals → lead pool' },
    ],
  },
  {
    id: 'run-2026-11-03-002',
    workspaceId: REFERENCE_WORKSPACE_ID,
    workflowId: 'lead_discovery',
    agentId: 'lead',
    trigger: 'schedule',
    status: 'retrying',
    startedAt: '2026-11-03T06:00:02Z',
    durationMs: null,
    retries: 1,
    auditEvents: [
      { id: 'aud-1010', kind: 'workflow_started', at: '2026-11-03T06:00:02Z', detail: 'lead discovery to quota' },
      { id: 'aud-1011', kind: 'step_completed', at: '2026-11-03T06:02:11Z', detail: 'discover (engine: obvious)' },
      { id: 'aud-1012', kind: 'gate_raised', at: '2026-11-03T06:02:30Z', detail: 'bulk_scan — retry 1' },
    ],
  },
  {
    id: 'run-2026-11-01-003',
    workspaceId: REFERENCE_WORKSPACE_ID,
    workflowId: 'outreach_sequence',
    agentId: 'outreach',
    trigger: 'schedule',
    status: 'success',
    startedAt: '2026-11-01T08:00:00Z',
    durationMs: 96_500,
    retries: 0,
    auditEvents: [
      { id: 'aud-1020', kind: 'workflow_started', at: '2026-11-01T08:00:00Z', detail: 'email sequence drafting' },
      { id: 'aud-1021', kind: 'gate_raised', at: '2026-11-01T08:01:12Z', detail: 'email_send — queued for approval' },
      { id: 'aud-1022', kind: 'run_finished', at: '2026-11-01T08:01:36Z', detail: '3 drafts queued, nothing sent' },
    ],
  },
  {
    id: 'run-2026-10-28-004',
    workspaceId: REFERENCE_WORKSPACE_ID,
    workflowId: 'market_intel',
    agentId: 'revenue-intelligence',
    trigger: 'schedule',
    status: 'failed',
    startedAt: '2026-10-28T06:00:03Z',
    durationMs: 41_200,
    retries: 2,
    auditEvents: [
      { id: 'aud-1030', kind: 'workflow_started', at: '2026-10-28T06:00:03Z', detail: 'monthly brief' },
      { id: 'aud-1031', kind: 'step_completed', at: '2026-10-28T06:00:21Z', detail: 'scan (engine: obvious) — failed, fallback attempted' },
      { id: 'aud-1032', kind: 'step_completed', at: '2026-10-28T06:00:39Z', detail: 'scan (engine: deepline) — failed' },
      { id: 'aud-1033', kind: 'run_finished', at: '2026-10-28T06:00:44Z', detail: 'both scan engines failed' },
    ],
  },
  {
    id: 'run-2026-10-31-005',
    workspaceId: REFERENCE_WORKSPACE_ID,
    workflowId: 'market_intel',
    agentId: 'revenue-intelligence',
    trigger: 'manual',
    status: 'success',
    startedAt: '2026-10-31T09:15:00Z',
    durationMs: 723_000,
    retries: 0,
    auditEvents: [
      { id: 'aud-1040', kind: 'workflow_started', at: '2026-10-31T09:15:00Z', detail: 'monthly brief (manual rerun)' },
      { id: 'aud-1041', kind: 'step_completed', at: '2026-10-31T09:24:30Z', detail: 'market map rebuilt' },
      { id: 'aud-1042', kind: 'run_finished', at: '2026-10-31T09:27:03Z', detail: 'brief rendered' },
    ],
  },
]

export const SAMPLE_APPROVALS: ApprovalItemView[] = [
  {
    id: 'apr-0001',
    workspaceId: REFERENCE_WORKSPACE_ID,
    action: 'email_send',
    reason: 'Outreach sequence draft for 3 contacts at Acme Industrial GmbH (first-touch + 2 follow-ups)',
    requestedBy: 'outreach',
    requestedAt: '2026-11-01T08:01:12Z',
    payloadSummary: '3 emails · sequence "intro-en-v2" · scheduled send after approval',
    runId: 'run-2026-11-01-003',
    status: 'pending',
  },
  {
    id: 'apr-0002',
    workspaceId: REFERENCE_WORKSPACE_ID,
    action: 'crm_write',
    reason: 'Advance opportunity "Müller Hydraulics — vacuum forming lines" from Qualified to Proposal',
    requestedBy: 'conversion',
    requestedAt: '2026-11-02T14:22:45Z',
    payloadSummary: '1 CRM record update · opportunity OPP-2211',
    status: 'pending',
  },
  {
    id: 'apr-0000',
    workspaceId: REFERENCE_WORKSPACE_ID,
    action: 'bulk_scan',
    reason: 'Weekly purchase-signal scan expansion to 2 additional regions (SE, DK)',
    requestedBy: 'revenue-intelligence',
    requestedAt: '2026-10-30T10:05:00Z',
    payloadSummary: 'scan scope +2 regions · max 50 signals/period',
    runId: 'run-2026-10-28-004',
    status: 'approved',
    decidedBy: 'richard (ops)',
    decidedAt: '2026-10-30T11:00:00Z',
    note: 'Approved for November; review at next brief.',
  },
]

const SAMPLE_USAGE_RECORDS: Array<{ tool: string; model: string; units: number; costCredits: number }> = [
  { tool: 'llm', model: 'claude-sonnet', units: 640, costCredits: 96.4 },
  { tool: 'llm', model: 'claude-sonnet', units: 410, costCredits: 61.8 },
  { tool: 'llm', model: 'claude-haiku', units: 890, costCredits: 26.7 },
  { tool: 'scan-engine', model: 'obvious-research', units: 4, costCredits: 40.0 },
  { tool: 'scan-engine', model: 'obvious-research', units: 8, costCredits: 80.0 },
  { tool: 'enrichment', model: 'apollo', units: 50, costCredits: 25.0 },
]

const SAMPLE_TRANSACTIONS: TransactionView[] = [
  { id: 'ctx-3001', kind: 'usage', deltaCredits: -80.0, note: 'weekly purchase-signal scan', createdAt: '2026-11-02T06:03:40Z' },
  { id: 'ctx-3002', kind: 'usage', deltaCredits: -61.8, note: 'email sequence drafting', createdAt: '2026-11-01T08:01:30Z' },
  { id: 'ctx-3003', kind: 'usage', deltaCredits: -25.0, note: 'lead enrichment batch', createdAt: '2026-10-31T16:12:00Z' },
  { id: 'ctx-3004', kind: 'topup', deltaCredits: 500.0, note: 'November opening top-up', createdAt: '2026-10-31T00:00:05Z' },
]

export const SAMPLE_CREDITS: CreditsView = {
  workspaceId: REFERENCE_WORKSPACE_ID,
  balanceCredits: 318.26,
  periodStart: '2026-11-01T00:00:00Z',
  breakdown: usageBreakdown(SAMPLE_USAGE_RECORDS),
  transactions: SAMPLE_TRANSACTIONS,
}

export const SAMPLE_LEADS: LeadQualityView = {
  workspaceId: REFERENCE_WORKSPACE_ID,
  scoringModel: 'internal_v1',
  poolSize: 42,
  monthlyQuota: 50,
  tierCounts: { A: 9, B: 19, C: 14 },
  aTierAccuracy: aTierAccuracy({ aTierChecked: 9, aTierCorrect: 8 }),
  aTierAccuracyTarget: 0.85,
  engineAttribution: [
    { engine: 'obvious', signals: 38, leads: 38 },
    { engine: 'deepline', signals: 6, leads: 4 },
  ],
  scoredAt: '2026-11-03T06:05:00Z',
}

// ── Agent-page content (restyle brief h) — fixture path until D3b wires the
// agent outputs; the views render these models unchanged on the live path.

export const SAMPLE_INTENT_SIGNALS: IntentSignalView[] = [
  {
    id: 'SI-2847',
    query: 'best MMM tools for SaaS attribution in 2026',
    industry: 'SaaS',
    stage: 'decision',
    geo: 'US',
    sourceChannel: 'market',
    provider: 'treg.to',
    intentScore: 87,
    route: 'icp',
  },
  {
    id: 'SI-2844',
    query: 'marketing attribution software comparison for fintech startup',
    industry: 'Fintech',
    stage: 'comparison',
    geo: 'UK',
    sourceChannel: 'crm',
    crmAccount: 'Fintrust',
    provider: 'deepline',
    intentScore: 82,
    route: 'outreach',
  },
  {
    id: 'SI-2841',
    query: 'AI demand generation tools for B2B pipeline growth',
    industry: 'B2B Software',
    stage: 'decision',
    geo: 'CA',
    sourceChannel: 'market',
    provider: 'deepline',
    intentScore: 78,
    route: 'icp',
  },
  {
    id: 'SI-2838',
    query: 'how do companies measure ROI from AI marketing tools',
    industry: 'SaaS',
    stage: 'research',
    geo: 'US',
    sourceChannel: 'crm',
    crmAccount: 'Growthly',
    provider: 'treg.to',
    intentScore: 69,
    route: 'outreach',
  },
]

export const SAMPLE_DISCOVERED_COMPANIES: DiscoveredCompanyView[] = [
  { id: 'co-001', company: 'Growthly', industry: 'SaaS', size: 120, icpScore: 91 },
  { id: 'co-002', company: 'Dataloop Inc', industry: 'SaaS', size: 240, icpScore: 87 },
  { id: 'co-003', company: 'RevOps Co', industry: 'Fintech', size: 85, icpScore: 82 },
  { id: 'co-004', company: 'Fintrust', industry: 'Fintech', size: 310, icpScore: 74 },
  { id: 'co-005', company: 'Northwind Cloud', industry: 'B2B Software', size: 60, icpScore: 61 },
]

export const SAMPLE_ENRICHED_LEADS: EnrichedLeadView[] = [
  { id: 'lead-001', contact: 'Jenny Park', role: 'CMO', company: 'Growthly', fit: 'high' },
  { id: 'lead-002', contact: 'Sarah Chen', role: 'Head of Growth', company: 'Dataloop Inc', fit: 'high' },
  { id: 'lead-003', contact: 'Marcus Webb', role: 'RevOps Lead', company: 'RevOps Co', fit: 'high' },
  { id: 'lead-004', contact: 'Tom Keane', role: 'VP Marketing', company: 'Fintrust', fit: 'medium' },
]

export const SAMPLE_OUTREACH_DRAFT: OutreachDraftView = {
  id: 'od-001',
  contact: 'Jenny Park',
  contactRole: 'CMO',
  company: 'Growthly',
  to: 'jenny.park@growthly.io',
  from: 'team@bloomsignal.io',
  subject: 'Your team was asking about MMM tools — here\u2019s what AI says',
  body: 'Hi Jenny,\n\nWe noticed teams like yours are actively comparing \u201cbest MMM tools for SaaS attribution\u201d right now.\n\nBloom helps growth teams turn that kind of buying intent into pipeline — we found 3 specific opportunities for Growthly worth acting on this quarter.\n\nWorth a 15-minute call this week?\n\n— The Bloom Team',
  signalRef: 'SI-2847',
  signalScore: 87,
  stage: 'decision',
  industry: 'SaaS',
  status: 'draft',
}

export const SAMPLE_SEQUENCE_STATS: SequenceStatView[] = [
  { persona: 'CMO / Head of Marketing', signals: 8, leads: 3, status: 'pending' },
  { persona: 'RevOps Lead', signals: 4, leads: 2, status: 'approved' },
  { persona: 'VP Sales', signals: 2, leads: 1, status: 'pending' },
]

export const SAMPLE_CAMPAIGNS: CampaignDraftView[] = [
  { id: 'cmp-001', campaign: 'MMM tools — decision stage', channel: 'LinkedIn Ads', audience: 'CMOs · SaaS 50–500', dailyBudgetUsd: 120 },
  { id: 'cmp-002', campaign: 'Attribution comparison', channel: 'Google Demand Gen', audience: 'Growth leads · US/UK', dailyBudgetUsd: 80 },
  { id: 'cmp-003', campaign: 'Fintech RevOps retarget', channel: 'LinkedIn Ads', audience: 'RevOps · Fintech', dailyBudgetUsd: 60 },
]

export const SAMPLE_AD_ACCOUNTS: AdAccountView[] = [
  { name: 'LinkedIn Ads', dotColor: '#0A66C2' },
  { name: 'Google Ads', dotColor: '#4285F4' },
  { name: 'GA4', dotColor: '#E37400' },
]

export const SAMPLE_DEALS: DealView[] = [
  { id: 'deal-001', company: 'Growthly', stage: 'Demo booked', mrrUsd: 4200, sourceSignal: 'SI-2847', won: false },
  { id: 'deal-002', company: 'Dataloop Inc', stage: 'Proposal', mrrUsd: 6800, sourceSignal: 'SI-2812', won: false },
  { id: 'deal-003', company: 'RevOps Co', stage: 'Closed won', mrrUsd: 3500, sourceSignal: 'SI-2790', won: true },
  { id: 'deal-004', company: 'Fintrust', stage: 'Qualified', mrrUsd: 5100, sourceSignal: 'SI-2833', won: false },
]

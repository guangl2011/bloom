/**
 * Dashboard data seam. Views render these models no matter where they come
 * from; today every source is the fetch-less fixture path because the agent
 * service (D3b) and approval gates (D3f) are not wired yet.
 *
 * The swap point when those land: replace the fixture reads with calls to the
 * workflow/approval/credits services and return source: 'service'. View
 * components and tests stay untouched — they depend only on the models.
 */
import type { DashboardData, DataSource, WorkflowRunView, ApprovalItemView } from './view-models'
import { SAMPLE_APPROVALS, SAMPLE_CREDITS, SAMPLE_LEADS, SAMPLE_RUNS } from './fixtures'
import type { AgentPageContent } from './agent-content'
import {
  SAMPLE_AD_ACCOUNTS,
  SAMPLE_CAMPAIGNS,
  SAMPLE_DEALS,
  SAMPLE_DISCOVERED_COMPANIES,
  SAMPLE_ENRICHED_LEADS,
  SAMPLE_INTENT_SIGNALS,
  SAMPLE_OUTREACH_DRAFT,
  SAMPLE_SEQUENCE_STATS,
} from './fixtures'
import { listDecisions } from './decision-store'
import { liveApprovalQueue, liveCredits, liveWorkflowRuns } from './data-pg'

export interface DashboardSnapshot {
  data: DashboardData
  source: DataSource
}

/** Runs history — service-backed once D3b lands; fixture path today. */
export function loadWorkflowRuns(): { runs: WorkflowRunView[]; source: DataSource } {
  return { runs: SAMPLE_RUNS, source: 'sample' }
}

/**
 * Page-level snapshots — the fixture seam above stays synchronous and
 * unit-testable; these resolve the live Postgres readers when the deployment
 * sets DATABASE_URL (the swap point documented in the module header).
 * Failures on the live path surface as page errors — an ops dashboard that
 * silently showed samples while the database is down would lie to the
 * operator.
 */
export async function workflowRunsForPage(): Promise<{ runs: WorkflowRunView[]; source: DataSource }> {
  if (process.env.DATABASE_URL) return liveWorkflowRuns()
  return loadWorkflowRuns()
}

/**
 * Approval queue with locally-recorded decisions applied on top of the
 * fixtures. Once D3f lands, `applyDecisions` runs against the approval
 * service's queue instead of the in-memory store.
 */
export function loadApprovalQueue(
  decided: ReadonlyArray<{
    id: string
    approved: boolean
    approver: string
    decidedAt: string
    note?: string
  }>,
): {
  items: ApprovalItemView[]
  source: DataSource
} {
  return { items: applyDecisions(SAMPLE_APPROVALS, decided), source: 'sample' }
}

/**
 * The mock decision store has no queue state of its own — the gateway
 * validates the request id against the known queue before recording, so a
 * decision for an unknown gate request is a typed 404, never a silent accept.
 */
export function knownApprovalIds(): string[] {
  return SAMPLE_APPROVALS.map((item) => item.id)
}

/** Pure merge of recorded decisions onto queue items — unit-tested. */
export function applyDecisions(
  items: ApprovalItemView[],
  decided: ReadonlyArray<{
    id: string
    approved: boolean
    approver: string
    decidedAt: string
    note?: string
  }>,
): ApprovalItemView[] {
  const byId = new Map(decided.map((decision) => [decision.id, decision]))
  return items.map((item) => {
    const decision = byId.get(item.id)
    if (!decision) return item
    return {
      ...item,
      status: decision.approved ? 'approved' : 'rejected',
      decidedBy: decision.approver,
      decidedAt: decision.decidedAt,
      note: decision.note,
    }
  })
}

/** Credits view — the credits service owns the ledger; fixture until wired. */
export function loadCredits(): { credits: DashboardData['credits']; source: DataSource } {
  return { credits: SAMPLE_CREDITS, source: 'sample' }
}

export async function approvalQueueForPage(): Promise<{
  items: ApprovalItemView[]
  source: DataSource
}> {
  if (process.env.DATABASE_URL) return liveApprovalQueue()
  return loadApprovalQueue(listDecisions())
}

export async function creditsForPage(): Promise<{ credits: DashboardData['credits']; source: DataSource }> {
  if (process.env.DATABASE_URL) return liveCredits()
  return loadCredits()
}

/** Lead quality snapshot — internal_v1 scores with engine attribution. */
export function loadLeadQuality(): { leads: DashboardData['leads']; source: DataSource } {
  return { leads: SAMPLE_LEADS, source: 'sample' }
}

/**
 * Page-level lead-pool reader. The lead-pool service has no live reader yet —
 * this stays on the fixture path until that lands; the seam exists so the
 * page does not have to change when it does.
 */
export async function leadsForPage(): Promise<{ leads: DashboardData['leads']; source: DataSource }> {
  return loadLeadQuality()
}

/**
 * Agent-page content (restyle brief h) — signals, companies, leads, drafts,
 * campaigns and deals. Fixture path until the agent service (D3b) exposes
 * these outputs; the swap point mirrors the readers above.
 */
export function agentContentForPage(): { content: AgentPageContent; source: DataSource } {
  return {
    content: {
      signals: SAMPLE_INTENT_SIGNALS,
      companies: SAMPLE_DISCOVERED_COMPANIES,
      enrichedLeads: SAMPLE_ENRICHED_LEADS,
      draft: SAMPLE_OUTREACH_DRAFT,
      sequenceStats: SAMPLE_SEQUENCE_STATS,
      campaigns: SAMPLE_CAMPAIGNS,
      adAccounts: SAMPLE_AD_ACCOUNTS,
      deals: SAMPLE_DEALS,
    },
    source: 'sample',
  }
}

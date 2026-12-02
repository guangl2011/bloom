/**
 * English source dictionary — the canonical key set for dashboard i18n
 * (spec art_FqHbxDaa). Keys are flat dotted paths so a vitest completeness
 * test can assert zh-CN carries exactly the same set (spec acceptance:
 * "缺键、多键即测试失败"); TypeScript `Record<TranslationKey, string>` on
 * zh-CN catches drift at typecheck time too.
 *
 * Backend dynamic strings (gate reasons, run ids, audit details, findings)
 * are NOT keyed here — they stay English in v1 (spec decision D3). Only
 * UI-generated copy lives in this dictionary.
 */
export const en = {
  // ── Sidebar brand ───────────────────────────────────────────────────────
  'brand.name': 'Bloom',
  'brand.tagline': 'by Spotlize',

  // ── Sidebar navigation groups ──────────────────────────────────────────
  'nav.group.dashboard': 'Dashboard',
  'nav.group.workforce': 'Revenue Workforce',
  'nav.group.settings': 'Settings',
  'nav.group.user': 'Richard',
  'nav.overview': 'Overview',
  'app.metadata.title': 'Bloom — Revenue Workforce Dashboard',
  'app.metadata.description': 'Bloom v1.0 operations dashboard: intent signals, agents, pipeline runs, approvals, credits, leads',
  'nav.pipeline': 'Pipeline',
  'nav.agents': 'Agents',
  'nav.settings.icpConfig': 'ICP Config',
  'nav.settings.integrations': 'Integrations',
  'nav.settings.credits': 'Credits & Billing',

  // ── User menu ───────────────────────────────────────────────────────────
  'userMenu.profile': 'Profile',
  'userMenu.language': 'Language',
  'userMenu.signOut': 'Sign out',

  // ── Agent catalog (v3.2 display names + missions) ───────────────────────
  'agents.revenue-intelligence.name': 'Intent Signal',
  'agents.revenue-intelligence.mission':
    'Monitors live purchase signals from the Buyer Intent Library; scores each signal (≥ 65) and routes it — existing CRM account → Outreach, new company → ICP Discovery. No sends, no CRM writes.',
  'agents.icp.name': 'ICP Discovery',
  'agents.icp.mission':
    'Tunes the internal scoring model from the intake ICP sheet; discovers and scores new companies routed from Intent Signal. No outreach or ad execution.',
  'agents.lead.name': 'Lead',
  'agents.lead.mission':
    'Discovers and scores companies and contacts to the monthly quota; enriches and maintains the lead pool. No auto-contact, no direct CRM updates.',
  'agents.outreach.name': 'Outreach',
  'agents.outreach.mission':
    'Drafts email sequences and queues them for approval; executes approved sends. Nothing sends without a human approval decision.',
  'agents.ad.name': 'Ad',
  'agents.ad.mission':
    'Read-only Google Ads / LinkedIn Ads status and campaign recommendations. Never spends or modifies campaigns in v1.0.',
  'agents.conversion.name': 'Conversion',
  'agents.conversion.mission':
    'Tracks opportunities via approval-queued CRM writes and attributes closed revenue to the originating signal. No CRM record changes without sign-off.',

  // ── Shared agent page layout (AgentPageView) ────────────────────────────
  'agentPage.runs.title': 'Agent runs',
  'agentPage.runs.subtitle': 'status · history · retries — every run traceable through audit events',
  'agentPage.runs.empty': 'No runs recorded for this agent yet.',
  'agentPage.gate.title': '{name} — approval gate',
  'agentPage.gate.subtitle': 'P0 gate — nothing executes without a recorded human decision',
  'agentPage.gate.empty': 'Queue is clear — no {name} gate actions are waiting for a decision.',
  'agentPage.backendIdNote': 'Display names follow spec v3.2 — backend id:',

  // ── Approval queue ──────────────────────────────────────────────────────
  'approvals.errorBanner': 'Decision failed: {detail} — click the button again to retry.',
  'approvals.pending.title': 'Pending approvals ({count})',
  'approvals.pending.subtitle': 'P0 gates — nothing executes without a recorded human decision',
  'approvals.pending.empty': 'Queue is clear — no gate actions are waiting for a decision.',
  'approvals.recent.title': 'Recent decisions',
  'approvals.recent.subtitle': 'audit trail — agent, action, approver, decision',
  'approvals.col.action': 'Action',
  'approvals.col.reason': 'Reason',
  'approvals.col.requestedBy': 'Requested by',
  'approvals.col.requestedAt': 'Requested (UTC)',
  'approvals.col.decision': 'Decision',
  'approvals.col.approver': 'Approver',
  'approvals.col.decidedAt': 'Decided (UTC)',
  'approvals.col.note': 'Note',
  'approvals.runLabel': 'run: {runId}',
  // Spec D2: exactly two gate actions, in both languages — no Review action.
  'approvals.action.approve': 'Approve',
  'approvals.action.reject': 'Reject',
  'approvals.action.recording': 'Recording…',
  'approvals.decidedBy.you': 'you (ops)',

  // ── Server-side error strings (decision flow) ───────────────────────────
  'errors.bodyMustBeJsonObject': 'body must be a JSON object',
  'errors.idRequired': 'id is required',
  'errors.approvedMustBeBoolean': 'approved must be a boolean',
  'errors.approverRequired': 'approver is required (a named human approver)',
  'errors.noteMustBeString': 'note must be a string when present',
  'errors.unknownApproval': 'unknown approval request: {id}',
  'errors.alreadyDecided': 'approval already decided: {id}',
  'errors.decisionFailed': 'decision failed',
  'errors.decisionFailedRetry': 'decision failed — try again',
  'errors.rejectedByApi': 'decision rejected by API (HTTP {status})',

  // ── Credits view ────────────────────────────────────────────────────────
  'credits.empty':
    'No usage recorded yet. Credits appear here once the credits service is wired and agents start pricing tool and model calls.',
  'credits.balance': 'Balance',
  'credits.balanceValue': '{value} credits',
  'credits.period': 'Period',
  'credits.workspace': 'Workspace',
  'credits.usage.title': 'Usage breakdown',
  'credits.usage.subtitle': 'priced tool/model calls, cost descending',
  'credits.col.tool': 'Tool',
  'credits.col.model': 'Model',
  'credits.col.calls': 'Calls',
  'credits.col.units': 'Units',
  'credits.col.cost': 'Cost (credits)',
  'credits.transactions.title': 'Recent transactions',
  'credits.transactions.subtitle': 'balances move only through transactions — never edited in place',
  'credits.col.when': 'When (UTC)',
  'credits.col.kind': 'Kind',
  'credits.col.delta': 'Delta',
  'credits.col.note': 'Note',

  // ── Leads view ──────────────────────────────────────────────────────────
  'leads.empty':
    'The lead pool is empty. Leads appear here as the Lead agent discovers and scores companies toward the monthly quota.',
  'leads.poolQuota': 'Lead pool / quota',
  'leads.accuracy': 'A-tier accuracy (target ≥ {target}%)',
  'leads.noData': 'no data',
  'leads.badge.unverified': 'unverified',
  'leads.badge.meetsTarget': 'meets target',
  'leads.badge.belowTarget': 'below target',
  'leads.scoringModel': 'Scoring model',
  'leads.tiers.title': 'A / B / C tier distribution',
  'leads.tiers.subtitle': 'scored {scoredAt} UTC',
  'leads.col.tier': 'Tier',
  'leads.col.leads': 'Leads',
  'leads.engines.title': 'Engine attribution',
  'leads.engines.subtitle': 'obvious primary · deepline fallback — fallback stays exercised',
  'leads.col.engine': 'Engine',
  'leads.col.signals': 'Signals',

  // ── Runs view ───────────────────────────────────────────────────────────
  'runs.empty':
    'No workflow runs recorded yet. Runs appear here once the agent service (D3b) starts executing scheduled workflows on Obvious tasks.',
  'runs.title': 'Workflow runs',
  'runs.subtitle': 'status · history · retries · audit trace',
  'runs.col.run': 'Run',
  'runs.col.workflow': 'Workflow',
  'runs.col.agent': 'Agent',
  'runs.col.trigger': 'Trigger',
  'runs.col.status': 'Status',
  'runs.col.started': 'Started (UTC)',
  'runs.col.duration': 'Duration',
  'runs.col.retries': 'Retries',
  'runs.col.audit': 'Audit events',

  // ── Shared UI ───────────────────────────────────────────────────────────
  'ui.sourceNote.sample': 'Sample data — approval/agent services not yet wired (D3b/D3f); fixture path, zero external sends.',
  'ui.sourceNote.live': 'Live data from the Bloom services.',

  // ── Overview page ───────────────────────────────────────────────────────
  'overview.title': 'Overview',
  'overview.lede': 'Reference deployment · Lead Generation Pro · v1.0 single-tenant, internal use',
  'overview.tile.pendingApprovals': 'Pending approvals',
  'overview.link.pipeline': 'pipeline',
  'overview.tile.creditBalance': 'Credit balance',
  'overview.link.credits': 'credits & billing',
  'overview.tile.leadPool': 'Lead pool / quota',
  'overview.link.leadAgent': 'Lead agent',
  'overview.tile.runsAttention': 'Runs needing attention',
  'overview.roster.title': 'Agent roster',
  'overview.roster.subtitle': 'package-driven activation — agents exist only if the service package bought them ·',
  'overview.roster.detailLink': 'roster detail',
  'overview.roster.noRuns': '(no runs recorded yet)',
  'overview.displayNamesNote': 'Display names follow spec v3.2 — e.g. Agent 01 renders as {agent01} and Agent 02 as {agent02}.',
  'overview.healthEndpoint': 'Health endpoint:',

  // ── Pipeline page ───────────────────────────────────────────────────────
  'pipeline.title': 'Pipeline',
  'pipeline.lede': 'runs, gate actions and agents needing attention — the weekly production loop',
  'pipeline.tile.pendingGates': 'Pending gate actions',
  'pipeline.tile.runsAttention': 'Runs needing attention',
  'pipeline.tile.agentsWithGates': 'Agents with pending gates',
  'pipeline.runs.subtitle': 'status · history · retries — every run traceable through audit events',
  'pipeline.queue.title': 'Approval queue ({count} pending)',
  'pipeline.queue.subtitle': 'P0 gates — every decision lands in the audit trail; per-agent gates also live on each agent page',
  'pipeline.agents.title': 'Agents',
  'pipeline.agents.subtitle': 'one page per agent in the Revenue Workforce',

  // ── Agents listing page ─────────────────────────────────────────────────
  'agentsPage.title': 'Agents',
  'agentsPage.lede': 'the six-agent Revenue Workforce — package-driven activation, v3.2 display names',
  'agentsPage.tile.agent': 'Agent {number} · {name}',
  'agentsPage.openPage': 'open page →',
  'agentsPage.runCount.one': '{count} run',
  'agentsPage.runCount.other': '{count} runs',
  'agentsPage.gateCount.one': '{count} pending gate action',
  'agentsPage.gateCount.other': '{count} pending gate actions',
  'agentsPage.noGate': 'no approval gate',

  // ── Lead page ───────────────────────────────────────────────────────────
  'leadPage.pool.title': 'Lead pool',
  'leadPage.pool.subtitle': 'internal_v1 scoring · quota and tier quality',

  // ── Settings: credits page ──────────────────────────────────────────────
  'creditsPage.title': 'Credits & Billing',
  'creditsPage.lede': 'internal cost accounting per customer — never customer-facing billing',

  // ── Settings: ICP config page ───────────────────────────────────────────
  'icpConfig.title': 'ICP Config',
  'icpConfig.lede': 'the ICP & Lead Criteria intake sheet is the customization contract',
  'icpConfig.sheet.title': 'Intake sheet 6 · ICP & Lead Criteria',
  'icpConfig.sheet.subtitle': 'compiled into the workflow config; tunes the internal_v1 scoring model per customer',
  'icpConfig.body':
    "The customer's ICP definition, A/B/C criteria, disqualifiers and target roles come from intake sheet 6. The compiler turns the completed workbook into the versioned workflow config; ICP Discovery tunes the internal scoring model from it and the Lead agent scores against it.",
  'icpConfig.footer':
    'Editing the compiled config is a reviewed, approval-gated change — v3.2 config tooling lands with the code-alignment follow-up. Related:',
  'icpConfig.relatedLead': 'Lead agent',
  'icpConfig.relatedIcp': 'ICP Discovery agent',

  // ── Settings: integrations page ─────────────────────────────────────────
  'integrations.title': 'Integrations',
  'integrations.lede': "Nango OAuth — CRM, email and ad accounts connect through the customer's own logins",
  'integrations.accounts.title': 'Connected accounts',
  'integrations.accounts.subtitle': 'Nango OAuth · connecting to customer production systems is itself a P0 approval gate',
  'integrations.col.integration': 'Integration',
  'integrations.col.usedBy': 'Used by',
  'integrations.col.access': 'Access',
  'integrations.row.crm': 'CRM (HubSpot)',
  'integrations.row.crmUsage': 'Intent Signal (read-only) · Conversion (approval-queued writes)',
  'integrations.row.crmAccess': 'read · gated write',
  'integrations.row.email': 'Email',
  'integrations.row.emailUsage': 'Outreach',
  'integrations.row.emailAccess': 'approval-gated send',
  'integrations.row.googleAds': 'Google Ads',
  'integrations.row.adsUsage': 'Ad',
  'integrations.row.adsAccess': 'read-only in v1.0',
  'integrations.row.linkedinAds': 'LinkedIn Ads',
  'integrations.footer':
    'OAuth connection flows are wired with the v3.2 code-alignment follow-up; this page maps where each integration is used and what access it has.',
} as const

export type TranslationKey = keyof typeof en

/** Shape both locale dictionaries must share — enforced at typecheck and by the completeness test. */
export type Dictionary = Record<TranslationKey, string>

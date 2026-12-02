/**
 * Agent-page content models — the typed shapes the six Revenue Workforce
 * pages render (restyle brief h). These are presentation-layer views over
 * agent outputs; the backend agent code is untouched (spec §4.1 boundary).
 * Today every source is the fixture path; when the agent service (D3b) wires
 * these outputs, the loaders in lib/data.ts swap to the service readers and
 * the views stay untouched.
 */
import type { DataSource } from './view-models'

export type IntentStage = 'decision' | 'comparison' | 'research'

export type IntentSourceChannel = 'market' | 'crm'

export interface IntentSignalView {
  id: string
  query: string
  industry: string
  stage: IntentStage
  geo: string
  sourceChannel: IntentSourceChannel
  /** CRM account name when sourceChannel is 'crm'. */
  crmAccount?: string
  provider: string
  intentScore: number
  /** Routed action: known CRM account → outreach, new company → ICP discovery. */
  route: 'outreach' | 'icp'
}

export interface DiscoveredCompanyView {
  id: string
  company: string
  industry: string
  size: number
  icpScore: number
}

export interface EnrichedLeadView {
  id: string
  contact: string
  role: string
  company: string
  fit: 'high' | 'medium' | 'low'
}

export interface OutreachDraftView {
  id: string
  contact: string
  contactRole: string
  company: string
  to: string
  from: string
  subject: string
  body: string
  /** Highlighted fragments inside the body — the signal reference. */
  signalRef: string
  signalScore: number
  stage: IntentStage
  industry: string
  status: 'draft' | 'approved' | 'sent'
}

export interface SequenceStatView {
  persona: string
  signals: number
  leads: number
  status: 'pending' | 'approved' | 'sent'
}

export interface CampaignDraftView {
  id: string
  campaign: string
  channel: string
  audience: string
  dailyBudgetUsd: number
}

export interface AdAccountView {
  name: string
  dotColor: string
}

export interface DealView {
  id: string
  company: string
  stage: string
  mrrUsd: number
  sourceSignal: string
  /** Won deals are excluded from open-pipeline totals; stage text stays free-form. */
  won: boolean
}

export interface AgentPageContent {
  signals?: IntentSignalView[]
  companies?: DiscoveredCompanyView[]
  enrichedLeads?: EnrichedLeadView[]
  draft?: OutreachDraftView
  sequenceStats?: SequenceStatView[]
  campaigns?: CampaignDraftView[]
  adAccounts?: AdAccountView[]
  deals?: DealView[]
}

export type AgentPageContentSource = DataSource

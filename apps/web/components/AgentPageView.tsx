import type { ReactNode } from 'react'
import { workflowRunsForPage, approvalQueueForPage } from '../lib/data'
import { agentByHref, approvalsForAgent, runsForAgent } from '../lib/agents'
import { RunsView } from './RunsView'
import { ApprovalQueue } from './ApprovalQueue'
import { EmptyState, SectionCard, SourceNote } from './ui'

/**
 * Shared layout for the six Revenue Workforce agent pages (spec §4.1): the
 * agent header (v3.2 display name from the UI-layer catalog), the agent's
 * runs, and — where the agent has one — its approval gate panel with the
 * Approve/Reject decision controls. Gate items are filtered to the agent
 * that raised them; nothing here changes backend agent code.
 */
export async function AgentPageView({ href, children }: { href: string; children?: ReactNode }) {
  const agent = agentByHref(href)
  if (!agent) throw new Error(`No agent maps to ${href} — check AGENT_CATALOG`)

  const [{ runs, source: runsSource }, { items, source: queueSource }] = await Promise.all([
    workflowRunsForPage(),
    approvalQueueForPage(),
  ])

  const agentRuns = runsForAgent(runs, agent.id)
  const agentGates = approvalsForAgent(items, agent.id)

  return (
    <main data-view={`agent-${agent.id}`} data-agent-id={agent.id}>
      <div className="agent-head">
        <span className="agent-num">{agent.number}</span>
        <div className="page-header">
          <h2>{agent.name}</h2>
        </div>
      </div>
      <p className="lede">{agent.mission}</p>
      {children}
      <SectionCard
        title="Agent runs"
        subtitle="status · history · retries — every run traceable through audit events"
      >
        {agentRuns.length === 0 ? (
          <EmptyState>No runs recorded for this agent yet.</EmptyState>
        ) : (
          <RunsView runs={agentRuns} />
        )}
      </SectionCard>
      <SourceNote source={runsSource} />
      {agent.hasApprovalGate ? (
        <>
          <SectionCard
            title={`${agent.name} — approval gate`}
            subtitle="P0 gate — nothing executes without a recorded human decision"
          >
            {agentGates.length === 0 ? (
              <EmptyState>Queue is clear — no {agent.name} gate actions are waiting for a decision.</EmptyState>
            ) : (
              <ApprovalQueue initialItems={agentGates} />
            )}
          </SectionCard>
          <SourceNote source={queueSource} />
        </>
      ) : null}
      <p className="source-note">Display names follow spec v3.2 — backend id: <code>{agent.id}</code></p>
    </main>
  )
}

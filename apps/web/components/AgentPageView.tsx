import type { ReactNode } from 'react'
import { workflowRunsForPage, approvalQueueForPage } from '../lib/data'
import { agentByHref, approvalsForAgent, runsForAgent } from '../lib/agents'
import { getLocaleServer, translatorForLocale } from '../lib/i18n'
import { RunHistoryPanel } from './dashboard-ui'
import { AgentApprovalGate } from './AgentApprovalGate'
import { AgentStatRow } from './AgentStatRow'
import { agentContentForPage } from '../lib/data'

/**
 * Shared layout for the six Revenue Workforce agent pages (spec §4.1), in the
 * reference order (restyle brief h): page header → stat cards (via children)
 * → main content → approval-gate card → collapsed run history. The agent
 * header carries the v3.2 display name (localized) and the AGENT 0X · LAYER N
 * subtitle. Gate items are filtered to the agent that raised them; nothing
 * here changes backend agent code or the decision flow.
 */
export async function AgentPageView({ href, children }: { href: string; children?: ReactNode }) {
  const locale = await getLocaleServer()
  const t = translatorForLocale(locale)

  const agent = agentByHref(href)
  if (!agent) throw new Error(`unknown href: ${href}`)

  const [{ runs, source: runsSource }, { items, source: queueSource }] = await Promise.all([
    workflowRunsForPage(),
    approvalQueueForPage(),
  ])

  const agentRuns = runsForAgent(runs, agent.id)
  const agentGates = approvalsForAgent(items, agent.id)
  const agentName = t(agent.nameKey)
  const { content } = agentContentForPage()

  return (
    <main data-view={`agent-${agent.id}`} data-agent-id={agent.id}>
      <div className="section-header-wrap">
        <div className="section-header">
          <div className="section-num" aria-hidden="true">
            {t('pageHeader.agent.emoji')}
          </div>
          <h1 className="section-title">{agentName}</h1>
          <div className="section-sub">
            {t('pageHeader.agent.subtitle', { number: agent.number, layer: agent.layer })}
          </div>
        </div>
        <div className="section-divider" />
      </div>

      <AgentStatRow href={href} content={content} />

      {children}

      {agent.hasApprovalGate ? (
        <AgentApprovalGate initialItems={agentGates} runs={agentRuns} agentName={agentName} />
      ) : (
        <div className="gate-empty">{t('gate.empty')}</div>
      )}

      <RunHistoryPanel runs={agentRuns} />
      {runsSource === 'sample' || queueSource === 'sample' ? (
        <p className="source-note">{t('ui.sourceNote.sample')}</p>
      ) : null}
    </main>
  )
}

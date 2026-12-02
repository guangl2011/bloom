import Link from 'next/link'
import { AGENT_CATALOG } from '../../lib/agents'
import { workflowRunsForPage, approvalQueueForPage } from '../../lib/data'
import { getLocaleServer, translatorForLocale } from '../../lib/i18n'
import { PageHeader, AgentStatusRow } from '../../components/dashboard-ui'

// Live path: roster counts read the deployment database at request time.
export const dynamic = 'force-dynamic'

/**
 * Agents — the reference 3-column .agent-card grid (restyle brief g): 2px top
 * colour stripe per agent, 'AGENT 0X · LAYER N' label, name as the title,
 * role description, amber limit line, and a status row with a state dot.
 * The whole card links to the agent page — no 'open page →' link.
 */
export default async function AgentsPage() {
  const locale = await getLocaleServer()
  const t = translatorForLocale(locale)

  const [{ runs }, { items }] = await Promise.all([workflowRunsForPage(), approvalQueueForPage()])

  return (
    <main data-view="agents">
      <PageHeader emoji={t('pageHeader.agents.emoji')} title={t('agentsPage.title')} subtitle={t('agentsPage.lede')} />

      <div className="agent-grid">
        {AGENT_CATALOG.map((agent) => {
          const agentRuns = runs.filter((run) => run.agentId === agent.id)
          const pendingGates = items.filter(
            (item) => item.requestedBy === agent.id && item.status === 'pending',
          ).length
          const hasPendingGates = agent.hasApprovalGate && pendingGates > 0
          const dot = agentRuns.some((run) => run.status === 'running')
            ? 'running'
            : hasPendingGates || agentRuns.some((run) => run.status === 'retrying')
              ? 'queued'
              : 'idle'
          return (
            <Link
              key={agent.id}
              href={agent.href}
              className="agent-card"
              style={{ '--accent-color': agent.accentColor } as React.CSSProperties}
            >
              <div className="agent-num">
                {t('agents.card.label', { number: agent.number, layer: agent.layer })}
              </div>
              <div className="agent-name">{t(agent.nameKey)}</div>
              <div className="agent-role">{t(agent.missionKey)}</div>
              <div className="agent-limit">⚠ {t(agent.limitKey)}</div>
              <AgentStatusRow
                dot={dot}
                label={
                  agent.hasApprovalGate
                    ? `${agentRuns.length} ${t('runHistory.col.run')} · ${pendingGates} ${t('agentsPage.pendingGatesShort')}`
                    : `${agentRuns.length} ${t('runHistory.col.run')} · ${t('agentsPage.noGate')}`
                }
              />
            </Link>
          )
        })}
      </div>
    </main>
  )
}

import Link from 'next/link'
import { AGENT_CATALOG } from '../../lib/agents'
import { workflowRunsForPage, approvalQueueForPage } from '../../lib/data'
import { getLocaleServer, translatorForLocale } from '../../lib/i18n'

// Live path: roster counts read the deployment database at request time.
export const dynamic = 'force-dynamic'

export default async function AgentsPage() {
  const locale = await getLocaleServer()
  const t = translatorForLocale(locale)

  const [{ runs }, { items }] = await Promise.all([workflowRunsForPage(), approvalQueueForPage()])

  return (
    <main data-view="agents">
      <div className="page-header">
        <h2>{t('agentsPage.title')}</h2>
        <p className="lede">{t('agentsPage.lede')}</p>
      </div>

      <div className="tiles">
        {AGENT_CATALOG.map((agent) => {
          const agentRuns = runs.filter((run) => run.agentId === agent.id)
          const pendingGates = items.filter(
            (item) => item.requestedBy === agent.id && item.status === 'pending',
          ).length
          return (
            <div className="tile" key={agent.id}>
              <div className="label">{t('agentsPage.tile.agent', { number: agent.number, name: t(agent.nameKey) })}</div>
              <div className="value">
                <Link href={agent.href}>{t('agentsPage.openPage')}</Link>
              </div>
              <p className="lede">{t(agent.missionKey)}</p>
              <p className="source-note">
                {t(agentRuns.length === 1 ? 'agentsPage.runCount.one' : 'agentsPage.runCount.other', {
                  count: agentRuns.length,
                })}{' '}
                ·{' '}
                {agent.hasApprovalGate
                  ? t(
                      pendingGates === 1 ? 'agentsPage.gateCount.one' : 'agentsPage.gateCount.other',
                      { count: pendingGates },
                    )
                  : t('agentsPage.noGate')}
              </p>
            </div>
          )
        })}
      </div>
    </main>
  )
}

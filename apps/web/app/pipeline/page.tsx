import Link from 'next/link'
import { workflowRunsForPage, approvalQueueForPage } from '../../lib/data'
import { RunsView } from '../../components/RunsView'
import { ApprovalQueue } from '../../components/ApprovalQueue'
import { SectionCard, SourceNote } from '../../components/ui'
import { AGENT_CATALOG, agentDisplayName } from '../../lib/agents'
import { getLocaleServer, translatorForLocale } from '../../lib/i18n'

// Live path: pipeline state must read the deployment database at request time,
// not the fixture snapshot baked in at build time (live-stack validation).
export const dynamic = 'force-dynamic'

export default async function PipelinePage() {
  const locale = await getLocaleServer()
  const t = translatorForLocale(locale)

  const [{ runs, source: runsSource }, { items, source: queueSource }] = await Promise.all([
    workflowRunsForPage(),
    approvalQueueForPage(),
  ])

  const pending = items.filter((item) => item.status === 'pending')
  const attention = runs.filter((run) => run.status === 'failed' || run.status === 'retrying')

  return (
    <main data-view="pipeline">
      <div className="page-header">
        <h2>{t('pipeline.title')}</h2>
        <p className="lede">{t('pipeline.lede')}</p>
      </div>

      <div className="tiles">
        <div className="tile">
          <div className="label">{t('pipeline.tile.pendingGates')}</div>
          <div className="value">{pending.length}</div>
        </div>
        <div className="tile">
          <div className="label">{t('pipeline.tile.runsAttention')}</div>
          <div className="value">{attention.length}</div>
        </div>
        <div className="tile">
          <div className="label">{t('pipeline.tile.agentsWithGates')}</div>
          <div className="value">
            {[...new Set(pending.map((item) => agentDisplayName(item.requestedBy, locale)))].join(', ') || '—'}
          </div>
        </div>
      </div>

      <SectionCard title={t('runs.title')} subtitle={t('pipeline.runs.subtitle')}>
        <RunsView runs={runs} />
      </SectionCard>
      <SourceNote source={runsSource} />

      <SectionCard
        title={t('pipeline.queue.title', { count: pending.length })}
        subtitle={t('pipeline.queue.subtitle')}
      >
        <ApprovalQueue initialItems={items} />
      </SectionCard>
      <SourceNote source={queueSource} />

      <SectionCard title={t('pipeline.agents.title')} subtitle={t('pipeline.agents.subtitle')}>
        <ul>
          {AGENT_CATALOG.map((agent) => (
            <li key={agent.id}>
              <Link href={agent.href}>
                {agent.number} · {t(agent.nameKey)}
              </Link>
            </li>
          ))}
        </ul>
      </SectionCard>
    </main>
  )
}

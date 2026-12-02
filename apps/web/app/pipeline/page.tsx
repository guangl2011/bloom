import { workflowRunsForPage, approvalQueueForPage } from '../../lib/data'
import { ApprovalQueue } from '../../components/ApprovalQueue'
import { PageHeader, StatCard, RunHistoryPanel } from '../../components/dashboard-ui'
import { agentDisplayName } from '../../lib/agents'
import { getLocaleServer, translatorForLocale } from '../../lib/i18n'

// Live path: pipeline state must read the deployment database at request time,
// not the fixture snapshot baked in at build time (live-stack validation).
export const dynamic = 'force-dynamic'

/**
 * Pipeline — reference layout (restyle brief e/h): header → stat cards →
 * approval queue → collapsed run history at the bottom. The runs table no
 * longer sits mid-page; it lives in the 'Run history (N)' panel.
 */
export default async function PipelinePage() {
  const locale = await getLocaleServer()
  const t = translatorForLocale(locale)

  const [{ runs, source: runsSource }, { items, source: queueSource }] = await Promise.all([
    workflowRunsForPage(),
    approvalQueueForPage(),
  ])

  const pending = items.filter((item) => item.status === 'pending')
  const attention = runs.filter((run) => run.status === 'failed' || run.status === 'retrying')
  const agentsWithGates = [...new Set(pending.map((item) => agentDisplayName(item.requestedBy, locale)))]

  return (
    <main data-view="pipeline">
      <PageHeader
        emoji={t('pageHeader.pipeline.emoji')}
        title={t('pipeline.title')}
        subtitle={t('pageHeader.pipeline.subtitle')}
      />

      <div className="overview-row">
        <StatCard
          label={t('pipeline.tile.pendingGates')}
          value={pending.length}
          caption={t('pipeline.queue.subtitle')}
          captionTone="warn"
        />
        <StatCard
          label={t('pipeline.tile.runsAttention')}
          value={attention.length}
          caption={t('pipeline.runs.subtitle')}
          captionTone="info"
        />
        <StatCard
          label={t('pipeline.tile.agentsWithGates')}
          value={agentsWithGates.length > 0 ? agentsWithGates.join(', ') : '—'}
          caption={t('pipeline.agents.subtitle')}
          captionTone="info"
        />
      </div>

      <ApprovalQueue initialItems={items} />

      <RunHistoryPanel runs={runs} />
      {runsSource === 'sample' || queueSource === 'sample' ? (
        <p className="source-note">{t('ui.sourceNote.sample')}</p>
      ) : null}
    </main>
  )
}

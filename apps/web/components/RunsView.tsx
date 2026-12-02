'use client'

import type { WorkflowRunView } from '../lib/view-models'
import { formatDuration, formatTimestamp } from '../lib/view-models'
import { useLocale } from '../lib/i18n/LocaleProvider'
import { EmptyState, RunStatusBadge, SectionCard } from './ui'

/** Workflow runs history — every run traceable through its audit events. */
export function RunsView({ runs }: { runs: WorkflowRunView[] }) {
  const { t } = useLocale()
  if (runs.length === 0) {
    return <EmptyState>{t('runs.empty')}</EmptyState>
  }
  return (
    <SectionCard title={t('runs.title')} subtitle={t('runs.subtitle')}>
      <table className="data">
        <thead>
          <tr>
            <th>{t('runs.col.run')}</th>
            <th>{t('runs.col.workflow')}</th>
            <th>{t('runs.col.agent')}</th>
            <th>{t('runs.col.trigger')}</th>
            <th>{t('runs.col.status')}</th>
            <th>{t('runs.col.started')}</th>
            <th>{t('runs.col.duration')}</th>
            <th>{t('runs.col.retries')}</th>
            <th>{t('runs.col.audit')}</th>
          </tr>
        </thead>
        <tbody>
          {runs.map((run) => (
            <tr key={run.id}>
              <td className="mono">{run.id}</td>
              <td className="mono">{run.workflowId}</td>
              <td>{run.agentId}</td>
              <td>{run.trigger}</td>
              <td>
                <RunStatusBadge status={run.status} />
              </td>
              <td>{formatTimestamp(run.startedAt)}</td>
              <td>{formatDuration(run.durationMs)}</td>
              <td>{run.retries}</td>
              <td className="mono">
                {run.auditEvents.map((event) => (
                  <div key={event.id}>
                    {event.id} · {event.kind}
                    {event.detail ? ` — ${event.detail}` : ''}
                  </div>
                ))}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </SectionCard>
  )
}

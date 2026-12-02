'use client'

import type { ApprovalItemView } from '../lib/view-models'
import { formatTimestamp } from '../lib/view-models'
import { useLocale } from '../lib/i18n/LocaleProvider'
import { Badge, EmptyState, SectionCard } from './ui'
import { useApprovalQueue, submitDecisionToApi, type DecideApproval } from './useApprovalQueue'

/**
 * The approval console — where every hard gate (email_send, crm_write, …)
 * waits for a named human decision. Approve/reject posts through the approval
 * gateway; nothing executes without the recorded decision (spec locked
 * decision 10). Gate actions stay exactly Approve/Reject in both languages —
 * no Review action (spec D2).
 */
export function ApprovalQueue({
  initialItems,
  submitDecision = submitDecisionToApi,
}: {
  initialItems: ApprovalItemView[]
  submitDecision?: DecideApproval
}) {
  const { t } = useLocale()
  const { items, error, busyId, decide } = useApprovalQueue(initialItems, submitDecision)

  const pending = items.filter((item) => item.status === 'pending')
  const decided = items.filter((item) => item.status !== 'pending')

  return (
    <>
      {error ? (
        <div className="error-banner" role="alert">
          {t('approvals.errorBanner', { detail: error })}
        </div>
      ) : null}
      <SectionCard
        title={t('approvals.pending.title', { count: pending.length })}
        subtitle={t('approvals.pending.subtitle')}
      >
        {pending.length === 0 ? (
          <EmptyState>{t('approvals.pending.empty')}</EmptyState>
        ) : (
          <table className="data">
            <thead>
              <tr>
                <th>{t('approvals.col.action')}</th>
                <th>{t('approvals.col.reason')}</th>
                <th>{t('approvals.col.requestedBy')}</th>
                <th>{t('approvals.col.requestedAt')}</th>
                <th>{t('approvals.col.decision')}</th>
              </tr>
            </thead>
            <tbody>
              {pending.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Badge tone="danger">{item.action}</Badge>
                    {item.runId ? (
                      <div className="mono">{t('approvals.runLabel', { runId: item.runId })}</div>
                    ) : null}
                  </td>
                  <td>
                    {item.reason}
                    <div className="mono">{item.payloadSummary}</div>
                  </td>
                  <td>{item.requestedBy}</td>
                  <td>{formatTimestamp(item.requestedAt)}</td>
                  <td>
                    <div className="queue-actions">
                      <button
                        type="button"
                        className="approve"
                        disabled={busyId === item.id}
                        onClick={() => void decide({ id: item.id, approved: true })}
                      >
                        {busyId === item.id ? t('approvals.action.recording') : t('approvals.action.approve')}
                      </button>
                      <button
                        type="button"
                        className="reject"
                        disabled={busyId === item.id}
                        onClick={() => void decide({ id: item.id, approved: false })}
                      >
                        {t('approvals.action.reject')}
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </SectionCard>
      {decided.length > 0 ? (
        <SectionCard title={t('approvals.recent.title')} subtitle={t('approvals.recent.subtitle')}>
          <table className="data">
            <thead>
              <tr>
                <th>{t('approvals.col.action')}</th>
                <th>{t('approvals.col.reason')}</th>
                <th>{t('approvals.col.decision')}</th>
                <th>{t('approvals.col.approver')}</th>
                <th>{t('approvals.col.decidedAt')}</th>
                <th>{t('approvals.col.note')}</th>
              </tr>
            </thead>
            <tbody>
              {decided.map((item) => (
                <tr key={item.id}>
                  <td>
                    <Badge tone="neutral">{item.action}</Badge>
                  </td>
                  <td>{item.reason}</td>
                  <td>
                    <Badge tone={item.status === 'approved' ? 'ok' : 'warn'}>{item.status}</Badge>
                  </td>
                  <td>{item.decidedBy ?? '—'}</td>
                  <td>{item.decidedAt ? formatTimestamp(item.decidedAt) : '—'}</td>
                  <td>{item.note ?? '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </SectionCard>
      ) : null}
    </>
  )
}

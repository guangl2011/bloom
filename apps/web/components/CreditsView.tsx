'use client'

import type { CreditsView as CreditsViewModel } from '../lib/view-models'
import { formatCredits, formatTimestamp } from '../lib/view-models'
import { formatPeriodLabel } from '../lib/i18n/formatters'
import { useLocale } from '../lib/i18n/LocaleProvider'
import { Badge, EmptyState, SectionCard } from './ui'

/** Credit balance + usage breakdown — internal cost accounting, never customer-facing. */
export function CreditsView({ credits }: { credits: CreditsViewModel }) {
  const { t, locale } = useLocale()
  if (credits.breakdown.length === 0) {
    return <EmptyState>{t('credits.empty')}</EmptyState>
  }
  return (
    <>
      <div className="overview-row">
        <div className="kpi-card">
          <div className="kpi-label">{t('credits.balance')}</div>
          <div className="kpi-value">{t('credits.balanceValue', { value: formatCredits(credits.balanceCredits) })}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{t('credits.period')}</div>
          <div className="kpi-value kpi-value--small">{formatPeriodLabel(new Date(credits.periodStart), locale)}</div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{t('credits.workspace')}</div>
          <div className="kpi-value kpi-value--small mono">{credits.workspaceId}</div>
        </div>
      </div>
      <SectionCard title={t('credits.usage.title')} subtitle={t('credits.usage.subtitle')}>
        <table className="data">
          <thead>
            <tr>
              <th>{t('credits.col.tool')}</th>
              <th>{t('credits.col.model')}</th>
              <th>{t('credits.col.calls')}</th>
              <th>{t('credits.col.units')}</th>
              <th>{t('credits.col.cost')}</th>
            </tr>
          </thead>
          <tbody>
            {credits.breakdown.map((row) => (
              <tr key={`${row.tool}:${row.model}`}>
                <td className="mono">{row.tool}</td>
                <td className="mono">{row.model}</td>
                <td>{row.calls}</td>
                <td>{row.units}</td>
                <td>{formatCredits(row.costCredits)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </SectionCard>
      <SectionCard title={t('credits.transactions.title')} subtitle={t('credits.transactions.subtitle')}>
        <table className="data">
          <thead>
            <tr>
              <th>{t('credits.col.when')}</th>
              <th>{t('credits.col.kind')}</th>
              <th>{t('credits.col.delta')}</th>
              <th>{t('credits.col.note')}</th>
            </tr>
          </thead>
          <tbody>
            {credits.transactions.map((tx) => (
              <tr key={tx.id}>
                <td>{formatTimestamp(tx.createdAt)}</td>
                <td>
                  <Badge tone={tx.kind === 'usage' ? 'neutral' : 'info'}>{tx.kind}</Badge>
                </td>
                <td>{formatCredits(tx.deltaCredits)}</td>
                <td>{tx.note ?? '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </SectionCard>
    </>
  )
}

'use client'

import type { LeadQualityView as LeadQualityViewModel } from '../lib/view-models'
import { formatTimestamp } from '../lib/view-models'
import { useLocale } from '../lib/i18n/LocaleProvider'
import { Badge, EmptyState, SectionCard } from './ui'

function poolFillPercent(view: LeadQualityViewModel): number {
  if (view.monthlyQuota <= 0) return 0
  return Math.min(100, Math.round((view.poolSize / view.monthlyQuota) * 100))
}

/** Lead quality snapshot — internal_v1 scores with scan-engine attribution. */
export function LeadsView({ leads }: { leads: LeadQualityViewModel }) {
  const { t } = useLocale()
  if (leads.poolSize === 0) {
    return <EmptyState>{t('leads.empty')}</EmptyState>
  }
  const accuracy = leads.aTierAccuracy
  const accuracyMissing = accuracy === null
  const accuracyOk = accuracy !== null && accuracy >= leads.aTierAccuracyTarget
  return (
    <>
      <div className="overview-row">
        <div className="kpi-card">
          <div className="kpi-label">{t('leads.poolQuota')}</div>
          <div className="kpi-value">
            {leads.poolSize} / {leads.monthlyQuota}
          </div>
          <div className="meter" role="progressbar" aria-valuenow={leads.poolSize} aria-valuemin={0} aria-valuemax={leads.monthlyQuota}>
            <div className="meter__fill" style={{ width: `${poolFillPercent(leads)}%` }} />
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{t('leads.accuracy', { target: Math.round(leads.aTierAccuracyTarget * 100) })}</div>
          <div className="kpi-value kpi-value--small">
            {accuracyMissing ? t('leads.noData') : `${Math.round(accuracy * 100)}%`}{' '}
            {accuracyMissing ? (
              <Badge tone="warn">{t('leads.badge.unverified')}</Badge>
            ) : accuracyOk ? (
              <Badge tone="ok">{t('leads.badge.meetsTarget')}</Badge>
            ) : (
              <Badge tone="danger">{t('leads.badge.belowTarget')}</Badge>
            )}
          </div>
        </div>
        <div className="kpi-card">
          <div className="kpi-label">{t('leads.scoringModel')}</div>
          <div className="kpi-value kpi-value--small mono">{leads.scoringModel}</div>
        </div>
      </div>
      <SectionCard
        title={t('leads.tiers.title')}
        subtitle={t('leads.tiers.subtitle', { scoredAt: formatTimestamp(leads.scoredAt) })}
      >
        <table className="data">
          <thead>
            <tr>
              <th>{t('leads.col.tier')}</th>
              <th>{t('leads.col.leads')}</th>
            </tr>
          </thead>
          <tbody>
            {(['A', 'B', 'C'] as const).map((tier) => (
              <tr key={tier}>
                <td>
                  <Badge tone={tier === 'A' ? 'ok' : tier === 'B' ? 'info' : 'neutral'}>{tier}</Badge>
                </td>
                <td>{leads.tierCounts[tier]}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </SectionCard>
      <SectionCard title={t('leads.engines.title')} subtitle={t('leads.engines.subtitle')}>
        <table className="data">
          <thead>
            <tr>
              <th>{t('leads.col.engine')}</th>
              <th>{t('leads.col.signals')}</th>
              <th>{t('leads.col.leads')}</th>
            </tr>
          </thead>
          <tbody>
            {leads.engineAttribution.map((row) => (
              <tr key={row.engine}>
                <td className="mono">{row.engine}</td>
                <td>{row.signals}</td>
                <td>{row.leads}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </SectionCard>
    </>
  )
}

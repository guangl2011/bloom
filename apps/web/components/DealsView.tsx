'use client'

import type { DealView } from '../lib/agent-content'
import { useLocale } from '../lib/i18n/LocaleProvider'
import { EmptyState, SectionCard } from './ui'

/**
 * Conversion page body (restyle brief h): the Deals table with the mono
 * source-signal chip column. Stage changes stay approval-queued CRM writes —
 * this view renders them, the approval card decides them.
 */
export function DealsView({ deals }: { deals: DealView[] }) {
  const { t } = useLocale()

  return (
    <SectionCard title={t('conversionPage.deals.title')} subtitle={t('conversionPage.deals.subtitle')}>
      {deals.length === 0 ? (
        <EmptyState>{t('conversionPage.deals.empty')}</EmptyState>
      ) : (
        <table className="data">
          <thead>
            <tr>
              <th>{t('conversionPage.deals.col.company')}</th>
              <th>{t('conversionPage.deals.col.stage')}</th>
              <th>{t('conversionPage.deals.col.value')}</th>
              <th>{t('conversionPage.deals.col.source')}</th>
            </tr>
          </thead>
          <tbody>
            {deals.map((deal) => (
              <tr key={deal.id}>
                <td>{deal.company}</td>
                <td>{deal.stage}</td>
                <td>${(deal.mrrUsd / 1000).toFixed(1)}K</td>
                <td>
                  <span className="signal-ref">{deal.sourceSignal}</span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </SectionCard>
  )
}

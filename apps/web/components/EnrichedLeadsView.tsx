'use client'

import type { EnrichedLeadView } from '../lib/agent-content'
import { useLocale } from '../lib/i18n/LocaleProvider'
import { Badge, EmptyState, SectionCard } from './ui'

/**
 * Lead page body (restyle brief h): the Enriched Leads table — contact, role,
 * company, fit — with the fit column coloured (green high, amber medium).
 */
export function EnrichedLeadsView({ leads }: { leads: EnrichedLeadView[] }) {
  const { t } = useLocale()

  return (
    <SectionCard title={t('leadPage.enriched.title')} subtitle={t('leadPage.enriched.subtitle')}>
      {leads.length === 0 ? (
        <EmptyState>{t('leadPage.enriched.empty')}</EmptyState>
      ) : (
        <table className="data">
          <thead>
            <tr>
              <th>{t('leadPage.enriched.col.contact')}</th>
              <th>{t('leadPage.enriched.col.role')}</th>
              <th>{t('leadPage.enriched.col.company')}</th>
              <th>{t('leadPage.enriched.col.fit')}</th>
            </tr>
          </thead>
          <tbody>
            {leads.map((lead) => (
              <tr key={lead.id}>
                <td>{lead.contact}</td>
                <td>{lead.role}</td>
                <td>{lead.company}</td>
                <td>
                  <Badge tone={lead.fit === 'high' ? 'ok' : lead.fit === 'medium' ? 'warn' : 'neutral'}>
                    {t(`leadPage.enriched.fit.${lead.fit}` as const)}
                  </Badge>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </SectionCard>
  )
}

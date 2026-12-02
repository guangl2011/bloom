'use client'

import type { DiscoveredCompanyView } from '../lib/agent-content'
import { useLocale } from '../lib/i18n/LocaleProvider'
import { EmptyState, SectionCard } from './ui'

/** ICP score colour: green ≥ 80, amber ≥ 70, muted below (reference table). */
export function icpScoreTone(score: number): 'green' | 'amber' | 'muted' {
  if (score >= 80) return 'green'
  if (score >= 70) return 'amber'
  return 'muted'
}

/**
 * ICP Discovery page body (restyle brief h): the ICP Configuration table and
 * the Discovered Companies table with coloured ICP scores.
 */
export function IcpDiscoveryView({ companies }: { companies: DiscoveredCompanyView[] }) {
  const { t } = useLocale()

  return (
    <div className="page-grid-2">
      <SectionCard title={t('icpPage.config.title')} subtitle={t('icpPage.config.subtitle')}>
        <table className="data">
          <thead>
            <tr>
              <th>{t('icpPage.config.col.criterion')}</th>
              <th>{t('icpPage.config.col.value')}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t('icpPage.config.row.industries')}</td>
              <td>SaaS, Fintech, B2B Software</td>
            </tr>
            <tr>
              <td>{t('icpPage.config.row.employeeRange')}</td>
              <td>50–500</td>
            </tr>
            <tr>
              <td>{t('icpPage.config.row.geo')}</td>
              <td>US, UK, CA</td>
            </tr>
            <tr>
              <td>{t('icpPage.config.row.targetRoles')}</td>
              <td>{t('icpPage.config.row.targetRolesValue')}</td>
            </tr>
            <tr>
              <td>{t('icpPage.config.row.intentTrigger')}</td>
              <td>{t('icpPage.config.row.intentTriggerValue')}</td>
            </tr>
            <tr>
              <td>{t('icpPage.config.row.enrichmentThreshold')}</td>
              <td>{t('icpPage.config.row.enrichmentThresholdValue')}</td>
            </tr>
          </tbody>
        </table>
      </SectionCard>

      <SectionCard title={t('icpPage.companies.title')} subtitle={t('icpPage.companies.subtitle')}>
        {companies.length === 0 ? (
          <EmptyState>{t('icpPage.companies.empty')}</EmptyState>
        ) : (
          <table className="data">
            <thead>
              <tr>
                <th>{t('icpPage.companies.col.company')}</th>
                <th>{t('icpPage.companies.col.industry')}</th>
                <th>{t('icpPage.companies.col.size')}</th>
                <th>{t('icpPage.companies.col.score')}</th>
              </tr>
            </thead>
            <tbody>
              {companies.map((company) => {
                const tone = icpScoreTone(company.icpScore)
                return (
                  <tr key={company.id}>
                    <td>{company.company}</td>
                    <td>{company.industry}</td>
                    <td>{company.size}</td>
                    <td className={`icp-score icp-score--${tone}`}>{company.icpScore}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        )}
      </SectionCard>
    </div>
  )
}

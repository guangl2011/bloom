'use client'

import type { AdAccountView, CampaignDraftView } from '../lib/agent-content'
import { useLocale } from '../lib/i18n/LocaleProvider'
import { EmptyState, SectionCard } from './ui'

/**
 * Ad page body (restyle brief h): the Draft Campaigns table and the connected
 * ad accounts as chips. Read-only in v1.0 — no spend, no campaign changes.
 */
export function AdCampaignsView({
  campaigns,
  accounts,
}: {
  campaigns: CampaignDraftView[]
  accounts: AdAccountView[]
}) {
  const { t } = useLocale()

  return (
    <div className="page-grid-2">
      <SectionCard title={t('adPage.campaigns.title')} subtitle={t('adPage.campaigns.subtitle')}>
        {campaigns.length === 0 ? (
          <EmptyState>{t('adPage.campaigns.empty')}</EmptyState>
        ) : (
          <table className="data">
            <thead>
              <tr>
                <th>{t('adPage.campaigns.col.campaign')}</th>
                <th>{t('adPage.campaigns.col.channel')}</th>
                <th>{t('adPage.campaigns.col.audience')}</th>
                <th>{t('adPage.campaigns.col.budget')}</th>
              </tr>
            </thead>
            <tbody>
              {campaigns.map((campaign) => (
                <tr key={campaign.id}>
                  <td>{campaign.campaign}</td>
                  <td>{campaign.channel}</td>
                  <td>{campaign.audience}</td>
                  <td>${campaign.dailyBudgetUsd}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </SectionCard>

      <SectionCard title={t('adPage.accounts.title')} subtitle={t('adPage.accounts.subtitle')}>
        <div className="integrations-row">
          {accounts.map((account) => (
            <div key={account.name} className="integration-chip">
              <div className="int-dot" style={{ background: account.dotColor }} />
              {account.name}
            </div>
          ))}
        </div>
      </SectionCard>
    </div>
  )
}

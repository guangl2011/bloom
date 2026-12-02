import { SectionCard } from '../../../components/ui'
import { getLocaleServer, translatorForLocale } from '../../../lib/i18n'

export default async function IntegrationsPage() {
  const t = translatorForLocale(await getLocaleServer())
  return (
    <main data-view="settings-integrations">
      <div className="page-header">
        <h2>{t('integrations.title')}</h2>
        <p className="lede">{t('integrations.lede')}</p>
      </div>
      <SectionCard
        title={t('integrations.accounts.title')}
        subtitle={t('integrations.accounts.subtitle')}
      >
        <table className="data">
          <thead>
            <tr>
              <th>{t('integrations.col.integration')}</th>
              <th>{t('integrations.col.usedBy')}</th>
              <th>{t('integrations.col.access')}</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td>{t('integrations.row.crm')}</td>
              <td>{t('integrations.row.crmUsage')}</td>
              <td>{t('integrations.row.crmAccess')}</td>
            </tr>
            <tr>
              <td>{t('integrations.row.email')}</td>
              <td>{t('integrations.row.emailUsage')}</td>
              <td>{t('integrations.row.emailAccess')}</td>
            </tr>
            <tr>
              <td>{t('integrations.row.googleAds')}</td>
              <td>{t('integrations.row.adsUsage')}</td>
              <td>{t('integrations.row.adsAccess')}</td>
            </tr>
            <tr>
              <td>{t('integrations.row.linkedinAds')}</td>
              <td>{t('integrations.row.adsUsage')}</td>
              <td>{t('integrations.row.adsAccess')}</td>
            </tr>
          </tbody>
        </table>
        <p className="lede">{t('integrations.footer')}</p>
      </SectionCard>
    </main>
  )
}

import Link from 'next/link'
import { SectionCard } from '../../../components/ui'
import { getLocaleServer, translatorForLocale } from '../../../lib/i18n'

export default async function IcpConfigPage() {
  const t = translatorForLocale(await getLocaleServer())
  return (
    <main data-view="settings-icp-config">
      <div className="page-header">
        <h2>{t('icpConfig.title')}</h2>
        <p className="lede">{t('icpConfig.lede')}</p>
      </div>
      <SectionCard title={t('icpConfig.sheet.title')} subtitle={t('icpConfig.sheet.subtitle')}>
        <p>{t('icpConfig.body')}</p>
        <p className="lede">
          {t('icpConfig.footer')} <Link href="/lead">{t('icpConfig.relatedLead')}</Link> ·{' '}
          <Link href="/icp-discovery">{t('icpConfig.relatedIcp')}</Link>
        </p>
      </SectionCard>
    </main>
  )
}

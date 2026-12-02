import { creditsForPage } from '../../../lib/data'
import { CreditsView } from '../../../components/CreditsView'
import { SourceNote } from '../../../components/ui'
import { getLocaleServer, translatorForLocale } from '../../../lib/i18n'

// Live path: the ledger view must read the deployment database at request
// time, not the fixture snapshot baked in at build time (live-stack validation).
export const dynamic = 'force-dynamic'

export default async function CreditsPage() {
  const t = translatorForLocale(await getLocaleServer())
  const { credits, source } = await creditsForPage()
  return (
    <main data-view="settings-credits">
      <div className="page-header">
        <h2>{t('creditsPage.title')}</h2>
        <p className="lede">{t('creditsPage.lede')}</p>
      </div>
      <SourceNote source={source} />
      <CreditsView credits={credits} />
    </main>
  )
}

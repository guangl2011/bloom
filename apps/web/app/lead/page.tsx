import { agentContentForPage, leadsForPage } from '../../lib/data'
import { EnrichedLeadsView } from '../../components/EnrichedLeadsView'
import { LeadsView } from '../../components/LeadsView'
import { AgentPageView } from '../../components/AgentPageView'
import { SectionCard, SourceNote } from '../../components/ui'
import { getLocaleServer, translatorForLocale } from '../../lib/i18n'

// Live path: the lead pool must read the deployment database at request time.
export const dynamic = 'force-dynamic'

export default async function LeadPage() {
  const t = translatorForLocale(await getLocaleServer())
  const { leads, source } = await leadsForPage()
  const { content } = agentContentForPage()
  return (
    <AgentPageView href="/lead">
      <SectionCard title={t('leadPage.pool.title')} subtitle={t('leadPage.pool.subtitle')}>
        <LeadsView leads={leads} />
      </SectionCard>
      <SourceNote source={source} />
      <EnrichedLeadsView leads={content.enrichedLeads ?? []} />
    </AgentPageView>
  )
}

import { leadsForPage } from '../../lib/data'
import { LeadsView } from '../../components/LeadsView'
import { AgentPageView } from '../../components/AgentPageView'
import { SectionCard, SourceNote } from '../../components/ui'

// Live path: the lead pool must read the deployment database at request time.
export const dynamic = 'force-dynamic'

export default async function LeadPage() {
  const { leads, source } = await leadsForPage()
  return (
    <AgentPageView href="/lead">
      <SectionCard title="Lead pool" subtitle="internal_v1 scoring · quota and tier quality">
        <LeadsView leads={leads} />
      </SectionCard>
      <SourceNote source={source} />
    </AgentPageView>
  )
}

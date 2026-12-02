import { agentContentForPage } from '../../lib/data'
import { AdCampaignsView } from '../../components/AdCampaignsView'
import { AgentPageView } from '../../components/AgentPageView'

export const dynamic = 'force-dynamic'

export default function AdPage() {
  const { content } = agentContentForPage()
  return (
    <AgentPageView href="/ad">
      <AdCampaignsView campaigns={content.campaigns ?? []} accounts={content.adAccounts ?? []} />
    </AgentPageView>
  )
}

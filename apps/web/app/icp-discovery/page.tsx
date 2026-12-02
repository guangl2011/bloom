import { agentContentForPage } from '../../lib/data'
import { IcpDiscoveryView } from '../../components/IcpDiscoveryView'
import { AgentPageView } from '../../components/AgentPageView'

export const dynamic = 'force-dynamic'

export default function IcpDiscoveryPage() {
  const { content } = agentContentForPage()
  return (
    <AgentPageView href="/icp-discovery">
      <IcpDiscoveryView companies={content.companies ?? []} />
    </AgentPageView>
  )
}

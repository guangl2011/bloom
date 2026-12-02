import { agentContentForPage } from '../../lib/data'
import { DealsView } from '../../components/DealsView'
import { AgentPageView } from '../../components/AgentPageView'

export const dynamic = 'force-dynamic'

export default function ConversionPage() {
  const { content } = agentContentForPage()
  return (
    <AgentPageView href="/conversion">
      <DealsView deals={content.deals ?? []} />
    </AgentPageView>
  )
}

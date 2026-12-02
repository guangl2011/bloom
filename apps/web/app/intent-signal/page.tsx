import { agentContentForPage } from '../../lib/data'
import { IntentSignalView } from '../../components/IntentSignalView'
import { AgentPageView } from '../../components/AgentPageView'

export const dynamic = 'force-dynamic'

export default function IntentSignalPage() {
  const { content } = agentContentForPage()
  return (
    <AgentPageView href="/intent-signal">
      <IntentSignalView signals={content.signals ?? []} />
    </AgentPageView>
  )
}

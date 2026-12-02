import { agentContentForPage } from '../../lib/data'
import { OutreachView } from '../../components/OutreachView'
import { AgentPageView } from '../../components/AgentPageView'

export const dynamic = 'force-dynamic'

export default function OutreachPage() {
  const { content } = agentContentForPage()
  return (
    <AgentPageView href="/outreach">
      <OutreachView draft={content.draft!} stats={content.sequenceStats ?? []} />
    </AgentPageView>
  )
}

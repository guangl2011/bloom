import Link from 'next/link'
import { AGENT_CATALOG } from '../../lib/agents'
import { workflowRunsForPage, approvalQueueForPage } from '../../lib/data'

// Live path: roster counts read the deployment database at request time.
export const dynamic = 'force-dynamic'

export default async function AgentsPage() {
  const [{ runs }, { items }] = await Promise.all([workflowRunsForPage(), approvalQueueForPage()])

  return (
    <main data-view="agents">
      <div className="page-header">
        <h2>Agents</h2>
        <p className="lede">the six-agent Revenue Workforce — package-driven activation, v3.2 display names</p>
      </div>

      <div className="tiles">
        {AGENT_CATALOG.map((agent) => {
          const agentRuns = runs.filter((run) => run.agentId === agent.id)
          const pendingGates = items.filter(
            (item) => item.requestedBy === agent.id && item.status === 'pending',
          ).length
          return (
            <div className="tile" key={agent.id}>
              <div className="label">
                Agent {agent.number} · {agent.name}
              </div>
              <div className="value">
                <Link href={agent.href}>open page →</Link>
              </div>
              <p className="lede">{agent.mission}</p>
              <p className="source-note">
                {agentRuns.length} run{agentRuns.length === 1 ? '' : 's'} ·{' '}
                {agent.hasApprovalGate ? `${pendingGates} pending gate action${pendingGates === 1 ? '' : 's'}` : 'no approval gate'}
              </p>
            </div>
          )
        })}
      </div>
    </main>
  )
}

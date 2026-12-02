import Link from 'next/link'
import { workflowRunsForPage, approvalQueueForPage } from '../../lib/data'
import { RunsView } from '../../components/RunsView'
import { ApprovalQueue } from '../../components/ApprovalQueue'
import { SectionCard, SourceNote } from '../../components/ui'
import { AGENT_CATALOG, agentDisplayName } from '../../lib/agents'

// Live path: pipeline state must read the deployment database at request time,
// not the fixture snapshot baked in at build time (live-stack validation).
export const dynamic = 'force-dynamic'

export default async function PipelinePage() {
  const [{ runs, source: runsSource }, { items, source: queueSource }] = await Promise.all([
    workflowRunsForPage(),
    approvalQueueForPage(),
  ])

  const pending = items.filter((item) => item.status === 'pending')
  const attention = runs.filter((run) => run.status === 'failed' || run.status === 'retrying')

  return (
    <main data-view="pipeline">
      <div className="page-header">
        <h2>Pipeline</h2>
        <p className="lede">runs, gate actions and agents needing attention — the weekly production loop</p>
      </div>

      <div className="tiles">
        <div className="tile">
          <div className="label">Pending gate actions</div>
          <div className="value">{pending.length}</div>
        </div>
        <div className="tile">
          <div className="label">Runs needing attention</div>
          <div className="value">{attention.length}</div>
        </div>
        <div className="tile">
          <div className="label">Agents with pending gates</div>
          <div className="value">
            {[...new Set(pending.map((item) => agentDisplayName(item.requestedBy)))].join(', ') || '—'}
          </div>
        </div>
      </div>

      <SectionCard
        title="Workflow runs"
        subtitle="status · history · retries — every run traceable through audit events"
      >
        <RunsView runs={runs} />
      </SectionCard>
      <SourceNote source={runsSource} />

      <SectionCard
        title={`Approval queue (${pending.length} pending)`}
        subtitle="P0 gates — every decision lands in the audit trail; per-agent gates also live on each agent page"
      >
        <ApprovalQueue initialItems={items} />
      </SectionCard>
      <SourceNote source={queueSource} />

      <SectionCard title="Agents" subtitle="one page per agent in the Revenue Workforce">
        <ul>
          {AGENT_CATALOG.map((agent) => (
            <li key={agent.id}>
              <Link href={agent.href}>
                {agent.number} · {agent.name}
              </Link>
            </li>
          ))}
        </ul>
      </SectionCard>
    </main>
  )
}

import Link from 'next/link'
import { loadCredits, loadApprovalQueue, loadLeadQuality, loadWorkflowRuns } from '../lib/data'
import { AGENT_CATALOG, agentDisplayName } from '../lib/agents'
import { formatCredits } from '../lib/view-models'

/**
 * Overview — the ops surfaces at a glance, mapped into the v3.2 IA: tiles link
 * into the sidebar destinations (Pipeline, agent pages, Settings → Credits &
 * Billing) and the agent roster renders the v3.2 display names from the
 * UI-layer catalog. Data comes through the dashboard seam (fixture path until
 * D3b/D3f wire their services).
 */
export default function OverviewPage() {
  const { runs } = loadWorkflowRuns()
  const { items: approvals } = loadApprovalQueue([])
  const { credits } = loadCredits()
  const { leads } = loadLeadQuality()

  const pendingApprovals = approvals.filter((item) => item.status === 'pending').length
  const failedRuns = runs.filter((run) => run.status === 'failed' || run.status === 'retrying').length

  return (
    <main data-view="overview">
      <div className="page-header">
        <h2>Overview</h2>
        <p className="lede">Reference deployment · Lead Generation Pro · v1.0 single-tenant, internal use</p>
      </div>
      <div className="tiles">
        <div className="tile">
          <div className="label">Pending approvals</div>
          <div className="value">
            {pendingApprovals} · <Link href="/pipeline">pipeline</Link>
          </div>
        </div>
        <div className="tile">
          <div className="label">Credit balance</div>
          <div className="value">
            {formatCredits(credits.balanceCredits)} ·{' '}
            <Link href="/settings/credits">credits &amp; billing</Link>
          </div>
        </div>
        <div className="tile">
          <div className="label">Lead pool / quota</div>
          <div className="value">
            {leads.poolSize} / {leads.monthlyQuota} · <Link href="/lead">Lead agent</Link>
          </div>
        </div>
        <div className="tile">
          <div className="label">Runs needing attention</div>
          <div className="value">
            {failedRuns} · <Link href="/pipeline">pipeline</Link>
          </div>
        </div>
      </div>
      <section className="card">
        <header>
          <h3>Agent roster</h3>
          <span className="subtitle">
            package-driven activation — agents exist only if the service package bought them ·{' '}
            <Link href="/agents">roster detail</Link>
          </span>
        </header>
        <ul>
          {AGENT_CATALOG.map((agent) => (
            <li key={agent.id}>
              <strong>
                <Link href={agent.href}>{agent.name}</Link>
              </strong>{' '}
              — {agent.mission.split(';')[0]}
              {runs.some((run) => run.agentId === agent.id)
                ? null
                : ' (no runs recorded yet)'}
            </li>
          ))}
        </ul>
        <p className="lede">
          Display names follow spec v3.2 — e.g. Agent 01 renders as {agentDisplayName('revenue-intelligence')}
          {' '}and Agent 02 as {agentDisplayName('icp')}. Health endpoint: <code>/health</code>
        </p>
      </section>
    </main>
  )
}

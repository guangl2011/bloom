import Link from 'next/link'
import { loadCredits, loadApprovalQueue, loadLeadQuality, loadWorkflowRuns } from '../lib/data'
import { AGENT_CATALOG } from '../lib/agents'
import { getLocaleServer, translatorForLocale } from '../lib/i18n'
import { PageHeader, StatCard, AgentStatusRow } from '../components/dashboard-ui'
import { formatCredits } from '../lib/view-models'

/**
 * Overview — the reference-design landing page (restyle brief f): hero spec
 * block, four clickable stat cards, and the six-agent roster in the
 * Agents-page card style. Tiles link into the sidebar destinations; data
 * comes through the dashboard seam (fixture path until D3b/D3f wire their
 * services). Developer-facing notes (display-names note, health endpoint)
 * were removed with the restyle.
 */
export default async function OverviewPage() {
  const locale = await getLocaleServer()
  const t = translatorForLocale(locale)

  const { runs } = loadWorkflowRuns()
  const { items: approvals } = loadApprovalQueue([])
  const { credits } = loadCredits()
  const { leads } = loadLeadQuality()

  const pendingApprovals = approvals.filter((item) => item.status === 'pending').length
  const failedRuns = runs.filter((run) => run.status === 'failed' || run.status === 'retrying').length

  return (
    <main data-view="overview">
      <PageHeader
        emoji={t('pageHeader.overview.emoji')}
        title={t('overview.title')}
        subtitle={t('pageHeader.overview.subtitle')}
      />

      <section className="hero-spec">
        <div className="hero-title">{t('overview.hero.title')}</div>
        <div className="hero-sub">{t('overview.hero.subtitle')}</div>
        <div className="hero-meta-row">
          <div className="hero-meta-item">
            <div className="hero-meta-label">{t('overview.hero.meta.package')}</div>
            <div className="hero-meta-val">
              <strong>{t('overview.hero.meta.packageValue')}</strong>
            </div>
          </div>
          <div className="hero-meta-item">
            <div className="hero-meta-label">{t('overview.hero.meta.deployment')}</div>
            <div className="hero-meta-val">{t('overview.hero.meta.deploymentValue')}</div>
          </div>
          <div className="hero-meta-item">
            <div className="hero-meta-label">{t('overview.hero.meta.agents')}</div>
            <div className="hero-meta-val">
              <strong>6</strong> {t('overview.hero.meta.agentsValue')}
            </div>
          </div>
        </div>
      </section>

      <div className="overview-row">
        <StatCard
          label={t('overview.tile.pendingApprovals')}
          value={pendingApprovals}
          caption={t('overview.tile.pendingApprovalsCaption')}
          captionTone="info"
          href="/pipeline"
        />
        <StatCard
          label={t('overview.tile.creditBalance')}
          value={formatCredits(credits.balanceCredits)}
          caption={t('overview.tile.creditBalanceCaption')}
          captionTone="info"
          href="/settings/credits"
        />
        <StatCard
          label={t('overview.tile.leadPool')}
          value={`${leads.poolSize} / ${leads.monthlyQuota}`}
          caption={t('overview.tile.leadPoolCaption')}
          captionTone="up"
          href="/lead"
        />
        <StatCard
          label={t('overview.tile.runsAttention')}
          value={failedRuns}
          caption={t('overview.tile.runsAttentionCaption')}
          captionTone="warn"
          href="/pipeline"
        />
      </div>

      <div className="section-header">
        <div className="section-title">{t('overview.roster.title')}</div>
        <div className="section-sub">{t('overview.roster.subtitle')}</div>
      </div>
      <div className="agent-grid">
        {AGENT_CATALOG.map((agent) => {
          const agentRuns = runs.filter((run) => run.agentId === agent.id)
          const pendingGates = approvals.filter(
            (item) => item.requestedBy === agent.id && item.status === 'pending',
          ).length
          const hasPendingGates = agent.hasApprovalGate && pendingGates > 0
          const dot = agentRuns.some((run) => run.status === 'running')
            ? 'running'
            : hasPendingGates || agentRuns.some((run) => run.status === 'retrying')
              ? 'queued'
              : 'idle'
          return (
            <Link
              key={agent.id}
              href={agent.href}
              className="agent-card"
              style={{ '--accent-color': agent.accentColor } as React.CSSProperties}
            >
              <div className="agent-num">
                {t('agents.card.label', { number: agent.number, layer: agent.layer })}
              </div>
              <div className="agent-name">{t(agent.nameKey)}</div>
              <div className="agent-role">{t(agent.missionKey)}</div>
              <div className="agent-limit">⚠ {t(agent.limitKey)}</div>
              <AgentStatusRow
                dot={dot}
                label={`${agentRuns.length} ${t('runHistory.col.run')} · ${pendingGates} ${t('approvals.col.decision')}`}
              />
            </Link>
          )
        })}
      </div>
    </main>
  )
}

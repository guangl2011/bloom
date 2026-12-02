import Link from 'next/link'
import { loadCredits, loadApprovalQueue, loadLeadQuality, loadWorkflowRuns } from '../lib/data'
import { AGENT_CATALOG, agentDisplayName } from '../lib/agents'
import { getLocaleServer, translatorForLocale } from '../lib/i18n'
import { formatCredits } from '../lib/view-models'

/**
 * Overview — the ops surfaces at a glance, mapped into the v3.2 IA: tiles link
 * into the sidebar destinations (Pipeline, agent pages, Settings → Credits &
 * Billing) and the agent roster renders the v3.2 display names from the
 * UI-layer catalog. Data comes through the dashboard seam (fixture path until
 * D3b/D3f wire their services).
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
      <div className="page-header">
        <h2>{t('overview.title')}</h2>
        <p className="lede">{t('overview.lede')}</p>
      </div>
      <div className="tiles">
        <div className="tile">
          <div className="label">{t('overview.tile.pendingApprovals')}</div>
          <div className="value">
            {pendingApprovals} · <Link href="/pipeline">{t('overview.link.pipeline')}</Link>
          </div>
        </div>
        <div className="tile">
          <div className="label">{t('overview.tile.creditBalance')}</div>
          <div className="value">
            {formatCredits(credits.balanceCredits)} ·{' '}
            <Link href="/settings/credits">{t('overview.link.credits')}</Link>
          </div>
        </div>
        <div className="tile">
          <div className="label">{t('overview.tile.leadPool')}</div>
          <div className="value">
            {leads.poolSize} / {leads.monthlyQuota} · <Link href="/lead">{t('overview.link.leadAgent')}</Link>
          </div>
        </div>
        <div className="tile">
          <div className="label">{t('overview.tile.runsAttention')}</div>
          <div className="value">
            {failedRuns} · <Link href="/pipeline">{t('overview.link.pipeline')}</Link>
          </div>
        </div>
      </div>
      <section className="card">
        <header>
          <h3>{t('overview.roster.title')}</h3>
          <span className="subtitle">
            {t('overview.roster.subtitle')}{' '}
            <Link href="/agents">{t('overview.roster.detailLink')}</Link>
          </span>
        </header>
        <ul>
          {AGENT_CATALOG.map((agent) => (
            <li key={agent.id}>
              <strong>
                <Link href={agent.href}>{t(agent.nameKey)}</Link>
              </strong>{' '}
              — {t(agent.missionKey).split(';')[0]}
              {runs.some((run) => run.agentId === agent.id)
                ? null
                : ` ${t('overview.roster.noRuns')}`}
            </li>
          ))}
        </ul>
        <p className="lede">
          {t('overview.displayNamesNote', {
            agent01: agentDisplayName('revenue-intelligence', locale),
            agent02: agentDisplayName('icp', locale),
          })}{' '}
          {t('overview.healthEndpoint')} <code>/health</code>
        </p>
      </section>
    </main>
  )
}

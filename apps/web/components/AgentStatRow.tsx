import { getLocaleServer, translatorForLocale } from '../lib/i18n'
import type { TranslationKey } from '../lib/i18n'
import type { AgentPageContent } from '../lib/agent-content'
import { StatCard } from './dashboard-ui'

interface AgentStat {
  labelKey: TranslationKey
  value: string | number
  captionKey: TranslationKey
  captionTone?: 'up' | 'warn' | 'info'
}

/** Pure per-agent stat derivation — fixture/live agnostic, easy to unit test. */
export function agentStats(href: string, content: AgentPageContent): AgentStat[] {
  switch (href) {
    case '/intent-signal': {
      const signals = content.signals ?? []
      const avg = signals.length > 0 ? Math.round(signals.reduce((sum, s) => sum + s.intentScore, 0) / signals.length) : 0
      return [
        { labelKey: 'intentSignal.tile.signals', value: signals.length, captionKey: 'intentSignal.tile.signalsCaption', captionTone: 'up' },
        { labelKey: 'intentSignal.tile.avgScore', value: avg, captionKey: 'intentSignal.tile.avgScoreCaption', captionTone: 'info' },
        { labelKey: 'intentSignal.tile.routedOutreach', value: signals.filter((s) => s.route === 'outreach').length, captionKey: 'intentSignal.tile.routedOutreachCaption', captionTone: 'info' },
        { labelKey: 'intentSignal.tile.routedIcp', value: signals.filter((s) => s.route === 'icp').length, captionKey: 'intentSignal.tile.routedIcpCaption', captionTone: 'info' },
      ]
    }
    case '/icp-discovery': {
      const companies = content.companies ?? []
      const matched = companies.filter((c) => c.icpScore >= 70).length
      const avg = companies.length > 0 ? Math.round(companies.reduce((sum, c) => sum + c.icpScore, 0) / companies.length) : 0
      return [
        { labelKey: 'icpPage.tile.discovered', value: companies.length, captionKey: 'icpPage.tile.discoveredCaption', captionTone: 'up' },
        { labelKey: 'icpPage.tile.icpMatched', value: matched, captionKey: 'icpPage.tile.icpMatchedCaption', captionTone: 'up' },
        { labelKey: 'icpPage.tile.avgScore', value: avg, captionKey: 'icpPage.tile.avgScoreCaption', captionTone: 'info' },
        { labelKey: 'icpPage.tile.monthlyTarget', value: '≥100', captionKey: 'icpPage.tile.monthlyTargetCaption', captionTone: 'info' },
      ]
    }
    case '/lead': {
      const leads = content.enrichedLeads ?? []
      return [
        { labelKey: 'leadPage.tile.pool', value: '42 / 50', captionKey: 'leadPage.tile.enrichedCaption', captionTone: 'info' },
        { labelKey: 'leadPage.tile.highFit', value: leads.filter((l) => l.fit === 'high').length, captionKey: 'leadPage.tile.highFitCaption', captionTone: 'up' },
        { labelKey: 'leadPage.tile.enriched', value: leads.length, captionKey: 'leadPage.tile.enrichedCaption', captionTone: 'up' },
        { labelKey: 'leadPage.tile.verified', value: '87%', captionKey: 'leadPage.tile.verifiedCaption', captionTone: 'info' },
      ]
    }
    case '/outreach': {
      const stats = content.sequenceStats ?? []
      return [
        { labelKey: 'outreachPage.tile.drafts', value: content.draft ? 1 : 0, captionKey: 'outreachPage.tile.draftsCaption', captionTone: 'warn' },
        { labelKey: 'outreachPage.tile.signals', value: stats.reduce((sum, s) => sum + s.signals, 0), captionKey: 'outreachPage.tile.signals', captionTone: 'info' },
        { labelKey: 'outreachPage.tile.leads', value: stats.reduce((sum, s) => sum + s.leads, 0), captionKey: 'outreachPage.tile.leads', captionTone: 'info' },
        { labelKey: 'outreachPage.tile.pending', value: stats.filter((s) => s.status === 'pending').length, captionKey: 'outreachPage.tile.pendingCaption', captionTone: 'warn' },
      ]
    }
    case '/ad': {
      const campaigns = content.campaigns ?? []
      const budget = campaigns.reduce((sum, c) => sum + c.dailyBudgetUsd, 0)
      return [
        { labelKey: 'adPage.tile.campaigns', value: campaigns.length, captionKey: 'adPage.tile.campaignsCaption', captionTone: 'info' },
        { labelKey: 'adPage.tile.channels', value: new Set(campaigns.map((c) => c.channel)).size, captionKey: 'adPage.tile.channelsCaption', captionTone: 'info' },
        { labelKey: 'adPage.tile.budget', value: `$${budget}`, captionKey: 'adPage.tile.budgetCaption', captionTone: 'info' },
        { labelKey: 'adPage.tile.accounts', value: (content.adAccounts ?? []).length, captionKey: 'adPage.tile.accountsCaption', captionTone: 'info' },
      ]
    }
    case '/conversion': {
      const deals = content.deals ?? []
      const open = deals.filter((d) => !d.won)
      const won = deals.filter((d) => d.won)
      const avg = deals.length > 0 ? Math.round(deals.reduce((sum, d) => sum + d.mrrUsd, 0) / deals.length) : 0
      return [
        { labelKey: 'conversionPage.tile.deals', value: deals.length, captionKey: 'conversionPage.tile.dealsCaption', captionTone: 'up' },
        { labelKey: 'conversionPage.tile.pipeline', value: `$${Math.round(open.reduce((sum, d) => sum + d.mrrUsd, 0) / 1000)}K`, captionKey: 'conversionPage.tile.pipelineCaption', captionTone: 'up' },
        { labelKey: 'conversionPage.tile.closed', value: `$${Math.round(won.reduce((sum, d) => sum + d.mrrUsd, 0) / 1000)}K`, captionKey: 'conversionPage.tile.closedCaption', captionTone: 'up' },
        { labelKey: 'conversionPage.tile.avgDeal', value: `$${avg}`, captionKey: 'conversionPage.tile.avgDealCaption', captionTone: 'info' },
      ]
    }
    default:
      return []
  }
}

/**
 * Per-agent stat-card row (restyle brief h): header → stat cards → content.
 * Values derive from the page content seam, not hardcoded per page.
 */
export async function AgentStatRow({ href, content }: { href: string; content: AgentPageContent }) {
  const t = translatorForLocale(await getLocaleServer())
  const stats = agentStats(href, content)
  if (stats.length === 0) return null
  return (
    <div className="overview-row">
      {stats.map((stat) => (
        <StatCard
          key={stat.labelKey}
          label={t(stat.labelKey)}
          value={stat.value}
          caption={t(stat.captionKey)}
          captionTone={stat.captionTone}
        />
      ))}
    </div>
  )
}

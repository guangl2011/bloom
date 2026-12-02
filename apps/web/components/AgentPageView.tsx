import type { ReactNode } from 'react'
import { workflowRunsForPage, approvalQueueForPage } from '../lib/data'
import { agentByHref, approvalsForAgent, runsForAgent } from '../lib/agents'
import { getLocaleServer, translatorForLocale } from '../lib/i18n'
import { RunsView } from './RunsView'
import { ApprovalQueue } from './ApprovalQueue'
import { EmptyState, SectionCard, SourceNote } from './ui'

/**
 * Shared layout for the six Revenue Workforce agent pages (spec §4.1): the
 * agent header (v3.2 display name from the UI-layer catalog, localized), the
 * agent's runs, and — where the agent has one — its approval gate panel with
 * the Approve/Reject decision controls. Gate items are filtered to the agent
 * that raised them; nothing here changes backend agent code.
 */
export async function AgentPageView({ href, children }: { href: string; children?: ReactNode }) {
  const locale = await getLocaleServer()
  const t = translatorForLocale(locale)

  const agent = agentByHref(href)
  if (!agent) throw new Error(`unknown href: ${href}`)

  const [{ runs, source: runsSource }, { items, source: queueSource }] = await Promise.all([
    workflowRunsForPage(),
    approvalQueueForPage(),
  ])

  const agentRuns = runsForAgent(runs, agent.id)
  const agentGates = approvalsForAgent(items, agent.id)
  const agentName = t(agent.nameKey)

  return (
    <main data-view={`agent-${agent.id}`} data-agent-id={agent.id}>
      <div className="agent-head">
        <span className="agent-num">{agent.number}</span>
        <div className="page-header">
          <h2>{agentName}</h2>
        </div>
      </div>
      <p className="lede">{t(agent.missionKey)}</p>
      {children}
      <SectionCard title={t('agentPage.runs.title')} subtitle={t('agentPage.runs.subtitle')}>
        {agentRuns.length === 0 ? (
          <EmptyState>{t('agentPage.runs.empty')}</EmptyState>
        ) : (
          <RunsView runs={agentRuns} />
        )}
      </SectionCard>
      <SourceNote source={runsSource} />
      {agent.hasApprovalGate ? (
        <>
          <SectionCard
            title={t('agentPage.gate.title', { name: agentName })}
            subtitle={t('agentPage.gate.subtitle')}
          >
            {agentGates.length === 0 ? (
              <EmptyState>{t('agentPage.gate.empty', { name: agentName })}</EmptyState>
            ) : (
              <ApprovalQueue initialItems={agentGates} />
            )}
          </SectionCard>
          <SourceNote source={queueSource} />
        </>
      ) : null}
      <p className="source-note">
        {t('agentPage.backendIdNote')} <code>{agent.id}</code>
      </p>
    </main>
  )
}

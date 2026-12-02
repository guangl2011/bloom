'use client'

import type { IntentSignalView, IntentStage } from '../lib/agent-content'
import { useLocale } from '../lib/i18n/LocaleProvider'
import { EmptyState, SectionCard } from './ui'

const STAGE_TAG_CLASS: Record<IntentStage, string> = {
  decision: 'tag-stage-decision',
  comparison: 'tag-stage-comparison',
  research: 'tag-stage-research',
}

/** Intent score colour: green at ≥ 75, amber below (restyle brief h). */
export function intentScoreTone(score: number): 'green' | 'amber' {
  return score >= 75 ? 'green' : 'amber'
}

/**
 * Intent Signal page body (restyle brief h): the 'How the Intent Signal Agent
 * works' flow diagram, the filter bar, and the live signal cards. Filters are
 * presentation selects over the scored feed — they do not call the backend.
 */
export function IntentSignalView({ signals }: { signals: IntentSignalView[] }) {
  const { t } = useLocale()

  return (
    <>
      <div className="workflow-diagram">
        <div className="workflow-title">{t('intentSignal.flow.title')}</div>
        <div className="flow3">
          <div className="wf-node source">
            <div className="wf-node-label">{t('intentSignal.flow.inputLabel')}</div>
            <div className="wf-node-name">{t('intentSignal.flow.inputName')}</div>
            <div className="wf-node-sub">{t('intentSignal.flow.inputSub')}</div>
          </div>
          <div className="flow-arrow">→</div>
          <div className="wf-node treg">
            <div className="wf-node-label">{t('intentSignal.flow.monitorLabel')}</div>
            <div className="wf-node-name">{t('intentSignal.flow.monitorName')}</div>
            <div className="wf-node-sub">{t('intentSignal.flow.monitorSub')}</div>
          </div>
          <div className="flow-arrow">→</div>
          <div className="flow-routes">
            <div className="wf-node nango">
              <div className="wf-node-label">{t('intentSignal.flow.crmLabel')}</div>
              <div className="wf-node-name">{t('intentSignal.flow.crmName')}</div>
              <div className="wf-node-sub">{t('intentSignal.flow.crmSub')}</div>
            </div>
            <div className="wf-node dest">
              <div className="wf-node-label">{t('intentSignal.flow.newLabel')}</div>
              <div className="wf-node-name">{t('intentSignal.flow.newName')}</div>
              <div className="wf-node-sub">{t('intentSignal.flow.newSub')}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="filter-bar">
        <select className="filter-select" aria-label={t('intentSignal.filter.allStages')}>
          <option>{t('intentSignal.filter.allStages')}</option>
          <option>{t('intentSignal.stage.decision')}</option>
          <option>{t('intentSignal.stage.comparison')}</option>
          <option>{t('intentSignal.stage.research')}</option>
        </select>
        <select className="filter-select" aria-label={t('intentSignal.filter.allIndustries')}>
          <option>{t('intentSignal.filter.allIndustries')}</option>
        </select>
        <select className="filter-select" aria-label={t('intentSignal.filter.score')}>
          <option>{t('intentSignal.filter.score')}</option>
        </select>
        <div className="filter-sep" />
        <div className="date-chip">{t('intentSignal.filter.last24h')}</div>
      </div>

      <SectionCard title={t('intentSignal.signals.title')} subtitle={t('intentSignal.signals.subtitle')}>
        {signals.length === 0 ? (
          <EmptyState>{t('intentSignal.signals.empty')}</EmptyState>
        ) : (
          <div className="signal-feed">
            {signals.map((signal) => (
              <div key={signal.id} className="signal-card">
                <div>
                  <div className="signal-query">“{signal.query}”</div>
                  <div className="signal-meta">
                    <span className="signal-tag tag-industry">{signal.industry}</span>
                    <span className={`signal-tag ${STAGE_TAG_CLASS[signal.stage]}`}>
                      {t(`intentSignal.stage.${signal.stage}` as const)}
                    </span>
                    <span className="signal-tag tag-geo">{signal.geo}</span>
                    {signal.sourceChannel === 'crm' ? (
                      <span className="signal-tag tag-src-crm">
                        {t('intentSignal.signal.srcCrm', { account: signal.crmAccount ?? '', provider: signal.provider })}
                      </span>
                    ) : (
                      <span className="signal-tag tag-src-mkt">
                        {t('intentSignal.signal.srcMkt', { provider: signal.provider })}
                      </span>
                    )}
                  </div>
                  <div className="signal-actions">
                    {signal.route === 'outreach' ? (
                      <button type="button" className="btn btn-primary">
                        {t('intentSignal.signal.startOutreach')}
                      </button>
                    ) : (
                      <button type="button" className="btn btn-primary">
                        {t('intentSignal.signal.runIcp')}
                      </button>
                    )}
                  </div>
                </div>
                <div className="signal-score-wrap">
                  <div className={`signal-score${intentScoreTone(signal.intentScore) === 'amber' ? ' amber' : ''}`}>
                    {signal.intentScore}
                  </div>
                  <div className="signal-score-label">{t('intentSignal.signal.scoreLabel')}</div>
                </div>
              </div>
            ))}
          </div>
        )}
      </SectionCard>
    </>
  )
}

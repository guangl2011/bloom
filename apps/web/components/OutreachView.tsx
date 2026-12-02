'use client'

import type { OutreachDraftView, SequenceStatView } from '../lib/agent-content'
import { useLocale } from '../lib/i18n/LocaleProvider'
import { Badge, EmptyState, SectionCard } from './ui'

/**
 * Outreach page body (restyle brief h): the email draft card — To / From /
 * Subject / Body with the triggering signal reference highlighted — plus the
 * sequence stats table. The draft is data; the approval card above it owns
 * the decision.
 */
export function OutreachView({ draft, stats }: { draft: OutreachDraftView; stats: SequenceStatView[] }) {
  const { t } = useLocale()

  return (
    <div className="page-grid-2">
      <div className="outreach-example">
        <div className="outreach-header">
          <div className="outreach-icon">✉️</div>
          <div>
            <div className="outreach-title">
              {t('outreachPage.draft.header', { contact: draft.contact, role: draft.contactRole, company: draft.company })}
            </div>
            <div className="outreach-status">
              <Badge tone={draft.status === 'draft' ? 'info' : draft.status === 'approved' ? 'ok' : 'neutral'}>
                {t(`outreachPage.draft.status.${draft.status}` as const)}
              </Badge>
            </div>
          </div>
        </div>
        <div className="outreach-body">
          <div className="email-line">
            <div className="email-label">{t('outreachPage.draft.to')}:</div>
            <div className="email-value">{draft.to}</div>
          </div>
          <div className="email-line">
            <div className="email-label">{t('outreachPage.draft.from')}:</div>
            <div className="email-value">{draft.from}</div>
          </div>
          <div className="email-line">
            <div className="email-label">{t('outreachPage.draft.subject')}:</div>
            <div className="email-subject">{draft.subject}</div>
          </div>
          <div className="email-body">
            {draft.body.split('\n\n').map((paragraph, index) => (
              <p key={index} style={{ margin: '0 0 12px' }}>
                {paragraph}
              </p>
            ))}
            <div className="outreach-signal-ref">
              {t('outreachPage.draft.signalRefLabel')} <span className="signal-ref">{draft.signalRef}</span> ·{' '}
              {t('outreachPage.draft.signalScore', { score: draft.signalScore })} ·{' '}
              {t(`intentSignal.stage.${draft.stage}` as const)} · {draft.industry}
            </div>
          </div>
        </div>
      </div>

      <SectionCard title={t('outreachPage.stats.title')} subtitle={t('outreachPage.stats.subtitle')}>
        {stats.length === 0 ? (
          <EmptyState>{t('outreachPage.stats.empty')}</EmptyState>
        ) : (
          <table className="data">
            <thead>
              <tr>
                <th>{t('outreachPage.stats.col.persona')}</th>
                <th>{t('outreachPage.stats.col.signals')}</th>
                <th>{t('outreachPage.stats.col.leads')}</th>
                <th>{t('outreachPage.stats.col.status')}</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((row) => (
                <tr key={row.persona}>
                  <td>{row.persona}</td>
                  <td>{row.signals}</td>
                  <td>{row.leads}</td>
                  <td>
                    <Badge tone={row.status === 'approved' ? 'ok' : row.status === 'pending' ? 'warn' : 'neutral'}>
                      {t(`outreachPage.stats.status.${row.status}` as const)}
                    </Badge>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </SectionCard>
    </div>
  )
}

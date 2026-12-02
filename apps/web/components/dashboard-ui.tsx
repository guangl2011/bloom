'use client'

import { useState } from 'react'
import Link from 'next/link'
import type { WorkflowRunView } from '../lib/view-models'
import { formatDuration, formatTimestamp } from '../lib/view-models'
import { useLocale } from '../lib/i18n/LocaleProvider'
import { RunStatusBadge } from './ui'

/**
 * Page header — the reference .section-header: emoji badge, 18px/700 title,
 * muted right subtitle, 1px divider. Rendered on every page.
 */
export function PageHeader({ emoji, title, subtitle }: { emoji: string; title: string; subtitle?: string }) {
  return (
    <div className="section-header-wrap">
      <div className="section-header">
        <div className="section-num" aria-hidden="true">
          {emoji}
        </div>
        <h1 className="section-title">{title}</h1>
        {subtitle ? <div className="section-sub">{subtitle}</div> : null}
      </div>
      <div className="section-divider" />
    </div>
  )
}

/**
 * KPI stat card (reference .kpi-card). The whole card is the link — never a
 * link inline with the number (Richard's brief d).
 */
export function StatCard({
  label,
  value,
  caption,
  captionTone = 'info',
  href,
}: {
  label: string
  value: string | number
  caption?: string
  captionTone?: 'up' | 'warn' | 'info'
  href?: string
}) {
  const body = (
    <>
      <div className="kpi-label">{label}</div>
      <div className="kpi-value">{value}</div>
      {caption ? <div className={`kpi-delta delta-${captionTone}`}>{caption}</div> : null}
    </>
  )
  if (href) {
    return (
      <Link href={href} className="kpi-card">
        {body}
      </Link>
    )
  }
  return <div className="kpi-card">{body}</div>
}

/**
 * Collapsed run-history panel (Richard's brief e) — the workflow-runs table
 * lives at the bottom of every page inside 'Run history (N)'. Run ids render
 * as the first 8 characters in mono with the full id on hover; audit events
 * collapse behind an expandable toggle so raw audit strings never wrap
 * through the table.
 */
export function RunHistoryPanel({ runs }: { runs: readonly WorkflowRunView[] }) {
  const { t } = useLocale()
  const [open, setOpen] = useState(false)
  const [expandedAudit, setExpandedAudit] = useState<ReadonlySet<string>>(new Set())

  function toggleAudit(runId: string): void {
    setExpandedAudit((current) => {
      const next = new Set(current)
      if (next.has(runId)) next.delete(runId)
      else next.add(runId)
      return next
    })
  }

  return (
    <section className={`run-history${open ? ' open' : ''}`}>
      <button
        type="button"
        className="run-history-head"
        aria-expanded={open}
        onClick={() => setOpen((value) => !value)}
      >
        <span className="nav-chev" aria-hidden="true">
          ▶
        </span>
        {t('runHistory.title', { count: runs.length })}
      </button>
      {open ? (
        <div className="run-history-body">
          {runs.length === 0 ? (
            <div className="empty-state">{t('runHistory.empty')}</div>
          ) : (
            <table className="data">
              <thead>
                <tr>
                  <th>{t('runHistory.col.run')}</th>
                  <th>{t('runHistory.col.workflow')}</th>
                  <th>{t('runHistory.col.agent')}</th>
                  <th>{t('runHistory.col.trigger')}</th>
                  <th>{t('runHistory.col.status')}</th>
                  <th>{t('runHistory.col.started')}</th>
                  <th>{t('runHistory.col.duration')}</th>
                  <th>{t('runHistory.col.retries')}</th>
                  <th>{t('runHistory.col.audit')}</th>
                </tr>
              </thead>
              <tbody>
                {runs.map((run) => {
                  const auditOpen = expandedAudit.has(run.id)
                  return (
                    <tr key={run.id}>
                      <td>
                        <span className="run-id" title={run.id}>
                          {run.id.slice(0, 8)}
                        </span>
                      </td>
                      <td className="mono">{run.workflowId}</td>
                      <td>{run.agentId}</td>
                      <td>{run.trigger}</td>
                      <td>
                        <RunStatusBadge status={run.status} />
                      </td>
                      <td>{formatTimestamp(run.startedAt)}</td>
                      <td className="run-meta">{formatDuration(run.durationMs)}</td>
                      <td className="run-meta">{run.retries}</td>
                      <td>
                        {run.auditEvents.length === 0 ? (
                          <span className="run-meta">—</span>
                        ) : auditOpen ? (
                          <>
                            <button type="button" className="audit-toggle" onClick={() => toggleAudit(run.id)}>
                              {t('runHistory.collapse', { count: run.auditEvents.length })}
                            </button>
                            <div className="audit-events">
                              {run.auditEvents.map((event) => (
                                <div key={event.id}>
                                  {event.id} · {event.kind}
                                  {event.detail ? ` — ${event.detail}` : ''}
                                </div>
                              ))}
                            </div>
                          </>
                        ) : (
                          <button type="button" className="audit-toggle" onClick={() => toggleAudit(run.id)}>
                            {t('runHistory.expand', { count: run.auditEvents.length })}
                          </button>
                        )}
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          )}
        </div>
      ) : null}
    </section>
  )
}

/**
 * Approval-gate card (reference .approval-gate): amber panel, pill badge on
 * the top border, and exactly three actions. Approve/Reject post through the
 * existing decision flow unchanged; 📝 Review only opens the underlying run
 * for read-only inspection — it never records a decision (Richard's brief).
 */
export function ApprovalGateCard({
  title,
  description,
  onApprove,
  onReject,
  busy,
  reviewRun,
}: {
  title: string
  description: string
  onApprove: () => void
  onReject: () => void
  busy?: boolean
  /** The run behind the gate item, for the read-only Review inspection. */
  reviewRun?: WorkflowRunView
}) {
  const { t } = useLocale()
  const [reviewing, setReviewing] = useState(false)

  return (
    <section className="approval-gate">
      <div className="gate-badge">{t('gate.badge')}</div>
      <div className="gate-title">{title}</div>
      <div className="gate-desc">{description}</div>
      {reviewing && reviewRun ? (
        <div className="run-history open gate-review">
          <div className="run-history-head" role="heading" aria-level={4}>
            <span className="nav-chev" style={{ transform: 'rotate(90deg)' }} aria-hidden="true">
              ▶
            </span>
            {t('gate.review.title')}
          </div>
          <div className="run-history-body">
            <table className="data">
              <tbody>
                <tr>
                  <th>{t('runHistory.col.run')}</th>
                  <td>
                    <span className="run-id" title={reviewRun.id}>
                      {reviewRun.id}
                    </span>
                  </td>
                  <th>{t('runHistory.col.status')}</th>
                  <td>
                    <RunStatusBadge status={reviewRun.status} />
                  </td>
                </tr>
                <tr>
                  <th>{t('runHistory.col.workflow')}</th>
                  <td className="mono">{reviewRun.workflowId}</td>
                  <th>{t('runHistory.col.started')}</th>
                  <td>{formatTimestamp(reviewRun.startedAt)}</td>
                </tr>
              </tbody>
            </table>
            <div className="audit-events">
              {reviewRun.auditEvents.map((event) => (
                <div key={event.id}>
                  {event.id} · {event.kind}
                  {event.detail ? ` — ${event.detail}` : ''}
                </div>
              ))}
            </div>
            <div className="gate-actions">
              <button type="button" className="btn btn-ghost" onClick={() => setReviewing(false)}>
                {t('gate.review.close')}
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div className="gate-actions">
          <button type="button" className="btn btn-success" disabled={busy} onClick={onApprove}>
            ✓ {t('approvals.action.approve')}
          </button>
          <button type="button" className="btn btn-warn" disabled={busy} onClick={() => setReviewing(true)}>
            📝 {t('gate.review')}
          </button>
          <button type="button" className="btn btn-danger" disabled={busy} onClick={onReject}>
            ✗ {t('approvals.action.reject')}
          </button>
        </div>
      )}
    </section>
  )
}

/** Muted single line for a clear queue — no dashed box (Richard's brief i). */
export function GateEmptyLine() {
  const { t } = useLocale()
  return <div className="gate-empty">{t('gate.empty')}</div>
}

/** Agent-card status row: pulsing/amber/grey dot + run and gate counts. */
export function AgentStatusRow({
  dot,
  label,
}: {
  dot: 'running' | 'queued' | 'idle'
  label: string
}) {
  return (
    <div className="agent-status">
      <div className={`status-dot ${dot === 'idle' ? 'paused' : dot}`} aria-hidden="true" />
      <div className="status-label">{label}</div>
    </div>
  )
}

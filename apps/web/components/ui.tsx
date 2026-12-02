'use client'

import type { ReactNode } from 'react'
import type { WorkflowRunStatus } from '../lib/view-models'
import { useLocale } from '../lib/i18n/LocaleProvider'

export type BadgeTone = 'ok' | 'warn' | 'danger' | 'info' | 'neutral'

export function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  return <span className={`badge badge--${tone}`}>{children}</span>
}

const RUN_STATUS_TONE: Record<WorkflowRunStatus, BadgeTone> = {
  success: 'ok',
  failed: 'danger',
  running: 'info',
  retrying: 'warn',
}

/**
 * Run status badge. Backend status enums (success/failed/…) are data — they
 * render verbatim (spec D3: backend dynamic strings stay English).
 */
export function RunStatusBadge({ status }: { status: WorkflowRunStatus }) {
  return <Badge tone={RUN_STATUS_TONE[status]}>{status}</Badge>
}

export function SectionCard({ title, subtitle, children }: { title: string; subtitle?: string; children: ReactNode }) {
  return (
    <section className="card">
      <header>
        <h3>{title}</h3>
        {subtitle ? <span className="subtitle">{subtitle}</span> : null}
      </header>
      {children}
    </section>
  )
}

export function EmptyState({ children }: { children: ReactNode }) {
  return <div className="empty-state">{children}</div>
}

/**
 * Source note — the fixture-path disclosure only. The live-data line is
 * developer copy and was removed with the restyle (Richard's brief a).
 */
export function SourceNote({ source }: { source: 'sample' | 'service' }) {
  const { t } = useLocale()
  if (source === 'service') return null
  return <p className="source-note">{t('ui.sourceNote.sample')}</p>
}

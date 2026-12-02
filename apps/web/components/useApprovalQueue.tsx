'use client'

import { useState } from 'react'
import { DICTIONARIES, DEFAULT_LOCALE, readLocaleFromCookie, translate } from '../lib/i18n'
import { useLocale } from '../lib/i18n/LocaleProvider'
import type { ApprovalItemView } from '../lib/view-models'

export type DecideApproval = (input: { id: string; approved: boolean }) => Promise<void>

export interface ApprovalQueueState {
  items: ApprovalItemView[]
  /** Set when a decision failed — named so the UI can offer a retry. */
  error: string | null
  busyId: string | null
  decide: DecideApproval
}

/**
 * Owns the approve/reject interaction: POST to the decision API, update the
 * item in place on success, surface a typed error banner on failure (retry =
 * click the button again). All state lives here, not in the view.
 */
export function useApprovalQueue(initial: ApprovalItemView[], submitDecision: DecideApproval): ApprovalQueueState {
  const { t } = useLocale()
  const [items, setItems] = useState(initial)
  const [error, setError] = useState<string | null>(null)
  const [busyId, setBusyId] = useState<string | null>(null)

  async function decide({ id, approved }: { id: string; approved: boolean }): Promise<void> {
    setBusyId(id)
    setError(null)
    try {
      await submitDecision({ id, approved })
      setItems((current) =>
        current.map((item) =>
          item.id === id ? { ...item, status: approved ? 'approved' : 'rejected', decidedBy: t('approvals.decidedBy.you') } : item,
        ),
      )
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : t('errors.decisionFailedRetry'))
    } finally {
      setBusyId(null)
    }
  }

  return { items, error, busyId, decide }
}

/** Posts the decision to the Bloom API (which routes it through the approval gateway). */
export async function submitDecisionToApi({ id, approved }: { id: string; approved: boolean }): Promise<void> {
  const response = await fetch('/api/approvals/decide', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ id, approved, approver: 'ops-dashboard' }),
  })
  if (!response.ok) {
    const detail = await response.json().catch(() => null) as { error?: string } | null
    if (detail?.error) throw new Error(detail.error)
    // No server detail: the fallback copy is UI-generated, so it localizes —
    // read straight from the locale cookie (no context needed outside React).
    const locale = readLocaleFromCookie(document.cookie) ?? DEFAULT_LOCALE
    throw new Error(translate(DICTIONARIES[locale], 'errors.rejectedByApi', { status: response.status }))
  }
}

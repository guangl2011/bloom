'use client'

import type { ApprovalItemView, WorkflowRunView } from '../lib/view-models'
import { useLocale } from '../lib/i18n/LocaleProvider'
import { useApprovalQueue, submitDecisionToApi, type DecideApproval } from './useApprovalQueue'
import { ApprovalGateCard, GateEmptyLine } from './dashboard-ui'

/**
 * The agent page's approval-gate card (reference .approval-gate). Decisions
 * post through the same gateway as the pipeline console — Approve/Reject
 * semantics and the audit trail are unchanged; 📝 Review only opens the
 * underlying run for read-only inspection (restyle brief i).
 */
export function AgentApprovalGate({
  initialItems,
  runs,
  agentName,
  submitDecision = submitDecisionToApi,
}: {
  initialItems: ApprovalItemView[]
  runs: readonly WorkflowRunView[]
  agentName: string
  submitDecision?: DecideApproval
}) {
  const { t } = useLocale()
  const { items, busyId, decide } = useApprovalQueue(initialItems, submitDecision)

  const pending = items.filter((item) => item.status === 'pending')
  if (pending.length === 0) {
    return <GateEmptyLine />
  }

  const runsById = new Map(runs.map((run) => [run.id, run]))

  return (
    <>
      {pending.map((item) => (
        <ApprovalGateCard
          key={item.id}
          title={t('agentPage.gate.title', { name: agentName })}
          description={`${item.reason} · ${item.payloadSummary}`}
          busy={busyId === item.id}
          reviewRun={item.runId ? runsById.get(item.runId) : undefined}
          onApprove={() => void decide({ id: item.id, approved: true })}
          onReject={() => void decide({ id: item.id, approved: false })}
        />
      ))}
    </>
  )
}

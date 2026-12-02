'use client'

import type { WorkflowRunView } from '../lib/view-models'
import { useLocale } from '../lib/i18n/LocaleProvider'
import { EmptyState } from './ui'
import { RunHistoryPanel } from './dashboard-ui'

/**
 * Workflow runs history — rendered as the collapsed 'Run history (N)' panel
 * at the bottom of a page (restyle brief e). Kept as its own component so
 * existing call sites and tests keep one seam.
 */
export function RunsView({ runs }: { runs: WorkflowRunView[] }) {
  const { t } = useLocale()
  if (runs.length === 0) {
    return <EmptyState>{t('runHistory.empty')}</EmptyState>
  }
  return <RunHistoryPanel runs={runs} />
}

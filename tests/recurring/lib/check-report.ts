/**
 * Shared shape for Layer-2 recurring check reports (spec §7 Layer 2). Each
 * scheduled check produces one report whose findings are individually
 * readable — a red weekly check must say WHICH invariant moved, not just
 * exit non-zero.
 */

export type CheckName = 'lead-quality' | 'credit-reconcile' | 'deploy-smoke'

export interface CheckFinding {
  /** Machine-readable finding id, stable across runs (schedule dashboards group on it). */
  readonly id: string
  readonly level: 'pass' | 'warn' | 'fail'
  readonly detail: string
}

export interface CheckReport {
  readonly check: CheckName
  /** What the check ran against (stack base URL, database, terraform root). */
  readonly target: string
  readonly startedAt: string
  readonly finishedAt: string
  readonly findings: readonly CheckFinding[]
  /** A check passes when no finding is a failure — warnings never flip the verdict. */
  readonly passed: boolean
}

export function finding(id: string, level: CheckFinding['level'], detail: string): CheckFinding {
  return { id, level, detail }
}

export function finalizeReport(
  check: CheckName,
  target: string,
  startedAt: string,
  findings: readonly CheckFinding[],
): CheckReport {
  return {
    check,
    target,
    startedAt,
    finishedAt: new Date().toISOString(),
    findings,
    passed: !findings.some((entry) => entry.level === 'fail'),
  }
}

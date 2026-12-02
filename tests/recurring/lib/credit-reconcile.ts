/**
 * Credit reconciliation verification (spec §7 Layer 2, weekly) — pure logic.
 *
 * Wraps the ledger domain's own reconciliation (usage credits == balance
 * delta) and adds the "no unpriced tool calls" bar: every tool appearing in
 * the deployment's usage records must exist in the deployment's price
 * catalog, and each record's cost must equal units × catalog price — a
 * direct-insert or catalog-drift defect shows up here, not on an invoice.
 */

import { finding, type CheckFinding } from './check-report'
import type { PriceCatalog, WorkspaceReconciliation } from '@bloom/svc-credits/credits'

export const COST_TOLERANCE = 1e-6

export interface WorkspaceCreditFacts {
  readonly workspaceId: string
  readonly reconciliation: WorkspaceReconciliation
  /** (tool, model, units, cost) rows straight from usage_records. */
  readonly usageRows: readonly {
    readonly tool: string
    readonly model: string
    readonly units: number
    readonly costCredits: number
  }[]
}

/**
 * The ledger prices a record by its variant key `tool:model` (a scan engine's
 * per-engine rate) falling back to the bare tool key — mirroring the ledger's
 * own price resolution. A record is unpriced only when NEITHER key exists.
 */
export function catalogPriceFor(
  row: { readonly tool: string; readonly model: string },
  catalog: PriceCatalog,
): number | undefined {
  return catalog[`${row.tool}:${row.model}`] ?? catalog[row.tool]
}

export function verifyCreditReconciliation(input: {
  readonly workspaces: readonly WorkspaceCreditFacts[]
  readonly catalog: PriceCatalog
}): CheckFinding[] {
  const findings: CheckFinding[] = []
  const { workspaces, catalog } = input

  if (workspaces.length === 0) {
    findings.push(
      finding('credits.workspaces', 'fail', 'no workspace has any usage or balance rows — the ledger has never been exercised'),
    )
    return findings
  }

  for (const workspace of workspaces) {
    const { reconciliation } = workspace
    const usageSide = `${reconciliation.usageDeltaSum.toFixed(4)} usage txs vs −${reconciliation.usageCostSum.toFixed(4)} usage credits`
    const balanceSide = `reported balance ${reconciliation.reportedBalance?.toFixed(4) ?? 'none'} vs net transaction delta ${reconciliation.transactionDeltaSum.toFixed(4)}`
    findings.push(
      finding(
        `credits.balanced.${workspace.workspaceId}`,
        reconciliation.balanced ? 'pass' : 'fail',
        `reconciled: ${usageSide}; ${balanceSide}`,
      ),
    )
  }

  for (const workspace of workspaces) {
    const unpriced = workspace.usageRows.filter((row) => catalogPriceFor(row, catalog) === undefined)
    if (unpriced.length > 0) {
      findings.push(
        finding(
          `credits.unpriced.${workspace.workspaceId}`,
          'fail',
          `${unpriced.length} unpriced tool call(s): ${[...new Set(unpriced.map((row) => `${row.tool}:${row.model}`))].join(', ')} — every tool call must log cost against the price catalog`,
        ),
      )
    } else {
      findings.push(
        finding(
          `credits.unpriced.${workspace.workspaceId}`,
          'pass',
          `all ${workspace.usageRows.length} usage record(s) carry a priced tool`,
        ),
      )
    }

    const mispriced = workspace.usageRows
      .filter((row) => {
        const price = catalogPriceFor(row, catalog)
        return price === undefined || Math.abs(row.costCredits - row.units * price) > COST_TOLERANCE
      })
    if (mispriced.length > 0) {
      findings.push(
        finding(
          `credits.cost-match.${workspace.workspaceId}`,
          'fail',
          `${mispriced.length} usage record(s) whose cost_credits != units × catalog price — cost tracking drift`,
        ),
      )
    } else {
      findings.push(
        finding(
          `credits.cost-match.${workspace.workspaceId}`,
          'pass',
          'every usage record\'s cost equals units × catalog price',
        ),
      )
    }
  }

  return findings
}

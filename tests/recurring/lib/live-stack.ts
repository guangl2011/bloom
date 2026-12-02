/**
 * Live reference-stack access for the recurring checks. The checks run ON the
 * sandbox hosting the native reference stack (infra/start-native-stack.sh):
 * PostgreSQL is read at DATABASE_URL, the dashboard at BLOOM_BASE_URL, and
 * the deployment's committed workflow config is the source of truth for what
 * the checks assert.
 */

import { readFileSync } from 'node:fs'
import { join } from 'node:path'
import { createPgExecutorFromUrl, type SqlExecutor } from '@bloom/db'
import { parseWorkflowConfig, runtimeConfigFromCompiled } from '@bloom/svc-config'
import type { WorkflowConfig } from '@bloom/interfaces'
import { REFERENCE_PRICE_CATALOG } from './reference-source'
import type { PriceCatalog } from '@bloom/svc-credits/credits'

export const REPO_ROOT = join(import.meta.dirname, '..', '..', '..')

export const DATABASE_URL = process.env.DATABASE_URL ?? 'postgres://bloom:bloom@127.0.0.1:5432/bloom'
export const BASE_URL = process.env.BLOOM_BASE_URL ?? 'http://127.0.0.1:3000'
/** The native stack's service ports (infra/start-native-stack.sh: svc-<port> tmux sessions). */
export const SERVICE_PORTS: readonly number[] = (process.env.BLOOM_SERVICE_PORTS ?? '4101,4102,4103,3000')
  .split(',')
  .map((port) => Number(port.trim()))
  .filter((port) => Number.isInteger(port) && port > 0)

/** The committed deployment artifact IS the reference deployment's config (spec D5). */
export function loadReferenceConfig(workspaceId: string): WorkflowConfig {
  const committedYaml = readFileSync(join(REPO_ROOT, 'deployments/reference/workflow.yaml'), 'utf8')
  return runtimeConfigFromCompiled(parseWorkflowConfig(committedYaml), { workspaceId })
}

export function priceCatalog(): PriceCatalog {
  const override = process.env.BLOOM_PRICE_CATALOG
  if (override === undefined || override.length === 0) {
    return REFERENCE_PRICE_CATALOG
  }
  const parsed = JSON.parse(override) as Record<string, unknown>
  const catalog: Record<string, number> = {}
  for (const [tool, price] of Object.entries(parsed)) {
    if (typeof price !== 'number' || !Number.isFinite(price) || price <= 0) {
      throw new Error(`BLOOM_PRICE_CATALOG entry '${tool}' must be a positive number`)
    }
    catalog[tool] = price
  }
  return catalog
}

/** Opens a PG executor for the check's (read-only) queries. */
export function openDb(): { exec: SqlExecutor; close: () => Promise<void> } {
  const { exec, pool } = createPgExecutorFromUrl(DATABASE_URL)
  return { exec, close: () => pool.end() }
}

export interface LeadSelectionRun {
  readonly runId: string
  readonly workspaceId: string
  readonly startedAt: string
  readonly leads: readonly {
    readonly company: string
    readonly contact: string
    readonly country: string
    readonly score: number
    readonly tier: string
  }[]
}

/** The deployment's latest scored-lead run (workflow_runs.result → data.leads). */
export async function latestLeadSelectionRun(exec: SqlExecutor): Promise<LeadSelectionRun | undefined> {
  const result = await exec(
    `SELECT run_id, workspace_id, started_at, result
     FROM workflow_runs
     WHERE workflow_id = 'reference-cycle/lead-selection' AND status = 'succeeded' AND deleted_at IS NULL
     ORDER BY started_at DESC
     LIMIT 1`,
  )
  const row = result.rows[0] as {
    run_id: string
    workspace_id: string
    started_at: string
    result: { data?: { leads?: unknown } }
  } | undefined
  const leads = row?.result?.data?.leads
  if (!row || !Array.isArray(leads)) {
    return undefined
  }
  return {
    runId: row.run_id,
    workspaceId: row.workspace_id,
    startedAt: new Date(row.started_at).toISOString(),
    leads: leads as LeadSelectionRun['leads'],
  }
}

/** Every workspace with ledger activity (usage, transactions, or a balance row). */
export async function ledgerWorkspaces(exec: SqlExecutor): Promise<string[]> {
  const result = await exec(
    `SELECT DISTINCT workspace_id FROM (
       SELECT workspace_id FROM usage_records WHERE deleted_at IS NULL
       UNION
       SELECT workspace_id FROM credit_transactions WHERE deleted_at IS NULL
       UNION
       SELECT workspace_id FROM credit_balances WHERE deleted_at IS NULL
     ) AS active`,
  )
  return (result.rows as { workspace_id: string }[]).map((row) => row.workspace_id).sort()
}

export async function usageRows(
  exec: SqlExecutor,
  workspaceId: string,
): Promise<{ tool: string; model: string; units: number; costCredits: number }[]> {
  const result = await exec(
    `SELECT tool, model, units, cost_credits FROM usage_records WHERE workspace_id = $1 AND deleted_at IS NULL`,
    [workspaceId],
  )
  return (result.rows as { tool: string; model: string; units: string; cost_credits: string }[]).map((row) => ({
    tool: row.tool,
    model: row.model,
    units: Number(row.units),
    costCredits: Number(row.cost_credits),
  }))
}

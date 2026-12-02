/**
 * Layer-2 recurring check runner (spec §7 Layer 2).
 *
 *   pnpm exec tsx tests/recurring/run-check.ts <check>
 *
 * with <check> one of:
 *   lead-quality      — weekly: sampled scored leads verified against the
 *                       live source; the deployment's scan engines exercised
 *                       ONE AT A TIME (primary and fallback separately — a
 *                       rotting fallback cannot hide); v3.2 Intent Signal
 *                       routing asserted (score ≥ 65; crm_match → Outreach,
 *                       no_match → ICP Discovery; research stays on watch).
 *   credit-reconcile  — weekly: usage credits == balance delta per
 *                       workspace; no unpriced tool calls.
 *   deploy-smoke      — weekly: terraform plan clean against the fixture;
 *                       stack health checks green; dashboard loads.
 *
 * Runs against the LOCAL native reference stack on the project sandbox
 * (infra/start-native-stack.sh; Docker is unavailable there — compose-local
 * cannot boot). The deployment database is read-only to the checks; mocks
 * live only at the scan transport seam, identical to the e2e. Zero external
 * sends. Prints a JSON CheckReport; exit 0 iff no finding failed.
 */

import { execFile } from 'node:child_process'
import { existsSync, readFileSync } from 'node:fs'
import { join } from 'node:path'
import { promisify } from 'node:util'
import { finalizeReport, type CheckFinding, type CheckName, type CheckReport } from './lib/check-report'
import { verifyLeadQuality } from './lib/lead-quality'
import { verifyCreditReconciliation, type WorkspaceCreditFacts } from './lib/credit-reconcile'
import { exerciseEngines } from './lib/engine-exercise'
import { REFERENCE_CANDIDATES } from './lib/reference-source'
import {
  BASE_URL,
  REPO_ROOT,
  SERVICE_PORTS,
  latestLeadSelectionRun,
  ledgerWorkspaces,
  loadReferenceConfig,
  openDb,
  priceCatalog,
  usageRows,
} from './lib/live-stack'
import { PgCreditLedger } from '@bloom/svc-credits/ledger-pg'
import { normalizeCriteriaWeights } from '@bloom/svc-agents/scoring'

const execFileAsync = promisify(execFile)

const USAGE = 'usage: tsx tests/recurring/run-check.ts <lead-quality|credit-reconcile|deploy-smoke>'

// ---------------------------------------------------------------------------
// Check 1 — lead-quality
// ---------------------------------------------------------------------------

async function runLeadQuality(): Promise<CheckReport> {
  const startedAt = new Date().toISOString()
  const { exec, close } = openDb()
  try {
    // The check is read-only against the deployment; the workspace comes
    // from the stored run itself.
    const run = await latestLeadSelectionRun(exec)
    const findings: CheckFinding[] = []
    if (!run) {
      findings.push({
        id: 'pool.run',
        level: 'fail',
        detail: 'no succeeded lead-selection run found in the deployment — run the reference cycle first',
      })
      return finalizeReport('lead-quality', `db:${DATABASE_URL_LABEL}`, startedAt, findings)
    }

    // The deployment's own config is the assertion source: tuning, tiers,
    // quota, and the engine selection the per-engine exercise walks.
    const config = loadReferenceConfig(run.workspaceId)
    const scoring = config.leadScoring
    if (!scoring) {
      findings.push({
        id: 'pool.config',
        level: 'fail',
        detail: 'the reference deployment config has no leadScoring block — the lead-quality check needs one',
      })
      return finalizeReport('lead-quality', `db:${DATABASE_URL_LABEL}`, startedAt, findings)
    }

    findings.push({
      id: 'pool.sampled',
      level: 'pass',
      detail: `sampled ${run.leads.length} scored leads from run ${run.runId} (started ${run.startedAt})`,
    })

    findings.push(
      ...verifyLeadQuality({
        sampled: run.leads,
        sourceCandidates: REFERENCE_CANDIDATES,
        tuning: normalizeCriteriaWeights(config.icp.criteria),
        tiers: scoring.tiers,
        quota: scoring.monthlyQuota,
      }),
    )

    // Per-engine exercise: EVERY configured engine, one at a time.
    findings.push(
      ...(await exerciseEngines({
        engines: [config.purchaseSignals.engine.primary, config.purchaseSignals.engine.fallback],
        query: { keywords: config.marketIntel.keywords, regions: config.marketIntel.regions },
        tuning: normalizeCriteriaWeights(config.icp.criteria),
        now: new Date(),
      })),
    )
    return finalizeReport('lead-quality', `db:${DATABASE_URL_LABEL}`, startedAt, findings)
  } finally {
    await close()
  }
}

// ---------------------------------------------------------------------------
// Check 2 — credit reconciliation
// ---------------------------------------------------------------------------

async function runCreditReconcile(): Promise<CheckReport> {
  const startedAt = new Date().toISOString()
  const catalog = priceCatalog()
  const { exec, close } = openDb()
  try {
    const workspaceIds = await ledgerWorkspaces(exec)
    const ledger = new PgCreditLedger(exec, catalog)
    const workspaces: WorkspaceCreditFacts[] = []
    for (const workspaceId of workspaceIds) {
      workspaces.push({
        workspaceId,
        reconciliation: await ledger.reconcile(workspaceId),
        usageRows: await usageRows(exec, workspaceId),
      })
    }
    return finalizeReport(
      'credit-reconcile',
      `db:${DATABASE_URL_LABEL}`,
      startedAt,
      verifyCreditReconciliation({ workspaces, catalog }),
    )
  } finally {
    await close()
  }
}

// ---------------------------------------------------------------------------
// Check 3 — deploy smoke
// ---------------------------------------------------------------------------

async function shell(command: string, env: Record<string, string> = {}): Promise<{ ok: boolean; output: string }> {
  try {
    const { stdout, stderr } = await execFileAsync('bash', ['-c', command], {
      cwd: REPO_ROOT,
      env: { ...process.env, ...env },
      maxBuffer: 16 * 1024 * 1024,
    })
    return { ok: true, output: `${stdout}${stderr}`.trim() }
  } catch (error) {
    const err = error as { stdout?: string; stderr?: string; message: string }
    return { ok: false, output: `${err.stdout ?? ''}${err.stderr ?? ''}${err.message}`.trim() }
  }
}

async function probe(port: number, path: string): Promise<{ ok: boolean; body: string }> {
  try {
    const response = await fetch(`http://127.0.0.1:${port}${path}`, { signal: AbortSignal.timeout(5_000) })
    return { ok: response.ok, body: await response.text() }
  } catch (error) {
    return { ok: false, body: error instanceof Error ? error.message : String(error) }
  }
}

async function probeService(port: number): Promise<CheckFinding> {
  const health = await probe(port, '/health')
  return {
    id: `smoke.health.${port}`,
    level: health.ok ? 'pass' : 'fail',
    detail: health.ok
      ? `service :${port} health green`
      : `service :${port} health check failed: ${health.body.slice(0, 200)}`,
  }
}

const DASHBOARD_VIEWS: readonly { readonly route: string; readonly marker: string }[] = [
  { route: '/', marker: 'overview' },
  { route: '/runs', marker: 'runs' },
  { route: '/approvals', marker: 'approvals' },
  { route: '/credits', marker: 'credits' },
  { route: '/leads', marker: 'leads' },
]

async function runDeploySmoke(): Promise<CheckReport> {
  const startedAt = new Date().toISOString()
  const findings: CheckFinding[] = []

  // Terraform plan clean — same bar as CI's terraform-fixture-plan job,
  // against the committed fixture with throwaway runtime credentials. The
  // terraform root is infra/terraform (multi-file root, no main.tf).
  if (!existsSync(join(REPO_ROOT, 'infra/terraform')) || !existsSync(join(REPO_ROOT, 'infra/terraform/variables.tf'))) {
    findings.push({ id: 'smoke.terraform', level: 'fail', detail: 'infra/terraform not found — run the check from the repository root' })
  } else {
    const fmt = await shell('terraform -chdir=infra/terraform fmt -check -recursive .')
    findings.push({ id: 'smoke.terraform.fmt', level: fmt.ok ? 'pass' : 'fail', detail: fmt.ok ? 'terraform fmt clean' : `terraform fmt FAILED: ${fmt.output.slice(0, 300)}` })

    if (fmt.ok) {
      const init = await shell('terraform -chdir=infra/terraform init -backend=false -input=false')
      findings.push({ id: 'smoke.terraform.init', level: init.ok ? 'pass' : 'fail', detail: init.ok ? 'terraform init ok' : `terraform init FAILED: ${init.output.slice(-400)}` })
      if (init.ok) {
        const validate = await shell('terraform -chdir=infra/terraform validate')
        findings.push({ id: 'smoke.terraform.validate', level: validate.ok ? 'pass' : 'fail', detail: validate.ok ? 'terraform validate ok' : `terraform validate FAILED: ${validate.output.slice(0, 300)}` })

        const creds = '/tmp/recurring-fixture-creds.json'
        const gen = await shell(`bash tests/fixtures/deploy/gen-fixture-credentials.sh ${creds}`)
        if (!gen.ok) {
          findings.push({ id: 'smoke.terraform.plan', level: 'fail', detail: `fixture credential generation FAILED: ${gen.output.slice(0, 300)}` })
        } else {
          const plan = await shell(
            `terraform -chdir=infra/terraform plan -input=false -refresh=false -var-file=${join(REPO_ROOT, 'tests/fixtures/deploy/reference.tfvars')} -out=/tmp/recurring-plan.tfplan`,
            { GOOGLE_CREDENTIALS: readFileSync(creds, 'utf8') },
          )
          findings.push({ id: 'smoke.terraform.plan', level: plan.ok ? 'pass' : 'fail', detail: plan.ok ? 'terraform plan clean against the reference fixture' : `terraform plan FAILED: ${plan.output.slice(-400)}` })
        }
      }
    }
  }

  // Health checks — the native stack's services. If something is down, boot
  // the stack once (infra/start-native-stack.sh) and re-probe: a reboot the
  // check had to perform is a warning, not a silent pass.
  let reboots = 0
  for (const port of SERVICE_PORTS) {
    let health = await probeService(port)
    if (health.level === 'fail') {
      reboots += 1
      const boot = await shell('bash infra/start-native-stack.sh')
      findings.push({
        id: 'smoke.stack.reboot',
        level: 'warn',
        detail: `service :${port} was down — booted the native reference stack via infra/start-native-stack.sh: ${boot.ok ? 'boot script ran' : boot.output.slice(0, 200)}`,
      })
      health = await probeService(port)
    }
    findings.push(health)
  }

  // Dashboard loads — every ops view renders its marker from the live stack.
  for (const view of DASHBOARD_VIEWS) {
    const page = await probe(3000, view.route)
    const ok = page.ok && page.body.includes(`data-view="${view.marker}"`)
    findings.push({
      id: `smoke.dashboard${view.route === '/' ? '' : view.route.replaceAll('/', '.')}`,
      level: ok ? 'pass' : 'fail',
      detail: ok
        ? `dashboard ${view.route} loads and renders view '${view.marker}'`
        : `dashboard ${view.route} FAILED to render view '${view.marker}' (${page.ok ? 'marker missing' : page.body.slice(0, 200)})`,
    })
  }

  const target = `${BASE_URL} (services: ${SERVICE_PORTS.join(', ')}${reboots > 0 ? '; rebooted once' : ''})`
  return finalizeReport('deploy-smoke', target, startedAt, findings)
}

// ---------------------------------------------------------------------------

const DATABASE_URL_LABEL = process.env.DATABASE_URL ?? 'postgres://bloom:bloom@127.0.0.1:5432/bloom'

async function main(): Promise<void> {
  const check = process.argv[2] as CheckName | undefined
  if (check !== 'lead-quality' && check !== 'credit-reconcile' && check !== 'deploy-smoke') {
    console.error(USAGE)
    process.exit(2)
  }
  const report =
    check === 'lead-quality'
      ? await runLeadQuality()
      : check === 'credit-reconcile'
        ? await runCreditReconcile()
        : await runDeploySmoke()

  for (const entry of report.findings) {
    console.log(`${entry.level.toUpperCase().padEnd(4)} [${entry.id}] ${entry.detail}`)
  }
  console.log(`\n${check}: ${report.passed ? 'PASSED' : 'FAILED'} (${report.findings.length} findings)`)
  console.log(JSON.stringify(report, null, 2))
  process.exit(report.passed ? 0 : 1)
}

main().catch((error: unknown) => {
  console.error('recurring check crashed:', error)
  process.exit(1)
})

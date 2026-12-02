# Recurring functional checks — schedules (D4, v3.2)

Three weekly checks run against the reference deployment on the local native
stack (`infra/start-native-stack.sh`) on the Obvious project sandbox. Each is
registered as an Obvious recurring task (rrule, assignee `obvious`) so every
run appears as a subtask in the task tree during the first month of piloted
operation.

## Registered schedules

| v3.2 name | Check | rrule (UTC) | What it asserts |
|---|---|---|---|
| `intent-signal-weekly-scan` | `lead-quality` | `FREQ=WEEKLY;BYDAY=MO;BYHOUR=6;BYMINUTE=0` | Sampled scored leads verified against live sources; A-tier accuracy ≥ 85%; routing truth table (score ≥ 65, crm_match → Outreach, no_match → ICP Discovery, research stage → watch); the scan exercised against EACH registered engine separately (Obvious primary and the fallback), so a rotting fallback cannot hide behind the primary |
| `credit-ledger-weekly-reconcile` | `credit-reconcile` | `FREQ=WEEKLY;BYDAY=TU;BYHOUR=6;BYMINUTE=0` | Usage-transaction credits mirror usage-record costs; reported balance equals the net transaction delta; every usage record priced against the deployment catalog (variant `tool:model` key first, bare tool key as fallback) |
| `reference-deploy-weekly-smoke` | `deploy-smoke` | `FREQ=WEEKLY;BYDAY=WE;BYHOUR=6;BYMINUTE=0` | Terraform fmt/init/validate and a clean plan against the committed reference fixture; all native-stack services report healthy; the dashboard renders the overview, runs, approvals, credits, and leads views |

## Run procedure (each scheduled run)

1. From the repository root on the project sandbox
   (`/home/user/work/bloom`), ensure the reference stack is up:
   `bash infra/start-native-stack.sh` (idempotent — reports each service).
2. Run the check: `pnpm exec tsx tests/recurring/run-check.ts <check>`.
3. On `PASSED`, report success with the findings summary
   (`n findings`, plus any `WARN` lines — warnings do not fail the check).
4. On `FAILED` (exit 1), report failed with the failing finding ids and
   details; findings carry enough context to act without re-running.

## First month of piloted operation

Every scheduled run creates a visible subtask in the task tree. After four
weeks of runs, review the accumulated findings before extending the schedule
set: false-positive rates, quota-warning trajectory
(`pool.quota` — the reference pool holds 4 candidates against a monthly quota
of 50), and whether per-engine lead-quality continues to pass for the fallback
engine. v3.2 adds the treg.to engine; when the reference deployment registers
it, the per-engine check picks it up from deployment config without code
changes.

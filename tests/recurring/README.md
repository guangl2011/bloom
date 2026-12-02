# tests/recurring — Layer-2 scheduled functional checks (spec §7 Layer 2)

Three weekly checks that run against the **reference deployment's local native
stack** (`infra/start-native-stack.sh` — the project sandbox has no Docker, so
`compose-local.sh` cannot boot there; the cloud deploy stays credential-gated
and out of scope). The deployment database is read-only to the checks; mocks
live only at the scan transport seam, identical to the e2e. Zero external sends.

```bash
pnpm exec tsx tests/recurring/run-check.ts lead-quality
pnpm exec tsx tests/recurring/run-check.ts credit-reconcile
pnpm exec tsx tests/recurring/run-check.ts deploy-smoke
```

Each run prints per-finding lines plus a JSON `CheckReport`; exit 0 iff no
finding failed (warnings never flip the verdict).

## What each check asserts

| Check (schedule name) | Asserts | Failure means |
|---|---|---|
| `lead-quality` (`intent-signal-weekly-scan`) | Sampled scored leads verified against the live source (contact fields, internal_v1 score/tier recomputation, A-tier accuracy ≥ 85%); EVERY configured scan engine exercised separately — primary and fallback each served their own run — so a rotting fallback cannot hide; v3.2 Intent Signal routing: score ≥ 65 → crm_match → Outreach / no_match → ICP Discovery, research-stage signals stay on watch | Service commitment at risk — or a fallback silently rotted |
| `credit-reconcile` (`credit-reconciliation-weekly`) | Per workspace: usage credits == balance delta; every tool call priced; cost == units × catalog price | Cost tracking drift |
| `deploy-smoke` (`staging-deploy-weekly-smoke`) | terraform fmt/init/validate/plan clean against the fixture; stack health checks green; every dashboard view loads | Deploy path broken — blocks next onboarding |

## Engine coverage and v3.2

Engine selection is config, never code (locked decision 3): the engine list
walked by the lead-quality check comes from the deployment's own workflow
config. Today's v3.1 reference config selects Obvious primary / Deepline
fallback — so the check exercises both engines today. When the v3.2 engine PR
flips the config to Deepline primary / treg.to fallback, the check covers
treg.to with zero edits here. A config naming an engine no adapter can build
fails the check loudly (`scan.registry`) — an unexercisable fallback is
exactly the rot this check hunts.

## Environment

| Variable | Default | Meaning |
|---|---|---|
| `DATABASE_URL` | `postgres://bloom:bloom@127.0.0.1:5432/bloom` | Deployment database (read-only) |
| `BLOOM_BASE_URL` | `http://127.0.0.1:3000` | Dashboard base URL |
| `BLOOM_SERVICE_PORTS` | `4101,4102,4103,3000` | Native-stack service ports |
| `BLOOM_PRICE_CATALOG` | in-repo reference catalog (JSON object) | Deployment price catalog override |

## Schedules

The three checks are registered as Obvious scheduled tasks (rrule, weekly) —
see `docs/ops/recurring-schedules.md` for the registry (names, rrules, run
commands, and the first-month piloted-operation tree).

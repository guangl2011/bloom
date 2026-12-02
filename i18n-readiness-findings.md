# i18n Readiness Findings — Bloom Ops Dashboard (EN / 简体中文)

**Task:** todo_9hytrzN3 (read-only research, no code changes, no PR)
**Brief (Richard):** “language 需能设置多语言，先英文/中文；生成对应中文版”
**Base examined:** `release/v1.0-pilots`, head `2310179` (“feat(web): dashboard v3.2 — left-sidebar IA per spec §4.1 (#15)”)
**Method:** every claim below names a file read at this head. Line numbers are from the working tree at `2310179`.

---

## 1. Framework and routing structure

**Stack (read: `apps/web/package.json`, `apps/web/next.config.ts`):** Next.js **15.5** with React 19, TypeScript, **App Router only** (there is no `pages/` directory anywhere in `apps/web`; `find apps/web/app -type f` lists 15 route files plus `dashboard.css`). `next.config.ts` sets `output: 'standalone'` (Docker/compose deploy) and `transpilePackages: ['@bloom/interfaces', '@bloom/db', '@bloom/svc-approval']` — workspace packages ship raw TS sources.

**All 12 IA routes from PR #15** (each confirmed by a `page.tsx` under `apps/web/app/`, and each asserted in `tests/e2e/dashboard-smoke.sh` with its `data-view` marker):

| Route | File | `data-view` marker | Notes |
|---|---|---|---|
| `/` | `app/page.tsx` | `overview` | Overview tiles + agent roster |
| `/pipeline` | `app/pipeline/page.tsx` | `pipeline` | `export const dynamic = 'force-dynamic'` |
| `/agents` | `app/agents/page.tsx` | `agents` | `force-dynamic` |
| `/intent-signal` | `app/intent-signal/page.tsx` | `agent-revenue-intelligence` | thin wrapper → `AgentPageView` |
| `/icp-discovery` | `app/icp-discovery/page.tsx` | `agent-icp` | thin wrapper |
| `/lead` | `app/lead/page.tsx` | `agent-lead` | wrapper + `LeadsView` |
| `/outreach` | `app/outreach/page.tsx` | `agent-outreach` | thin wrapper |
| `/ad` | `app/ad/page.tsx` | `agent-ad` | thin wrapper |
| `/conversion` | `app/conversion/page.tsx` | `agent-conversion` | thin wrapper |
| `/settings/icp-config` | `app/settings/icp-config/page.tsx` | `settings-icp-config` | static content |
| `/settings/integrations` | `app/settings/integrations/page.tsx` | `settings-integrations` | static content |
| `/settings/credits` | `app/settings/credits/page.tsx` | `settings-credits` | renders `CreditsView` |

Plus non-page routes: `app/layout.tsx` (root shell), `app/api/approvals/decide/route.ts` (decision POST), `app/health/route.ts`. **No route segments are localized** — the URL namespace is flat English; there is no `app/[locale]/` segment, no `middleware.ts` anywhere in `apps/web`.

**Server/client split:** pages are React Server Components (several async, reading the deployment DB at request time — `pipeline/page.tsx`, `agents/page.tsx`, `lead/page.tsx`, and every `AgentPageView` render). The client components are `Sidebar`, `ApprovalQueue` (+`useApprovalQueue`) — both carry `'use client'` at line 1. Any i18n mechanism must work across that RSC/client boundary (dictionary passed down, or a client context provider wrapping the shell).

**Shell:** `app/layout.tsx` renders `<html lang="en">` (line 21) and `Sidebar` — the `<html lang>` attribute is one of the few places the locale is physically set today, and a language switch must update it.

## 2. Where user-facing strings live (inventory + rough counts)

There is **no string-extraction layer of any kind**. Every user-facing string is inline in JSX or in the `lib/agents.ts` catalog. The full string-bearing surface (read line-by-line; counts are manual from reading each file, they include titles, subtitles, table headers, button labels, empty states, and prose paragraphs):

| Area | Files | Est. strings | What's there |
|---|---|---|---|
| Agent catalog + nav constants | `lib/agents.ts` | ~33 | 6 display `name`s (lines 44, 57, 70, 83, 96, 109), 6 `mission` paragraphs (one ~3 lines each), `DASHBOARD_NAV` 3 labels (line 121), `WORKFORCE_NAV` derived from catalog (line 130), `SETTINGS_NAV` 3 labels (line 134), `USER_MENU` 3 labels (line 139) |
| Overview | `app/page.tsx` | ~15 | h2 “Overview”, lede, 4 tile labels (lines 39–56), link texts, “Agent roster” title, package-driven-activation subtitle, “(no runs recorded yet)” suffix, closing “Display names follow spec v3.2…” lede |
| Pipeline | `app/pipeline/page.tsx` | ~12 | h2, lede, 3 tile labels (lines 40–52), 2 section titles + subtitles, `Approval queue (${pending.length} pending)` interpolated title (line 64), agents section |
| Agents | `app/agents/page.tsx` | ~8 | h2, lede, “Agent {n} · {name}” label, “open page →”, `run${s}` plural (line 33), `pending gate action${s}` (line 35), “no approval gate” |
| Shared agent layout | `components/AgentPageView.tsx` | ~8 | “Agent runs” title + subtitle (lines 47–48), empty state “No runs recorded for this agent yet.” (line 50), gate card title `` `${agent.name} — approval gate` `` (line 57), gate subtitle (line 58), empty-gate string with interpolated `{agent.name}` (line 60), “Display names follow spec v3.2 — backend id: …” (line 68) |
| Approval console | `components/ApprovalQueue.tsx` | ~20 | error banner template (line 30), “Pending approvals (n)” title + P0 subtitle, empty-queue string (line 34), **two table header rows** (`Action, Reason, Requested by, Requested (UTC), Decision` lines 37–41; `Action, Reason, Decision, Approver, Decided (UTC), Note` lines 73–79), buttons `Approve` / `Reject` (lines 63, 70), busy label `Recording…` (line 63), `run: {id}` prefix, `Recent decisions` title + audit subtitle |
| Runs table | `components/RunsView.tsx` | ~12 | long empty state (lines 9–12), card title/subtitle, 9 table headers (lines 18–27) |
| Leads | `components/LeadsView.tsx` | ~17 | empty state (lines 15–18), 3 tile labels (lines 26, 37, 46), accuracy-badge words `no data / unverified / meets target / below target` (lines 40–44), interpolated “A-tier accuracy (target ≥ n%)” label (line 37), 2 section titles + subtitles, 5 table headers |
| Credits | `components/CreditsView.tsx` | ~19 | empty state (lines 10–13), 3 tile labels, `formatCredits(x) + ' credits'` suffix (line 21), 2 section titles + subtitles, 9 table headers |
| UI primitives | `components/ui.tsx` | ~3 | `SourceNote`’s two messages (lines 33–34): “Sample data — approval/agent services not yet wired (D3b/D3f)…” and “Live data from the Bloom services.” |
| Lead wrapper | `app/lead/page.tsx` | ~2 | “Lead pool” card title + subtitle |
| Settings | `app/settings/icp-config/page.tsx`, `.../integrations/page.tsx`, `.../credits/page.tsx` | ~18 | h2 + lede each; icp-config has two prose paragraphs about intake sheet 6 (lines 15–21); integrations: “Connected accounts” + Nango OAuth prose; credits: h2 + lede |
| Shell | `app/layout.tsx` | 2 | metadata title + description (lines 5–6) |
| **Total UI chrome** | | **≈ 150–170** | |
| Server-side error strings | `lib/decision-input.ts` (5 validation messages, lines 25–29), `lib/approval-gateway.ts` (lines 39, 70), `lib/data-pg.ts` line 47 (`DATABASE_URL is not set…`), `app/api/approvals/decide/route.ts` fallback `'decision failed'` | ~10 | These travel to the UI as `error` text in the `ApprovalQueue` banner and API 4xx/5xx bodies |

**Interpolation hotspots an i18n layer must handle** (all currently template literals / concatenation): pending-count titles, agent-name-embedded titles and empty states (`AgentPageView.tsx` lines 57, 60), plural suffixes done by hand (`run`/`runs`, `action`/`actions` — `agents/page.tsx` lines 33–35), and `agent.mission.split(';')[0]` truncation in `app/page.tsx` line 63 — note Chinese uses `；` (full-width), so a semicolon-split on the zh mission must split on both.

## 3. The user-menu Language item — decorative today

`lib/agents.ts` line 138–142 defines `USER_MENU = [{ label: 'Profile' }, { label: 'Language · EN / 中文' }, { label: 'Sign out' }]` — **none of the three entries has an `href`**. `components/Sidebar.tsx` renders href-less items as inert `<span className="nav-item nav-item--static">` (lines 67–71), so “Language · EN / 中文” is **purely decorative**: no click handler, no route, no state. Two tests pin it exactly as-is: `components/Sidebar.test.tsx` line 82 and `lib/agents.test.ts` lines 66–67 both assert `['Profile', 'Language · EN / 中文', 'Sign out']`. Both tests will need updating when the item becomes functional (and the label itself — including its literal “中文” — becomes a translated string).

## 4. Existing i18n tooling or locale files

**None.** `grep -rni "i18n|next-intl|react-i18next|locale|locales|translations"` over `apps/web`, `packages`, `services` returns only incidental matches: `toLocaleString('en-US', …)` hardcoded for the credits period label in `lib/data-pg.ts` lines 213 and 243, and `localeCompare` sort calls (`lib/view-models.ts` line 150, `packages/db/src/migrate.ts` line 47). There is no `messages/` or `locales/` directory, no `i18n` package in any `package.json`, no middleware, no locale cookie/session logic. Everything is English-only with `en-US` formatting assumptions baked in.

## 5. Recommended approach options for this stack

Context that constrains the choice: ~150–170 strings, 2 languages (EN + zh-CN), App Router with a mixed RSC/client tree, no auth/session yet (v1.0 single-tenant — see the comment in `app/api/approvals/decide/route.ts` lines 5–8), `html lang="en"` hardcoded in the layout, and a smoke test that asserts stable `data-view` markers.

| Option | Tradeoffs for this app |
|---|---|
| **A. `next-intl` (App Router native)** | Pros: first-class App Router support (server `getTranslations` + client hook from one dictionary), locale routing or cookie-based locale without a route change, `<html lang>` handled, ICU plurals/interpolation solve the hotspots in §2. Cons: adds a dependency and a provider setup; full locale-path routing (`/zh/pipeline`) would **break the 12 asserted route URLs** unless we use the cookie/`localePrefix: 'never'` mode. Best fit if the spec wants industry-standard tooling and future locales. |
| **B. `react-i18next` / `i18next`** | Pros: the most battle-tested API, works in client components easily. Cons: awkward in RSCs (needs extra resource wiring per request), more setup than the app needs; its strength (runtime language switching of heavy SPA state) exceeds the requirement. |
| **C. Lightweight custom dictionary (recommended for v1)** | A `lib/i18n/` module: `en.ts` and `zh-CN.ts` dictionaries with the same key tree, a `t(key, params)` pure function, and a small client context (`LanguageProvider` + `useLanguage`) with the choice in a cookie or `localStorage`; RSCs read the cookie directly (available in App Router via `cookies()` making pages dynamic — three agent/pipeline pages already are). Pros: zero dependencies, ~1 day of setup, typed keys (dictionaries can be typed `satisfies Record<Key, string>` so a missing zh key is a type error), full control over the RSC/client boundary, no route changes so the smoke test stays valid. Cons: you own plurals/interpolation by hand (trivial at ~170 strings), and every future locale must be added manually. |

**Recommendation: Option C** for v1, structured so a later migration to `next-intl` is mechanical (keep keys flat and namespaced by view: `nav.*`, `overview.*`, `approval.*`, `agents.*`). Reverses toward Option A if the spec locks more than ~3 locales or needs rich ICU formatting (dates/numbers beyond what `Intl` already gives for free).

**Agent display names / missions (`lib/agents.ts`):** the catalog is already a single-source-of-truth seam (its own header comment, lines 1–8, says display names are a presentation-only concern kept out of the backend). The natural move: keep `AGENT_CATALOG` ids/numbers/hrefs unchanged, add per-locale `name`/`mission` maps (e.g. `nameKey: 'agent.intent-signal.name'`), so `WORKFORCE_NAV` labels and `AgentPageView`’s h2/lede translate for free. `agentDisplayName()` (line 123) becomes locale-aware. Backend agent ids (`packages/interfaces AGENT_IDS`, e.g. `revenue-intelligence`) stay untranslated machine identifiers — they surface as `requestedBy` in approval tables and should stay as-is.

**Approval-gate labels:** the brief says “Approve/Review/Reject”. The code implements a two-way decision — `Approve` and `Reject` buttons (`ApprovalQueue.tsx` lines 63, 70), posting `approved: true|false` (`useApprovalQueue.tsx` `decide`). There is **no “Review” action** in the code; the third word maps to nothing. The spec must either (a) translate only Approve/Reject (批准 / 拒绝) and treat “Review” as the standing review workflow, or (b) add a real third decision, which is **not a translation task** — it changes the gateway contract (`lib/approval-gateway.ts`, `services/approval`, audit semantics) and is out of scope for i18n. Status badges (`approved`/`rejected`, `success`/`failed`/`running`/`retrying`) are raw enum values rendered directly (`ui.tsx` `RunStatusBadge`, `ApprovalQueue` line 96); translation means mapping enums → locale labels, and the smoke test does not depend on their text (it checks only `data-view` markers — verified in §7).

## 6. Backend-sourced dynamic content in the UI

What the UI renders from data rather than code, and where it comes from:

- **Run ids / workflow ids / agent ids / trigger / status** (`RunsView.tsx`): `workflowId` values are snake_case machine names (`purchase_signals`, `lead_discovery`, `outreach_sequence`, `market_intel` — `lib/fixtures.ts` lines 21–89 and the same values written by agent services). **Not localizable text; leave English/mono in both languages.**
- **Approval `reason` and `payloadSummary`**: generated at runtime by agent services in English, e.g. `services/agents/src/agents/conversion.ts` line 58 `` `advance ${opportunity.opportunityId} to ${opportunity.nextStage}` ``, `services/agents/src/agents/outreach.ts` line 104 `` `send draft ${draftId} to ${lead.contact}` ``, `services/agents/src/agents/revenue-intelligence.ts` line 39. These are **LLM/service-composed operational strings** with embedded identifiers; translating them properly requires either structured reason codes (backend change across the approval contract) or LLM translation at raise time. **Recommendation: keep them English in v1** — they are audit-relevant, id-laden, and the cost of structured reason codes is a backend contract change far beyond this feature. The spec should state this explicitly.
- **Agent missions**: the workflow YAML (`deployments/reference/workflow.yaml`) is English-authored (e.g. `icp_description` line 52, customer name lines 7/277), but the **dashboard does not render missions from YAML** — `AgentPageView` renders `agent.mission` from the UI catalog (`lib/agents.ts`), and the YAML’s mission-ish fields never reach a page. So the visible missions translate via the catalog dictionaries (§5); no backend change.
- **Credits `periodLabel`**: `new Date().toLocaleString('en-US', { month: 'long', year: 'numeric' })` hardcoded in `lib/data-pg.ts` lines 213, 243. To localize, either pass the locale through (the view model already carries it as a plain string) or move to `Intl.DateTimeFormat(locale)` at render time in `CreditsView`. Small, contained, worth including in v1.
- **Audit event `detail`** (`RunsView` audit column) comes from `lib/data-pg.ts` line 130 (`step ${step.stepId}: ${step.error}`) — machine-shaped; English in v1.
- **Fixture `reason`/`payloadSummary` strings** (`lib/fixtures.ts` lines 107–128): English sample data shown until D3b/D3f wire live services; same policy as live reasons — English in v1.

**Net: no backend changes are required for v1 of the language feature.** The only backend-adjacent code touched is `lib/data-pg.ts`’s `periodLabel` (dashboard-local) — and the spec should record “structured, translatable gate reasons” as the follow-up if Chinese gate reasons ever become a requirement.

## 7. Test / smoke impact — what a language toggle must not break

`tests/e2e/dashboard-smoke.sh` (read in full) asserts, for each of the 12 routes, that the response HTML contains `data-view="<marker>"` (the `VIEWS` map at lines 12–25 and the check at line 46). Consequences:

1. **Route URLs must not change.** A locale-path scheme (`/zh/pipeline`) as the *default* breaks the smoke script’s `BASE_URL/route` loop. Cookie- or client-side language switching that keeps the 12 URLs intact is compatible by construction.
2. **`data-view` markers must stay language-independent.** They already are — values like `overview`, `agent-revenue-intelligence`, `settings-icp-config` come from code constants (`app/page.tsx` line 35, `AgentPageView.tsx` line 32, `app/settings/icp-config/page.tsx` line 7), not strings. A toggle must not rename or conditionalize them.
3. **Unit tests pin exact strings.** `Sidebar.test.tsx` line 82 and `lib/agents.test.ts` lines 66–67 assert the `USER_MENU` labels including “Language · EN / 中文”; `ApprovalQueue.test.tsx`, `RunsView.test.tsx`, `LeadsView.test.tsx`, `CreditsView.test.tsx` assert English copy. Any extraction moves these assertions to dictionary keys or pins them to the `en` locale explicitly — the spec’s verification section should require tests to run against the `en` dictionary by default and add a zh dictionary-completeness test (every `en` key exists in `zh-CN`) rather than re-asserting prose.
4. **`<html lang>`**: currently hardcoded `en` (`app/layout.tsx` line 21). The toggle must update it (client `document.documentElement.lang` or server-rendered per cookie) — both for accessibility and because it is the cleanest hydration-independent signal.
5. **`force-dynamic` pages are already dynamic** (`pipeline`, `agents`, `lead`, all `AgentPageView` pages), so reading a locale cookie server-side adds no new rendering mode; the static pages (`/`, `/settings/*` — note `/` uses the fixture data path without `force-dynamic`) would become dynamic if the locale is read server-side, or stay static if the language applies client-side only. This is the main architectural fork the spec must decide: **server-rendered locale (cookie) vs client-hydrated locale (localStorage)**.

---

## Summary for the spec

- 12 flat App Router routes, RSC-heavy with a small client surface (`Sidebar`, `ApprovalQueue`); no route localization exists or is asserted by tests.
- ≈150–170 UI strings, all inline or in `lib/agents.ts`; ~10 server-side error strings; the catalog and `SourceNote`/`ui.tsx` are the cleanest seams.
- The Language menu item is decorative (`USER_MENU` has no `href`; `Sidebar` renders it inert); two tests pin its exact label.
- No i18n tooling today; recommend a lightweight typed dictionary (Option C) with keys namespaced per view, agent names/missions moved to locale maps keyed off the existing `AGENT_CATALOG`, Approve/Reject translated (no “Review” action exists in code), and dynamic backend content (gate reasons, run/workflow ids, audit details) left English in v1 — no backend changes required.
- Hard constraints: keep the 12 route URLs and `data-view` markers stable; update the two `USER_MENU` label tests and the component tests to the dictionary; set `<html lang>` from the chosen locale; decide cookie (server-rendered) vs localStorage (client-hydrated) as the locale store.

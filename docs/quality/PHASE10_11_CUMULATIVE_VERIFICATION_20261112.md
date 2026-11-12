# Phase 10–11 cumulative verification checkpoint — 12 November 2026

## Scope and provenance

- Integration branch: `integration/phase10-11-d064`.
- Latest focused attendance UI fix and browser run: `adfee0ec19dc7791c6f2e965ad28e68408574f17`.
- Integrated Vitest and migration checksum evidence: `ac107ea41ec88d9688d6717e09693c0a5f7ae64b` (prior source checkpoint).
- Phase 11 authenticated browser evidence source: `e33eced4d0c13a7a4d7cbbfa1930f1ef0fe79183`.
- Phase 10 notice/inbox browser evidence source: `e8644318fcb9d56293e2dae83dcc2e6cf7d7ec9b`.
- Phase 10 result-sheet browser acceptance evidence source: `5a23445b8089e043807fd61b234052f2f0ab1683`.
- Phase 10 learning identity-revocation browser acceptance evidence source: `009a0128c01802670725e79833006a09a931499f`.
- The result-sheet commits modify fixture/test and browser verification harnesses, not application implementation. This document **does not claim a cumulative re-run at the current HEAD**.
- This newer checkpoint supersedes _pending test-run_ statements in the 11 November integration snapshot; it does not supersede that document's policy blocks or unaccepted requirements.
- Reports were read from private disposable local test runs and reduced to non-sensitive outcomes. Database passwords, nonces, authentication fixtures, raw logs, session cookies and PDFs are **not included**.

## Phase 10 attendance notification browser — 12 November 2026

The attendance class selector is constrained to its parent width by a scoped
`#attendance-class` rule in `app/globals.css`; the browser assertion was not
weakened and horizontal overflow was not hidden. The production build passed
with the required synthetic local environment. A fresh, labeled, mountless
PostgreSQL 17 tmpfs database bound only to loopback was used by the guarded
runner, with nonce attestation, fresh migrations and exact checksum
verification. Synthetic accounts exercised all four browser scenarios:

- **PASS** `P10-ATTENDANCE-BR-01` — current exact Form Teacher delivery and metadata privacy.
- **PASS** `P10-ATTENDANCE-BR-02` — support and foreign-school isolation.
- **PASS** `P10-ATTENDANCE-BR-03` — inbox read and authorized attendance deep link.
- **PASS** `P10-ATTENDANCE-BR-04` — 375px responsive layout, axe WCAG checks and signed-out denial.

Result: **4/4 attendance browser scenarios passed** at
`adfee0ec19dc7791c6f2e965ad28e68408574f17`. The disposable runner removed its
owned database container and left ports 5434 and 3001 free. This is focused
attendance acceptance only; result-sheet notification browser coverage,
persisted BFCache coverage and whole-phase acceptance remain separate gates.

## Phase 10 result-sheet notification delivery — 12 November 2026

Extended the existing result-sheet evidence/review integration case to exercise
the real module delivery worker. On a fresh nonce-attested PostgreSQL 17 tmpfs
database, Prisma generation, all 89 migrations, exact checksum verification and
the focused test passed. The test verifies that the current verified section
reviewer receives the pending evidence notification, approval suppresses that
now-ineligible delivery, and the exact current teacher receives the review
notification with the result-sheet evidence deep link. Inbox content remains
generic and does not expose marks or source payloads.

Command:
`npx vitest run src/modules/assessments/questions.integration.test.ts -t 'prepares and delivers DB-frozen result-sheet review notifications with current audience suppression'`

Result: **1 passed, 19 filtered/skipped**. This is database-backed worker,
audience and suppression coverage. The separate authenticated result-sheet
browser slice below verifies delivery and current authorization through the
production UI; neither slice completes overall P10-07/P10-08.

## Phase 10 authenticated result-sheet browser — 12 November 2026

The guarded browser runner used a fresh nonce-attested PostgreSQL 17 tmpfs
database, loopback-only port binding, Prisma Client generation, fresh migration
deployment and exact verification of all 89 applied migration checksums. The
focused fixture test passed **1 test** (19 filtered/skipped), and the production
build completed. Google Chrome **148.0.7778.96**, isolated Playwright and local
axe-core then passed all six authenticated scenarios:

- **PASS** `P10-RESULT-BR-01` — exact reviewer audience, source isolation,
  private inbox shape, wrong-role/wrong-scope and cross-school denial.
- **PASS** `P10-RESULT-BR-02` — confirmed persisted read state and keyboard
  deep link to the current reviewer workspace.
- **PASS** `P10-RESULT-BR-03` — independent review, stale reviewer delivery
  suppression, exact teacher delivery and idempotent replay.
- **PASS** `P10-RESULT-BR-04` — reviewer-scope revocation, reload and
  back/forward privacy; no protected reviewer content returned after revocation.
- **PASS** `P10-RESULT-BR-05` — both inbox and teacher evidence workspace fit
  375px without horizontal overflow, axe WCAG checks, and notification/source
  suppression after revoking the exact teacher assignments.
- **PASS** `P10-RESULT-BR-06` — sign-out invalidates the old session and
  protected reviewer data is denied.

Result: **6/6 scenarios passed** at source commit
`5a23445b8089e043807fd61b234052f2f0ab1683`. The runner removed its owned
database and left ports 5434 and 3001 free. This verifies the result-sheet
browser slice for P10-07 (`AUD-REQ-001`, `COM-REQ-001`) and a focused P10-08
acceptance gate only; no genuine persisted BFCache restoration or whole-phase
acceptance is claimed.

## Phase 10 learning identity-revocation browser — 12 November 2026

The existing learning browser workflow was extended with a sixth scenario.
After a second synthetic assignment was independently reviewed and released,
the exact student-account link was terminally revoked by the synthetic school
owner. The student's already-authenticated session then lost both released-task
and submission API access, and a reload concealed the protected task content.
The five existing browser scenarios also passed unchanged: owner/teacher/reviewer
workflow, submission/resubmission and teacher feedback, guardian/foreign/forged
identity denial, hidden-tab/back-forward and 375/768/1280 axe checks, and
withdrawal revocation.

The guarded runner used a fresh nonce-attested PostgreSQL 17 mountless tmpfs
database, loopback-only ports, Prisma Client generation, fresh deployment and
exact checksums for all 89 migrations. The focused fixture setup passed one
test (22 filtered), and the production build completed. Google Chrome
148.0.7778.96 and local axe-core were used.

Result: **6/6 learning browser scenarios passed** at source commit
`009a0128c01802670725e79833006a09a931499f`; owned container removed and ports
5434/3001 free. This closes only the terminal identity-revocation browser
slice. Terminal enrollment revocation, source-asset rights intersection in the
browser, persisted BFCache, and broader P10-08 acceptance remain open.

## Completed local gates

| Gate                                        | Outcome                              | Scope / qualification                                                                            |
| ------------------------------------------- | ------------------------------------ | ------------------------------------------------------------------------------------------------ |
| Fresh disposable PostgreSQL 17 migrations   | **PASS: 89/89**                      | Tmpfs, loopback-only, nonce-attested; fresh migration bootstrap                                  |
| Exact applied migration checksums           | **PASS**                             | Staged checksum report at `ac107ea41ec88d9688d6717e09693c0a5f7ae64b`                             |
| Cumulative Vitest                           | **PASS: 527/527 tests, 58/58 files** | Sequential run, ~911 seconds, at `ac107ea41ec88d9688d6717e09693c0a5f7ae64b`                      |
| Node regression guards                      | **PASS: 207/207**                    | Separate local terminal evidence                                                                 |
| Prettier, ESLint, TypeScript                | **PASS**                             | Separate local terminal evidence                                                                 |
| Next.js production build                    | **PASS**                             | Separate local terminal evidence                                                                 |
| Dependency audit                            | **PASS: 0 vulnerabilities reported** | `npm audit --audit-level=high` in local terminal evidence                                        |
| Phase 11 authenticated browser              | **PASS: 7/7 checks**                 | Isolated disposable DB and synthetic fixtures; source `e33eced4d0c13a7a4d7cbbfa1930f1ef0fe79183` |
| Phase 10 authenticated notice/inbox browser | **PASS: 12/12 checks**               | Isolated disposable DB and synthetic fixtures; source `e8644318fcb9d56293e2dae83dcc2e6cf7d7ec9b` |
| Phase 10 result-sheet authenticated browser | **PASS: 6/6 checks**                  | Chrome 148.0.7778.96; fresh 89-migration disposable DB; source `5a23445b8089e043807fd61b234052f2f0ab1683` |
| Phase 10 learning authenticated browser | **PASS: 6/6 checks** | Chrome 148.0.7778.96; fresh 89-migration disposable DB; source `009a0128c01802670725e79833006a09a931499f` |

## Phase 10 authenticated browser scenarios — 12/12 PASS

- **PASS** `P10-BR-01`
- **PASS** `P10-BR-02`
- **PASS** `P10-BR-03`
- **PASS** `P10-BR-10`
- **PASS** `P10-BR-11`
- **PASS** `P10-BR-04`
- **PASS** `P10-BR-05`
- **PASS** `P10-BR-06`
- **PASS** `P10-BR-12`
- **PASS** `P10-BR-07`
- **PASS** `P10-BR-09`
- **PASS** `P10-BR-08`

Covers independent school notice review/publication; student/guardian and cross-school isolation; in-app delivery state, deduplication and deep links; dead-letter replay; back/forward, hidden-tab and delayed-response concealment; responsive keyboard and axe accessibility checks; guarded printing; withdrawal; student membership/enrollment revocation; and cross-tab sign-out. A genuine persisted BFCache restoration assertion is not claimed by the harness.

## Phase 11 authenticated browser scenarios — 7/7 PASS

- **PASS** `P11-BROWSER-TRASH-AND-ISOLATION`
- **PASS** `P11-BROWSER-NATIVE-PRIVACY`
- **PASS** `P11-BROWSER-RESTORE`
- **PASS** `P11-BROWSER-PLATFORM-RECOVERY-AND-HOLD`
- **PASS** `P11-BROWSER-HISTORY-ACCESSIBILITY`
- **PASS** `P11-BROWSER-REVOKED-AUTHORITY`
- **PASS** `P11-BROWSER-SIGNOUT`

Covers trash and cross-tenant isolation, native hidden-tab/privacy and printing, authorized restoration, school/platform recovery and holds, browser history and accessibility, authority revocation, and sign-out.

## Incomplete acceptance and strict policy boundaries

- **P10-07 / P10-08: PARTIAL.** The notice/inbox, attendance, result-sheet and learning identity-revocation browser slices are verified, but are not equivalent to a fresh cumulative authenticated browser run of every Phase 10 communication, learning-resource, finance, academic, security and operational surface. Asset-rights intersection and enrollment revocation remain distinct learning gates. Reconcile existing per-slice evidence and the full requirements traceability before sign-off.
- **D-064: BLOCKED / PENDING CONTRACT.** Do not infer or enable recipient audiences for membership/ScopeGrant, school/subscription operational lifecycle events or Phase 11 trash outbox. Preserve source capture without falsely recording delivery success. Specify and separately test source-specific recipients, inactive-school visibility, authorization, revocation and retention before expanding delivery.
- **DEL-REQ-001 (Phase 11): PARTIAL at whole-phase level.** These seven browser scenarios and existing lifecycle database tests materially strengthen acceptance, but whole-module requirements traceability, retention/expiry and recovery operations still need final reconciliation.
- **D-063: PROTECTED.** Protected academic and audit history remains non-purgeable (`PURGE_BLOCKED`); no physical purge is authorized.
- Known Phase 10 browser limitation: genuine persisted BFCache restoration was not asserted in this harness; delivery crash/retry concurrency and revocation have separate database coverage. Keep any unverified release gate open.
- No production/shared databases, external notification providers, GitHub Actions, push, merge or deployment were involved in these local verification runs.

## Next acceptance actions

1. Reconcile the existing Phase 10 and 11 slice/browser evidence and all critical requirement IDs against D-023, D-063, D-064, security, privacy and operations requirements.
2. Run only **missing** authenticated workflows and failure-recovery cases with nonce-attested disposable synthetic databases; do not repeat the 527-test cumulative suite without a relevant code or requirement change.
3. Keep PR #111 and PR #112 draft and `main` unchanged until acceptance is explicit and evidence-backed.

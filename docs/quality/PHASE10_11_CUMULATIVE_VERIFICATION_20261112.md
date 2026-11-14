# Phase 10–11 cumulative verification checkpoint — 12–14 November 2026

## Phase 11 retention CLI failure/retry and current-source gates — 14 November 2026

At source commit `dd81156ba921aff4e5580520fdaa66099a8f7873`, the authenticated
retention CLI was exercised through a synthetic outbox-trigger failure,
transaction rollback, fresh-process retry and idempotent replay. The database
was a fresh PostgreSQL 17 instance, empty before migration deployment,
mountless-tmpfs with no mounts, and bound only to `127.0.0.1:5434`. Exact
checksums **89/89** and read-only nonce attestation passed.

- **PASS 1/1** focused failure/retry scenario; 13 unrelated tests filtered.
- **PASS 14/14** full Phase 11 lifecycle integration file.
- During the failed invocation, the test trigger raised only for its synthetic
  case's `TrashEventOutbox` insert. The CLI produced an allowlisted
  `EXECUTION` failure record. The case stayed at `PLATFORM` version 2 and
  event/outbox counts were unchanged, demonstrating transactional rollback.
- The test removed its own trigger/function in `finally`. A new process then
  reattested and authenticated, made exactly one transition to `PURGE_BLOCKED`
  with one immutable event/outbox pair, and retained lesson content/revisions.
  A third distinct run ID reported zero processed cases and left counts stable.
- **PASS 221/221** Node regression guards; full Vitest **532 passed, 1 skipped**
  across **58 passed, 1 skipped** files.
- **PASS** Prisma generation, fresh deployment, migration checksums,
  disposable nonce attestation, synthetic seed, Prettier, ESLint, TypeScript,
  production build and `npm audit --audit-level=high` (**0 vulnerabilities**).
- The full sequential local command exited 0; the owned disposable database
  container was removed and port 5434 released. No application server or
  browser was needed.
- `npm ci`, the `verify:local` wrapper and GitHub Actions were not run; local
  gates were run sequentially.

This verifies transaction rollback followed by a fresh authenticated process
retry. It does not simulate SIGKILL during an in-flight transaction or verify
production scheduler/restart behavior, durable monitoring, backlog/freshness
metrics, alerting or production operator identity. DEL-REQ-001 remains
**PARTIAL**. D-063 protected history remains non-purgeable and D-064 lifecycle
notification audiences remain pending. See the
[failure/retry record](./PHASE11_RETENTION_CLI_FAILURE_RETRY_CANDIDATE_20261114.md).

## Scope and provenance

- Integration branch: `integration/phase10-11-d064`.
- Latest Phase 11 local retention telemetry and cumulative verification source:
  `e2925ee2f9b810fa2a3652e19451f7cb726faa98`.
- Latest focused attendance UI fix and browser run: `adfee0ec19dc7791c6f2e965ad28e68408574f17`.
- Integrated Vitest and migration checksum evidence: `ac107ea41ec88d9688d6717e09693c0a5f7ae64b` (prior source checkpoint).
- Phase 11 authenticated browser evidence source: `e33eced4d0c13a7a4d7cbbfa1930f1ef0fe79183`.
- Earlier Phase 10 notice/inbox browser evidence source:
  `e8644318fcb9d56293e2dae83dcc2e6cf7d7ec9b`; the fresh rerun is recorded below.
- Phase 10 result-sheet browser acceptance evidence source: `5a23445b8089e043807fd61b234052f2f0ab1683`.
- Phase 10 learning identity-revocation browser acceptance evidence source: `009a0128c01802670725e79833006a09a931499f`.
- Phase 10 family/report/finance browser evidence source: `001657098ff086f5fc9406f6f8c296804668889f`.
- Phase 10 attendance-correction notification browser evidence source: `a831f455946d53dd7382e283f60fe614b392d538`.
- Phase 10 teacher-assignment notification browser evidence source: `29f9b8dd9fda46b549b6e03dac8ac935961927b4`.
- The result-sheet commits modify fixture/test and browser verification harnesses, not application implementation. At that earlier checkpoint, this document did not claim a cumulative current-HEAD re-run; the later current-source run at `64eb68ea662b4f096328f3205b2db65000b68e25` is recorded below.
- Comparing `e599b2d512dbd805e01ae6df73d6348bffa7360e` (class/catalog browser source) with the family run source `001657098ff086f5fc9406f6f8c296804668889f` shows no changes under `app/`, `src/` or `prisma/`. The class/library browser evidence remains applicable to those unchanged runtime sources; this family run did not rerun it.
- This newer checkpoint supersedes _pending test-run_ statements in the 11 November integration snapshot; it does not supersede that document's policy blocks or unaccepted requirements.
- Reports were read from private disposable local test runs and reduced to non-sensitive outcomes. Database passwords, nonces, authentication fixtures, raw logs, session cookies and PDFs are **not included**.

## Phase 11 authenticated retention CLI and current-source gates — 13 November 2026

At source commit `98507e69e448ceb0905acfb88d3be96f60787973`, the actual
`scripts/run-phase11-retention.ts` entry point was invoked in a separate child
process by the lifecycle integration suite. The database was a fresh
PostgreSQL 17 `myschoolboard_test` instance on mountless tmpfs, bound only to
`127.0.0.1:5434` and verified by a read-only nonce attestation. Migrations
were deployed before marker creation; **89/89 exact applied migration
checksums** passed.

- **PASS 1/1** focused authenticated retention CLI test; 12 other cases in the
  file were filtered out.
- **PASS 13/13** complete Phase 11 lifecycle integration file, including the
  new CLI test.
- The CLI rejected a mismatched nonce at attestation, a missing session at
  authentication and a teacher session at execution. The current platform
  operator processed one due synthetic case to `PURGE_BLOCKED`; an independent
  replay processed zero cases. Event/outbox counts increased exactly once;
  source lesson content and revisions remained present. Child output contained
  only the strict allowlisted JSON record and did not reveal cookies or the
  authentication secret.
- **PASS 221/221** Node regression guards; full `npm test` passed **531 tests
  with 1 skipped** across **58 passed and 1 skipped** Vitest files. The skipped
  test is not counted as passed.
- **PASS** Prisma generation, fresh deployment, synthetic local seed,
  read-only database attestation, Prettier, ESLint, TypeScript, production
  build and `npm audit --audit-level=high` (**0 vulnerabilities**).
- The full sequential local command exited 0. Cleanup removed the owned
  PostgreSQL container and released port 5434. No app, browser or profile was
  started for this database integration acceptance.
- `npm ci` and the `verify:local` wrapper were not run. The wrapper begins
  with a CI-only `npm run ci` step; equivalent local database, formatting,
  lint, type, regression, build and audit gates were run directly in sequence.
  No GitHub Actions were run.

This verifies the authenticated **local disposable-only** command path, not a
production scheduler, service identity, deployment cadence, durable monitoring,
backlog/freshness measurements, alerts, crash recovery or a production runbook.
DEL-REQ-001 remains **PARTIAL**. D-063 non-purgeable history and D-064 pending
Phase 11 notification audiences remain unchanged. See the
[CLI acceptance record](./PHASE11_RETENTION_OPERATOR_CLI_E2E_CANDIDATE_20261113.md)
and [operations contract](./PHASE11_RETENTION_OPERATIONS_CONTRACT_20261112.md).

## Phase 11 local retention telemetry and current-source gates — 13 November 2026

At source `e2925ee2f9b810fa2a3652e19451f7cb726faa98`, the existing explicit
development-only `verify:phase11:retention` command now emits one
schema-versioned, allowlisted JSON run record. It does not add a scheduler,
route, migration, recipient, retry or purge behavior. Attestation still
precedes session authentication and the Phase 11 write flag; failures produce
only an allowlisted stage, cleanup always runs, and caller-supplied sensitive
fields are excluded.

- **PASS 14/14** focused offline telemetry tests using injected synthetic
  authentication, attestation and batch dependencies.
- **PASS 221/221** Node regression guards.
- **PASS 12/12** Phase 11 lifecycle integration tests on a fresh PostgreSQL
  17.11 database.
- **PASS 530 tests; 1 skipped** across 58 passed and 1 skipped Vitest files
  through the complete `npm test` command. The skipped case is not counted as
  passed.
- **PASS 89/89 exact applied migration checksums**, Prisma generation,
  deployment and synthetic seed (2 schools); read-only disposable identity
  preflight passed.
- **PASS** Prettier, ESLint, TypeScript, production build with synthetic local
  configuration, and `npm audit --audit-level=high` (0 vulnerabilities).
  `npm run verify:local:guards` independently passed 221/221.
- The database was fresh, nonce-attested, loopback-only on port 5434 and
  mountless on tmpfs. Docker used the local Unix socket. The owned container
  was removed and port 5434 released. No browser, external service, shared or
  production database, real operator session or actual retention batch was
  used.
- The first `migrate deploy` attempt stopped at Prisma P3005 because the
  nonce-marker table was created before migrations. Inspection found only
  that test-created marker in the fresh database; it alone was removed, the 89
  migrations were deployed, and the marker was recreated afterward. This
  setup correction changed no application or migration files.
- `npm ci` and the official `verify:local` wrapper were not run; dependency
  manifests were unchanged. The equivalent local gates were run manually in
  sequence.

DEL-REQ-001 remains **PARTIAL**. The report goes only to the local command's
stdout/stderr; backlog is explicitly unmeasured and alerting unconfigured.
No durable telemetry, freshness detection, scheduler, production identity,
live restart/recovery exercise or authenticated operator-run exercise was
verified. D-063 protected history and D-064 pending notification audiences
remain unchanged.

## Current-source learning and cumulative acceptance — 13 November 2026

At source `64eb68ea662b4f096328f3205b2db65000b68e25`, the guarded
`bash scripts/verify-phase10-learning-browser.sh learning` runner exited 0.
It used authenticated Google Chrome 148.0.7778.96, synthetic school accounts
and a fresh nonce-attested PostgreSQL 17 database on mountless tmpfs bound only
to `127.0.0.1`. Prisma generation, fresh deployment and **89/89 exact
migration checksums** passed; the selected learning fixture/source integration
tests passed **2/2** and the production build passed.

- **PASS 9/9 authenticated browser checks.** `P10-TASK-BR-09` performed an
  actual teacher review and verified the positive student account-link and
  active-enrollment baseline, exact linked-student delivery, generic payload,
  persisted read state, authorized deep link, peer/guardian/foreign exclusion,
  and suppression after enrollment revocation. `P10-TASK-BR-08` ended the
  exact enrollment through the authorized audited API, confirmed that the
  already-authenticated pupil lost assignment, submission and asset access,
  and confirmed that the other enrolled pupil retained assignment/submission
  access but not the separately restricted image.
- The final runner exited 0 after application, fixture, database and private
  Chrome-profile cleanup; ports 5434 and 3001 were free and no owned container
  or profile remained. The browser does not claim persisted BFCache restoration.
- The separate guarded family browser passed **4/4** at
  `86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`, including the post-decision
  `PaymentVerificationDecision` scenario. Its finance source integration
  passed **1/1**. The different authorized School Super Admin rejected actual
  synthetic evidence; only the exact active submitter received the generic
  decision notification. The scenario checked suppression of the pending
  notice, exclusion of other accounts, private read/deep-link/history/sign-out
  behavior and absence of the bank reference, evidence ID, amount or decision
  reason. No settlement or live provider was used. No financial/notification
  runtime, schema or migration files changed between that source and
  `64eb68e`.
- Sequential current-source local gates at `64eb68e` passed on a fresh
  nonce-attested, loopback-only, mountless PostgreSQL 17 disposable database:
  all **89/89** checksums; **207/207** Node regression guards; **529 passed,
  1 skipped** Vitest tests across **58 passed, 1 skipped** files; Prettier,
  ESLint, TypeScript, production build and `npm audit --audit-level=high`
  (**0 vulnerabilities**). The owned database was removed and port 5434 was
  released.
- `npm ci` and the `verify:local` wrapper were not run because dependency
  manifests were unchanged and installed dependencies were already present.
  The local gates were run sequentially as individual commands, not reported
  as an official wrapper invocation.

Earlier attempts were not treated as passes: a learning browser attempt
returned HTTP 500 from the enrollment-withdrawal request after eight checks,
and an intermediate cumulative run timed out in the learning notification
queue test. Later fresh-database runs passed at the exact source above after
the browser waited for outstanding pupil requests and the integration test
drained its earlier queue before creating the review event. No authorization,
privacy or recipient assertions were weakened.

## Phase 10 LearningSubmissionRevision notification — 13 November 2026

At source `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`, the guarded
`bash scripts/verify-phase10-learning-browser.sh learning` runner exited 0.
Preflight confirmed at least 5 GB free storage, Docker over the local Unix
socket, free loopback ports 5434 and 3001, and Chrome 148.0.7778.96. The runner
created a fresh nonce-attested PostgreSQL 17 container with mountless tmpfs
storage and only a `127.0.0.1:5434` binding. Prisma generation, fresh migration
deployment and **89/89 exact migration checksums** passed.

- **PASS 3/3 focused integration/fixture tests**: approved-image-rights fixture,
  exact LearningSubmissionReview recipient, and LearningSubmissionRevision
  task-author recipient. The test-name filter skipped 22 unrelated cases;
  those are not reported as passes.
- **PASS 10/10 authenticated Chrome browser scenarios.** New
  `P10-TASK-BR-10` created pending pupil work through the actual authenticated
  UI, confirmed one generic delivery to the exact task-author teacher, denied
  other school roles, other pupils, guardians and the foreign-school account,
  verified private/no-store inbox, persisted keyboard read state, authorized
  deep link, sequential worker replay/idempotency and axe/overflow checks at
  375/768/1280px. The following independent teacher review suppressed that
  historical notification in the inbox and denied changing its state.
- The production build passed. Before the runner, `npm run format:check`,
  `npm run lint`, `npm run typecheck`, shell/JavaScript syntax and diff checks
  passed. Afterward `npm run verify:local:guards` passed **207/207** and
  `npm audit --audit-level=high` reported **0 vulnerabilities**.
- Teardown completed with runner exit 0: application, synthetic fixture,
  database container and private Chrome profile were removed; ports 5434 and
  3001 were free and no task-owned container/profile remained. Private reports
  were retained under `/tmp/msb-phase10-learning-browser-waudLR`.
- No application runtime, migration, schema, recipient contract or dependency
  changed. The full Vitest suite and official `verify:local` wrapper were not
  rerun; the previous 529-pass/1-skip full-suite evidence remains tied to
  `64eb68e`. This source-specific test/harness acceptance does not complete
  P10-07/P10-08.

## Phase 10 teacher-assignment notification browser — 13 November 2026

At source commit `29f9b8dd9fda46b549b6e03dac8ac935961927b4`, the guarded
`npm run verify:phase10:teacher-assignment-browser` runner exited 0 after all
**6/6 authenticated Chrome scenarios passed**. Chrome was
148.0.7778.96. Preflight found 11,207,680 KiB available, free loopback ports
5434 and 3001, and Docker at `unix:///var/run/docker.sock`. The runner created
a fresh PostgreSQL 17 container with the expected task label, mountless tmpfs
data directory and a 127.0.0.1-only port binding; the browser independently
verified that nonce-attested disposable database identity. Prisma generation,
all 89 fresh migrations, **89/89 exact checksums**, the focused source
integration test (**1/1**) and fixture-staging test (**1/1**) passed. The
production build passed.

- **PASS** `P10-ASSIGNMENT-BR-01` — the authenticated School Super Admin
  created the assignment through the real teacher-assignment API. The response
  was ACTIVE, the worker subsequently delivered its actual captured source
  event, and a teacher's attempted mutation was concealed with 404.
- **PASS** `P10-ASSIGNMENT-BR-02` — one worker pass delivered exactly two
  notifications (owner and exact target teacher); an immediate second pass
  processed no event and created no duplicates.
- **PASS** `P10-ASSIGNMENT-BR-03` — unrelated and replacement teachers,
  School Admin, student, parent, platform support account and foreign-school
  teacher received no assignment event or protected content.
- **PASS** `P10-ASSIGNMENT-BR-04` — the owner revoked the first assignment
  through the audited route and created a replacement for a different teacher.
  The former target received only the two generic events addressed to that
  target, not the replacement teacher's event. The owner-only audit view showed
  both create events and the revocation; the teacher's audit API request was
  denied and its rendered page exposed no owner audit content.
- **PASS** `P10-ASSIGNMENT-BR-05` — the owner marked a notification read in the
  inbox UI; persisted state remained read after navigation, history return and
  reload. Owner and teacher destinations were exercised, and the teacher could
  not use the administrator assignment reader.
- **PASS** `P10-ASSIGNMENT-BR-06` — the 375px and 768px inbox layouts had no
  horizontal overflow and zero axe WCAG 2.1 A/AA violations; sign-out
  succeeded, after which the notification API returned 401.

The complete runner removed the application process, synthetic fixture files,
owned container and private Chrome profile. Ports 5434 and 3001 were free and
no owned container or browser profile remained. The browser test uses history
navigation and reload; it makes **no persisted-BFCache claim**. The former
teacher remains an active target membership and therefore retains only that
teacher's generic historical assignment-event notifications; this test does
not claim assignment revocation revokes the underlying membership or erases
immutable event history. It verifies that the former target does not receive
the replacement teacher's event. D-064 membership/ScopeGrant, operational
lifecycle and trash audiences remain pending.

Earlier attempts were retained as private logs. A direct unguarded Vitest
invocation was stopped by the required disposable-database guard before test
execution or database writes. At source `1a45d40fc39c24806772bbb6593ddbe8e918dca6`,
the first guarded run stopped because the existing selected integration test
required its own learning-fixture path; the owned container was removed. At
`e5701cc6436c4edd63911b5840dbc26e0cf7eaa5`, Playwright first rejected passing
`--user-data-dir` to `browserType.launch`; a later attempt passed 3/6 scenarios
and exposed an invalid assertion that treated Next.js `notFound()` page status
200 as authorization. The harness now uses the repository's owned Chrome/CDP
profile lifecycle and checks both the protected audit API and rendered
owner-only content. The final run above passed without changing application
authorization or weakening recipient assertions.

This closes the focused authenticated browser slice for
`TeacherClassSubjectAssignmentEvent`; it does not complete TCH-REQ-001,
AUD-REQ-001, P10-07 or P10-08. On the same source, Node regression guards
passed **207/207**, Prettier, ESLint, TypeScript and
`npm audit --audit-level=high` passed with **0 vulnerabilities**. The browser
runner separately passed fresh migration deployment/checksums, Prisma
generation, focused source Vitest and fixture staging, and production build.
The complete 527-test Vitest suite and official `npm run verify:phase9:local`
wrapper were not rerun; this slice changed only browser/test harness and a
package command, not application runtime, migrations or dependencies. The
previous full cumulative gate at
`e599b2d512dbd805e01ae6df73d6348bffa7360e` remains historical evidence, not
a current-HEAD full-suite result.

The source matrix identifies the next source-specific browser gaps as
`LearningSubmissionReview` delivery and the post-decision
`PaymentVerificationDecision` notification action. Permission-audit recipient
delivery remains pending under D-064. Persisted BFCache restoration remains
unverified under private `no-store`; none of these gaps is waived by the
assignment browser run.

## Phase 10 authenticated family/report/finance browser — 13 November 2026

At source commit `001657098ff086f5fc9406f6f8c296804668889f`, the guarded
`npm run verify:phase10:family-browser` workflow passed all **3/3**
authenticated Chromium scenarios and exited 0 after teardown. It used a fresh
nonce-attested PostgreSQL 17 database on mountless tmpfs, bound only to
127.0.0.1; Prisma Client generation, fresh migration deployment and all
**89/89 exact migration checksums** passed. Synthetic report and finance
fixtures passed **5/5** and **1/1** selected integration tests respectively.
The production build passed. Chrome 148.0.7778.96 and local axe-core were used.

- **PASS** `P10-FAMILY-BR-01` — parent-first guardian notification, persisted
  read state, report deep link, explicit acknowledgment and pupil-only unlock.
- **PASS** `P10-FAMILY-BR-02` — hidden-tab concealment, browser history
  navigation, report withdrawal suppression, axe WCAG checks at 375/768/1280px,
  and no horizontal overflow.
- **PASS** `P10-FAMILY-BR-03` — pending evidence and independent review,
  guardian-only fee release/receipt visibility, unrelated/student denial,
  authorized deep link and withdrawal suppression.

The runner removed its owned database, synthetic fixture files, application
process, asset/evidence directories and private Chrome profile; ports 5434 and
3001 were free, with no owned test container or recent browser profile left.
The first attempt at `33cadb22f2e56785494c3a7beb580748e5c3497e` failed before
browser startup (**1 failed, 19 skipped**) because the selected report fixture
test queried `PrivateOfficialReportComposition` before the earlier source,
policy and composition tests in the same file had created it. Its private log
remains at
`/tmp/msb-phase10-learning-browser-MY3NNX/report-fixture.log`. The runner now
executes that ordered prerequisite chain; the corrected run above passed.

This is focused family workflow evidence, not whole P10-07/P10-08 acceptance.
The selected report integration test exercises cross-school and relationship
authorization assertions, but the browser scenarios do not independently
mutate a guardian relationship or perform sign-out. No notification-body
privacy claim beyond the existing source-level generic-payload tests is made.
Persisted BFCache remains unverified under private `no-store`; no cumulative
full-suite, dependency-audit or all-source browser rerun occurred.

## Phase 10 attendance-correction notification browser — 13 November 2026

At source commit `a831f455946d53dd7382e283f60fe614b392d538`, the guarded
`npm run verify:phase10:attendance-corrections-browser` run passed **5/5**
authenticated scenarios. A fresh nonce-attested PostgreSQL 17 mountless-tmpfs
database was bound only to loopback; Prisma generation, fresh deployment and
**89/89 exact migration checksums** passed. The focused synthetic correction
integration file passed **13/13**, and the production build passed. Chrome and
local axe-core ran against the production app.

- **PASS** `P10-ATTENDANCE-BR-01` — current exact Form Teacher attendance
  notifications and generic metadata privacy.
- **PASS** `P10-ATTENDANCE-BR-02` — old/revoked teacher, support, wrong-section
  and foreign-school isolation.
- **PASS** `P10-ATTENDANCE-BR-05` — while a correction is pending, exact current
  section reviewer receives the generic review alert; after an independent
  approval, only the exact active requester receives the decision alert.
  Payloads omit pupil IDs, marks and correction reasons.
- **PASS** `P10-ATTENDANCE-BR-03` — persisted read action and reviewer/requester
  deep links to their separately authorized correction workspaces.
- **PASS** `P10-ATTENDANCE-BR-04` — 375px layout, axe WCAG checks and sign-out
  denial.

The full runner exited 0 after its owned database, synthetic fixture, app
process and browser resources were removed; ports 5434 and 3001 were free, with
no owned container or recent browser profile remaining. Earlier failed runs
were preserved: at `30a137933ecf01e82310353b52d13f3b95476432`, the reviewer alert
was correctly suppressed after the only staged request had already been
approved; at `7aadb97520646b80d4927b78ba842014b2f5513a`, the browser still
expected two attendance alerts after a third synthetic class was added. The
fixture now keeps one request pending for reviewer visibility and uses a
separate request for approved requester delivery; the assertion expects all
three attendance alerts. The final run passes without weakening authorization.

This closes the focused authenticated notification workflow for both
`AttendanceCorrectionRequest` and `AttendanceCorrectionDecision`; it does not
complete ATT-REQ-001 or all of P10-07/P10-08.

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

## Phase 10 notice/inbox browser rerun and BFCache diagnosis — 12 November 2026

At source `87b7c9df2d2a74a124bd74ac40dd5e9b5f38c4ce`, the complete notice
integration file passed **15/15** and the authenticated Chrome 148.0.7778.96
run passed **12/12** workflows. The run used a fresh nonce-attested, loopback-
only PostgreSQL 17 tmpfs database; Prisma generation, deployment of all 89
migrations, exact checksum verification and the production build passed. axe
checks passed. The owned container and fixture were removed; ports 5434 and
3001 were free.

The browser attempted a real back/forward restoration after withdrawing a
notice while the student page was away. Chromium did not persist the private
page and reported `response-cache-control-no-store` and
`response-cache-control-no-store-with-js-network-request` (plus a masked
reason). Returning to the URL performed a fresh authorized read, which denied
the withdrawn notice and kept its title concealed. The harness reports
`bfcache.exercised: false`; this is **not** a persisted-BFCache pass. The
private `no-store` policy was preserved rather than weakened. Genuine persisted
BFCache acceptance remains unexercised.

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
5434/3001 free. At this source, terminal enrollment revocation,
source-asset-rights intersection in the browser, persisted BFCache, and broader
P10-08 acceptance remained open. The later 9/9 learning browser at
`64eb68ea662b4f096328f3205b2db65000b68e25` closed the enrollment and
asset-rights browser gaps; persisted BFCache and whole-phase acceptance remain
open.

## Phase 10 learning enrollment and approved asset-rights browser — 12 November 2026

At source commit `64c7333376c0960a50f1a66c73f9d443a7227f86`, the guarded
learning browser runner passed **8/8** authenticated scenarios. The six
previously passing scenarios were retained; two additional cases used actual
synthetic same-school enrollment and rights records:

- **PASS** `P10-TASK-BR-07` — two independently verified, enrolled pupils read
  the same assignment; only the pupil named by the approved student-scoped
  catalog release fetched and submitted its synthetic PNG. The peer's feed
  contained no asset reference, its download and forged image submission were
  denied, and its text-only submission succeeded. Guardian and foreign-school
  access remained denied.
- **PASS** `P10-TASK-BR-08` — the school owner used the existing audited
  enrollment-withdrawal API. The already-authenticated pupil then lost task,
  submission and asset access and the reloaded protected page concealed the
  task. The other enrolled pupil retained task/submission access but remained
  denied the first pupil's image.

The run used a fresh labeled, mountless PostgreSQL 17 tmpfs database on
loopback, a live nonce attestation, fresh Prisma generation, all 89 migrations
and exact applied checksums, and a production build. The focused fixture test
passed **1** (22 filtered); Chrome **148.0.7778.96** and axe-core passed the
responsive/accessibility checks. The owned database was removed and ports 5434
and 3001 were free. This closes the two scoped learning-browser gates, not
whole-phase P10-08; persisted BFCache and broader cumulative acceptance remain
open.

## Phase 10 authenticated-browser cleanup hardening — 12 November 2026

At source commit `20d82ffd290d3232b1bb2ea9d2464bd61781c72d`, the seven Phase 10
authenticated-browser runners use a shared cleanup helper that terminates the
owned Chrome process group, waits for exit, and removes its private profile.
If the process group cannot be stopped, the runner fails and retains the
profile rather than deleting files that may still be in use. The focused
regression command `npm run test:phase10-browser-process` passed **2/2**.
Formatting, ESLint, syntax checks for all seven runners, and `git diff --check`
passed. A local headless Chrome smoke also started the DevTools endpoint,
terminated the process group, and verified profile removal.

This is harness hygiene, not new authenticated application-browser acceptance.
The disposable-database preflight stopped before connecting because the
required `TEST_DATABASE_DISPOSABLE=1` attestation was not configured; no
database was accessed or modified by that attempt.

## Phase 10 credential evidence integration — 12 November 2026

At source commit `39e07c670f6f03c081cdc7efe5e8716c452edbec`, the focused
`src/modules/audit/auth-security.integration.test.ts` suite passed **9/9** on
a fresh, mountless PostgreSQL 17 tmpfs database bound only to loopback. Prisma
generation and fresh deployment passed; all **89 exact applied migration
checksums** matched. Synthetic authenticated flows verified account-credential
creation evidence, a failed password-change attempt without false evidence,
successful password change evidence/delivery to the exact account subject, and
credential removal evidence/delivery to that subject. Existing login failure,
session creation/end, logout failure rollback, immutable evidence, and revoked
platform-reader checks also passed. No credential material is included in
evidence. The disposable container was removed and port 5434 was free.

This closes focused credential source evidence only; it does not close
AUD-REQ-001, remaining P10-07 recipient contracts, or cumulative P10-08.

## Phase 11 integrated retention and authenticated browser — 12 November 2026

At integrated source commit `839744e55df1c381de9821e7302eb16ab5cd8ed1`, a
new PostgreSQL 17 tmpfs database was physically verified (no mounts,
loopback-only), nonce-attested, bootstrapped from empty and checksum-verified.
Prisma generation and production build passed. The focused lifecycle suite
passed **12/12**:

- default-off, role and tenant isolation;
- concurrent exact retries, source freeze and concurrent restore/custody
  mutation serialization;
- scoped restoration with tenant lineage, stale-key and other-teacher denial;
- school/platform recovery separation, immutable holds and protected-history
  deletion denial;
- exact database-clock 30/90-day transitions, bounded retention processing,
  idempotent `PURGE_BLOCKED` disposition and immutable source/audit retention;
- one actual-event outbox envelope, Phase 10 worker isolation under D-064, and
  atomic failure rollback followed by exactly-once retry; and
- terminal source-authority revocation.

The authenticated Chrome browser run passed **7/7** on the same fresh synthetic
environment: trash/isolation, native blur/print privacy, authorized restore,
platform recovery/holds, history/accessibility/keyboard, authority revocation
and sign-out. Browser-owned native profiles and print PDFs are now uniquely
scoped and removed after the process exits. The disposable container, fixture
and environment file were removed; ports 5434 and 3000 were free. This verifies
the current integrated supported lesson-draft lifecycle slice. It does not
authorize physical purge: D-063 remains in force. No production scheduler or
generic additional-source adapter was exercised; lifecycle notification
delivery remains pending under D-064.

## Phase 10 learning rerun and teardown diagnosis — 12 November 2026

The learning runner was extended at `2221091cad22fdebdb9950c2308d1b95102636e4`
to verify the positive pre-withdrawal baseline: the already-authenticated pupil
could GET the released task and exact image-reference submission, and reload
the private task detail before the existing audited enrollment-withdrawal API
was called. The guarded run created a fresh loopback-only, mountless PostgreSQL
17 tmpfs database; Prisma generation, all 89 migrations and exact checksums,
the focused synthetic fixture test, and the production build passed. All eight
browser assertions, including `P10-TASK-BR-07` and `P10-TASK-BR-08`, logged
PASS. The runner nevertheless exited **FAIL** during teardown because
`stopPhase10Browser` was referenced but not imported; its result JSON had been
written too early and incorrectly reported PASS. The owned Chrome process was
stopped by its exact PID and its profile was removed; the disposable database
was removed and port 5434 was free.

The missing import was committed at `eb09316d59d4c6f3b9d3181966bfd67929fb17d8`;
`1ea346287cd98bd0d26ef7e15a324f683f0bf5d8` also makes cleanup failures set the
result to FAIL before writing the report. Formatting, ESLint, Node syntax,
TypeScript, and the shared browser-cleanup regression tests (2/2) passed.
A guarded rerun at `eb09316d59d4c6f3b9d3181966bfd67929fb17d8` stopped before
creating a database because an unrelated local SSH process owned loopback port 3001. It was not terminated. Therefore, the eight assertions are diagnostic
evidence, **not** a clean current-source browser acceptance result; rerun the
guarded suite when its required port is free.

## Phase 10 learning browser clean rerun — 12 November 2026

At source `47808369b17a9b9f1fda1f49a80b58198ea6a5b8`, the corrected guarded
runner completed successfully on its existing loopback port 3001. A fresh
synthetic fixture test passed **1/1** (22 filtered), Prisma generation and
fresh production build passed, a nonce-attested mountless PostgreSQL 17 tmpfs
database applied all **89 migrations**, and exact checksum verification
passed. Authenticated Chrome **148.0.7778.96** with local axe-core passed
**8/8** scenarios:

- `P10-TASK-BR-01` — owner opt-in, exact teacher, independent review/release;
- `P10-TASK-BR-02` — verified pupil work, return and immutable resubmission;
- `P10-TASK-BR-03` — guardian, foreign-school and identity-forgery denial;
- `P10-TASK-BR-04` — hidden-tab, Back/Forward, responsive and accessibility;
- `P10-TASK-BR-05` — task and submitted-work denial after task withdrawal;
- `P10-TASK-BR-06` — retained-session denial after terminal identity revocation;
- `P10-TASK-BR-07` — two enrolled pupils read the same assignment, but only
  the pupil explicitly named by the approved asset right sees, fetches and
  submits that synthetic image reference; the peer's forged asset reference
  and asset fetch were denied while text-only work and peer task access remained;
- `P10-TASK-BR-08` — before enrollment ended, the already-authenticated pupil
  successfully read the released task, exact image-reference submission and
  private task detail; after the actual audited withdrawal, that same session
  lost task/submission/asset access and the reloaded page concealed the task,
  while the other enrolled pupil retained task/submission access.

The complete shell runner exited **0** after its Chrome process-group/profile
cleanup, owned PostgreSQL container removal, fixture cleanup, and checks that
ports 5434 and 3001 were released. Post-run inspection confirmed no owned
learning-browser container or Chrome profile remained. Port 3002 was unrelated
and remained untouched. No test-only enrollment endpoint or access-policy
change was introduced. This accepts the two additional learning-browser
scenarios on this exact source, not all P10-08 requirements.

## Phase 11 fresh lifecycle integration rerun — 12 November 2026

At source `eb09316d59d4c6f3b9d3181966bfd67929fb17d8`, a newly created
`postgres-test` service was physically verified as PostgreSQL 17, mountless,
tmpfs-backed and bound only to `127.0.0.1:5434`. Prisma generation and fresh
deployment passed; the read-only nonce attestation passed; all **89 exact
applied migration checksums** passed; and
`npx vitest run src/modules/trash/lifecycle.integration.test.ts` passed **12/12**
in one file. This exercised the existing synthetic tenant/role, restore,
concurrency, legal-hold, 30/90-day, bounded expiry, `PURGE_BLOCKED`,
rollback/retry, outbox isolation and revocation cases. The temporary service
was removed. The enclosing shell returned 1 only because its post-test summary
grep did not match Vitest's spacing; the retained Vitest log confirms the test
command itself exited successfully.

No Phase 11 application code or migration changed in this rerun. DEL-REQ-001
still has no deployed production scheduler or generic additional-source
adapter; D-063 protected lesson/audit history remains preserved as
`PURGE_BLOCKED`, and D-064 lifecycle events remain pending. The 7/7 lifecycle
browser report remains tied to its previously recorded source; it was not
re-attributed to this database-only rerun.

## Phase 11 operational acceptance review — 12 November 2026

`expireTrashBatch` performs three ordered stages (school expiry, recovery-grant
expiry and platform expiry), selecting at most 100 due cases per stage. Each
transition uses the expected case version and immutable transactional event/
outbox capture. Concurrent version/not-found conflicts are left for a later
run; committed case state prevents duplicate transitions, and the integration
suite verifies exact 30/90-day boundaries, repeat-run idempotency, protected
history retention and rollback/retry after outbox failure.

The only invocation currently supplied is the explicit
`npm run verify:phase11:retention` operator command. It requires a nonce-
attested disposable database and a current platform-operator session; it is
development-only, has no public cron route or system-user impersonation, and
reports processed count and `physicalDeletes: 0`. Per-transition `TrashEvent`
and atomic `TrashEventOutbox` are the audit evidence. No production scheduler,
missed-run/backlog alerting, duration/failure metrics, or deployment runbook
has been verified or selected. Thus crash/retry behavior is covered at the
transaction/idempotency test boundary, but production process restart,
scheduler cadence, operational monitoring/alerting and live audit operations
remain **unverified**, not implied by the local worker test. Keep expiry work
off production until deployment scheduling and monitoring are established.

A separate [Phase 11 retention operations contract](./PHASE11_RETENTION_OPERATIONS_CONTRACT_20261112.md)
now documents deployment decisions, monitoring, restart/retry, safe operator
access and recovery requirements. It deliberately selects no production
cadence or deployment identity and grants no purge authority; live
scheduler/monitoring acceptance remains open.

## Current integrated class and library browser acceptance — 12 November 2026

At source commit `e599b2d512dbd805e01ae6df73d6348bffa7360e`, the complete
local class/library browser runner exited 0 with **13/13 authenticated
scenarios passing**: class announcements 6/6 and catalog/approved-asset rights
7/7. The runner used synthetic accounts and a freshly created PostgreSQL 17
mountless-tmpfs container bound to loopback only, passed nonce attestation,
applied fresh migrations and exact checksums for all 89 migration files,
generated Prisma Client, staged the scoped fixtures, built the production
application, and exercised Chrome/axe. The full runner completed its teardown;
the owned database container and browser resources were removed and ports
5434/3001 were free.

The first class fixture attempt failed before browser startup because setup
already owned the unique primary Form Teacher responsibility; the fixture was
corrected to reuse that exact authorization. The first library browser attempt
then exposed that the runner had not enabled the actual raster inspection
service, so upload correctly produced `ERROR` rather than `CLEAN`. The runner
now enables inspection only for its loopback production-app process, and the
final browser test verifies actual clean processing. Neither correction
weakens application authorization or browser assertions. Both successful
browser sets are current at `e599b2d512dbd805e01ae6df73d6348bffa7360e`.

The guarded runner's database-identity tests passed 5/5 during the run; the
focused browser database/process safety suites passed 11/11 immediately
before it. These targeted results are not a full Node guard, Vitest, lint,
typecheck, dependency-audit, or Phase 10 cumulative run. The explicit
[source/recipient matrix](./PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md)
records which adapters do and do not have current browser evidence.

## Current-source CI-equivalent local gates — source `e599b2d`

The repository's sequential `npm run verify:phase9:local` wrapper completed
successfully against a fresh PostgreSQL 17 container with a mountless tmpfs
data directory and a `127.0.0.1:5434` binding. The database identity nonce was
attested read-only after the empty database had been freshly migrated; no
shared, development or production database was used.

| Gate                      | Actual result                                                                 |
| ------------------------- | ----------------------------------------------------------------------------- |
| Node/npm                  | Node `v22.23.2`; npm `10.9.8`                                                 |
| Fresh database bootstrap  | **PASS**; 89 migrations deployed, seed completed against disposable test data |
| Prisma                    | **PASS**; Prisma Client `7.10.1` generated                                    |
| Exact migration integrity | **PASS**; 89/89 exact applied migration checksums                             |
| Node regression guards    | **PASS**; 207/207                                                             |
| Vitest integration suite  | **PASS**; 527/527 tests, 58/58 files                                          |
| Formatting                | **PASS**; Prettier                                                            |
| Lint                      | **PASS**; ESLint                                                              |
| TypeScript                | **PASS**; `tsc --noEmit`                                                      |
| Production build          | **PASS**; Next.js 16.4.3                                                      |
| Dependency security       | **PASS**; `npm audit --audit-level=high`, 0 vulnerabilities                   |
| Cleanup                   | **PASS**; disposable container removed, port 5434 released                    |

This full local gate was executed against code source `e599b2d`; the later
changes in this checkpoint are documentation-only. It does not substitute for
the browser and policy gaps listed below.

The first cumulative database setup attempt stopped before tests because the
nonce-marker table had been created before `prisma migrate deploy`, causing
Prisma `P3005` on the intentionally empty schema. That disposable container
was removed. The corrected setup applied migrations to a fresh empty database
first, inserted the identity marker afterward, passed read-only nonce
attestation, and then completed the full local gate above.

## Completed local gates

| Gate                                        | Outcome                              | Scope / qualification                                                                                                                                                       |
| ------------------------------------------- | ------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Fresh disposable PostgreSQL 17 migrations   | **PASS: 89/89**                      | Tmpfs, loopback-only, nonce-attested; fresh migration bootstrap                                                                                                             |
| Exact applied migration checksums           | **PASS**                             | Staged checksum report at `ac107ea41ec88d9688d6717e09693c0a5f7ae64b`                                                                                                        |
| Cumulative Vitest                           | **PASS: 527/527 tests, 58/58 files** | Sequential run, ~911 seconds, at `ac107ea41ec88d9688d6717e09693c0a5f7ae64b`                                                                                                 |
| Node regression guards                      | **PASS: 207/207**                    | Separate local terminal evidence                                                                                                                                            |
| Prettier, ESLint, TypeScript                | **PASS**                             | Separate local terminal evidence                                                                                                                                            |
| Next.js production build                    | **PASS**                             | Separate local terminal evidence                                                                                                                                            |
| Dependency audit                            | **PASS: 0 vulnerabilities reported** | `npm audit --audit-level=high` in local terminal evidence                                                                                                                   |
| Phase 11 authenticated browser              | **PASS: 7/7 checks**                 | Fresh integrated disposable DB and synthetic fixtures; source `839744e55df1c381de9821e7302eb16ab5cd8ed1`                                                                    |
| Phase 10 authenticated notice/inbox browser | **PASS: 12/12 checks**               | Fresh nonce-attested 89-migration database, 15/15 integration tests, Chrome/axe; source `87b7c9df2d2a74a124bd74ac40dd5e9b5f38c4ce`; persisted BFCache blocked by `no-store` |
| Phase 10 authenticated family browser       | **PASS: 3/3 checks**                 | Fresh nonce-attested 89-migration DB; report fixture 5/5, finance fixture 1/1; Chrome/axe; source `001657098ff086f5fc9406f6f8c296804668889f`; complete runner cleanup       |
| Phase 10 attendance-correction browser      | **PASS: 5/5 checks**                 | Fresh nonce-attested 89-migration DB; correction integration 13/13; Chrome/axe; source `a831f455946d53dd7382e283f60fe614b392d538`; complete runner cleanup                  |
| Phase 10 result-sheet authenticated browser | **PASS: 6/6 checks**                 | Chrome 148.0.7778.96; fresh 89-migration disposable DB; source `5a23445b8089e043807fd61b234052f2f0ab1683`                                                                   |
| Phase 10 learning authenticated browser     | **PASS: 8/8 checks**                 | Chrome 148.0.7778.96; fresh nonce-attested 89-migration disposable DB; source `47808369b17a9b9f1fda1f49a80b58198ea6a5b8`; full runner and resource cleanup exited 0         |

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

Covers independent school notice review/publication; student/guardian and cross-school isolation; in-app delivery state, deduplication and deep links; dead-letter replay; back/forward, hidden-tab and delayed-response concealment; responsive keyboard and axe accessibility checks; guarded printing; withdrawal; student membership/enrollment revocation; and cross-tab sign-out. A real persisted BFCache restore was attempted but Chromium excluded the private `no-store` page; it remains unexercised.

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

- **P10-07 / P10-08: PARTIAL / OPEN.** Learning browser acceptance is now 9/9 at `64eb68ea662b4f096328f3205b2db65000b68e25`; the source-specific PaymentVerificationDecision family browser is 4/4 at `86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`. Current-source cumulative local gates passed at `64eb68e` (207/207 Node guards, 529 passed/1 skipped Vitest, static/type/build and audit). Previously verified notice, academic, family, class/catalog, security and teacher-assignment slices retain their cited source commits. Permission-audit recipients remain pending under D-064; P10-08 still needs remaining per-source browser/requirements reconciliation and a truthful BFCache disposition. See the [source/recipient matrix](./PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md).
- **D-064: BLOCKED / PENDING CONTRACT.** Do not infer or enable recipient audiences for membership/ScopeGrant, school/subscription operational lifecycle events or Phase 11 trash outbox. Preserve source capture without falsely recording delivery success. Specify and separately test source-specific recipients, inactive-school visibility, authorization, revocation and retention before expanding delivery.
- **DEL-REQ-001 (Phase 11): PARTIAL at whole-phase level.** The current integrated source passed 12/12 lifecycle database tests and 7/7 authenticated browser workflows, including exact 30/90-day boundaries and `PURGE_BLOCKED`. The tested source scope remains never-submitted lesson drafts; generic additional-source adapters and production scheduling/operations are not verified. D-063 prohibits physical purge of protected history; D-064 keeps unsupported lifecycle notification recipients pending.
- **D-063: PROTECTED.** Protected academic and audit history remains non-purgeable (`PURGE_BLOCKED`); no physical purge is authorized.
- Known Phase 10 browser limitation: genuine persisted BFCache restoration was not asserted in this harness; delivery crash/retry concurrency and revocation have separate database coverage. Keep any unverified release gate open.
- No production/shared databases, external notification providers, GitHub Actions, push, merge or deployment were involved in these local verification runs.

## Next acceptance actions

1. Reconcile remaining supported Phase 10 source/browser requirements using the [source/recipient matrix](./PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md); `LearningSubmissionReview` is 9/9 at `64eb68e`, and `PaymentVerificationDecision` is 4/4 at `86b7acc`. The full current-source local test/static/build/audit gates passed at `64eb68e`. Keep permission-audit audiences pending under D-064. Persisted BFCache remains unexercised under private `no-store`; do not weaken privacy to force a restoration.
2. Implement and approve the Phase 11 deployment/monitoring contract before scheduling production retention; keep the runbook contract non-operational until those decisions are made, and do not interpret `PURGE_BLOCKED` as permission to erase history.
3. Keep PR #111 and PR #112 draft and `main` unchanged until acceptance is explicit and evidence-backed.

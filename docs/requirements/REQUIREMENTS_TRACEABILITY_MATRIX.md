# Requirements Traceability Matrix

## DEL-REQ-001 CLI process-termination recovery — 16 November 2026

At worktree `integration/phase10-11-d064` based on `02ac6f5`, the local
disposable-database test-only change kills the authenticated retention CLI
while its due-case transaction is blocked. State, event and outbox remain
invisible before releasing the lock; afterward the test accepts only a full
commit or rollback, then verifies a fresh authenticated CLI invocation leaves
one `PURGE_BLOCKED` transition, one event/outbox pair and the source lesson and
revisions intact. This reflects the documented at-least-once rule: process
exit alone does not determine transaction outcome.

Focused test **1/1** and complete lifecycle integration **15/15** passed.
Prisma generation/deployment, read-only nonce preflight, exact migration
checksums **89/89**, synthetic seed, Prettier, ESLint, TypeScript and
`git diff --check` passed. Full Vitest, Node guards, build, audit and the
official wrapper were not run. No migration, runtime, scheduler, recipient or
purge behavior changed. This is local evidence only; production recovery and
whole-phase DEL-REQ-001 remain **PARTIAL**. D-063 and D-064 remain in force.

## DEL-REQ-001 retention CLI failure/retry acceptance — 14 November 2026

At source `dd81156ba921aff4e5580520fdaa66099a8f7873`, a synthetic
`TrashEventOutbox` trigger caused the actual authenticated retention CLI to
fail during a due transition. On a fresh nonce-attested PostgreSQL 17
mountless-tmpfs database, the case remained at `PLATFORM` version 2 and its
event/outbox counts did not change. The trigger/function were removed by the
test's `finally` cleanup. A separate CLI process then reattested and
reauthenticated, committed exactly one `PURGE_BLOCKED` transition plus its
immutable event/outbox, retained the source lesson/revisions, and reported
zero work on a third replay.

Verification passed: focused case **1/1**, complete lifecycle integration
**14/14**, Node guards **221/221**, Vitest **532 passed / 1 skipped**, exact
migration checksums **89/89**, Prettier, ESLint, TypeScript, production build
and dependency audit (**0 vulnerabilities**). The complete local command exited
0 and removed the disposable container/released port 5434. No
process-crash/SIGKILL, production restart, scheduler, shared database,
notification delivery or physical purge was exercised. DEL-REQ-001 remains
**PARTIAL**. D-063 and D-064 remain unchanged. See the
[failure/retry record](../quality/PHASE11_RETENTION_CLI_FAILURE_RETRY_CANDIDATE_20261114.md)
and [operations contract](../quality/PHASE11_RETENTION_OPERATIONS_CONTRACT_20261112.md).

## DEL-REQ-001 authenticated retention CLI acceptance — 13 November 2026

At source commit `98507e69e448ceb0905acfb88d3be96f60787973`, the actual
`verify:phase11:retention` child process passed local disposable-database
acceptance. On a fresh mountless-tmpfs PostgreSQL 17 database bound to loopback,
all **89/89** exact migration checksums passed and read-only nonce attestation
passed. The focused CLI case passed **1/1** (12 unrelated cases filtered); the
complete lifecycle integration file passed **13/13**. Mismatched attestation,
missing authentication and teacher-role attempts failed closed. An
authenticated current platform operator advanced one due synthetic case to
`PURGE_BLOCKED`; replay made no additional transition. Lesson content,
revisions, immutable lifecycle event and outbox were retained.

Current-source local gates passed: **221/221** Node guards, **531 passed / 1
skipped** Vitest tests, Prettier, ESLint, TypeScript, production build and
dependency audit with **0 vulnerabilities**. The disposable container was
removed and port 5434 released. `npm ci`, the `verify:local` wrapper and
GitHub Actions were not run; local gates ran sequentially. No shared or
production database, scheduler, external notification or physical purge was
used.

This adds local command-path evidence only. Production scheduling and identity,
durable monitoring, backlog/freshness metrics, alerting and process-crash
recovery remain unverified. DEL-REQ-001 remains **PARTIAL**. D-063 protected
history remains non-purgeable, and D-064 lifecycle notification audiences
remain pending. See the [CLI acceptance record](../quality/PHASE11_RETENTION_OPERATOR_CLI_E2E_CANDIDATE_20261113.md)
and [operations contract](../quality/PHASE11_RETENTION_OPERATIONS_CONTRACT_20261112.md).

## DEL-REQ-001 local retention telemetry evidence — 13 November 2026

At source `e2925ee2f9b810fa2a3652e19451f7cb726faa98`, the development-only
authenticated retention command emits an allowlisted JSON run record.
Verification passed: 14/14 focused telemetry tests, 221/221 Node guards,
12/12 lifecycle integration tests, 530 Vitest tests with 1 skipped, 89 exact
migration checksums, Prisma generation, formatting, ESLint, TypeScript,
production build and dependency audit (0 vulnerabilities). The operator
command itself was not invoked. No migrations, application routes, recipient
contracts, scheduler, backlog monitor or alerting were added. Local stdout or
stderr is not durable operational evidence; DEL-REQ-001 remains **Partial**.
See the [candidate checkpoint](../quality/PHASE11_RETENTION_TELEMETRY_CANDIDATE_20261113.md)
and [operations contract](../quality/PHASE11_RETENTION_OPERATIONS_CONTRACT_20261112.md).

## P10-07 LearningSubmissionRevision acceptance — 13 November 2026

At source `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`, the guarded authenticated
learning browser passed **10/10**, including exact task-author notification
delivery, unauthorized-recipient exclusion, generic/private inbox content,
read state, authorized deep link, worker replay/deduplication, responsive axe
checks and suppression after teacher review. The selected disposable-DB
integration/fixture tests passed **3/3** (22 unrelated tests filtered); all
**89/89** migration checksums and the production build passed. Node guards
passed **207/207**, format/lint/typecheck passed and dependency audit reported
**0 vulnerabilities**. The complete browser runner exited 0 after database,
application, fixture and Chrome-profile cleanup. Full Vitest and the official
local verification wrapper were not rerun; P10-07/P10-08 remain partial. See
[acceptance evidence](../quality/PHASE10_SUBMISSION_REVISION_ACCEPTANCE_CANDIDATE_20261113.md).

## Phase 10 learning-review and payment-decision notifications — 13 November 2026

At source `64eb68ea662b4f096328f3205b2db65000b68e25`, the guarded authenticated
learning browser passed **9/9**, including exact linked-student
LearningSubmissionReview delivery, read/deep-link privacy, enrollment
revocation, peer access and approved-asset rights. The selected learning
fixture/source integration tests passed **2/2**; fresh nonce-attested
PostgreSQL 17 applied **89/89** exact migration checksums, and the complete
browser runner exited 0 after cleanup.

The separate PaymentVerificationDecision family browser passed **4/4** at
`86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`, with its source integration test
**1/1**. The post-decision scenario delivered only to the exact active
submitter and checked generic content, suppression, read state, destination
authorization, history and sign-out. No bank settlement or live provider was
used. No financial runtime, schema or migration changed between that source
and `64eb68e`.

Current-source local cumulative gates passed at `64eb68e`: **207/207** Node
guards, **529 passed/1 skipped** Vitest tests, **58 passed/1 skipped** files,
89 exact checksums, Prettier, ESLint, TypeScript, production build and
`npm audit --audit-level=high` with **0 vulnerabilities**. `npm ci` and the
`verify:local` wrapper were not invoked because manifests were unchanged;
individual local gate results are recorded rather than claiming an official
wrapper run. These results do not complete AUD-REQ-001, P10-07 or P10-08.
D-064 pending audiences and the no-store BFCache limitation remain.

## P10-07 authenticated teacher-assignment notification slice — 13 November 2026

At source commit `29f9b8dd9fda46b549b6e03dac8ac935961927b4`, the guarded
`npm run verify:phase10:teacher-assignment-browser` run passed **6/6**
authenticated Chrome scenarios. The focused source integration and synthetic
fixture staging tests each passed **1/1**; a fresh nonce-attested, loopback-only
PostgreSQL 17 tmpfs database verified all **89/89 migration checksums**,
Prisma generation and production build. The complete runner exited 0 after
removing the database container, app, fixtures and private Chrome profile.

The browser exercised actual assignment creation, audited revocation and
replacement through authorized routes; idempotent delivery to only the current
School Super Admin and exact active target teacher; non-delivery to unrelated,
unsupported-role and foreign-school accounts; generic historical content;
replacement-recipient isolation; persisted read state and authorized deep
links; owner-only audit access; 375/768px responsive axe checks; and sign-out.
An active former target retained only that target's generic historical
notifications and did not receive the replacement teacher's event. This does
not assert membership revocation or deletion of immutable event history.
Membership/ScopeGrant, operational lifecycle and Phase 11 trash notification
audiences remain pending under D-064. This browser slice does not complete
TCH-REQ-001 or AUD-REQ-001 and does not establish cumulative P10-08 acceptance.

## P10-07 authenticated attendance-correction notification slice — 13 November 2026

At source commit `a831f455946d53dd7382e283f60fe614b392d538`, the guarded
`npm run verify:phase10:attendance-corrections-browser` run passed **5/5**
authenticated scenarios on a fresh nonce-attested PostgreSQL 17 tmpfs
database, loopback-only. All **89 exact migration checksums**, the focused
attendance-correction integration suite (**13/13**) and production build
passed. The runner exited successfully after database, synthetic fixture,
application and Chrome-resource cleanup.

The browser verifies current exact Form Teacher attendance events; pending
correction delivery only to the exact authorized section reviewer; approved
decision delivery only to its exact active requester; stale/revoked,
wrong-section, support and foreign-school isolation; generic payload privacy;
read/unread and authorized correction workspace deep links; responsive axe
checks at 375px; and signed-out denial. This closes only the authenticated
attendance correction notification slice, not broad ATT-REQ-001 or cumulative
P10-08.

## P10-07 authenticated family/report/finance browser slice — 13 November 2026

At source commit `001657098ff086f5fc9406f6f8c296804668889f`, the guarded
`npm run verify:phase10:family-browser` run passed **3/3** authenticated
Chromium scenarios. A fresh nonce-attested PostgreSQL 17 tmpfs database was
loopback-only; Prisma generation, fresh deployment and **89/89 exact migration
checksums** passed, as did the report fixture chain (**5/5**), finance fixture
test (**1/1**) and production build. The complete runner exited 0 after cleanup.

The browser covered parent-first report notification/read/deep link,
acknowledgment and pupil unlock; hidden-tab/history behavior, report withdrawal,
axe WCAG checks at 375/768/1280px and responsive overflow; and pending financial
evidence, independent review, guardian-only account/receipt visibility,
unrelated/student denial, deep link and withdrawal suppression. The selected
report integration test also exercised cross-school and guardian-relationship
authorization/revocation. Those latter checks were integration-level, not a
separate browser mutation. This evidence does not assert browser sign-out,
notification-body privacy beyond source-level generic-payload tests, persisted
BFCache, or whole P10-07/P10-08 acceptance. The initial fixture-only failure
at `33cadb22f2e56785494c3a7beb580748e5c3497e` and its prerequisite-chain fix
are recorded in the cumulative verification checkpoint.

## P10-07 authenticated lesson-notification browser slice — 13 November 2026

At source commit `1c31189da76fead5261dfaa394e9d7f16a841588`, the guarded
academic runner passed **3/3** authenticated Chromium workflows after fresh
nonce-attested PostgreSQL 17 tmpfs bootstrap and verification of all 89 exact
migration checksums. The runner generated Prisma Client, staged the synthetic
assignment and verified student identity, built the production app with
academic notifications enabled only for the loopback test app, and exited 0
after removing its owned database, fixture, asset directory, browser profile
and application process. Ports 5434 and 3001 were free.

The browser slice confirms exact teacher submission, independent section
reviewer authorization (including teacher self-review denial), current pupil
release delivery, parent/foreign-school denial, inbox read/deep link, and
withdrawal suppression without duplicate redelivery. It does not cover
attendance correction notifications, other academic events, or full P10-07 /
P10-08 acceptance.

## P10-07 authenticated account-security browser slice — 12 November 2026

At source commit `f4b9e5d0af2cff842f09cbc623edf9f4a800a449`, the fresh
nonce-attested PostgreSQL 17 tmpfs runner passed all five authenticated
account-security browser scenarios. It generated Prisma Client, applied the
fresh migrations, verified all 89 exact migration checksums, built the
production app, and removed its owned database, synthetic fixture, browser
profile, and temporary worker-session file. Ports 5434 and 3001 were free
after exit. The focused browser/process/database safety tests passed 11/11;
formatting, ESLint, JavaScript and Bash syntax, and whitespace checks passed.

The browser evidence covers private self-evidence and school-owner denial,
native hidden-tab/history/responsive/axe/print privacy, actual account and
platform notification delivery, a real authenticated password change and
its current-subject notification with deduplicated replay, read/unread and
deep links, authenticated worker authorization, current-role revocation,
cross-tab sign-out, and old-cookie replay denial. It closes only this
authenticated account-security workflow slice. Permission-audit recipient
delivery remains intentionally pending under D-064; remaining source adapters,
cumulative P10-08, and persisted BFCache acceptance remain open.

## P10-07 current integrated class and library browser slice — 12 November 2026

At source commit `e599b2d512dbd805e01ae6df73d6348bffa7360e`, the complete local
class/library browser runner passed **13/13** authenticated synthetic-account
scenarios (class announcements 6/6; catalog and approved asset rights 7/7).
The fresh PostgreSQL 17 mountless-tmpfs database was loopback-only and
nonce-attested; all 89 migrations and exact checksums passed, Prisma Client was
generated, both scoped fixtures were staged, and the production build and
Chrome/axe workflows passed. The runner exited 0 after its owned database,
browser profiles and ports were cleaned up. A fixture conflict was corrected
by reusing the setup's existing primary Form Teacher authorization. A later
browser failure showed that the runner had not enabled actual raster
inspection; enabling it only for the loopback test app made the final run
verify `CLEAN` processing rather than weakening the assertion.

The sequential CI-equivalent local gates also passed at that code source:
89/89 exact migration checksums, 207/207 Node guards, 527/527 Vitest tests in
58/58 files, formatting, ESLint, TypeScript, production build and dependency
audit with zero vulnerabilities. The exact local evidence and toolchain
versions are recorded in the [cumulative checkpoint](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).

The [source-event/recipient acceptance matrix](../quality/PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md)
records all implemented adapters, common authorization/revocation/dedup/retry/
privacy controls, individual browser provenance and D-064 pending audiences.
This closes current-source class and catalog browser slices only; it does not
complete P10-07, P10-08, COM-REQ-001, LIB-REQ-001 or AUD-REQ-001.

## DEL-REQ-001 retention operations contract — 12 November 2026

The [Phase 11 retention operations contract](../quality/PHASE11_RETENTION_OPERATIONS_CONTRACT_20261112.md)
documents deployment decisions, failure/backlog monitoring, restart/retry,
safe operator access and recovery. No production cadence, scheduler,
operator path or physical purge is approved or implemented by that document.
DEL-REQ-001 remains partial; D-063 and D-064 remain controlling.

## ATT-REQ-001 attendance notification browser slice — 12 November 2026

At integration commit `adfee0ec19dc7791c6f2e965ad28e68408574f17`, the class
selector CSS is bounded to its container and the focused authenticated
attendance notification browser run passed **4/4** scenarios: current exact
Form Teacher delivery/privacy, support and foreign-school isolation, inbox
read/deep link, and 375px responsive axe/signed-out checks. A fresh
nonce-attested disposable PostgreSQL 17 tmpfs database, exact migrations and a
production build were used. This closes only the attendance browser slice;
full Phase 10/P10-08 acceptance remains open. The master ATT-REQ-001 row below
covers broader attendance functionality and is not completed by notification
delivery evidence. Evidence:
[cumulative verification checkpoint](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).

## P10-08 notice history-return and BFCache attempt — 12 November 2026

At source `87b7c9df2d2a74a124bd74ac40dd5e9b5f38c4ce`, the authenticated notice
browser passed 12/12 workflows on Chrome 148.0.7778.96 with axe checks, after
the notice integration file passed 15/15 on a fresh nonce-attested database.
All 89 migrations and exact checksums, Prisma generation and the production
build passed. Following actual notice withdrawal, browser history return
performed a fresh authorization check and concealed the withdrawn content.
Chromium did not persist the page; its non-restoration reasons included
`response-cache-control-no-store` and
`response-cache-control-no-store-with-js-network-request`. The `no-store`
policy remains unchanged, and persisted BFCache is not verified or claimed as
passing. This closes only the notice workflow slice, not all P10-08. Evidence:
[cumulative verification checkpoint](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).

## P10-07 authenticated result-sheet browser slice — 12 November 2026

At source commit `5a23445b8089e043807fd61b234052f2f0ab1683`, six authenticated
browser scenarios passed against synthetic accounts and a fresh, nonce-attested
PostgreSQL 17 tmpfs database: current reviewer audience and isolation; inbox
privacy/read/deep link; independent-review suppression and exact teacher
delivery/replay; reviewer-scope revocation and history privacy; 375px layout,
axe accessibility and exact teacher-assignment revocation; and sign-out.
Prisma generation, fresh deployment and exact checksums for all 89 migrations,
the focused one-test fixture, and production build also passed. This is acceptance
evidence for this result-sheet notification slice, not all P10-07 adapters
(AUD-REQ-001/COM-REQ-001), cumulative P10-08, or whole-phase acceptance.
Evidence:
[cumulative verification checkpoint](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).

## P10-08 authenticated learning identity-revocation browser slice — 12 November 2026

At source commit `009a0128c01802670725e79833006a09a931499f`, all six
authenticated learning browser scenarios passed on synthetic accounts in a
fresh nonce-attested disposable PostgreSQL 17 database: owner/teacher/reviewer
workflow; pupil submission and resubmission; guardian, foreign-school and
forged-identity denial; hidden-tab/back-forward and responsive axe checks;
withdrawal; and terminal revocation of the exact student-account link with
current-session task/submission denial and protected-page concealment. Prisma
generation, fresh deployment and exact checksums for all 89 migrations, the
focused fixture setup (1 passed, 22 filtered), and production build also
passed. Terminal enrollment revocation, asset-rights browser intersection and
whole P10-08 remained open at that earlier checkpoint. The two learning
authorization scenarios were subsequently verified in the current evidence
section below. Evidence:
[cumulative verification checkpoint](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).

## P10-08 authenticated learning enrollment and asset-rights browser slice — 12 November 2026

At source commit `64c7333376c0960a50f1a66c73f9d443a7227f86`, all eight
authenticated learning browser scenarios passed on a fresh nonce-attested
PostgreSQL 17 tmpfs database: the six existing owner/teacher/reviewer,
submission, privacy, accessibility, withdrawal and identity-revocation
scenarios plus (1) real audited enrollment withdrawal and immediate current
session denial of task, submission and asset access while a peer retained
task/submission access, and (2) two independently verified same-class pupils
reading the same assignment while only the explicitly released pupil could
fetch and submit the approved synthetic image. The peer could submit text only;
guardian, foreign-school and forged asset access remained denied. Prisma
generation, fresh deployment and exact checksums for all 89 migrations, the
focused fixture (1 passed, 22 filtered), production build, Chrome
148.0.7778.96, axe WCAG checks, and runner cleanup also passed. This closes
these two learning browser slices only; full P10-08 and the Phase 10 release
gate remain open. Evidence:
[cumulative verification checkpoint](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).

## DEL-REQ-001 integrated retention and recovery evidence — 12 November 2026

At integrated source commit `839744e55df1c381de9821e7302eb16ab5cd8ed1`, a
fresh nonce-attested PostgreSQL 17 tmpfs database applied all 89 migrations
with exact checksums; the lifecycle integration suite passed 12/12, the
production build passed, and the authenticated Chrome 148.0.7778.96 lifecycle
browser passed 7/7. Coverage includes tenant/role isolation, concurrent
idempotent trash/restore/custody changes, source and audit immutability,
recovery lineage, holds, exact 30/90-day boundaries, bounded expiry and
`PURGE_BLOCKED` retention, Phase 10 outbox isolation, rollback/retry,
authorization revocation, accessible history and sign-out. This is verified
acceptance evidence for the supported never-submitted lesson-draft lifecycle
slice, not full DEL-REQ-001. D-063 continues to prohibit physical purge of
protected academic/audit history; D-064 keeps unsupported lifecycle
notifications pending without inferred recipients. Production scheduling and
generic handling of additional source types are not verified. Evidence:
[cumulative verification checkpoint](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).

## DEL-REQ-001 current-source retention integration rerun — 12 November 2026

At source `eb09316d59d4c6f3b9d3181966bfd67929fb17d8`, the focused Phase 11
lifecycle integration file passed **12/12** against a fresh PostgreSQL 17
tmpfs database bound only to loopback. Prisma generation and fresh deployment
passed, nonce attestation passed, and all **89 exact applied migration
checksums** passed. The test command exited successfully; the outer evidence
wrapper later returned 1 because its final summary grep did not match Vitest's
output spacing. Its private log confirmed 12/12. The database container was
removed. This is a focused database regression run, not a new browser,
production-build, full-cumulative, scheduler, or whole-DEL-REQ-001 acceptance
run. D-063 protected lesson/audit history remains `PURGE_BLOCKED`; D-064
outboxes remain pending.

## P10-07 result-sheet notification delivery slice — 12 November 2026

The existing result-sheet review integration case now verifies actual Phase 10
worker delivery, not only the SQL recipient predicate: a current verified
section reviewer receives the pending evidence notification; the evidence
delivery is suppressed after review changes the current audience; and the
teacher receives the result-review notification linking to the authorized
evidence workflow. The inbox projection remains generic and omits marks and
source payloads. On a fresh nonce-attested PostgreSQL 17 tmpfs database, Prisma
generation, all 89 migrations, exact checksums and the focused test passed
(1 passed; 19 other tests filtered). This does not constitute authenticated
acceptance of other notification adapters or complete P10-07/P10-08. The
separate authenticated browser result-sheet slice is recorded above.
Evidence: [cumulative verification checkpoint](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).

## AUD-REQ-001 credential evidence slice — 12 November 2026

At source commit `39e07c670f6f03c081cdc7efe5e8716c452edbec`, the focused
authentication/security integration suite passed **9/9** on a fresh, physical-
identity-verified, nonce-attested PostgreSQL 17 tmpfs database. Prisma
generation, fresh deployment and exact checksums for all 89 applied migrations
passed. Actual synthetic account signup, password change, and credential
removal were verified as minimal `CREDENTIAL_SET`, `CREDENTIAL_CHANGED`, and
`CREDENTIAL_REMOVED` evidence with durable outbox entries; the changed and
removed credentials delivered only to the current account subject. Failed
password mutation did not create change evidence. Session/authentication,
logout-failure rollback, immutable-history, and revoked platform-reader cases
also passed. This closes only the credential evidence slice; whole
AUD-REQ-001/P10-07 and cumulative P10-08 remain partial. Evidence:
[cumulative verification checkpoint](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).

## LIB-REQ-001 clean enrollment and asset-rights browser acceptance — 12 November 2026

The current learning runner now verifies, before the audited withdrawal,
positive access by the same authenticated pupil to the released assignment,
their exact image-reference submission, and the private browser detail. At
At source `47808369b17a9b9f1fda1f49a80b58198ea6a5b8`, the enhanced guarded
runner completed with exit 0 and passed **8/8** authenticated scenarios on
Chrome 148.0.7778.96. A fresh synthetic fixture test passed 1/1 (22 filtered),
Prisma generation and production build passed, and a fresh nonce-attested
mountless PostgreSQL 17 tmpfs database passed all **89 exact migration
checksums**. The runner removed its owned database, private fixture and Chrome
profile and confirmed ports 5434 and 3001 were free. `P10-TASK-BR-07` verified
the exact pupil-scoped asset right across two enrolled pupils and denied the
peer's asset access/forged reference. `P10-TASK-BR-08` verified positive task,
image-reference submission and browser-detail access before actual audited
enrollment withdrawal, then denial in the same authenticated session while
peer task access remained. This accepts these learning-browser scenarios, not
all LIB-REQ-001/P10-08 criteria. The earlier failed teardown and occupied-port
attempt remain recorded above and were resolved by this clean run.

## Combined Phase 10/11 integration status — 11 November 2026

On isolated `integration/phase10-11-d064`, both branches' schema, migration
history, and APIs are reconciled for local acceptance. DEL-REQ-001's independent
trash source/outbox is not yet a Phase 10 delivery adapter. D-064 requires a
source-specific recipient, authorization, inactive-school, and revocation
contract; until that contract exists, preserve each actual immutable lifecycle
event in `TrashEventOutbox` without delivery or fabricated status/recipient.
Fresh 89-migration bootstrap and exact checksums, the 87-to-89 forward upgrade,
and the focused lifecycle integration suite (12/12) pass. Formatting, ESLint,
TypeScript and a limited authenticated browser smoke pass. Full cumulative
Node/Vitest, build, audit, accessibility and lifecycle-browser acceptance remain
open; neither phase is thereby accepted.

## DEL-REQ-001 concurrent lifecycle mutations — 11 November 2026

A synthetic PostgreSQL race between an authorized owner `RESTORE` and
`REMOVE_SCHOOL` at the same expected version permits exactly one transition,
asserts one final version/state and matching immutable event/outbox evidence, and
confirms the protected lesson remains present. In the integrated suite, fresh
tmpfs deployment and exact checksums for all 89 migrations, Prisma Client
generation and lifecycle tests (12/12, including this race and D-064 worker
isolation) passed. This verifies a concurrency slice only; DEL-REQ-001 and Phase
11 remain partial pending cumulative integration and browser acceptance. See
the [controlled integration checkpoint](../quality/PHASE10_11_CONTROLLED_INTEGRATION_20261111.md).

## Phase 10 membership/scope permission audit — 9 November 2026

Actual Membership and ScopeGrant changes now append immutable, minimal school
permission evidence and one durable source envelope/outbox transactionally.
School-owner-only inspection includes source action, subject and bounded
before/after metadata; actor is not inferred, no history is backfilled and
unsupported notifications remain pending by owner-approved D-064 until
source-specific audiences are defined and tested. The focused permission-audit and
credential-change cases pass; the complete assignment integration file passes
23/23, and the cumulative run passes 515 Vitest tests across 57 files plus 207
Node guards. Exact/fresh 87-migration verification, formatting, lint, typecheck,
build and zero-vulnerability audit pass. Native Chromium/axe and remaining
source/audience contracts remain open.
See the [permission audit checkpoint](../quality/PHASE10_PERMISSION_AUDIT_20261109.md).

## Phase 10 security notification delivery — 8 November 2026

Actual account-security outbox events now deliver to their current subject or,
for unknown failures, current platform operators through a separate channel.
Atomic 100-recipient pages, bounded failures/cooldown/reasoned replay, read/unread,
terminal suppression, private APIs/UI and authenticated local CLI are verified.
Actual checks: 207 guards, 512 Vitest tests, 83 exact/fresh migrations, static/build
checks and five native Chromium workflows, including actual CLI role revocation.
Remaining P10-07/P10-08 gates stay open. See the
[delivery checkpoint](../quality/PHASE10_SECURITY_INAPP_20261108.md).

## Phase 10 account-security evidence — 8 November 2026

Actual session mutations capture immutable minimal evidence/outbox records;
reviewed BetterAuth hooks cover email authentication and logout outcomes. Logout
failure cannot falsely confirm revocation, failed mandatory audits withhold
credentials, and raw router error logging is intercepted. Own-account and current
platform-only readers/UI preserve school isolation. Actual checks: 207 guards,
504 Vitest tests, 82 exact/fresh migrations, build/static checks and four native
Chromium privacy/accessibility/security workflows. Source notification delivery,
permission/credential-change coverage and remaining P10-08 gates stay open. See
[authentication checkpoint](../quality/PHASE10_AUTHENTICATION_SECURITY_20261108.md).

## Phase 10 subscription-boundary observations — 8 November 2026

A current-platform-operator worker observes persisted expiry using database time,
with bounded concurrent/idempotent capture and transactional immutable source and
outbox records. Restricted platform metadata reads preserve inactive-school
academic denials. School delivery remains pending until its operational reader
exists. See the [boundary checkpoint](../quality/PHASE10_SUBSCRIPTION_BOUNDARIES_20261108.md).
P10-07 and P10-08 remain partial.

## Phase 10 module retry and paged recovery — 8 November 2026

An actual 101-recipient fault-injection scenario exposed and fixed unnecessary
membership-insert revocation rescans using a forward migration. The 21-test
source suite passes, preserving terminal revocation and its real transaction
race. Five failures, cooldown, dead-letter/concurrent reasoned replay, rollback
and multi-page recovery are verified; all intended recipients receive once.
See the [recovery checkpoint](../quality/PHASE10_MODULE_RECOVERY_20261108.md).
P10-07/P10-08 remain partial.

## Phase 10 academic notification adapters — 8 November 2026

Attendance, corrections, lessons and result-sheet review add seven source-owned
contracts (18 total), with current exact section/teacher/pupil authorization.
Correction source capture brings the immutable envelope registry to 38 tables.
Actual local checks: 207 guards, 493 Vitest tests, 77 exact migration checksums,
independent fresh bootstrap, lint, TypeScript, formatting and production build.
P10-07 operational/security adapters and P10-08 remain open. See the
[academic checkpoint](../quality/PHASE10_ACADEMIC_NOTIFICATIONS_20261108.md).

## Phase 10 report/financial alerts and unified inbox — 8 November 2026

Six additional explicit report/acknowledgment/account/receipt/reconciliation source
contracts preserve parent-first and independent financial visibility. A private
unified inbox keeps channel authorization separate. Delivery validation locks the
recipient membership against revocation; a forced real PostgreSQL race test passes.
Actual evidence: 207 guards, 492 Vitest tests, exact 76 migrations/fresh bootstrap,
three family Chromium workflows and scoped fee-versus-library denial. Eleven
source contracts now exist; remaining P10-07/P10-08 gates stay open. See the
[family checkpoint](../quality/PHASE10_REPORT_FINANCIAL_NOTIFICATIONS_20261108.md).

## Phase 10 source capture and learning/resource adapters — 8 November 2026

Thirty-six school ledgers capture minimal immutable source envelopes/outbox rows
transactionally, without history backfill. Five explicit current-recipient
contracts deliver task review/work/feedback, catalog and approved-asset updates;
unknown source contracts stay pending. Actual local verification: 207 guards,
490 Vitest tests, 75 exact migration checksums, fresh bootstrap and seven
learning/audit Chromium workflows passed. P10-07 remains partial and P10-08 open.
See the [source checkpoint](../quality/PHASE10_SOURCE_ADAPTER_CHECKPOINT_20261108.md).

## Phase 10 registered audit inspection — 8 November 2026

P10-07 now includes owner-only minimal metadata inspection across 33 registered
school ledgers, with current tenant/role checks, exact bounded cursors and private
UI. Actual PostgreSQL permission/revocation/pagination and Chromium accessibility/
cross-tab sign-out checks pass. Notification source adapters and the complete
security-audit pipeline remain outstanding; whole Phase 10 remains PARTIAL.
See the [audit checkpoint](../quality/PHASE10_AUDIT_INSPECTION_20261108.md).

## COM/LIB/SEC learning evidence — 8 November 2026

P10-06 implements the selected separate learning workflow, explicit owner policy,
independent review, current pupil submissions, immutable teacher feedback and
approved-resource audience intersection. Eleven PostgreSQL and five native
Chromium scenarios passed; full Phase 10 remains PARTIAL pending P10-07/P10-08.
See the [checkpoint](../quality/PHASE10_LEARNING_CHECKPOINT_20261108.md).

## LIB-REQ-001 catalog/raster evidence — 8 November 2026

Implemented immutable physical/digital metadata, independent review, typed
current audiences and separate private raster quarantine/inspection/rights/release.
Seven authenticated Chromium checks and PostgreSQL/filesystem tests cover
authorization, expiry, withdrawal, supersession and integrity. Learning assignments
and full operational/adapter acceptance are outstanding. LIB/COM/AUD remain
PARTIAL overall. See the [checkpoint](../quality/PHASE10_LIBRARY_ASSETS_CHECKPOINT_20261107.md).

## Phase 10 implementation evidence — 7 November 2026

COM-REQ-001 / AUD-REQ-001 remain PARTIAL overall. Official notice and in-app
implementation now has actual authenticated 12-scenario Chromium evidence; the
separate class channel has six Chromium scenarios plus real-session PostgreSQL
role/scope/immutability/replay tests. New private routes/services/UI, four forward
class migrations and exact 66-migration inventory preserve the accepted baseline.
LIB-REQ-001 is not implemented by these changes. Packages P10-04–08 remain
outstanding; no catalog/asset/assignment/adapter acceptance is inferred.
See [current checkpoint](../quality/PHASE10_NOTICES_CLASS_ACCEPTANCE_20261107.md).

## Phase 8 local acceptance — 6 November 2026

**RES-REQ-001: implemented and locally accepted for development integration.**
Verified implementation source: `ce14d17faf37c0c7a58ceac279b29b28d9729a1f`. Later acceptance commits change
documentation only. Recipient publication, withdrawal, four explicit visibility
policies, verified student/guardian reads, exact-version guardian acknowledgment,
versioned corrections, report display and guarded printing are implemented.

Actual final results: **187/187 Node guards**, **385/385 Vitest tests in 45 files**,
**19/19 Chromium acceptance checks**, formatting, lint, typecheck, production build,
**49/49 exact migration checksums**, and strict/full plus production dependency
audits (**zero vulnerabilities**). No tests were skipped or disabled in the Node
or Vitest runs. All database writes used a confirmed disposable PostgreSQL service.

P8-BR-11's conditional genuine BFCache restoration was not observed:
`pagehide.persisted=false` and `pageshow.persisted=false`. Native Back/Forward,
duplicate-tab and stale-data concealment checks passed with no-store preserved;
this does not claim a genuine persisted restoration was tested. Printed reports
were captured through Chromium's native PDF renderer after the explicit fresh
access check; the headless window.print command was intercepted for capture.
Preparation and revoked-report PDFs contained no pupil markers.

The exact evidence and reproducible commands are in
[PHASE8_CLOUD_COMPLETION_20261106.md](../quality/PHASE8_CLOUD_COMPLETION_20261106.md).
Earlier authored/unverified Phase 8 checkpoints below are historical and are
superseded by this acceptance record, not retroactively changed to passes.
**Remote main integration is pending**: the running environment denies
`api.github.com`, preventing the established PR workflow. Main remains
`aa74a0f0265fe113ad8cb4fe9440cd7f51a1b27d`. No production release is authorized.

## Phase 8 recipient publication — D-061 / ADR-047 (2026-11-06)

RES-REQ-001 now includes a separate immutable `ReportPublication`, explicit
School Super Admin release and terminal withdrawal, and verified recipient
read/guardian acknowledgment APIs. Academic review, final academic approval
and private composition alone still grant no recipient access. Publishing
rechecks current source/reviewer/teacher and latest adopted policies under the
school lock. Corrections require a new reviewed evidence revision, source
packet, composition and publication; historical versions are never overwritten.
The recipient list suppresses superseded versions.

Each release explicitly versions the school's visibility choice:
`ASSESSMENT_ONLY` denies all report-card reads; `PARENT_ONLY` permits current
verified guardians; `PARENT_FIRST` permits those guardians and a linked student
only after explicit acknowledgment by a still-current guardian of that exact
pupil and publication; `PARENT_AND_STUDENT` permits both verified audiences.
These four names and acknowledgment semantics resolve P-004 as a conservative,
configurable development default under D-023. There is no automatic policy
adoption, email inference, retroactive release or generic child permission.
Revoked relationships, student identity bindings, inactive memberships,
enrollment/class/section/period, withdrawn releases and foreign schools fail
closed on every read. A revoked guardian's acknowledgment no longer unlocks
student access. GET never acknowledges. Repeated explicit acknowledgment is
idempotent after reauthorization.

Recipient HTML/Flight/segments are private/no-store. Grades load only through
an authenticated API, with abort/epoch stale-response protection, foreground
polling, lifecycle concealment and cross-tab sign-out. Printing requires a
fresh recipient access check; ordinary print initiation conceals the cards.
The report view returns only frozen names and published display grades, never
source marks, answer keys, another pupil's report or internal composition JSON.
No production deployment or real pupil data is part of this work.

Validation and acceptance evidence are recorded in
`docs/quality/PHASE8_CLOUD_COMPLETION_20261106.md`; earlier historical sections
below retain their original authored/unverified status and are not current
claims of completion.

## Phase 8 immutable internal official report composition — RES-REQ-001 partial; TEN-REQ-001/SEC-REQ-001 partial (AUTHORED, UNVERIFIED)

`feature/phase8-private-official-report-composition` adds a school-keyed append-only `PrivateOfficialReportComposition` linked to exact approved frozen pupil source packet, final School Super Admin decision, explicitly current adopted aggregation-rule revision and grading-scale revision. SQL rechecks complete original academic/owner authority under School lock and reconstructs all per-pupil official calculation evidence with integer basis points, exact adopted weighting, grade labels and immutable actor/context/version; rejects missing categories, stale policy or source, forged score content and duplicate/unreviewed marks. New strictly schema-validated current school-owner private POST and metadata-only GET/page; **no pupil-level grade payload leaves API** and no student/guardian result view or recipient release. Authored SQL parity tests, role/tenant/stale/immutable checks and structural guard, not run against PostgreSQL. Cumulative Phase 6–8 DB/CI/security gates and official recipient release and post-release amendment remain BLOCKED. D-060/ADR-046.

## Phase 8 private calculation formula prerequisites — RES-REQ-001 partial / TEN-REQ-001 and SEC-REQ-001 partial (AUTHORED; NOT VERIFIED)

`feature/phase8-report-aggregation-policy`: append-only School Super Admin adopted category aggregation and integer precision versions, tenant/owner-audited SQL, no implicit method. New pure private calculation resolves explicitly pinned separate grading-scale revision and exact immutable source packet/student assessment/category weights, with duplicate/missing/corrupt-source rejection and deterministic category/final rounding. School-owner private policy GET/POST and restricted UI contain no student data. Added Vitest pure arithmetic, authenticated synthetic adoption/revocation/foreign role and history tests and Node source invariants (all AUTHORED, not fully run). Actual frozen official graded report, independently audited recipient release, student/guardian relationship validation, post-release corrections and all cumulative PostgreSQL/CI/security acceptance remain BLOCKED. D-059/ADR-045.

## Phase 8 school-owned report grading scale — RES-REQ-001 (partial), TEN-REQ-001/SEC-REQ-001 (partial); AUTHORED / NOT VERIFIED

`feature/phase8-versioned-report-grade-scales` implements explicit versioned school-owner adoption of contiguous 0..10000 score-basis-point grade bands, 0–2 decimal display precision, specified HALF_UP/FLOOR/CEILING rounding and explicit RAW_BPS/DISPLAY_ROUNDED_BPS classification. School-lock SQL rechecks current exact owner/tenant, rejects gaps/overlaps/noninteger/duplicate band codes, derives trusted version and protects immutable revisions; no client-supplied actor/version. Restricted no-store school owner API/UX and pure **PRIVATE_POLICY_SIMULATION_ONLY** evaluator are authored with unit/SQL-integrity/authenticated integration and Node source-guard tests. Not yet computed: official student aggregation, versioned official report, release/event, guardian identity/visibility, correction after release or downloads. Cumulative Phase 6–8 runtime/CI/security verification BLOCKED. D-058/ADR-044.

## Phase 8 private per-pupil report-card source packet — RES-REQ-001 partial, TEN-REQ-001/SEC-REQ-001 partial (AUTHORED; NOT VERIFIED)

`feature/phase8-private-report-card-source-packets`: additive `ResultReportCardSourcePacket` links one immutable frozen pupil evidence collection to a current independently section-reviewed `APPROVED_AWAITING_RELEASE` School Super Admin decision and adopted explicit grading-policy version, with SQL lock, current exact owner and full source/permission revalidation. School-owner private GET/POST store allowlisted original and effective assessment source marks, but respond only with bounded non-pupil metadata; forbid client source/marks and mutations to history. Role/foreign-school/source forgery/duplicate/reviewer revocation and subsequent version tests authored. No school-grade-band/rounding defaults, official grade or report-card rendering, release event, student/guardian visibility, QR or export. D-057/ADR-043. Cumulative PostgreSQL, security and CI tests remain BLOCKED.

## Phase 8 final School Super Admin publication-approval ledger — RES-REQ-001 partial, TEN-REQ-001/SEC-REQ-001 partial (AUTHORED; NOT VERIFIED)

`feature/phase8-immutable-final-publication-decision` adds a new immutable school-scoped `ResultFinalPublicationDecision` with a current verified active School Super Admin as final actor, independently approved latest exact section result evidence, current adopted versioned school grading policy, whole-source completeness and freshness. PostgreSQL INSERT trigger reruns the school-locked SQL readiness guard, assigns server-trusted context/timestamp/audit ordinal, rejects forged role/tenant/cross-scope/superseded source and duplicate decisions; immutable history can only be superseded by new reviewed sheet and new final owner approval. Private no-store GET/POST (evidence ID + reason only), owner page, synthetic integration tests and Node guards authored, NOT EXECUTED. This audit status is only `APPROVED_AWAITING_RELEASE`; no official results are generated or disclosed. Final release, configured pupil/guardian visibility, report-card rendering/export, post-release amendment and cumulative Phase 6–8 verification remain BLOCKED. D-056/ADR-042.

## Phase 8 SQL final publication readiness predicate — RES-REQ-001 partial, TEN-REQ-001/SEC-REQ-001 partial (AUTHORED; NOT VERIFIED)

Additive database-only `assert_result_publication_readiness` on `feature/phase8-final-publication-readiness-guard` rechecks a current same-school owner user+membership, active exact teacher/assignment and academic scope, independent APPROVED current verified-section reviewer appropriate to actual PRIMARY/SECONDARY stage, latest approved frozen result evidence and latest adopted school grading version. It re-builds every enrolled pupil source, requires all student marks complete and each mandatory positively weighted category present, and rejects changed source manifests. Designed for the **same future transaction** as an immutable School Super Admin final publication event; until such a separately reviewed event is implemented, SQL helper alone grants no report-card visibility. No API/mutation, grades, publishing, student/guardian access. Added structural and synthetic database role/scope/adoption-staleness tests but NOT EXECUTED. D-055/ADR-041; migration and full security/CI gates BLOCKED.

## Phase 8 School Super Admin read-only academic approval prepublication preflight — RES-REQ-001 partial (AUTHORED; NOT VERIFIED)

`feature/phase8-owner-publication-preflight` implements a private, bounded, authenticated `SCHOOL_SUPER_ADMIN` GET listing only class/subject/academic period, evidence revision, enrolled count, policy adoption and review timestamps of **latest** independently academic-approved result sheets. Same-school active owner, verified PRIMARY Head of Section or SECONDARY Principal current SECTION grant, original active teacher and assignment, latest policy/adoption/evidence, unchanged SQL-rebuilt source manifest, and per-enrolled-pupil positive-weight QUIZ/TEST/EXAM completeness are rechecked at read. No student names/IDs, marks, JSON evidence manifest, grades or answer keys returned. No mutation or publication API and no parent/student result visibility. Source/preflight can become stale immediately and confers **no right to final publication**; future School Super Admin publication must use separate locked audited versioned approval. D-054/ADR-040. Added Node invariant guard and synthetic authenticated owner/unauthorized/cross-school/revocation/policy drift tests NOT EXECUTED. No new migration; depends on cumulative unexecuted Phase 8 schema, and full local CI/security gate remains BLOCKED.

## Phase 8 immutable result-sheet source evidence and independent academic review (AUTHORED; NOT VERIFIED)

`feature/phase8-result-sheet-evidence-review` adds an additive **teacher-prepared frozen source-evidence snapshot** (`ResultSheetEvidence`) and separate **academic reviewer decision** (`ResultSheetReview`). It references one explicit current `ResultGradingAdoption` from the School Super Admin; the teacher may not supply marks, sourceManifest, enrollment counts, policy, actor ID or review outcome. A PostgreSQL BEFORE INSERT function acquires the current School row lock, validates the actual original active TEACHER's exact school/class/subject/session/term assignment, current enrolled roster and latest adopted school policy, and rebuilds a JSONB manifest of current sealed/independently approved/PUBLISHED-not-WITHDRAWN submitted+scored CBT and teacher-written effective marks from initial independently APPROVED decisions or latest independently APPROVED correction revisions. No answer keys, raw student options or speculative marks. Every pupil must have completed source evidence, no duplicate active enrollments, at most 500 pupils, and every positively weighted adopted QUIZ/TEST/EXAM category must have source evidence. This is a **frozen evidence manifest**, NOT a computed official report-card grade or published result.

A snapshot gets a DB-generated per-class/subject/term revision, reason, actor, trusted timestamp and immutable original marks/sources. A second snapshot is permitted **only after prior independent review finishes** and the policy adoption or SQL-computed source manifest actually changed; unchanged duplicates and an outstanding undecided revision fail closed. Independent academic reviewer is a currently active **HEAD_OF_SECTION for PRIMARY** or **PRINCIPAL for SECONDARY**, with a VERIFIED SECTION ScopeGrant for the snapshot's actual active class section, and cannot be the teacher. At review INSERT, SQL repeats current teacher/academic/verified reviewer checks and accepts APPROVED only if the snapshot is the latest and the **current adopted policy and recomputed source manifest still match exactly**. A stale snapshot can be RETURNED so the teacher may prepare a new revision; stale or superseded material cannot be approved. A decision is one-time append-only APPROVED/RETURNED, **not final School Super Admin publication**. No pupil/guardian endpoint, result export, official report-card generation, School Super Admin release or official weighted grade is introduced.

Private no-store exact teacher evidence GET/POST, currently verified-section reviewer queue GET and decision POST, school-gated teacher and academic reviewer screens/navigation, synthetic role/tenant/forged-mark/unapproved/evidence-freeze/return/approved-correction/revision and immutable-history integration tests, and Node structural guards are AUTHORED, NOT EXECUTED. Migration `20261013100000_phase8_result_sheet_evidence_review` NOT APPLIED. D-053/ADR-039. RES-REQ-001 partial; Phase 6–7/full local CI/strict dependency audit BLOCKED.

## Phase 8 school grading-policy adoption (AUTHORED; NOT VERIFIED)

`feature/phase8-adopted-grading-policy` introduces `ResultGradingAdoption` as an append-only, versioned School Super Admin decision to **adopt** a specific immutable `AssessmentGradingPolicyRevision` for one exact school/session/term/class/subject. The PostgreSQL INSERT trigger independently verifies active same-school School Super Admin member+user, exact current policy context, active academic session/term/class/section/subject, 100% explicit QUIZ/TEST/EXAM weights and serializes per-context adoption ordinals under the school row lock. Earlier draft revisions and adoptions are never rewritten. Adopting a profile only establishes the academic rule available to later result-sheet preparation; it does NOT approve or publish any result or authorize student/guardian visibility.

Private no-store school-super-admin-only GET adoption history and POST, authenticated school-gated owner workspace and navigation added. Synthetic real-session correct/foreign/role denied, duplicate-adoption, no spoofed user, immutability assertions and Node source guard authored but NOT EXECUTED. Additive migration `20261013090000_phase8_result_grading_adoption` NOT applied. D-052/ADR-038. RES-REQ-001 partial, Phase 6/7 and local CI/security/audit gate BLOCKED.

## Phase 8 private teacher result preparation preflight (AUTHORED; NOT PRODUCTION-VERIFIED)

`feature/phase8-result-preparation-readiness` starts the documented RES-REQ-001 result flow at **teacher source preparation**, without skipping HM/Principal academic review or School Super Admin final publication. A private no-store GET and school-gated teacher page use the **existing** independently authenticated exact school/class/subject/session/term CBT score and academically reviewed written-mark readers. The pure reconciliation function compares both active pupil rosters by immutable studentId plus admission number/given/family names; different, extra, missing or duplicate students and invalid counts fail closed instead of joining mismatched records. It reports missing CBT scores, initial manual academic-review gaps, outstanding correction reviews, absence of any source, and the fact that the current grading revision is merely DRAFT_PREVIEW_ONLY, not formally adopted.

All results remain `PRIVATE_PREPARATION_ONLY`, even if the source marks are otherwise complete. No combined mark formula, automatic grade, result-sheet snapshot, report-card table, teacher/HM/Principal approval, publication event, student/parent result route, file download, correct answer or answer key is authored in this slice. Phase 8 must later specify a **versioned adopted grading policy**, approved result sheet snapshots, independent verified SECTION reviews, independent final School Super Admin release and server-validated parent/student visibility, including post-publication correction amendments. Current Phase 6/7 acceptance remains blocked.

Tests added: pure readiness Vitest, synthetic authenticated teacher/wrong-role/foreign-school response and pre/post academic source review cases, Node source invariant guard registered without removing prior suites. **Executed:** 8/8 ad hoc Node smoke tests on byte-identical `result-readiness.ts` Git blob `14194e365a7387f9515a23c764f0d0b544383809`, isolated `tsc --noEmit` on same file, plus previous 5/5 standalone grading smoke on Git blob `1c16de05cbf7cee6e8b369b099c1b46b3798ad7f`. This is NOT full repository CI or actual Vitest. No migration applied or live data used. D-P8-001/ADR-037; RES-REQ-001 partial.

## RES-REQ-001 — private teacher result-source preparation (AUTHORED; UNVERIFIED)

The Phase 8 source-preparation slice is authored: a teacher-only, private/no-store
read reconciles the independently authorized exact class/session/term/subject
CBT and reviewed written-mark sources by immutable pupil ID plus matching
admission number and names. Mismatched, missing, duplicate or unbounded source
rows fail closed. It reports source completeness and pending review/correction
blockers, while every response remains `PRIVATE_PREPARATION_ONLY`.
Authenticated HTML, RSC/Flight, and partial route-segment responses use
private no-store cache headers; authorization remains independently enforced
by the page and API handlers.

No grading formula, official grade, result snapshot, approval, publication,
student/parent result route, export, correct answer or answer key is introduced.
Issue #20 guardian restrictions remain unchanged. Synthetic authenticated
role/tenant and source-review integration tests, pure reconciliation tests and
a Node source guard are authored; full local CI and authenticated browser
acceptance are pending. RES-REQ-001 remains partial; no requirement is marked
complete. See [Phase 8 checkpoint](../quality/PHASE67_LOCAL_SOURCE_SMOKE_PHASE8_PREPARATION_CHECKPOINT.md).

## Phase 3 authenticated platform-console browser evidence — 2026-11-01 (SCOPED PARTIAL; NOT ACCEPTED)

At application/test SHA
`55dab6cd659d0200a3db86babbc274c9e5e5d8a8` on
`verify/pr97-integrated-pupil-workflow`, synthetic Chrome
`148.0.7778.96` execution passed P3-BR-01..10 and P3-BR-12..13.
P3-BR-11 is **PARTIAL**: labels, focus, required-field feedback, 2x
visual-scale and narrow-viewport behavior were observed, but actual 200%
browser zoom was not established. The tested surface included anonymous
and school-admin denial, current
Platform Super Admin console access, catalog/subscription forms, school
switching, browser history/print/keyboard/responsive behavior and
route-attributed Flight responses. The optional P3-BR-14 revocation
browser probe was not run. See the [Phase 3 browser matrix](../quality/PHASE3_PLATFORM_BROWSER_ACCEPTANCE.md)
for exact route/cache observations and the instrumentation corrections.

- **PLAT-REQ-001 / SUB-REQ-001:** positive operator-console observations
  support only the implemented plan-revision and explicit subscription
  subset. Billing, automatic expiry, entitlement enforcement, complete
  lifecycle administration and full platform acceptance remain open.
- **SEC-REQ-001 / TEN-REQ-001 / USR-REQ-001:** anonymous and school-admin
  route-state Flight denials returned private/no-store responses without
  protected school/plan markers; authorized operator data was observed
  only in private/no-store Flight responses. The generic prefetch shell
  used `s-maxage=31536000` but contained no protected marker. The streamed
  school-admin document returned HTTP 200 with a 404-style not-found UI
  and `noindex`; it is not misreported as an HTTP 404. This is scoped
  synthetic browser evidence, not full authorization, tenant, session or
  security acceptance.
- The original private runner recorded 27 PASS / 7 FAIL observations;
  follow-up exact route-state probes resolved those harness-only failures.
  The original evidence is retained unchanged. Current-SHA full tests
  passed 122/122 Node and 327/327 Vitest; migration, lint/build/audit
  boundaries and remaining limitations are recorded in the
  [cumulative acceptance ledger](../quality/PHASE1_7_CUMULATIVE_ACCEPTANCE_LEDGER.md).

No requirement status changes to complete. Phase 3 remains PARTIAL and
Phase 1–7 remains NOT ACCEPTED.

## Phase 3 SUB-REQ-001 / PLAT-REQ-001 subscription foundation — 2026-10-31 (authored checkpoint; current execution above)

**AUTHORED AT THIS CHECKPOINT — PARTIAL.** The cumulative branch adds an immutable
`PlatformPlanRevision` catalog (explicit version, feature list, nullable
advisory limits, current platform operator, reason/time), school-owned
`SchoolSubscriptionPeriod` with half-open UTC windows and SQL-serialized
non-overlap, and private/no-store Platform Super Admin-only HTTP GET/POST.
Additive migration `20261101000000_phase3_platform_subscriptions` is **#37**;
earlier 36-migration evidence remains historical and not a pass for this
new schema. New policy and authenticated DB/route/concurrency/audit tests
are authored. Historical SQL/role/tenant protections remain unchanged.
The current implementation includes a scoped platform operator console;
no payments, automatic expiry, real entitlement enforcement or production
identity rollout is introduced.
The full SUB-REQ-001 and PLAT-REQ-001 completion criteria are **NOT MET**.

## Authenticated pupil browser evidence — 2026-10-31 (scoped; NOT ACCEPTED)

At exact application commit
`686891dac5887601df401d35acc4b222159bd403`, synthetic production-browser
tests exercised a linked student's released-lesson list/detail, School B
administrator denial, unlinked student and unlinked parent concealment, and
guarded student-link revocation. Read-only disposable-target preflight and
36/36 exact migration checksums passed. Positive evidence was retained
privately before the separately guarded revocation. See the
[browser acceptance record](../quality/PHASE1_7_BROWSER_SECURITY_ACCEPTANCE.md)
for exact HTTP statuses, headers and the full BR-01..BR-16 residual matrix.

- **LES-REQ-001:** the tested linked student's list/detail and post-revocation
  denial support only the narrow released-pupil-content transport subcase.
  Draft/withdrawal, other-pupil isolation, complete academic-scope coverage
  and the full lesson workflow are not accepted by this evidence.
- **TEN-REQ-001 / SEC-REQ-001:** the tested wrong-school and unlinked API
  denials returned generic HTTP 404 with `private, no-store`; streamed page
  responses returned HTTP 200 with not-found UI and `noindex`. Other role,
  membership, session and school boundaries remain untested here.
- **OPS-REQ-001:** protected local preflight and 36/36 migration checksum
  verification passed. Browser and revocation evidence is synthetic and
  local only; it does not complete the operational or release gates.
- **Guardian boundary:** the unlinked PARENT's page and lesson APIs were
  denied. This is negative-only evidence; no verified guardian-child
  relationship or positive guardian portal is implemented. BR-16 is not
  complete.
- **Residuals:** original-tab stale snapshot/print after revocation remains
  unverified. One positive Flight response had no cache header and another
  had `s-maxage=31536000`; both lacked the tested lesson topic, but their
  routes were not retained, so cache-policy attribution is unresolved.

No requirement status changes to complete and Phase 1–7 acceptance remains
blocked. The earlier configuration-missing attempt below is retained as
historical evidence, not the current browser execution result.

## Authenticated-browser execution attempt — 2026-10-31

For LES-REQ-001, TEN-REQ-001, SEC-REQ-001 and OPS-REQ-001, the exact active
verification checkout was clean at
`verify/pr97-integrated-pupil-workflow` / `686891dac5887601df401d35acc4b222159bd403`.
The worktree-specific PostgreSQL 17 `postgres-test` Docker target passed its
identity/safety assertion (loopback 5434, healthy, tmpfs, no host bind).
The guarded test preflight failed before database access because the required
test-only environment and fixture settings were absent. No application was
running on port 3000; no HTTP/browser requests, database changes or revocation
occurred. Therefore BR-01..BR-15 remain untested/blocked on this checkout.
BR-16 negative parent access is also untested here; positive guardian portal
access remains **NOT IMPLEMENTED**, not PASS. No requirement completion is
inferred. The operator-reported test and 36/36 migration baseline was not
repeated during this attempt. Exact statuses and safe next steps are in the
[browser acceptance record](../quality/PHASE1_7_BROWSER_SECURITY_ACCEPTANCE.md).

## Phase 1–7 dependency security checkpoint — 2026-10-31

The active base `de14ead0bb35ec625c8ba488fe18f63d135804a7` has one full-audit
moderate advisory affecting 16 package entries in development-only
dependencies: GHSA-g3hv-75wg-m249 (`minimatch` globparts amplification).
An isolated dependency candidate at `5ca6f63643fc646db1bd3084138751ef632ffbbe`
uses patched minimatch 11.0.3 for all seven affected lint-tool consumers.
Both audits report zero findings and all requested non-database validation
passes on the candidate. This is dependency evidence for SEC-REQ-001 and
OPS-REQ-001 only; the candidate is not yet integrated or database/browser
validated. No requirement or Phase 1–7 milestone is complete by this check.

## Phase 1–7 browser and dependency checkpoint — 2026-10-30

At `d8e80e0`, the owner reports synthetic authenticated pupil preparation
and verification, linked-student Chromium access to released lesson
list/detail/content, Back/Forward, duplicate tabs, authorized print
preview, and basic keyboard focus/navigation. School B student-lessons
API denial was HTTP 404 with `private, no-store`; the rendered School B
page presented not-found UI while the streamed HTML document status was
HTTP 200. This is not recorded as an HTTP 404. These owner-reported
observations provide narrow evidence for LES-REQ-001, TEN-REQ-001,
SEC-REQ-001 and OPS-REQ-001, not completion of any requirement. The
captured report does not provide RSC payload evidence or post-revocation
browser results.

The current execution found critical Next.js 16.4.0, high Zod 4.6.5,
and moderate fast-uri 3.1.8 advisories at the base. An isolated
dependency candidate at commit `b20c40d` updated Next.js and its ESLint
config to 16.4.3, Zod to 4.6.7 and fast-uri to 3.1.9; both high-severity
and full npm audits reported zero findings there. The candidate is not
integrated into `d8e80e0`.

No guardian-to-child relationship model or parent portal/API route is
implemented. The existing PARENT role and `child:read` policy do not
establish an actual verified relationship workflow. BR-16 positive
guardian access therefore remains NOT IMPLEMENTED; no relationship or
guardian capability is inferred. Browser revocation and RSC checks,
complete BR-01..BR-16 acceptance, and the final integrated gate remain
open. See the [current checkpoint](../quality/PHASE1_7_PR97_LOCAL_CHECKPOINT.md).

## PR #97 local verification evidence — 2026-10-22

OPS-REQ-001 synthetic browser fixtures passed local execution at `2dc0fa3`
with two formatting-only working-tree corrections: nine safety tests,
36 exact migration hashes, fixture creation, format/lint/type-check/build.
TEN-REQ-001, USR-REQ-001, SEC-REQ-001 and TCH-REQ-001 gained narrow actual
browser cross-school concealment and teacher assignment revocation-option
evidence. No complete acceptance or requirement status change is implied.
LES-REQ-001/ATT-REQ-001 populated workflow, section-grant revocation and
student/privacy checks remain outstanding. See
[checkpoint and limitations](../quality/PHASE1_7_PR97_LOCAL_CHECKPOINT.md).

The Phase 1–7 local session launcher is authored under
OPS-REQ-001: it guards the disposable Docker/database target, detects an empty
test schema, checks all 36 migration hashes, builds and starts the app only
after confirming port 3000 is free, and invokes uniquely labeled synthetic
fixture preparation. Focused safety tests are authored and run separately;
the database-writing launcher itself has not been executed. OPS-REQ-001 status
and Phase 1–7 acceptance are unchanged.

## Phase 7 returned-original-mark correction remediation — AUTHORED, UNVERIFIED

`feature/phase7-returned-manual-mark-remediation` resolves the returned-proposal dead end in the original manual grade review workflow. A **terminally RETURNED initial manual mark** may now be amended only through a new immutable reasoned `AssessmentManualCorrectionRequest` by its current exact assigned teacher, followed by the same independently verified PRIMARY HEAD_OF_SECTION or SECONDARY PRINCIPAL academic decision. SQL requires the original initial review to exist (APPROVED or RETURNED), the same active original teacher/enrollment/school and mark limits, a changed bounded value, and no already pending correction. It does **not** change or overwrite the original mark or returned decision.

Current teacher correction context shows a returned original's approved value as **not yet approved**; the verified reviewer queue includes its correction request. The approved-only gradebook remains incomplete while returned initial marks or correction requests lack approval; when the first correction is independently APPROVED, its points become the reviewed effective mark even if the immutable initial decision remains RETURNED. New `RETURNED_CORRECTION_PENDING` status makes the interim state explicit. Synthetic returned-first/reviewed-correction flow authored; Node regression guard updated. No official/student result, CBT key or report publication. Actual SQL/Node/Vitest/full CI checks NOT RUN, Phase 6/7 acceptance BLOCKED. D-050/ADR-036.

## Phase 7 reviewed-only manual academic gradebook foundation — AUTHORED, NOT VERIFIED

`feature/phase7-reviewed-manual-gradebook` implements a distinct private, read-only **ACADEMIC_APPROVED_PREVIEW_ONLY** teacher gradebook for exact school/session/term/class/subject. Final SQL binds actual signed-in current TEACHER to matching ACTIVE class/subject/session assignment, active school/class/section/subject/period/term, ENROLLED student and exact ACTIVE class/session enrollment; results bounded 500 students, 30 written components, 15,500 rows and fail closed for duplicate enrollment/ambiguous component rows. This reader does not join assessment answer keys or CBT answers.

For each student/written component, it distinguishes **PENDING_TEACHER_MARK**, **PENDING_ACADEMIC_REVIEW**, **RETURNED_NOT_APPROVED**, **APPROVED_INITIAL**, **APPROVED_CORRECTED**, **APPROVED_CORRECTION_PENDING**, and **APPROVED_CORRECTION_RETURNED**. Effective points derive only from initial independent APPROVED decision and most recent APPROVED correction revision; pending or returned marks never replace prior approved values. No term percent is shown if any manual component lacks approved points, any correction remains pending, or there are no components: status remains INCOMPLETE. Raw partial approved mark sum is separately identified and not an official grade. Teacher workspace and private no-store GET have **no POST, export, override, student/guardian view, CBT score merger or Phase 8 report publication**.

Synthetic authenticated actual-session test cases compare unapproved original, initial APPROVED, pending correction, approved later revision, teacher-only and foreign role/tenant denial; Node source guard included in existing npm test/verify:local:guards. **AUTHORED BUT NOT EXECUTED**. No migration added in this slice (upstream approval/correction migrations remain unexecuted). Phase 6 and 7 prerequisite gates, PostgreSQL, full CI/security audit BLOCKED. D-049/ADR-035.

## Phase 7 independent manual mark corrections — AUTHORED, UNVERIFIED

`feature/phase7-manual-mark-correction-decisions` implements immutable, sequential `AssessmentManualCorrectionRequest` and one terminal `AssessmentManualCorrectionDecision` per request. Original active same-school TEACHER/assignment may propose changed 0..max integer points **only after independently APPROVED initial mark**, with a 5–500 character reason. The school-row-locked PostgreSQL insert guard checks active exact original teacher, school/class/section/subject/session/term, original pupil/enrollment, rejects a second pending request, rejects a proposed value equal to the last approved effective mark and assigns the next revision and UTC timestamp. The reviewer must be the separately verified exact class-section **HEAD_OF_SECTION for PRIMARY** or **PRINCIPAL for SECONDARY**. Shared initial-mark SQL reviewer validation runs again on each terminal correction decision; stale/duplicate decisions and historical UPDATE/DELETE/TRUNCATE are prohibited.

A correction is not an overwrite. The initial mark remains and effective _academic-approved_ points are the latest APPROVED correction revision, or the approved initial mark when no correction has been approved; pending and RETURNED revisions remain audit-only. Current exact TEACHER may see their own approved mark history and request correction; verified-section reviewer sees only eligible pending requests via repeated final SQL joins. Private no-store routes and school-gated teacher/reviewer pages authored. Synthetic real-session correction/review/return/race/immutability tests and Node guards authored but NOT EXECUTED. No official result publication or CBT key exposure, no live data or merge. D-048/ADR-034. Local disposable PostgreSQL, full CI, strict audit, prior Phase 6/7 gates BLOCKED.

## Phase 7 manual mark initial academic review — AUTHORED, NOT VERIFIED

`feature/phase7-manual-mark-section-approval` introduces immutable `AssessmentManualMarkDecision` with a unique original proposal link and terminal `APPROVED` or `RETURNED` outcome, reviewer identity, reason and trusted SQL UTC clock. Only an ACTIVE same-school **HEAD_OF_SECTION for PRIMARY** or **PRINCIPAL for SECONDARY** with a **verified SECTION grant for the actual proposal class's current section** may make a decision. School, member, original teacher/assignment, academic term, ENROLLED student and matching ACTIVE enrollment are independently checked inside PostgreSQL. No reviewer can self-approve, forge a user ID, amend a decision or submit a second outcome. The decision is approval of the initial manual mark, not final or publicly released results.

The private reviewer queue final query repeats verified section, role/stage, current student and assignment joins; only its own relevant initial pending proposals are returned. The reviewer UI and private no-store decision API preserve reasons and do not expose answer keys. Synthetic authenticated tests for wrong role/section, duplicate and immutable audit and read-only Node guard authored, NOT EXECUTED. Phase 6/prior Phase 7 DB migration and full strict local CI/security acceptance remain BLOCKED. D-047 / ADR-033; Phase 7 partial.

## ASM-REQ-001 / T-ASM-001 — provisional teacher-written assessment mark proposals (PARTIAL / UNVERIFIED)

- Additive `AssessmentManualComponent` and `AssessmentManualMarkProposal` with exact school/term/class/subject/teacher assignment; same-school class/session active student enrollment tuple; separate immutable first per-pupil component proposal, earned integer 0..max, reason and source actor. New SQL `20261012340000_phase7_manual_mark_proposals` validates active TEACHER actor and original assignment, school/term/class/section/subject and actual ENROLLED pupil/ACTIVE enrollment and denies UPDATE/DELETE/TRUNCATE, cross-tenant and duplicate writes.
- Authenticated `manual-mark-service.ts`, private `assessment-manual-components` GET/POST, `[componentId]/students` private key-free exact-teacher roster and `assessment-manual-proposals` POST plus teacher editor/page. A proposal is explicitly UNAPPROVED_NOT_SCORED and **not** read by objective scorer, class-sheet/weighted grade or report APIs.
- `questions.integration.test.ts` synthetic role/tenant, bounded input, component/pupil relation, duplicate, forged direct SQL actor, immutability and exclusion-from-class-sheet cases; `scripts/phase7-manual-mark-proposal-guard.test.mjs` retained in full tests. **Authored only, NOT executed.** Teacher score correction, independent HM/Principal approval and result publication remain open; ASM-REQ-001 partial, Phase 6/CI/security gate blocked.

## SCH-REQ-001 / ASM-REQ-001 / T-ASM-001 — immutable school grading preview profile (PARTIAL / UNVERIFIED)

- Schema `AssessmentGradingPolicyRevision` and additive SQL `20261012330000_phase7_grading_policy_revisions`: school/session/term/class/subject and School Super Admin actor member exact composite FKs, 0–100 QUIZ/TEST/EXAM whole-number weights sum 100, reason, SQL-serialized per-context version, UTC timestamp, immutable UPDATE/DELETE/TRUNCATE protections. Only active same-school School Super Admin may author profiles; no default and no official status.
- Server/private admin editor/route `grading-policy-service.ts`, `assessment-grading-policies`: actual signed-in school super admin under SERIALIZABLE school/member lock, fail-closed wrong actor/scope, bounded no-student-Pii history. Teacher class record service reuses final-query original exact assignment authorization and projects latest policy matching school/session/term/class/subject, separate weighted PREVIEW only.
- Pure `grading-policy.ts` and Vitest tests require complete positively weighted categories; missing/unscored yields `PENDING`, never zero or official grade. Synthetic authenticated school role/tenant/wrong weights/forged actor/immutable revisions and class-sheet preview tests AUTHORED, NOT EXECUTED. `scripts/phase7-grading-policy-guard.test.mjs` added to unchanged full test suite.
- ASM/SCH requirements still partial; school adoption, manual marking and official result publication not implemented/accepted. Phase 6 and mandatory DB/CI/security exit gates blocked.

## ASM-REQ-001 / T-ASM-001 — private teacher marking and provisional class sheets (PARTIAL, NOT VERIFIED)

- `src/modules/assessments/objective-score-service.ts`: signed-in active exact teacher's submitted-unscored attempt metadata GET; internal `scoreInternalSubmittedAttempt` SQL-computed immutable key-only score. `assessment-score-queue` GET and `assessment-scores/[attemptId]` bodyless POST return no raw answers or correct keys; current school/draft teacher/assignment/term and publication state rechecked.
- `src/modules/assessments/class-record-service.ts`, school `assessment-class-records` private GET, teacher `assessment-class-records` and `assessment-marking` pages/workspaces: exact active assigned teacher and same class/subject/session/term active enrollment, approved+published/not-withdrawn drafts, highest percent scored submitted attempt, pending not zero and aggregate scored-only percentages, no student result publication, 500 pupil/30 assessment caps with ambiguous student/class enrollment conflicts.
- Synthetic authenticated integration cases in `questions.integration.test.ts`: teacher queue/scoring idempotence, wrong role/school denial, objective-marked pupil provisional sheet, privacy; `scripts/phase7-class-record-guard.test.mjs` authored in complete test scripts. **All authored, NOT EXECUTED.** Mandatory Phase 6 and local DB/CI/security gate blocked. ASM-REQ-001 remains partially implemented pending teacher/graded-business-policy acceptance and official-result Phase 8.

## Phase 7 internal objective CBT auto-scoring (AUTHORED, NOT VERIFIED)

`feature/phase7-cbt-objective-scoring` adds immutable `AssessmentAttemptScore` (one per exact school/attempt) with max/earned weighted marks, basis-point percentage, correct count, pass threshold and UTC timestamp. An authenticated current ACTIVE exact original TEACHER for the assessment class/subject/session invokes an **internal-only** serializable scoring function after a terminal submitted attempt on a sealed, APPROVED and PUBLISHED (not withdrawn) active assessment. SQL BEFORE INSERT repeats the exact actor/teacher/assignment/term/submission authorization and **computes all numeric results itself** by joining the private `AssessmentQuestionKey` in the database and selecting each question's highest accepted response revision, counting unanswered questions as zero. The service never selects keys or accepts numeric grades from the client. Score records cannot be updated/deleted/truncated or duplicated; idempotent calls return the one original snapshot. Student scoring/result endpoints and official report publication remain absent. Synthetic correct/latest-response, unauthorized scoring, replay and immutable audit tests plus Node guards AUTHORED BUT NOT EXECUTED; no migrations or full CI/e2e/audit run. This is objective marking only—manual theory marking, review and official results are separate. D-043/ADR-029. Phase 6 and Phase 7 exit BLOCKED.

## Phase 7 key-blind enrolled-student CBT resume (authored, NOT VERIFIED)

Cumulative `feature/phase7-cbt-private-resume-reader` implements `readInternalCbtAttempt`: an **internal-only** single final SQL query for one exact signed-in, active STUDENT membership → unrevoked administrator-attested StudentAccountLink → ENROLLED StudentRecord and ACTIVE exact class/session StudentEnrollment → sealed, separately APPROVED and PUBLISHED/not WITHDRAWN assessment, current teacher assignment/class/section/subject/session/term, and an unsubmitted attempt strictly inside its server deadline. Returns bounded (up to 50) ordered question prompts/options/points and **only that student's latest saved answer option/revision** with an attempt's ID/number/title/server time bounds; no answer key, `correctIndex`, grade, other student, pupil PII or staff questions. After submission, expiry, revocation or withdrawal, the query returns NOT_FOUND. This foundation deliberately creates **no student-facing API or browser path** pending full Phase 6/student/DB security acceptance. Synthetic real-session test cases for owner/wrong actor/tenant/latest revision/after-submission and read-only Node guards are AUTHORED BUT NOT EXECUTED. All previous strict local CI/audit gates still required. See D-042 / ADR-028.

## ASM-REQ-001 / T-ASM-001 — append-only CBT answer revisions and final submission (PARTIAL; UNVERIFIED)

- Models `AssessmentAttemptAnswerEvent` and `AssessmentAttemptSubmission` are additive, school/attempt/question/member composite-FK-bound, immutable and no-key/no-score. `20261012310000_phase7_cbt_answer_submission`: shared SQL role/identity/active enrollment/approval/publication/term/teacher/deadline guard, school + attempt locks, server-assigned UTC timestamps, question choices and sequential per-question revision, unique request replay key and one terminal submission.
- Internal-only `src/modules/assessments/attempt-answer-service.ts` authenticates the actual STUDENT session, repeats current school/identity/attempt access, serializable exact-payload autosave retry and single final submit; only metadata acknowledgements. No student-facing API, attempt editor, answer-key read, marking result or report sheet.
- `questions.integration.test.ts` extended with synthetic auth actor mismatch, accepted and changed-payload idempotent replay, revised response number, invalid question/choice, terminal submission and direct ORM audit-mutation denials. `scripts/phase7-cbt-answer-guard.test.mjs` added to Node guard suites while all existing Vitest/security audit checks remain enabled. Both AUTHORED BUT NOT EXECUTED. Exact PostgreSQL server clock, foreign classes, forged SQL and concurrent boundary races require disposable DB.
- ASM-REQ-001 PARTIALLY AUTHORED, NOT VERIFIED; Phase 6 prerequisite and strict local CI/security gate BLOCKED. No real CBT availability.

## ASM-REQ-001 / T-ASM-001 — exact verified-student CBT attempt reservation (PARTIAL / UNVERIFIED)

- Additive Prisma `AssessmentAttempt` and `20261012300000_phase7_cbt_attempt_admission` with school/draft/pupil/enrollment/class/session/student member/unrevoked attested link composite FKs, immutable attempt ordinal/timestamps and SQL approval+publication+active class/term/assignment and student actor/identity checks. Explicit PUBLISHED without WITHDRAWN and exact ACTIVE enrollment required; a STUDENT role, matching name/email or class string alone never enables admission.
- Database-level school lock serializes attempt counts with publication withdrawal and student link revocation. The DB—not browser—assigns attemptNumber and UTC start/deadline <= exam close, refuses >maxAttempts or parallel unexpired reservations and blocks history UPDATE/DELETE/TRUNCATE. Expired attempts still count.
- `src/modules/assessments/attempt-reservation-service.ts`: authenticated internal-only, exact candidate selection and serializable insertion; **no HTTP student endpoint, attempt resume, question delivery, autosave, submit, scoring or score sheet**.
- `questions.integration.test.ts` synthetic real-session attempted bypass/race/revocation and audit immutability test; `scripts/phase7-attempt-admission-guard.test.mjs` added to unchanged full Node/Vitest path. Both AUTHORED, NOT EXECUTED. Local PostgreSQL, security audit and Phase 6 prerequisites remain blocked. ASM-REQ-001 remains only partially authored.

## ASM-REQ-001 / T-ASM-001 — controlled publication/withdrawal subset (authored; NOT VERIFIED)

- `AssessmentPublicationAction`, `AssessmentPublicationEvent` Prisma + `20261012290000_phase7_assessment_publication` SQL: append-only school/draft/actor composite FK, school-Super-Admin-only current actor verification, prerequisite terminal HM/Principal APPROVED sealed draft, active school/class/section/subject/assignment/session/term and immutable PUBLISHED then optional terminal WITHDRAWN sequence. Cannot publish a RETURNED draft or silently republish withdrawn configuration.
- `src/modules/assessments/publication-service.ts` and private `assessment-publications` routes/admin page: school-locked serializable separate admin reasoned publication/withdrawal, bounded approved metadata queue, no keys, question text, student attempts, scores, exports or automatic CBT visibility.
- `questions.integration.test.ts` synthetic stage-approved vs returned, wrong role/foreign school, duplicate, forged role, terminal withdrawal and audit immutability tests; `scripts/phase7-publication-guard.test.mjs` included in `npm test` and `verify:local:guards`. All tests AUTHORED, NOT EXECUTED.
- ASM-REQ-001 still PARTIALLY AUTHORED; Phase 6 verified student identity/enrollment, attempt limits, CBT delivery, autosave, scoring and class record sheets and full security audit remain open.

## ASM-REQ-001 / T-ASM-001 — section academic moderation and attempt planning (authored; unverified)

- Add `AssessmentReviewDecision` APPROVED/RETURNED + `AssessmentReviewEvent` immutable one-decision-per-school/draft, new additive `20261012280000_phase7_assessment_review` composite FKs + SQL actor/verified SECTION/stage/session/term/teacher/seal validator. An HM reviews only PRIMARY and Principal only SECONDARY with exact stored section, not generic class/subject or school roles.
- `src/modules/assessments/review-service.ts`, private assessment-reviews queue/detail/decision GET/POST, reviewer page: sealed draft metadata, exact-section question text/options/positions/marks for moderator only, no key or correctIndex, review reason/confirmation, terminal decision; no publication.
- `src/modules/assessments/cbt-admission-policy.ts` and `.test.ts`: pure UTC duration/close-boundary, 1–3 attempt cap and no parallel active attempt planning; **not an authoritative student admission API**. No AssessmentAttempt table, student exam route, scoring or record sheet introduced.
- `src/modules/assessments/questions.integration.test.ts` synthetic HM/Principal primary/secondary scope, wrong-role/stage/foreign denial, revoked grant, immutable approval and preview key omission. `scripts/phase7-cbt-review-guard.test.mjs` includes parent SQL dollar-quote regression and review invariants in `npm test` and `verify:local:guards`. All tests **AUTHORED NOT EXECUTED**; executed local DB/CI still pending.
- Parent assessment migration PL/pgSQL delimiter bug fixed in cumulative branch. ASM-REQ-001 remains PARTIALLY AUTHORED; Phase 6 prerequisite and mandatory security gate BLOCKED.

## ASM-REQ-001 / T-ASM-001 — assessment configuration subset (authored; NOT EXECUTED)

- Models: `AssessmentDraft` QUIZ/TEST/EXAM UTC term-bound immutable config, `AssessmentDraftQuestion` (ordered exact assignment keyed question IDs and points), `AssessmentDraftSeal` (one-time complete snapshot). SQL guards enforce active TEACHER/school/class/subject/session/term and same-assignment question+key; CHECK: duration 5–180, maxAttempts 1–3, passPercent 0–100, item position 1–50/points 1–20, schedule contains duration; seal denies later additions.
- Server/UI: `src/modules/assessments/draft-service.ts`, private `assessment-drafts` POST/GET, teacher-gated draft editor and school navigation. Uses serializable exact teacher assignment, 1–50 unique selected keyed questions; no key read, student CBT, scores, grading execution, publication or export.
- Tests: extension of `questions.integration.test.ts` for role/tenant, invalid ranges, duplicate selection, sealed draft, forged actor and immutable snapshots; `scripts/phase7-assessment-draft-guard.test.mjs` included in existing Node + Vitest run. **Authored only, NOT executed**. Full local CI and audit blocked, Phase 6 unverified.
- ASM-REQ-001 still partial, NOT accepted; attempt-limit enforcement must be independently implemented in future CBT attempt service, and passing-percent values are definitions only until validated score computation exists.

## ASM-REQ-001 / T-ASM-001 — Phase 7 question bank candidate (authored, UNVERIFIED)

- `AssessmentQuestion` and separate `AssessmentQuestionKey`, migration `20261012260000_phase7_question_bank`: exact school/teacher membership/class/subject/session/term/assignment tuple, validated immutable MCQ prompt/options, secret-key composite FK, independent SQL actor/scope and key-index triggers, immutable UPDATE/DELETE/TRUNCATE protections.
- `src/modules/assessments/question-service.ts`, school assessment-questions POST/GET, teacher question-bank page/editor: current exact ACTIVE TEACHER assignment, no role-only or combined scope access; metadata GET/POST never includes correctIndex or answerKey, capped to 100. **No student read/delivery route.**
- `src/modules/assessments/questions.integration.test.ts` synthetic authenticated role/foreign/class/session/key-secrecy/immutability tests; `scripts/phase7-question-bank-guard.test.mjs` included in existing `npm test` and `verify:local:guards`. **AUTHORED, NOT EXECUTED**.
- This slice implements question creation only; assessment configuration, attempt limits, scoring, grading, class records and proper key publication boundaries remain incomplete. Full local PostgreSQL/CI/audit acceptance and Phase 6 prerequisite also outstanding. ASM-REQ-001 remains **specified + partially authored, not tested/complete**.

## LES-REQ-001 — student identity, released lesson/term access and schemes (candidate, NOT VERIFIED)

- Additive schemas/migrations: `StudentAccountLink`, `StudentAccountLinkRevocation`, school/member/student composite FKs, SQL actor/role/identity attestation and immutable delete/update/truncate guards; typed `LessonDocumentKind` and immutable `LessonNote.weekStart/weekEnd` with DB CHECK and unique exact scheme schedule.
- Server: `src/modules/students/account-link-service.ts` administrator verified-identity attestation/revocation (no string-derived child link); `src/modules/lesson-notes/student-reader.ts` single-query exact active school/student membership/unrevoked student record/enrollment/class/session/term and separate approved/released/not-withdrawn revision; student and administrator private route/page/view.
- Existing author/reviewer/release workflow: schemes use the same school-owned exact teacher class/subject/session term assignment, immutable content revisions, HM PRIMARY / Principal SECONDARY approval and separate release/withdrawal event. Ordinary existing notes default to LESSON_NOTE.
- T-LES student disclosure & scheme: `src/modules/lesson-notes/review.integration.test.ts` extended with synthetic real-session student binding, duplicate, no-link, wrong class, terminal revoke, role revoke, term close, typed scheme week guard, creation, review and release; `scripts/phase6-identity-release-guard.test.mjs` authored and included in unchanged `npm test` + `verify:local:guards`. **Not executed.**
- Status: **Substantial authored implementation, unverified**. Open: operator-confirmed disposable-DB schema/SQL/concurrency tests, actual identity-verification policy/evidence safeguards, accessibility/browser, full local CI-equivalent and dependency security gate. LES-REQ-001 not complete/accepted.

## LES-REQ-001 release workflow candidate (authored, not executed)

`LessonReleaseEvent` immutable schema and `20261012230000_lesson_approved_release` additive SQL actor/scope/approval guards, `lesson-notes/release-service.ts`, release-read, private reviewer GET/POST routes and server-gated release page add separate approved-revision release and withdrawal. No user obtains learner content on approval alone; no student/guardian API is exposed. `review.integration.test.ts` adds synthetic wrong-role/stage, old revision, duplicate, withdrawal and tamper cases (**AUTHORED, NOT EXECUTED**). Actual verified student identity/enrollment visibility, browser tests and full CI remain open. LES-REQ-001 NOT COMPLETE.

## Phase 6 calendar-day closure subset (ATT-REQ-001, SCH-REQ-001; unverified)

`SchoolAttendanceDayRevision` schema, `20261012220000_attendance_school_days` SQL, `policy-service.ts`, `attendance-days` POST, school policy UI and submission-day guard introduce explicit immutable school-date closures. No inferred weekend rule; recorded attendance prevents retroactive redesignation. Tests authored in `policy.integration.test.ts`; all DB tests, migrations and acceptance gates remain **unexecuted**. LES-REQ-001 lesson release and authorized pupil-class/period visibility remain separately outstanding.

## Attendance school calendar and correction windows — ATT-REQ-001 / SCH-REQ-001 (authored, not verified)

- `SchoolAttendancePolicyRevision` Prisma and `20261012210000_school_attendance_policy` additive migration: current school attendance configuration is the latest immutable verified-administrator revision, default UTC/7/30 for schools without revisions. SQL validates actor, revision, timezone, windows and immutable history.
- `school-date-policy.ts`, `policy-service.ts`: school-local calendar-day validation using IANA timezone and conservative UTC upper bound; submission and correction-request mutations read current policy in their serializable school-locked transaction; SQL event/request triggers repeat eligibility without trusting browser input.
- `app/api/schools/[schoolId]/attendance-policy`, `app/schools/[schoolId]/attendance-policy`: authenticated, active tenant `school:configure` admin editor and private POST with reasoned audit. Existing Form Teacher, HM and Principal permissions are not broadened.
- `school-date-policy.test.ts` and `policy.integration.test.ts`: authored, NOT executed. Missing DB migration verification, full CI, browser, holiday/calendar exception policy and historical acceptance. ATT-REQ-001/SCH-REQ-001/SEC-REQ-001 remain **partially authored, incomplete**.

## Attendance SQL bypass hardening — ATT-REQ-001/T-ATT-001 (unverified)

- Finding: prior DB SUBMITTED-event trigger verified original actor and **at least one** attendance entry, but did not require all active class/session enrolled pupils. API full-roster check was insufficient against bypassing the application using direct SQL.
- New migration: `20261012200000_attendance_complete_roster_guard` requires exact full active roster in the immutable SUBMITTED event transaction; bounded count, school lock and per-entry eligibility checks. Original database audit and authorization mechanisms retained.
- Tests: synthetic direct-SQL partial-class transaction rejection and rollback in `routes.integration.test.ts`, read-only `scripts/attendance-ledger-guard.test.mjs` included in `npm test`. **Authored, not run**. Ten GitHub content static-consistency presence checks were executed; these do not meet PostgreSQL, authorization or CI acceptance.
- Status remains **partially authored, unverified**; do not mark security/attendance complete.

## ATT-REQ-001 correction read/workspace extension — still unverified

- `src/modules/attendance/corrections-read.ts` and `corrections-read-http.ts`: Form Teacher current-primary-responsibility approved-register/entry queries and exact HM/Principal active-section pending queue/detail; select originalMark alongside latest APPROVED revision effectiveMark. Pending and RETURNED proposals are excluded from corrected effective value.
- `app/schools/[schoolId]/attendance-corrections` and `attendance-correction-reviews`: two separately server-restricted pages and client editors with explicit reasoned request/review interactions, bounded private projections.
- `corrections.integration.test.ts`: extended synthetic disposable-DB cases on cross-tenant/role denial, queue lacking pupil data, per-item stage/grant checks, pending/returned/approved overlay status and original mark retention. **Authored; not executed**. Related security, lifecycle, timezone, complete browser and local CI-equivalent gates remain pending.

## Correction subset ATT-REQ-001 / T-ATT-001 — authored, unverified

- `prisma/migrations/20261012190000_attendance_immutable_corrections/migration.sql`, schema models and actor/revision/immutability triggers: additive revisioned correction request + independent correction decision; never update original marks.
- `src/modules/attendance/corrections-service.ts`, `corrections-http.ts`: POST correction request on approved class attendance by currently responsible PRIMARY Form Teacher; POST decision by exact verified HM/Principal section; authenticated actor from Better Auth, serializable transactional guards.
- `src/modules/attendance/corrections.integration.test.ts`: synthetic real-session coverage for stale marks, skipped/overlapping revisions, returned and approved review, wrong/foreign/revoked actor, forged direct inserts, immutable events and concurrent request attempts. **Tests authored; NOT EXECUTED**.
- No correction UI, authorized effective-mark read, school configuration, migration/test/local CI gate evidence. ATT-REQ-001, TEN-REQ-001 and SEC-REQ-001 remain **not complete**.

## Attendance reviewer and Form Teacher workspaces — ATT-REQ-001 (additional unverified evidence)

- `src/modules/attendance/read-service.ts`: one-statement authenticated active PRIMARY Form Teacher roster; verified-stored-section Head/Principal queue and detail; bounded 500-pupil view and 100-item queue, generic unauthorized denials; private GET handlers in `app/api/schools/[schoolId]/attendance/roster` and `attendance-reviews`.
- `src/modules/attendance/navigation.ts` and `app/schools/[schoolId]/attendance*`: independently restricted server page options and client submission/review editors. No default pupil mark and no broad student record visibility.
- T-ATT-001 additional evidence: `reads.integration.test.ts` covers active-role exact class access, unauthorized subject-teacher denial, HM/Principal stage and verified scope, queue projection, detail minimization, revocation, query validation and server-page navigation. **Authored, NOT executed**.
- ATT-REQ-001 remains **partially authored and unverified** because corrections, configuration and full CI/browser acceptance are missing; SEC/TEN release gates unchanged.

## Phase 6 attendance mutation candidate — ATT-REQ-001 (unverified)

- Data: `AttendanceRegister`, `AttendanceEntry`, `AttendanceEvent`, composite school/student/enrollment/class/session FKs and SQL append-only audit/decision constraints in `20261012180000_attendance_register_ledger` (migration **authored, not run**).
- Server: `src/modules/attendance/service.ts` exact active roster/PRIMARY Form Teacher submission and HM/Principal section-grant decision functions; POST-only routes under `app/api/schools/[schoolId]/attendance`.
- T-ATT-001: `eligibility.test.ts` role/section policy cases and `routes.integration.test.ts` synthetic disposable database cases for duplicates, forged enrollment, role revocation, actor history, concurrent submissions and reviewer grants. **Tests authored, not executed**.
- Status: **Partially authored, unverified; NOT complete**. There is no teacher roster read/UI, reviewer queue/UI, approved correction/revision history, configured timezone or full acceptance/security evidence. TEN-REQ-001/SEC-REQ-001 remain independently open.

The matrix below links requirements to the canonical domains and expected roadmap phases. This is a specification-first matrix and can be used as the implementation baseline before code exists.

| Requirement ID | Module                   | Role/Permission                                                     | Workflow                                                                                         | Data Entity                                                                                            | API/UI Area                               | Test Case                                                           | Roadmap Phase | Status                                                                                                                                                                                                                                                                                        |
| -------------- | ------------------------ | ------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------ | ----------------------------------------- | ------------------------------------------------------------------- | ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| PLAT-REQ-001   | Platform administration  | Platform Super Admin                                                | Tenant lifecycle                                                                                 | Tenant, Subscription                                                                                   | Admin console                             | T-PLAT-001                                                          | Phase 3       | Specified                                                                                                                                                                                                                                                                                     |
| TEN-REQ-001    | Tenant isolation         | All roles                                                           | Cross-tenant access validation                                                                   | Tenant scope context                                                                                   | API auth, middleware                      | T-TEN-001                                                           | Phase 2       | Specified                                                                                                                                                                                                                                                                                     |
| SCH-REQ-001    | School setup             | School Super Admin, HM, Principal                                   | Academic structure                                                                               | School, Class, Subject                                                                                 | Config screens                            | T-SCH-001                                                           | Phase 4       | Specified                                                                                                                                                                                                                                                                                     |
| USR-REQ-001    | Identity and auth        | Platform and school roles                                           | Permission assignment                                                                            | UserRole, ScopeConstraint                                                                              | Auth service                              | T-USR-001                                                           | Phase 2       | Specified                                                                                                                                                                                                                                                                                     |
| ADM-REQ-001    | Admissions               | School admin                                                        | Student admission lifecycle                                                                      | Student, Guardian, Enrollment                                                                          | Student records                           | T-ADM-001                                                           | Phase 4       | Partial: authorized student enrollment and withdrawal route integration tests execute in the 529-test current-source suite; authenticated learning browser verifies exact enrollment withdrawal/revocation at `64eb68e`; full admission, transfer, promotion and graduation remain incomplete |
| TCH-REQ-001    | Teacher assignments      | HM, Principal, Teacher                                              | Assignment and conflict validation                                                               | TeacherClassSubjectAssignment                                                                          | Staff assignment screens                  | T-TCH-001                                                           | Phase 5       | Specified                                                                                                                                                                                                                                                                                     |
| ATT-REQ-001    | Attendance               | Form Teacher, HM, Principal                                         | Submit/approve attendance                                                                        | AttendanceRegister, AttendanceEntry, AttendanceEvent                                                   | Private POST only (no UI/read)            | T-ATT-001                                                           | Phase 6       | Partial: current-source integration suite passed as part of 529 passed/1 skipped Vitest; attendance browser slices remain source-specific and full requirement acceptance is open                                                                                                             |
| LES-REQ-001    | Lesson notes             | Teacher, HM, Principal                                              | Approval and release                                                                             | LessonNote                                                                                             | Academic planning                         | T-LES-001                                                           | Phase 6       | Specified                                                                                                                                                                                                                                                                                     |
| ASM-REQ-001    | Assessments              | Teacher, HM, Principal                                              | CBT and assessment scoring                                                                       | Assessment, Score                                                                                      | Assessment UI                             | T-ASM-001                                                           | Phase 7       | Specified                                                                                                                                                                                                                                                                                     |
| RES-REQ-001    | Results and report cards | Teacher, HM, Principal, School Super Admin, verified Student/Parent | Independently review, explicitly publish and enforce recipient visibility                        | ResultSheetEvidence, PrivateOfficialReportComposition, ReportPublication, ReportGuardianAcknowledgment | Results and report workspaces             | T-RES-001; questions.integration.test.ts; verify-phase8-browser.mjs | Phase 8       | Implemented; local acceptance passed at ce14d17; family report browser 3/3 at `001657098ff086f5fc9406f6f8c296804668889f`; whole Phase 10 acceptance remains open                                                                                                                              |
| FEE-REQ-001    | Fees and payments        | School owner/admin and explicitly permitted verified recipients     | Independent manual accounting, private evidence, immutable receipts, exact balances and releases | FeeObligation and append-only financial ledgers                                                        | Staff finance / verified recipient portal | T-FEE-001                                                           | Phase 9       | Implemented; locally accepted; family/report/finance browser 4/4 at `86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`, including PaymentVerificationDecision notification, finance integration 1/1; no live provider, settlement, refund or production release                                       |

| RES-REQ-001 | Results and report cards | Teacher, HM, Principal, School Super Admin | Approve and publish report cards | ResultSheet, ReportCard | Results area | T-RES-001 | Phase 8 | Specified |
| FEE-REQ-001 | Existing fee configuration, obligations, review/allocation, waiver/reversal foundation plus exact accounts, school receipts, private images and explicit recipient releases | Owner review/configuration/reports; Admin own submissions; current verified student/guardian published accounts only | School locks, strict input, exact minor units, immutable history, independent actors, idempotency and current tenant/identity authorization | Existing ledgers plus FeeAccountRelease, FeeReceipt, PaymentEvidenceAttachment and FeeAccountBalance view; 58 migrations verified | Private no-store staff/recipient pages and APIs; eleven default-OFF flags | T-FEE-001: 207 guards, 414 Vitest tests, 11 real Chromium scenarios, exact checksums/fresh bootstrap, accessibility/privacy/concurrency, build/lint/types/audit PASS; see PHASE9_CLOUD_ACCEPTANCE_20261106.md | Phase 9 | Locally accepted manual school accounting; PaymentVerificationDecision notification browser 4/4 at `86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534` with finance integration 1/1; no live provider, refund or production release |
| COM-REQ-001 | Communication | School admin, Teacher, Parent | Notice board and class announcements | Notice, Announcement | Communication UI | T-COM-001 | Phase 10 | Partial: notice browser 12/12 at `87b7c9df2d2a74a124bd74ac40dd5e9b5f38c4ce`; current integrated class browser 6/6 at `e599b2d512dbd805e01ae6df73d6348bffa7360e`; family/report workflow 3/3 at `001657098ff086f5fc9406f6f8c296804668889f`; full P10-07/08 and cumulative acceptance outstanding |
| LIB-REQ-001 | Library | Teacher, Student, Parent | Resource access | LibraryResource | Library portal | T-LIB-001 | Phase 10 | Partial: learning browser 10/10 at `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be` verifies enrollment/asset-rights intersections and LearningSubmissionRevision exact task-author delivery; catalog/asset browser 7/7 at `e599b2d512dbd805e01ae6df73d6348bffa7360e`; broader source and P10-08 acceptance remain outstanding |
| SEC-REQ-001 | Security | All roles | Security and session controls | UserSession, AuditEvent | Auth and security | T-SEC-001 | Phase 1 | Specified |
| DEL-REQ-001 | Trash and recovery | School admin, Platform Super Admin | Trash retention and restore | TrashCase, TrashEvent, TrashEventOutbox | Private recovery APIs/UI | T-DEL-001 | Phase 11 | Partial: local SIGKILL/uncertain-outcome recovery 1/1 and lifecycle integration 15/15 on worktree `integration/phase10-11-d064` based on `02ac6f5`; prior browser 7/7, CLI failure/retry 14/14 and telemetry evidence remain separately scoped. Production scheduler/restart, durable monitoring, backlog/alerts, generic sources and phase acceptance remain unverified; D-063/D-064 apply |
| AUD-REQ-001 | Audit and notifications | All roles | Audit and notifications | AuditLog, Notification | System operations | T-AUD-001 | Phase 10 | Partial: current source/recipient matrix; LearningSubmissionRevision browser 10/10 at `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`; LearningSubmissionReview browser 9/9 at `64eb68ea662b4f096328f3205b2db65000b68e25`; PaymentVerificationDecision browser 4/4 and source integration 1/1 at `86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`; Node guards 207/207, focused integration 3/3, format/lint/type/build and audit pass. Full Vitest and official wrapper not rerun. Permission-audit and other D-064 audiences remain pending; BFCache and P10-08 reconciliation outstanding |
| SUB-REQ-001 | Subscription management | Platform Super Admin | Plans and entitlements | Subscription, Plan | Platform admin | T-SUB-001 | Phase 3 | Specified |
| OPS-REQ-001 | Engineering operations | Engineering team | CI, migrations, monitoring | BuildConfig, Migration | DevOps and repos | T-OPS-001 | Phase 1 | Specified |

## Phase 6 LES-REQ-001 implementation evidence (authored, not verified)

- T-LES-001 authoring subset: school-bound TEACHER draft/revision/submit APIs and teacher authoring workspace, immutable content revision/event history; authored integration tests remain unexecuted.
- T-LES-001 review subset: `HEAD_OF_SECTION` PRIMARY and `PRINCIPAL` SECONDARY class-section-aligned reviewer queue/detail and reasoned approve/return transactions, with a verified same-school SECTION ScopeGrant, teacher resubmission after a new revision, and audited persisted decision history. Seven additional real-session DB integration tests are authored, **not executed**.
- LES-REQ-001 remains **partially implemented, not verified and not complete**: no approved-note student release, verified pupil enrollment, comprehensive school-configurable review delegation, final browser verification or full CI-equivalent gate.
- Related isolation evidence for TEN-REQ-001/SEC-REQ-001 remains scoped to authored tests and static inspection; it does not mark those cross-cutting requirements complete.

## Admissions/enrollment dependency evidence — ADM-REQ-001 and ATT-REQ-001 (partial)

- Phase 4 ADM-REQ-001 registration subset: a school-owned StudentRecord with school-specific admissionNumber, minimal names and REGISTERED→ENROLLED→WITHDRAWN status, and authenticated administrator-only registration. This is an **authored unverified** subset, not full inquiry/acceptance, transfer, promotion or graduation.
- Phase 6 ATT-REQ-001 prerequisite: an explicit school/class/academic-session StudentEnrollment ledger with ACTIVE/ENDED history, no legacy/user auto-link, composite tenant foreign keys, one ACTIVE enrollment per student/session and reasoned immutable actor events. It cannot yet authorize attendance or student-visible notes by itself.
- T-ADM-001/T-ATT-001 route integration tests are included in the current-source cumulative Vitest run at `64eb68e` (529 passed, 1 skipped). The authenticated learning browser at the same source also ended the exact active enrollment through the authorized route and verified immediate current-session access revocation with peer access preserved. Concurrent uniqueness, class reclassification and student-account linking remain separate evidence requirements.
- **Neither ADM-REQ-001 nor ATT-REQ-001 is complete**, and related SEC/TEN release evidence remains outstanding.

## Traceability rules

- Every requirement must attach to a specific module, workflow, and expected test coverage.
- Deferred requirements remain in the matrix and must not be removed.
- Implementation status must be recorded as verified, specified, proposed, resolved, or deferred according to actual evidence.

Phase 10 analysis reference: [implementation gaps, design and planned verification](../quality/PHASE10_ENGINEERING_ANALYSIS_20261106.md). The named proposed models/routes/tests are design targets, not implementation evidence.

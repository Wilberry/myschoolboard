# Project Status

## MVP Deployment preparation — 4 December 2026

- **Phase and milestone:** MVP Deployment preparation; deployment remains blocked/not deployed.
- **Requirement IDs addressed:** OPS-REQ-001, SEC-REQ-001, TEN-REQ-001, PLAT-REQ-001 and USR-REQ-001 were reviewed for environment and initial-account readiness; no requirement is marked complete by this documentation update.
- **Files and modules changed:** Deployment/environment record, README status, implementation roadmap, UAT plan, documentation index, current status and milestone checklist. No application runtime module changed in this documentation slice.
- **Database migrations:** None.
- **Authorization implications:** No roles or permissions changed. The development/disposable seed guard remains unchanged; no direct SQL provisioning was used.
- **Tests added:** None; documentation-only status update.
- **Tests executed and actual results:** None for this documentation slice. PR #116's separate focused parser tests, ESLint, TypeScript and production build passed on Wilson; those results do not prove deployment readiness. GitHub Actions did not run and is not required for MVP Deployment.
- **Build, lint and type-check:** Not rerun for documentation-only changes.
- **Security and tenant-isolation considerations:** Existing Wilson services, proxy and containers were left unchanged. No database, application process, credentials, domain, DNS, proxy route or external exposure was created. No shared or production database was accessed.
- **Known limitations:** No application URL, project-owned persistent UAT database, role accounts, supported initial Platform Super Admin bootstrap, or approved access route. The existing seed creates a school owner only on local development/disposable test targets.
- **Deviations from documentation:** The prior deployment record lacked actual host/access and bootstrap findings; it is now reconciled without claiming deployment.
- **Documentation files updated:** `README.md`, `docs/README.md`, `docs/architecture/DEPLOYMENT_AND_ENVIRONMENTS.md`, `docs/quality/MVP_USER_ACCEPTANCE_TEST_PLAN_20261203.md`, `docs/roadmap/IMPLEMENTATION_ROADMAP.md`, `docs/roadmap/CURRENT_STATUS.md`, and `docs/roadmap/MILESTONE_CHECKLIST.md`.
- **Remaining tasks:** Resolve access scope/domain/exposure and administrator identity/account recovery; establish a supported bootstrap; provision isolated synthetic UAT services/accounts; run deployment smoke tests and execute approved role-based UAT.
- **Exit-gate result:** **BLOCKED** for MVP Deployment; no service was deployed.

## Phase 11 CLI process-termination recovery — 16 November 2026

- **Phase and milestone:** Phase 11, local retention CLI termination and
  at-least-once recovery; worktree based on `02ac6f5` with an uncommitted
  test-only change.
- **Requirement IDs addressed:** DEL-REQ-001 local process-termination
  recovery evidence only; whole-phase requirement remains partial.
- **Files and modules changed:** `src/modules/trash/lifecycle.integration.test.ts`
  adds an allowlisted asynchronous CLI process helper and one authenticated
  integration case. No application runtime changed.
- **Database migrations:** None. A new local PostgreSQL 17 Compose test
  container used tmpfs, no mounts and loopback port 5434. Prisma applied all
  89 migrations, exact checksums passed 89/89, and only synthetic seed data
  was used.
- **Authorization implications:** The killed child and recovery invocation
  independently attest the disposable database; the retry uses the current
  authenticated platform operator path. No authorization bypass or audience
  was added.
- **Tests added:** Kill the CLI with SIGKILL while its due-case transaction is
  blocked, verify no partial state/event/outbox is visible, then accept only a
  complete commit or rollback and verify a fresh authenticated invocation
  converges to one transition. Protected lesson and revision remain present.
- **Tests executed and actual results:** Focused case 1/1; lifecycle file
  15/15; Prisma generation/deployment, nonce preflight, 89/89 migration
  checksums and synthetic seed passed.
- **Build, lint and type-check:** Prettier, ESLint, TypeScript and
  `git diff --check` passed. Full Vitest, Node guards, production build,
  dependency audit and the official local wrapper were not run.
- **Security and tenant-isolation considerations:** Only unique synthetic
  records in the nonce-attested tmpfs database were mutated. D-063 protected
  history remained retained; D-064 recipients remained pending.
- **Known limitations:** This is local CLI transaction-outcome and fresh
  process recovery evidence, not production scheduler, durable monitoring,
  operational ownership, production identity or deployment restart acceptance.
- **Deviations from documentation:** The initial marker-before-migration
  attempt correctly failed Prisma's non-empty-schema guard; only the
  test-created marker was removed, migrations were applied, then the marker
  was recreated and re-attested before seeding.
- **Documentation files updated:** Current status, traceability, operations
  contract, acceptance gaps, milestone checklist and roadmap.
- **Remaining tasks:** Verify approved production scheduling, identity,
  monitoring, backlog/alerting and operational recovery; Phase 11 and
  DEL-REQ-001 remain partial.
- **Exit-gate result:** **PASS** for this local disposable recovery slice;
  **BLOCKED** for whole DEL-REQ-001 acceptance.

## Phase 11 retention CLI failure/retry acceptance — 14 November 2026

- **Phase and milestone:** Phase 11, transactional retention failure and
  fresh-process retry; source commit
  `dd81156ba921aff4e5580520fdaa66099a8f7873`.
- **Requirement IDs addressed:** DEL-REQ-001 local transaction/recovery
  evidence only; whole-phase requirement remains partial.
- **Files and modules changed:** `src/modules/trash/lifecycle.integration.test.ts`
  now shares the existing allowlisted CLI process helper and adds a synthetic
  outbox-failure/retry test. No application runtime was modified.
- **Database migrations:** None. Fresh disposable PostgreSQL 17 passed all
  89 exact migration checksums.
- **Authorization implications:** The failing, retry and replay invocations
  each use the actual current authenticated platform operator path and
  independent disposable-database attestation. No authorization bypass or
  recipient audience was added.
- **Tests added:** One integration case verifies rollback after an outbox
  trigger failure, fresh-process retry, protected-source retention and
  idempotent replay.
- **Tests executed and actual results:** Focused retry 1/1; lifecycle file
  14/14; Node guards 221/221; full Vitest 532 passed, 1 skipped. Prisma
  generation/deployment, 89/89 checksums, synthetic seed and nonce attestation
  passed.
- **Build, lint and type-check:** Prettier, ESLint, TypeScript, production
  build and dependency audit passed; audit reported 0 vulnerabilities.
- **Security and tenant-isolation considerations:** The trigger was unique to
  this test's synthetic case, installed only in the nonce-attested disposable
  DB and removed in `finally`. Failed execution left lifecycle state/event/
  outbox unchanged; successful retry retained the lesson and revisions and
  appended a single immutable event/outbox pair. D-063 and D-064 remain in
  force.
- **Known limitations:** This is controlled transaction rollback plus a new
  process retry, not SIGKILL/process-crash or production scheduler restart
  acceptance. Durable metrics, alerting, backlog monitoring, production
  identity/cadence and runbook remain outstanding.
- **Deviations from documentation:** `npm ci`, the `verify:local` wrapper and
  GitHub Actions were not run; sequential equivalent local gates passed.
- **Documentation files updated:** Failure/retry candidate, cumulative
  verification, operations contract, requirements traceability, roadmap and
  documentation index.
- **Remaining tasks:** Verify approved production retention scheduling,
  monitoring and operational recovery; DEL-REQ-001 and Phase 11 remain partial.
- **Exit-gate result:** **PASS** for this local disposable failure/retry slice
  and cumulative local gates; **BLOCKED** for whole DEL-REQ-001 acceptance.

## Phase 11 authenticated retention CLI acceptance — 13 November 2026

- **Phase and milestone:** Phase 11, authenticated local operator-command
  acceptance at source `98507e69e448ceb0905acfb88d3be96f60787973`.
- **Requirement IDs addressed:** DEL-REQ-001 local operational-evidence
  subset only; whole-phase acceptance remains partial.
- **Files and modules changed:** `src/modules/trash/lifecycle.integration.test.ts`
  adds a separate child-process test of the existing retention CLI.
- **Database migrations:** None added or modified. A fresh PostgreSQL 17
  mountless-tmpfs disposable database passed all 89 exact migration checksums.
- **Authorization implications:** The child independently attests before
  authentication and enables the retention flag only after a current platform
  operator session. Missing/mismatched attestation, missing authentication and
  a teacher session fail closed. No audience, endpoint or production identity
  was added.
- **Tests added:** One authenticated subprocess case covers rejected and
  authorized invocations, safe output, immutable evidence retention and replay.
- **Tests executed and actual results:** Focused case 1/1; lifecycle file
  13/13; Node regression guards 221/221; full Vitest 531 passed, 1 skipped.
  Prisma generation/deployment, synthetic local seed, exact 89/89 checksums
  and disposable nonce attestation passed.
- **Build, lint and type-check:** Prettier, ESLint, TypeScript, production
  build and dependency audit passed; audit reported 0 vulnerabilities.
- **Security and tenant-isolation considerations:** Only synthetic data in the
  nonce-attested disposable DB was mutated. The expiry fixture changed only
  its synthetic case timestamp; protected source content, revisions, immutable
  lifecycle event and outbox remained. D-063 protected history is not purged;
  D-064 unsupported notification audiences remain pending.
- **Known limitations:** This does not verify a production scheduler,
  service identity, cadence, durable telemetry, backlog/freshness monitoring,
  alerts, crash/restart exercise or production recovery procedure. No browser
  was required or run. DEL-REQ-001 remains partial.
- **Deviations from documentation:** The `verify:local` wrapper and `npm ci`
  were not run; the wrapper begins with the CI-only `npm run ci` command.
  Equivalent local gates ran sequentially. No GitHub Actions were used.
- **Documentation files updated:** CLI acceptance record, operations
  contract, cumulative verification, requirements traceability, roadmap and
  documentation index.
- **Remaining tasks:** Define and verify approved production scheduling,
  identity, monitoring and restart/recovery operations; reconcile remaining
  supported lifecycle sources and Phase 10 acceptance.
- **Exit-gate result:** **PASS** for local authenticated CLI acceptance and
  cumulative local gates; **BLOCKED** for DEL-REQ-001 whole-phase acceptance
  and production readiness.

## Phase 11 local retention telemetry checkpoint — 13 November 2026

- **Phase and milestone:** Phase 11, local retention-run observability,
  implemented at `e2925ee2f9b810fa2a3652e19451f7cb726faa98`.
- **Requirement IDs addressed:** DEL-REQ-001 operational evidence subset only;
  requirement and phase remain partial.
- **Files and modules changed:** `scripts/run-phase11-retention.ts`,
  `scripts/phase11-retention-operator.mjs`,
  `scripts/phase11-retention-telemetry.mjs`,
  `scripts/phase11-retention-telemetry.test.mjs`, `package.json`, and the
  telemetry, operations, cumulative, traceability, acceptance-gap, and roadmap
  documents.
- **Database migrations:** None added or modified. Fresh PostgreSQL 17.11
  applied and verified the existing 89 migrations.
- **Authorization implications:** The local command still attests the
  disposable DB before reading the current platform-operator session and only
  enables Phase 11 after authentication. The actual operator command was not
  invoked. No API route or audience was added.
- **Tests added:** 14 dependency-free Node tests for record validation,
  sensitive-field omission, attestation/auth ordering, bounded results,
  cleanup and failure outcomes.
- **Tests executed and actual results:** Focused telemetry tests 14/14;
  Node guards 221/221; lifecycle integration 12/12; `npm test` 530 passed,
  1 skipped across 58 passed and 1 skipped files. Migration checksums 89/89;
  Prisma generation, deployment, disposable preflight and synthetic seed
  passed.
- **Build, lint and type-check:** Prettier, ESLint, TypeScript, production
  build with synthetic local configuration and dependency audit passed; audit
  reported 0 vulnerabilities.
- **Security and tenant-isolation considerations:** The report is allowlisted,
  emits no raw exception, user/school/case ID, SQL, cookie or content, and
  reports `physicalDeletes: 0`. D-063 protected history remains non-purgeable;
  D-064 unsupported notification audiences remain pending.
- **Known limitations:** Local stdout/stderr is not durable operational
  telemetry. Backlog measurement and alerting remain false/unconfigured.
  Production scheduler, named ownership, alerting, restart/recovery and
  authenticated operator-run evidence remain outstanding. One Vitest test was
  skipped and is not reported as passing.
- **Deviations from documentation:** The initial fresh DB attempt stopped
  before migration at Prisma P3005 because the nonce marker was created too
  early. Only that test-created marker was removed from the disposable DB;
  migration deployment and exact checksums then passed. No source migration
  changed. `npm ci` and the official wrapper were not run because dependency
  manifests were unchanged; local gates ran sequentially.
- **Documentation files updated:** Telemetry candidate, retention operations
  contract, cumulative verification, acceptance gaps, traceability,
  functional requirement status, documentation index, roadmap and this status.
- **Remaining tasks:** Approve and validate production scheduling/identity,
  durable freshness/backlog/failure monitoring and restart/recovery; assess
  remaining supported lifecycle sources.
- **Exit-gate result:** **PASS** for local telemetry and cumulative local
  gates; **BLOCKED** for DEL-REQ-001 whole-phase acceptance and production
  readiness.

## Phase 10 submission-revision notification acceptance — 13 November 2026

At source `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`, the guarded authenticated
learning browser passed **10/10**; the three selected source integration and
fixture tests passed **3/3** (22 unrelated tests filtered). The fresh,
nonce-attested PostgreSQL 17 mountless-tmpfs database was loopback-only, all
**89/89 migration checksums** passed, Prisma generation and production build
passed, and the complete runner exited 0 after application, database,
synthetic fixture and Chrome-profile cleanup. Node regression guards passed
**207/207**, Prettier, ESLint and TypeScript passed, and the dependency audit
reported **0 vulnerabilities**.

The new scenario verified actual pending `LearningSubmissionRevision`
delivery only to the exact task-author teacher, generic/private content,
read state, authorized deep link, idempotent sequential worker replay,
unauthorized-recipient exclusion, axe/overflow at 375/768/1280px, and
suppression after independent teacher review. No runtime authorization,
schema, migration, recipient contract or dependency changed. Full Vitest and
the official `verify:local` wrapper were not rerun. Phase 10/11 remain partial;
see the [candidate evidence](../quality/PHASE10_SUBMISSION_REVISION_ACCEPTANCE_CANDIDATE_20261113.md).

## Teacher-assignment notification acceptance — 13 November 2026

At source `29f9b8dd9fda46b549b6e03dac8ac935961927b4`, the guarded authenticated
teacher-assignment browser passed **6/6** Chrome scenarios. The focused source
integration test and fixture staging each passed **1/1**; a fresh
nonce-attested, loopback-only PostgreSQL 17 tmpfs database verified all
**89/89 migration checksums**, Prisma generation and the production build.
The runner exited 0 after cleaning up its database, application, fixture files
and private Chrome profile. It verified actual authorized assignment
creation/revocation/replacement, delivery only to the current School Super
Admin and exact active target teacher, idempotency, replacement isolation,
generic history, owner-only audit, persisted read state, deep links,
responsive axe checks and sign-out.

The former target remained an active teacher and retained generic notifications
for events addressed to that account; the browser verified that the account
did not receive the replacement teacher's event. This does not claim
assignment revocation disables the teacher's membership or deletes immutable
history. No membership/ScopeGrant, operational lifecycle or Phase 11 trash
recipient was enabled. At the same source, Node guards passed **207/207**,
Prettier, ESLint and TypeScript passed, and `npm audit --audit-level=high`
reported **0 vulnerabilities**. At that checkpoint, the full Vitest suite and
official `npm run verify:phase9:local` wrapper had not been rerun. The full
current-source local gates subsequently passed at
`64eb68ea662b4f096328f3205b2db65000b68e25`; the official wrapper remains
unrun. At this teacher-assignment checkpoint, the next browser gaps were
`LearningSubmissionReview` delivery and the post-decision
`PaymentVerificationDecision` action; both were subsequently verified.
Permission-audit audiences remain pending under D-064, and persisted BFCache
remains unverified under private `no-store`. Phase 10 and Phase 11 remain
**PARTIAL**. See the
[cumulative verification](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md),
[source/recipient matrix](../quality/PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md),
and [acceptance gaps](../quality/PHASE10_11_ACCEPTANCE_GAPS_20261112.md).

## Latest acceptance update — 13 November 2026

At source `001657098ff086f5fc9406f6f8c296804668889f`, the guarded authenticated
family/report/finance browser passed **3/3** on a fresh nonce-attested,
mountless PostgreSQL 17 tmpfs database bound only to loopback. Prisma
generation, fresh migrations, **89/89 exact checksums**, report fixture chain
5/5, finance fixture test 1/1 and the production build passed. The scenarios
covered parent-first report notification/read/deep link/acknowledgment and
pupil unlock; hidden-tab/history, report withdrawal, axe at 375/768/1280px;
and pending financial evidence, independent review, guardian-only account and
receipt access, unrelated/student denial, deep link and withdrawal. The runner
exited 0 after owned DB, app, fixture and Chrome-profile cleanup; ports 5434
and 3001 were free. A first fixture attempt failed before browser startup due
to missing in-file report source prerequisites; the runner was corrected to
execute the ordered prerequisite chain. This earlier 3/3 run did not itself
cover a dedicated browser guardian-revocation mutation, sign-out,
notification-body privacy or persisted-BFCache restoration. The later family
browser passed 4/4 at
`86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`, including exact active-submitter
PaymentVerificationDecision delivery, generic financial content, replay,
read/deep-link privacy, revocation and sign-out. Phase 10 and Phase 11 remain
PARTIAL. See the [cumulative verification](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md)
and [source/recipient matrix](../quality/PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md).

At source `a831f455946d53dd7382e283f60fe614b392d538`, the guarded
attendance-correction browser passed **5/5** authenticated scenarios after
the source integration file passed **13/13**, all **89/89 migration
checksums** were verified, and the production build passed. It confirmed
pending correction delivery to the exact section reviewer and approved
decision delivery to the exact active requester; stale, wrong-section,
support and foreign-school accounts were denied, and private payloads omitted
pupil IDs, marks and correction reasons. Both correction read/deep links,
responsive axe checks and signed-out denial passed. The full runner exited 0
after database, fixture, application and browser cleanup; ports 5434 and 3001
were free. This does not complete ATT-REQ-001 or cumulative P10-08. See the
[cumulative verification](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md)
and [acceptance gaps](../quality/PHASE10_11_ACCEPTANCE_GAPS_20261112.md).

At integration source `e599b2d512dbd805e01ae6df73d6348bffa7360e`, the fresh
nonce-attested class/library browser runner passed **13/13** authenticated
scenarios (class 6/6, library 7/7). It bootstrapped PostgreSQL 17 on loopback
with mountless tmpfs, applied and checksum-verified all 89 migrations, staged
synthetic-only fixtures, generated Prisma Client, built the production app,
and completed Chrome/axe checks. The first attempts exposed a duplicate
synthetic Form Teacher fixture and a runner that had not enabled raster
inspection; both were fixed without relaxing assertions. The final complete
runner exited 0, removed its owned database/browser resources, left ports 5434
and 3001 free, and the integration worktree was clean. This evidence covers
the current class and catalog browser slices only, not full P10-07/P10-08.
See the [source-event/recipient matrix](../quality/PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md)
and [retention operations contract](../quality/PHASE11_RETENTION_OPERATIONS_CONTRACT_20261112.md).

At academic-browser source `1c31189da76fead5261dfaa394e9d7f16a841588`, the
guarded lesson-notification workflow passed **3/3** on a fresh nonce-attested
PostgreSQL 17 tmpfs database with **89/89 exact migration checksums**,
synthetic teacher/reviewer/student/parent/foreign accounts, and a production
build. The workflows confirmed exact teacher submission, independent reviewer
authorization, current pupil notification and release, parent/foreign-school
denial, inbox read/deep link, and withdrawal suppression without duplicate
redelivery. The runner exited 0, removed its owned database, browser profile,
fixture and asset storage, and left ports 5434 and 3001 free. This does not
cover attendance corrections or full P10-07/P10-08; Phase 10 and Phase 11
remain PARTIAL. See the
[cumulative verification](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).

At security-browser source `f4b9e5d0af2cff842f09cbc623edf9f4a800a449`, the
guarded authenticated account-security workflow passed **5/5** on a fresh
nonce-attested PostgreSQL 17 tmpfs database with all **89/89 exact migration
checksums** and a successful production build. It verified private self-evidence,
account/platform notification read state and deep links, worker authorization,
role revocation, responsive/accessibility/privacy controls, cross-tab sign-out
and old-cookie replay denial. The run performed a real credential change and
verified its current-subject in-app delivery and idempotent replay. The runner
exited 0, removed its database and synthetic/browser temporary resources, and
left ports 5434 and 3001 free. Permission-audit notification recipients remain
pending under D-064; full P10-07/P10-08 and both phase statuses remain PARTIAL.
See the
[cumulative verification](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).

The sequential CI-equivalent local gates also passed at that same code source:
PostgreSQL 17 fresh bootstrap and all **89/89 exact migration checksums**,
**207/207 Node guards**, **527/527 Vitest tests across 58/58 files**,
formatting, ESLint, TypeScript, production build and `npm audit
--audit-level=high` (**0 vulnerabilities**). Node v22.23.2 and npm 10.9.8
were used; the disposable database was removed and port 5434 was free. These
results precede this documentation-only evidence update and do not close
unverified source-specific browser or policy gates.

The clean learning-browser rerun passed **8/8** at source
`47808369b17a9b9f1fda1f49a80b58198ea6a5b8`. It used a fresh nonce-attested
mountless PostgreSQL 17 tmpfs database, verified all 89 migration checksums,
passed the focused synthetic fixture test and production build, and exited 0
after Chrome/profile, fixture and owned-container cleanup. This supersedes the
earlier blocked learning rerun recorded below; it does not close cumulative
P10-08 acceptance. `P10-TASK-BR-07` and `P10-TASK-BR-08` now have clean
authenticated evidence for approved asset-rights intersection and actual
enrollment revocation, including their positive authorization baselines.

The Phase 11 review confirmed exact 30/90-day expiry boundary behavior,
bounded (100 per stage) operator processing, transactional event/outbox
capture, conflict deferral, idempotent rerun, failure rollback/retry and
protected-history retention in the focused 12/12 lifecycle suite. Production
scheduler cadence/restart operations, backlog/failure monitoring and an
operational runbook remain unverified. Keep D-063 history non-purgeable and
D-064 trash notifications pending. Phase 10 and Phase 11 remain **PARTIAL**;
the remaining P10-07/P10-08 and DEL-REQ-001 gates are listed in the
[acceptance gaps matrix](../quality/PHASE10_11_ACCEPTANCE_GAPS_20261112.md).

## Controlled Phase 10–11 integration — 11 November 2026

The isolated branch `integration/phase10-11-d064` reconciles the separate
Phase 10 and Phase 11 development histories without merging either to `main`.
The combined migration inventory is 89 (87 Phase 10 plus the two additive
Phase 11 migrations); published migration files remain unchanged. Phase 11
lesson-draft trash, immutable `TrashEvent` and `TrashEventOutbox` are present
beside Phase 10's typed source-event/delivery architecture. Under D-064 no
audience resolver is registered for trash events, so the lifecycle outbox
remains capture-only and undisclosed; no actor/subject recipient is inferred.
The branch is not accepted until full Phase 10/11 requirements and release
gates pass. PRs #111 and #112 remain draft.

The focused lifecycle suite now passes 12/12 on a fresh nonce-attested 89
migration database; the 87-to-89 forward upgrade preserved synthetic identity
and membership counts. Integrated formatting, ESLint and TypeScript also pass.
A current fresh integrated run at `839744e55df1c381de9821e7302eb16ab5cd8ed1`
passed all 89 exact migration checksums, lifecycle integration 12/12,
production build and authenticated Phase 11 browser 7/7, including retention
boundaries, legal holds, restoration, revocation and accessibility. This is
the supported lesson-draft lifecycle slice, not whole DEL-REQ-001 acceptance.
The earlier 527-test, 207-guard and dependency-audit results remain tied to
their recorded source checkpoint, not a current-HEAD cumulative rerun. See the
[controlled integration checkpoint](../quality/PHASE10_11_CONTROLLED_INTEGRATION_20261111.md).

Focused authenticated Phase 10 browser evidence includes notices/inbox (12/12),
attendance notifications (4/4), result-sheet notifications (6/6), and learning
assignments (8/8, including terminal identity revocation, audited enrollment
withdrawal and approved asset-rights intersection). The fresh notice run at
`87b7c9df2d2a74a124bd74ac40dd5e9b5f38c4ce` also passed the 15-test notice
integration file, all 89 migration checksums, the production build and axe
checks. On history return after withdrawal, the page reauthorized and denied the
notice; genuine BFCache persistence was not exercised because Chromium excluded
the private `no-store` response.

The latest learning run at
`64c7333376c0960a50f1a66c73f9d443a7227f86` regenerated Prisma Client, verified
all 89 migration checksums, built the production app and used Chrome
148.0.7778.96 with axe-core. These are source-specific slices, not cumulative
P10-08 acceptance; Phase 10/11 remain PARTIAL. See the
[12 November cumulative verification checkpoint](../quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).

At `20d82ffd290d3232b1bb2ea9d2464bd61781c72d`, all seven Phase 10 browser
harnesses share bounded Chrome process-group shutdown and private-profile
cleanup. The focused cleanup test passed 2/2, and local Chrome startup/shutdown
smoke passed. This does not add authenticated application-browser evidence;
the disposable database preflight stopped before connecting because the
required test-database attestation was not configured.

At `39e07c670f6f03c081cdc7efe5e8716c452edbec`, the auth/security integration
suite passed 9/9 on a fresh nonce-attested PostgreSQL database with all 89
checksums verified. It exercised synthetic credential set/change/removal,
current-subject delivery, authentication/session/logout evidence, and access
revocation. P10-07 remains partial because supported-source coverage is not a
fresh cumulative acceptance run and D-064 audiences stay pending.

At `eb09316d59d4c6f3b9d3181966bfd67929fb17d8`, a fresh mountless PostgreSQL 17
tmpfs database passed nonce attestation and all 89 exact migration checksums;
the Phase 11 lifecycle integration suite passed 12/12. The service was removed
afterward. The overall shell wrapper returned 1 only in a final summary grep;
the Vitest command itself passed. This did not rerun the browser, production
build or cumulative suite. DEL-REQ-001 remains partial because protected
history is `PURGE_BLOCKED`, no production scheduler or generic source adapter
is present, and D-064 keeps trash notifications pending.

The learning-browser run at `2221091cad22fdebdb9950c2308d1b95102636e4`
recorded 8/8 scenario assertions, including a positive same-session
pre-withdrawal assignment/submission read, but its process exited nonzero
during teardown because the cleanup helper was not imported. The helper import
is fixed at `eb09316d59d4c6f3b9d3181966bfd67929fb17d8`; report writing now
propagates teardown failures at `1ea346287cd98bd0d26ef7e15a324f683f0bf5d8`.
A guarded rerun stopped before DB creation because an unrelated local SSH
listener occupied required port 3001. Current-source learning browser
acceptance remains blocked; no shared listener was terminated.

## Phase 10 permission-change evidence — 9 November 2026

P10-07 now has an additive immutable Membership/ScopeGrant audit adapter,
source/outbox atomicity and an owner-only metadata projection. Actor remains
unrecorded where no trusted mutation actor exists; unsupported permission
notifications remain pending under owner-approved D-064. Credential-change
evidence has a passing focused integration test. Actual local evidence: 207
guards, 23/23 assignment tests,
515/515 cumulative Vitest tests (57 files), TypeScript, Prisma generation,
87 exact checksums and fresh bootstrap, formatting, lint, production build and
zero-vulnerability dependency audit. At that checkpoint, the repository-native
Chromium/axe harness was unavailable; subsequent local Chrome/axe browser runs
are recorded above. Remaining operational source contracts and full P10-08
browser/privacy acceptance remain open.
See the
[permission audit checkpoint](../quality/PHASE10_PERMISSION_AUDIT_20261109.md).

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

## Phase 10 learning assignments — 8 November 2026

P10-06 now implements explicit owner policies, exact teacher/Form task authority,
independent review, immutable release/withdrawal and current verified pupil work
with immutable teacher feedback and policy-controlled resubmission. Eleven
PostgreSQL tests and five authenticated native Chromium workflows pass. Fresh
73-migration bootstrap passes. P10-07 and cumulative P10-08 remain outstanding;
Phase 10 is not merge-ready. See the
[learning checkpoint](../quality/PHASE10_LEARNING_CHECKPOINT_20261108.md).

## Phase 10 catalog and raster assets — 8 November 2026

P10-04/P10-05 implement versioned physical/digital catalog metadata, independent
review, typed audiences, quarantine/inspection, independent rights, private raster
delivery and withdrawal. Seven authenticated Chromium workflows passed.
P10-06/P10-07 and full P10-08 remain outstanding; Phase 10 is not merge-ready.
See the [catalog checkpoint](../quality/PHASE10_LIBRARY_ASSETS_CHECKPOINT_20261107.md).

## Phase 10 notices and class channel — 7 November 2026

Independent development branch / draft PR #111: P10-01/P10-02 now have 12 actual
authenticated native Chromium scenarios, including terminal revocation, retries,
stale responses, sign-out, accessibility and printing. P10-03 adds a separate
class channel and durable class inbox; six class Chromium scenarios passed.
P10-04–08 remain incomplete; Phase 10 is not merge-ready.
See [current checkpoint](../quality/PHASE10_NOTICES_CLASS_ACCEPTANCE_20261107.md).

## Phase 10 engineering analysis — 6 November 2026

**COM-REQ-001 / LIB-REQ-001 / AUD-REQ-001: analysis prepared; implementation and
Phase 10 acceptance remain outstanding.** Verified starting main:
`d4459d827e8529ea8daddb73f7e842d8c47c12ab`, including accepted Phases 8 and 9.
The isolated analysis records actual implementation gaps, separate notice/class
permissions, resource rights/quarantine/storage, transactional in-app notification
and audit architecture, additive schema sequence and work packages P10-01–08.
First safe implementation milestone: owner-published official notices plus
current verified recipient access and deduplicated in-app delivery (P10-01/02).
No runtime/schema/migration/dependency changes, database writes, external sends,
main merge or deployment are part of this analysis. Historical Phase 9 acceptance
below remains unchanged. See
[Phase 10 analysis and verification](../quality/PHASE10_ENGINEERING_ANALYSIS_20261106.md).

## Current Phase 9 local acceptance — 6 November 2026

**FEE-REQ-001: implemented, locally accepted, and merged into development `main` via PR #108.**
Existing Phase 9 history is reconciled with accepted Phases 1–8 on
`integration/phase9-after-phase8-cloud-20261106`. Exact balances, approved manual
receipts, private image evidence, independent review/allocation, explicit waiver
applications, reversals, publication/withdrawal, verified recipient access and
role-specific workflow screens are implemented. Local verification includes 58
migrations on independently verified disposable PostgreSQL, all 207 Node guards,
414 Vitest tests, 11 real browser acceptance scenarios, accessibility, print/privacy,
financial concurrency, build/lint/types/format and zero-vulnerability audit.
Official JS/WASM Prisma paths passed; Rust CLI downloads remain proxy-blocked.
All finance flags default OFF. No live provider or production release.
Remote integration completed on 6 November 2026 via [PR #108](https://github.com/Wilberry/myschoolboard/pull/108).
Verified Phase 9 merge SHA: `a20108c347ae3772eb848cc28bd0f32edb2e88ad`.
Pre-merge `main` was `83676cf9dcae2d416df991956e3dfa411b8ac6a0`.
No production release, live payment provider, external refund or finance-feature activation.
See [current acceptance and limitations](../quality/PHASE9_CLOUD_ACCEPTANCE_20261106.md).
This current entry supersedes the historical authored/unverified Phase 9 notes below.

**Updated:** 6 November 2026

## Phase 9 — disposable PostgreSQL verification boundary hardened (2026-10-18)

The existing cumulative `verify:local` runner is **not sufficient
proof of a truly disposable PostgreSQL server**, since a loopback
socket may be forwarded to a shared/production database. Without
altering that runner or GitHub Actions, the isolated Phase 9 branch
adds `scripts/verify-phase9-disposable.mjs`, mocked safety tests
and strict `verify:phase9:static`, `verify:phase9:preflight` and
`verify:phase9:local` commands. Before any existing
`npm ci`, Prisma migration, seed or full test chain is launched,
this wrapper demands the previous synthetic local test flags,
all Phase 9 finance writes OFF, and a matching random nonce
stored inside the **operator-confirmed physically disposable**
`myschoolboard_test` database.

The new psql step uses a read-only SELECT, strips inherited
libpq overrides, sanitizes Prisma URL query handling,
rejects unsafe query parameters or wrong nonce, and keeps
credentials/nonces out of command-line arguments and logs.
It never creates the marker or modifies a database. Only a
positive read-only attestation starts the unchanged cumulative
local CI runner. This is accident prevention, NOT a substitute
for the operator's independent verification of DB provenance,
and NOT a full database-security acceptance.

**Validation performed here:** isolated JavaScript evaluation
of 2 structural source-guard predicates over freshly fetched
committed files: **2/2 passed**. Mocked actual Node tests were
authored but have NOT been executed in the repository.
There was no PostgreSQL instance/checkout accessible in this
environment, no `psql` binary, no npm dependency install,
no real migrations/seed, no Node/Vitest/Prisma/TS/build,
browser/privacy check or strict dependency audit. All financial
runtime/release gates remain BLOCKED; Phase 8 stays unaccepted.
No main, worktree, actions, shared DB, or deployment changed.
See `docs/quality/PHASE9_DISPOSABLE_DATABASE_VERIFICATION_RUNBOOK.md`
and D-P9-008 / ADR-P9-008.

## Phase 9 — explicit applied fee waivers with anti-overcredit (AUTHORED, NOT VERIFIED; 2026-10-16)

The isolated `feature/phase9-fees-payments-foundation` branch
now contains an immutable `FeeWaiverApplication`, additive
`20261017000000_phase9_effective_fee_waiver_application`
migration, default-OFF private same-school Super Admin GET/POST,
and SQL cross-ledger guards protecting future bank-reference
VERIFIED decisions and manual allocations after a waiver.
Only a distinct independently APPROVED `kind=WAIVER`
school-obligation proposal may be explicitly applied once.
PostgreSQL source-copies exact minor-unit amount/currency and
serializes the sum of applied waivers and ALL human VERIFIED
claims against immutable original debt, including after
manual allocation reversals.

The School Super Admin-only internal balance preview now keeps
original charge, applied waiver, adjusted charge, independently
reviewed claims, gross/approved-reversed/net manual allocations
and an exact arithmetic remainder as separate decimal strings.
**No public paid status, provider-certified money settlement,
receipt, bank refund, guardian/student financial reader,
CORRECTION_PROPOSAL application, or real payment is implemented.**
`PHASE9_EFFECTIVE_WAIVER_ENABLED=false` adds another
default-OFF write switch beside the fee master.

New synthetic real-session overcredit, same-actor/replay,
foreign school, wrong policy/role, fee immutability, history
mutation and post-waiver future verification tests have been
authored. Structural source guards were evaluated but Prisma,
real PostgreSQL migration/races, Vitest, TypeScript, build,
browser/privacy and strict dependency audit remain NOT EXECUTED.
No main merge, other worktree alteration, GitHub Actions,
shared database activity or deployment. FEE-REQ-001,
Phase 8 and Phase 9 acceptance remain NOT VERIFIED/BLOCKED.
See `docs/quality/PHASE9_APPLIED_WAIVER_CHECKPOINT_20261016.md`
and D-P9-007 / ADR-P9-007.

## Phase 9 — advisory waiver/correction proposals (AUTHORED, NOT VERIFIED; 2026-10-16)

Isolated branch `feature/phase9-fees-payments-foundation` now adds
`FeeAdjustmentProposal` and `FeeAdjustmentDecision`, an additive
`20261016230000_phase9_fee_adjustment_proposals` migration, strict
same-school School Administrator proposal and independent School Super
Admin advisory decision APIs, own-only/bounded private no-store reads,
synthetic real-session tests and source invariants. Advisory APPROVED
waiver/correction proposals **do not** change issued debt, allocations,
manual preview balances, settlement, refunds or receipts. All original
fee and bank-reference evidence remains immutable.

`PHASE9_FEE_ADJUSTMENT_PROPOSALS_ENABLED=false` is a new independent
default-off write switch beside the master default-off finance switch.
PostgreSQL migration, Prisma generation, synthetic Vitest, concurrent
SQL and tenant security, typecheck, build, browser/privacy and strict
dependency audit remain NOT EXECUTED. No main, Phase 8 checkout,
shared database, GitHub Actions or deployment was touched.
FEE-REQ-001 and Phase 9 acceptance remain BLOCKED.
See `docs/quality/PHASE9_FEE_ADJUSTMENT_PROPOSALS_CHECKPOINT_20261016.md`,
D-P9-006, ADR-P9-006.

## Phase 9 — audited internal manual allocation reversal (AUTHORED, NOT VERIFIED; 2026-10-16)

The feature branch `feature/phase9-fees-payments-foundation` now
contains an additive `20261016160000_phase9_manual_allocation_reversal_review`
migration, immutable `ManualAllocationReversalRequest` (active current
same-school School Administrator only), separate reasoned
`ManualAllocationReversalDecision` (independent current
same-school School Super Admin only), strict private no-store
GET/POST school reversal request queue and independent decision
POST. PostgreSQL guards are AUTHORED to lock the real school, bind
source and actors, assign original allocation's exact amount/currency,
reject duplicate request/decisions and preserve all history.

Owner-only balance preview now displays gross manual allocations,
approved reversed manual amounts, net active manual allocations and
arithmetic remainder. APPROVED only offsets the full internal manual
allocation, REJECTED leaves it intact. Neither action refunds money,
changes source evidence, downgrades bank review, reuses the reference,
creates an official payment balance or issues a receipt.

The new flag `PHASE9_MANUAL_REVERSAL_ENABLED=false` keeps writes
disabled alongside the `PHASE9_FEE_WRITE_ENABLED=false` master
finance switch. Actual real-session Vitest, Prisma schema validate/
generate, PostgreSQL migration/trigger and concurrent race tests,
typecheck, build, browser/privacy tests and strict dependency audit
remain NOT EXECUTED. No GitHub Actions, deployment, main merge or
shared database work performed. Phase 8 remains separately
unaccepted. Full Phase 9 FEE-REQ-001 remains PARTIAL/BLOCKED.
See `docs/quality/PHASE9_MANUAL_REVERSAL_CHECKPOINT_20261016.md`,
D-P9-005 and ADR-P9-005.

## Phase 9 — manual reviewed-claim allocation preview (AUTHORED, NOT VERIFIED, 2026-10-16)

Following the immutable fee structure, student obligation, submitted
bank-reference claim and independent VERIFIED/REJECTED review foundations,
the isolated Phase 9 branch now includes additive
`20261016150000_phase9_manual_claim_allocation` migration,
`ManualPaymentAllocation` schema, typed service, one private no-store
`GET/POST /api/schools/:schoolId/manual-payment-allocations` endpoint,
synthetic authenticated data tests and source guards.

Only a current same-school School Super Admin may allocate the full
amount of one exact independent VERIFIED manual claim to the original
student debt. Database checks School lock, actor, source decision
attestation and reference, currency and verified sum caps; same
evidence or verification cannot be allocated twice and original claim/
decision/history remain immutable. An owner-only final SQL read returns
original debt, reviewed claim sums, applied allocations, unallocated
reviewed claim sums and preview remainder in decimal minor-unit strings.
Even a zero remainder is `FULL_MANUAL_ALLOCATION`, **never** PAID,
SETTLED, externally confirmed or a receipt. No student/guardian
finance view, provider call, file upload, official account balance,
reversal, refund or receipt is created.

`PHASE9_MANUAL_ALLOCATION_ENABLED=false` independently disables POST
in addition to `PHASE9_FEE_WRITE_ENABLED=false`; previous separate
payment-evidence and review gates also remain OFF by default. The
migration, Prisma generation, actual synthetic PostgreSQL integration,
concurrent direct-SQL attackers, Node/Vitest, TypeScript, browser,
build and strict high-severity dependency audit have **NOT EXECUTED**.
Neither main, the Phase 8 verification worktree nor any shared DB was
modified. FEE-REQ-001 and Phase 9 acceptance remain BLOCKED.
See `docs/quality/PHASE9_MANUAL_ALLOCATION_CHECKPOINT_20261016.md`;
D-P9-004 / ADR-P9-004.

## Phase 9 — unverified bank-reference claims and independent review (AUTHORED; 2026-10-16)

The isolated branch `feature/phase9-fees-payments-foundation` extends
immutable fee configuration and exact student debt with `PaymentEvidence`
and `PaymentVerificationDecision` (additive
`20261016140000_phase9_payment_reference_evidence_review`).
An active same-school SCHOOL_ADMIN may explicitly submit an **unverified**
manual reference claim for a pre-existing same-school obligation and
positive bounded claimed amount, with school-bound SHA-256 reference digest,
UUID request replay protection, immutable actor/time evidence and no raw
bank details/files. An active **different** same-school
SCHOOL_SUPER_ADMIN may independently attest matching bank reference,
`fundsConfirmed: true`, reason and VERIFIED/REJECTED outcome. PostgreSQL
rechecks actor, school, exact debt/reference/currency and caps summed
VERIFIED claim amounts at the original charge. Identical reviewer replay
returns original immutable decision; changed replay is denied.
No actual money is collected; a manual reviewer decision is not an
external bank/provider confirmation, payment settlement or receipt.

Private no-store GET/POST `payment-evidence` projects own school-admin
claims or the school-owner bounded queue; private `payment-verifications`
supports only independent review POST. All Phase 9 finance writes remain
default-off: `PHASE9_FEE_WRITE_ENABLED=false`,
`PHASE9_PAYMENT_EVIDENCE_ENABLED=false`, and
`PHASE9_PAYMENT_REVIEW_ENABLED=false`. No private file storage,
malware scanning, parent/student finance view, actual PaymentRecord,
refund, reversal, allocation, balance or receipt exists.

**Actual source check:** Five combined Phase 9 source-invariant predicates
were evaluated and PASSED over the final GitHub-fetched committed files
in isolated V8, including duplicate PL/pgSQL function checks. This does
**not** execute Node, Prisma, PostgreSQL, synthetic Vitest, TypeScript,
Next browser or `npm audit --audit-level=high`; those gates remain
**NOT EXECUTED / BLOCKED**, and the prior dependency-security findings
remain open. No local Phase 1/8 worktrees were modified, no GitHub
Actions, deployment or main merge. FEE-REQ-001 is PARTIAL.
See `docs/quality/PHASE9_PAYMENT_EVIDENCE_CHECKPOINT_20261016.md`;
D-P9-003 and ADR-P9-003. Next: actual disposable-PostgreSQL
verification before acceptance, then an independent append-only
adjustment/reversal/payment allocation/receipt and balance milestone.

## Phase 9 — explicit immutable student fee obligation slice (AUTHORED, NOT VERIFIED; 2026-10-16)

Following the isolated fee-configuration foundation on
`feature/phase9-fees-payments-foundation`, schema adds `FeeObligation`
and additive `20261016130000_phase9_fee_obligation_ledger` SQL.
An authenticated School Super Admin may explicitly issue a single
charge for one same-school ENROLLED pupil with ACTIVE exact class/session
enrollment and matching latest context-version of fee policy; SQL
revalidates actor/school/section/period, copies exact charge and currency
from the pinned `FeeStructureRevision`, rejects a foreign/revoked/
closed/stale context, imposes one pupil/category/term obligation,
idempotency request key and UPDATE/DELETE/TRUNCATE protections.
The server POST returns decimal-string money and same-key/same-payload
replay metadata; mismatched replay is a conflict. School-owner GET
is bounded, private/no-store and SQL rechecks active school/member.
**All financial mutations are default OFF** behind
`PHASE9_FEE_WRITE_ENABLED=true`; tests explicitly stub the flag in a
disposable fixture. No payer portal, fake payment, auto-issue, balance,
credit, payment-verification decision, receipt or provider integration.

The Phase 9 Node guard's 3 structural predicates **PASSED when evaluated
in isolated V8 against GitHub-fetched committed source**. This is NOT
an executed Node test. Prisma/SQL/real-session Vitest/Next/browser/audit
and full CI remain **NOT EXECUTED**; completion BLOCKED. The original
Phase 1 and active Phase 8 local worktrees were untouched; Phase 8
is not accepted/deployed. Next is payment evidence + separately
reviewed verification and financial ledger under unchanged security
gates. See `docs/quality/PHASE9_FEE_OBLIGATION_CHECKPOINT_20261016.md`.

## Phase 9 — Fee configuration foundation (AUTHORED, NOT VERIFIED; 2026-10-16)

Isolated GitHub branch `feature/phase9-fees-payments-foundation` was created
from the committed, cumulative Phase 7 head `18d8b8292fc37e3f131986fe6d8ab9c3038ad2e0`,
NOT from the moving `verify/phase8-local` verification worktree or its
uncommitted fixes. This deliberately avoids interfering with Phase 8 acceptance.

FEE-REQ-001 **partially authored**: immutable same-school FeeCategory and
school/category/session/term/scope-versioned FeeStructureRevision with SCHOOL,
SECTION and CLASS targets, positive BIGINT minor-unit money, explicit
3-letter currency, SQL current school-super-admin actor guard, planned/active
period checks, school-row-serialized versions, composite tenant FKs, UTC
time evidence and UPDATE/DELETE/TRUNCATE history protections.
Authenticated same-school-owner-only private no-store category/structure
GET/POST and bounded final-query rereads are authored. Synthetic real-session
role/tenant/forgery/foreign scope/version/immutability integration tests and
non-DB structural guard are authored and hooked into unchanged suites.

**Not executed:** Prisma validation/generation, SQL migrations, Node/Vitest,
typecheck, lint, build, browser and `npm audit --audit-level=high`.
No disposable local PostgreSQL runtime or installed repository checkout is
available to this GitHub-only development session. Security and upstream
Phase 6–8 acceptance remain blocked; none is marked complete.
No actual fee debts, payment evidence, verifier decisions, receipts,
balances, live integrations, merged code or deployed finance endpoint.
The next milestone is independently reviewable student fee obligations
pinning an exact fee revision, after validating the configuration SQL and
tenant deletion/revision races on a disposable DB. See
`docs/quality/PHASE9_FEE_CONFIGURATION_CHECKPOINT_20261016.md`
and D-P9-001 / ADR-P9-001.

## Phase 7 reviewed-only manual academic gradebook foundation — AUTHORED, NOT VERIFIED

**Status:** In development. MySchoolBoard has not yet launched.

**Current focus:** Phase 8 was locally accepted and merged into development
`main` via PR #106 on 6 November 2026. Phase 9 — Fees and Payments is also underway.

**Progress:** The foundation for Phases 1–7 is in place. Some subscriptions,
admissions, student examinations, and broader parent/student services are still
being completed; Phase 8 acceptance does not mark those unrelated modules done.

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
**Remote main integration completed:** PR #106 was merged normally on
6 November 2026 at `2e12f6098143816e529597ed97abcd268e00434c`.
The pre-merge main SHA was `aa74a0f0265fe113ad8cb4fe9440cd7f51a1b27d`.
No production release is authorized.

## Phase 8 immutable private official-result composition evidence (AUTHORED; NOT RUNTIME VERIFIED)

`feature/phase8-private-official-report-composition` adds additive `PrivateOfficialReportComposition` with tenant-keyed links to the exact immutable teacher-reviewed/final-owner-approved source packet and final decision and pinned current school-adopted assessment category weighting, school aggregation revision and report grade-scale revision. PostgreSQL INSERT reruns the school-row-locked final result readiness; computes and freezes every enrolled student's private category scores, grade percentage and adopted grade label by explicitly selected category math/rounding; validates pupil and source completeness, forbids invented scores and duplicates; DB owns context, counts, versions, nonreleased status and time. Owner-only no-store GET/POST and restricted page return metadata ONLY and accept no pupil scores. Historical versions remain immutable; further correction uses new source and approval. **Internal grade evidence is NOT a published report card**, student/guardian result, download, export or school recipient-release decision. D-060/ADR-046.

Focused DB/authorization/privacy/integrity regression tests and Node structural guards AUTHORED. No cumulative Phase 6–8 PostgreSQL, Prisma, full Node/Vitest, TypeScript, build, strict dependency audit or CI acceptance executed here; acceptance and release remain BLOCKED.

## Phase 8 school-adopted report aggregation semantics and private policy-pinned arithmetic (AUTHORED; NOT VERIFIED)

`feature/phase8-report-aggregation-policy` adds immutable per-school `ReportAggregationRuleRevision`, adopted only by the active exact School Super Admin with chosen `EQUAL_ASSESSMENT_BPS` vs `POOLED_CATEGORY_POINTS` calculation method and integer score rounding `HALF_UP/FLOOR/CEILING`. SQL INSERT rechecks current owner and School under school-row lock, assigns trusted revision/time, rejects identical duplicates; UPDATE/DELETE/TRUNCATE guards preserve policy history. A private owner-only no-store GET/POST and UI require deliberate choices (no defaults), accepting no actor/version or pupil marks. New pure deterministic `simulatePrivateReportComposition` uses pinned aggregation and grading-scale IDs/versions and immutable source packet pupil points with adopted exact category weights: rejects duplicate/missing/corrupt/unreviewed sources, missing positive-weight categories, mismatched adopted weight versions, invalid marks or score range. BigInt normalization and explicit rounding yield private calculation samples, **not official student grades**. Existing frozen source packets and prior results remain unchanged. D-059/ADR-045; RES-REQ-001 partial.

Tests and Node guards AUTHORED; no production release, new official report table, student/guardian API, export or PDF. Cumulative Phase 6–8 PostgreSQL/Prisma/Node/Vitest/typecheck/build/CI and dependency audit remain BLOCKED.

## Phase 8 school-specific versioned report grading scales (AUTHORED; NOT VERIFIED)

`feature/phase8-versioned-report-grade-scales` adds additive `ReportGradeScaleRevision`, explicit school-selected immutable grade-label coverage and rounding semantics (1–20 ordered codes/remarks and contiguous integer 0..10000 bands, decimal places 0/1/2, HALF_UP/FLOOR/CEILING and grade-band classification against unrounded vs displayed score). SQL school row lock validates active same-school School Super Admin, grade JSON structure and coverage, duplicate codes, prior unchanged scale, sets trusted version/timestamp; earlier school policies never rewritten. Owner-only private no-store policy adoption/history GET/POST, school-gated UI/navigation and private deterministic policy simulator; **no automatic default grade scale**. Source packets from PR #71 are not recalculated or altered. No official aggregate grade computation, report-card document, student/guardian result reader, School Super Admin recipient-release event or download/export. D-058/ADR-044; RES-REQ-001 partial.

Integration Vitest, pure unit tests and Node guards AUTHORED, NOT validated in PostgreSQL or full CI. Cumulative Phase 6–8 migration, dependency audit and acceptance blockers remain; publication remains DISABLED.

## Phase 8 immutable private report-card source packets (AUTHORED; NOT VERIFIED)

`feature/phase8-private-report-card-source-packets` adds additive `ResultReportCardSourcePacket` with one immutable packet per already independently reviewed and **APPROVED_AWAITING_RELEASE** School Super Admin decision. SQL rebuilds current school-row-locked publication readiness, binds current owner, latest source/adopted grading policy, school/class/subject/session/term and derives sorted allowlisted per-student CBT and independently approved written mark evidence plus adopted grading weight version directly from previously frozen source. Immutable UPDATE/DELETE/TRUNCATE protection and uniqueness preserve all historic packets. Later corrected source/policy requires a new teacher snapshot, HM/Principal review and final owner decision. Private no-store exact-school-owner GET/POST (only finalDecisionId/reason accepted) and school-gated workspace return **metadata only**, never stored `studentSourceCards`. No official percentage, band, pass mark, report document, download, school result release, parent/student visibility, automatic publication, or assumed school-specific grading thresholds. D-057/ADR-043.

Migration `20261013130000_phase8_private_report_card_source_packets`, schema/services/API/workspace and authenticated Node/Vitest/SQL tests have been AUTHORED, not PostgreSQL-runtime-verified. Full cumulative Phase 6–8 database, static, build, CI and dependency security audit gates are outstanding; exit BLOCKED.

## Phase 8 immutable final School Super Admin decision audit (AUTHORED; NOT VERIFIED)

`feature/phase8-immutable-final-publication-decision` adds additive `ResultFinalPublicationDecision` (migration `20261013120000_phase8_final_publication_decision`), a separate final School Super Admin authorizing event **APPROVED_AWAITING_RELEASE** referencing exact immutable academically APPROVED evidence. Before INSERT, SQL calls the locked full final publication readiness predicate, rejects revoked school/owner/teacher/academic reviewer grant or changed policy/pupil sources, assigns exact source academic context, adoption ID, evidence revision, per-context ordinal and trusted timestamp, rejects duplicate/superseded evidence and guards UPDATE/DELETE/TRUNCATE. A current exact active same-school `SCHOOL_SUPER_ADMIN` may POST only evidenceId + reason or GET bounded metadata-only immutable history; private no-store route and owner-only UI included. Neither stores pupil marks nor adds any report card, student/guardian access, release, export, download or official grade computation. Later correction requires new teacher snapshot, independent HM/Principal approval and new owner decision. D-056/ADR-042.

New SQL/Prisma, Node structural guards and synthetic authenticated approval/denial/second-version/revocation/privacy/immutable-history integration tests AUTHORED but not executed. GitHub-source consistency inspection only. Prior cumulative Phase 6–8 migrations, PostgreSQL, Prisma, full Node/Vitest, format/lint/typecheck/build/browser and strict dependency audit remain BLOCKED; GitHub Actions failures lack usable logs. Final public report-card release and student/guardian visibility stay DISABLED.

## Phase 8 SQL-only final publication readiness invariant (AUTHORED; NOT VERIFIED)

`feature/phase8-final-publication-readiness-guard` adds an additive **database-only** function `assert_result_publication_readiness` intended for the separate, future School Super Admin final publication transaction. With an active School lock it validates the exact active same-school School Super Admin membership/user identity, original active teacher assignment/class/section/session/term/subject, current distinct independently APPROVED PRIMARY HM/SECONDARY Principal reviewer and verified exact SECTION grant, latest frozen evidence revision, latest adopted school grading policy and SQL-rebuilt byte-equivalent student source manifest with per-pupil positive-weight category completeness. Missing, revoked, changed or superseded records fail closed. It returns boolean TRUE only to its direct SQL caller; there is **no user-facing API, official report, publication event, write, grade computation or student/guardian access**. D-055/ADR-041.

The additive migration `20261013110000_phase8_final_publication_readiness`, focused structural guard and synthetic PostgreSQL authenticated-context evidence/revocation/stale-policy tests have been authored but **not executed**. The SQL predicate is never by itself publication authorization; a later immutable final publication write must recheck inside the same SERIALIZABLE and school-locked transaction. Cumulative Phase 6–8 PostgreSQL/Prisma/full Node/Vitest/format/lint/types/build, dependency audit and GitHub CI remain UNVERIFIED/BLOCKED.

## Phase 8 owner-only academic-approved publication preflight (AUTHORED; NOT VERIFIED)

`feature/phase8-owner-publication-preflight` adds a private, bounded, metadata-only **GET** and School Super Admin screen for the latest independently academic-APPROVED result source snapshots. Both application membership and final SQL read reverify the active exact school owner; SQL further requires live original teacher/assignment, session/term/class/section/subject, independently APPROVED correct-stage current reviewer with verified exact SECTION grant, latest evidence revision, latest adopted grading policy, unchanged recomputed sourceManifest and per-pupil mandatory category evidence. Only class/subject/period names/IDs, evidence revision, count, adoption ID and review timestamp are exposed. No sourceManifest or student identifiers/marks leave SQL. Revocation, corrected marks, new policy adoption or a later revision remove an item. No POST, school publication, report-card grade, release event, export, student/parent endpoint or visibility is provided. D-054/ADR-040.

Structural Node guard and synthetic authenticated role/tenant/revocation/policy-drift/candidate-selection tests AUTHORED, NOT EXECUTED. No migration in this slice (depends on still-unexecuted cumulative Phase 8 result migration). CI remains failed/unresolved; local PostgreSQL, Prisma, full Node/Vitest, lint/format/types/build, `npm audit --audit-level=high` and release gates remain BLOCKED. This read is **not** permission or durable proof to publish; any future publication mutation must reverify everything transactionally.

## Phase 8 result-evidence integrity hardening (AUTHORED; UNEXECUTED, 2026-10-13)

On draft PR #67, the original Phase 8 SQL-wide QUIZ/TEST/EXAM coverage guard was found insufficient: the class could collectively contain every required grading category while individual pupils lacked one or more positively weighted categories. The still-unapplied `20261013100000_phase8_result_sheet_evidence_review` migration now enforces mandatory weighted category coverage **for every enrolled pupil** at both frozen teacher preparation and independent academic approval. Node guard plus synthetic PostgreSQL negative/positive tests have been **authored, not executed**. The academic integration scenario now also exercises reviewer verified SECTION grant revocation and stale-policy RETURNED → fresh evidence revision. No school-wide fallback marks, publication, or student/guardian result visibility.

Connected GitHub file commits succeeded. Local repository clone unavailable in this environment; no PostgreSQL, Prisma, Node/Vitest, audit, or CI-equivalent execution. A prior GitHub Actions run `38367505489` reported failure without available step logs; root cause unconfirmed. Historical migration is recorded as not applied; any real database that already applied it requires a separate forward migration rather than replacement. Milestone acceptance **BLOCKED**.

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

## Phase 8 cumulative verification before result recipient release (2026-10-13)

The next roadmap work is verification/remediation of the existing Phase 6–8 draft chain, not enabling another report recipient endpoint. A source-level defect in the private SQL composer was identified: missing/null frozen-pupil status could bypass a SQL `<>` condition under three-valued logic. A **new, forward-only** migration `20261013170000_phase8_private_composition_source_status_hardening` replaces only that condition with `IS DISTINCT FROM`; the older applied-or-unapplied migration is untouched. Authored regression cases expect missing, JSON-null, empty and altered statuses to fail closed. This has **10/10 GitHub-source diff checks**, no PostgreSQL execution. CI currently fails before any retrievable job steps; job logs 404, annotations inaccessible and failure cause unconfirmed. See `docs/quality/PHASE8_CUMULATIVE_VERIFICATION_BLOCKERS_20261013.md`. Do not start School Super Admin recipient publication or student/guardian grade visibility until cumulative database, Node/Vitest, dependency security audit and CI gates pass.

## Phase 8 merge integration SQL repair (2026-11-05; NOT ACCEPTED)

After the existing 47 migration checksums, production build, static checks and
strict audits passed locally, focused integration exposed an unquoted SQL
`grant` alias in the academic reviewer queue and an undersized
`ReportGradeScaleRevision.bandBasis` column for `DISPLAY_ROUNDED_BPS`.
A forward-only migration 48 and parser-safe reviewer-scope alias are authored
for local verification. Passing source checks alone is not acceptance; focused
Vitest, cumulative integration, fresh bootstrap and authenticated privacy
checks are still required. No recipient result release is authorized.

## Phase 10–11 notification acceptance checkpoint — 13 November 2026

- **Phase and milestone:** Phase 10 P10-07 source-specific notification
  acceptance and P10-08 current-source cumulative local verification; Phase 11
  DEL-REQ-001 status reconciliation.
- **Requirement IDs addressed:** AUD-REQ-001; learning/access evidence for
  LIB-REQ-001; enrollment-lifecycle subset evidence for ADM-REQ-001 and
  ATT-REQ-001; payment-decision notification evidence for FEE-REQ-001; current
  status reconciliation for DEL-REQ-001. None is newly marked complete.
- **Files and modules changed:** `scripts/verify-phase10-learning-browser.mjs`
  now waits for the authenticated pupil page's pending requests to settle
  before the owner ends that enrollment. The existing
  `assignments.integration.test.ts` review-notification test drains earlier
  queue work before its target event, uses bounded sequential processing, and
  has an appropriate longer timeout; notification/privacy assertions were not
  weakened. Evidence, traceability and roadmap files are listed below.
- **Database migrations:** None.
- **Authorization implications:** No runtime authorization or recipient
  contract changed. Browser evidence exercises the existing authorized
  enrollment-withdrawal route. Learning review remains restricted to the exact
  linked student with current enrollment; payment decisions remain restricted
  to the exact active submitter. No D-064 audience was enabled.
- **Tests added or updated:** Updated learning review integration-test queue
  isolation and the enrollment-revocation browser precondition. Focused
  learning fixture/source tests passed 2/2; authenticated learning browser
  passed 9/9 at `64eb68ea662b4f096328f3205b2db65000b68e25`. The independent
  PaymentVerificationDecision browser passed 4/4 at
  `86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`, with its source integration
  test 1/1.
- **Tests executed and actual results:** On a fresh nonce-attested,
  mountless-tmpfs PostgreSQL 17 database bound to loopback, all 89/89 migration
  checksums passed; Node regression guards passed 207/207; Vitest passed
  529 tests with 1 skipped (530 total; 58 files passed, 1 skipped). Prettier,
  ESLint, TypeScript, production build and `npm audit --audit-level=high`
  passed, with 0 vulnerabilities. Runner/database/application/profile cleanup
  passed and port 5434 was released.
- **Build, lint and type-check:** Production build, ESLint, TypeScript and
  formatting all passed at the current code source.
- **Security and tenant isolation:** Tests use synthetic accounts and
  disposable local data. Exact-source recipient predicates, current
  enrollment/account-link checks, suppression, generic notification content,
  private no-store behavior and tenant exclusions remain enforced. No external
  notification/payment provider, shared/production data, GitHub Actions,
  deployment or merge was used. D-063 protected history remains
  non-purgeable.
- **Known limitations:** Browser evidence does not establish genuine persisted
  BFCache restoration because the private no-store response remains protected.
  Membership/ScopeGrant, operational lifecycle and Phase 11 trash notification
  audiences remain pending under D-064. Phase 11 production retention
  scheduling/monitoring/restart operations remain unverified. `npm ci` and the
  `verify:local` wrapper were not run because manifests were unchanged; the
  recorded gates were run sequentially as individual local commands.
- **Deviations from documentation:** Historical acceptance gaps and failed
  attempts were preserved and superseded only by exact successful current
  evidence. No requirement or acceptance criterion was redefined.
- **Documentation files updated:** `docs/quality/PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md`,
  `docs/quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md`,
  `docs/quality/PHASE10_11_ACCEPTANCE_GAPS_20261112.md`,
  `docs/requirements/REQUIREMENTS_TRACEABILITY_MATRIX.md`,
  `docs/roadmap/CURRENT_STATUS.md`,
  `docs/roadmap/MILESTONE_CHECKLIST.md`, and
  `docs/roadmap/IMPLEMENTATION_ROADMAP.md`.
- **Remaining tasks:** Reconcile remaining supported Phase 10 source/browser
  requirements; leave unsupported D-064 recipient contracts pending; keep the
  BFCache limitation explicit; complete Phase 11 operational retention
  verification without a speculative production schedule; finish independent
  P10-08 and DEL-REQ-001 acceptance.
- **Exit-gate result:** **BLOCKED** for complete Phase 10/11 acceptance.
  Learning/payment source-specific slices and the current-source cumulative
  local test/build/audit gates passed, but both phases remain partial and
  neither is merge-ready.

## Phase 10 LearningSubmissionRevision checkpoint — 13 November 2026

- **Phase and milestone:** Phase 10 P10-07 `LearningSubmissionRevision`
  source-recipient acceptance; focused P10-08 regression and browser gate.
- **Requirement IDs addressed:** AUD-REQ-001 and LIB-REQ-001 evidence only;
  neither requirement is newly complete.
- **Files and modules changed:** `scripts/verify-phase10-learning-browser.mjs`,
  `scripts/verify-phase10-learning-browser.sh`,
  `src/modules/learning-assignments/assignments.integration.test.ts`, and
  acceptance, traceability and roadmap documentation. No notification runtime
  code changed.
- **Database migrations:** None; all existing 89 migrations were deployed to
  the fresh test database and exact checksums verified.
- **Authorization implications:** No recipient policy changed. The current
  source predicate continues to authorize only the exact active task author
  while the pupil account link/enrollment and latest unreviewed submission
  remain valid. D-064 audiences remain pending; D-063 protected history
  remains non-purgeable.
- **Tests added:** Focused integration acceptance of actual
  `LearningSubmissionRevision` event delivery, exact teacher membership,
  other-account exclusions, generic content, replay/read idempotency,
  enrollment/link revocation predicates, and suppression after teacher review.
  Added authenticated browser scenario `P10-TASK-BR-10`; worker invocations
  are sequential to avoid the known concurrent-drain conflict while still
  exercising replay/deduplication.
- **Tests executed and actual results:** At code source
  `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`, fresh nonce-attested,
  loopback-only, mountless-tmpfs PostgreSQL 17 passed all 89/89 migration
  checksums; selected fixture/integration tests passed 3/3 with 22 unrelated
  cases filtered; authenticated Chrome/axe browser passed 10/10; the Node
  regression guard suite passed 207/207; dependency audit found 0
  vulnerabilities. The runner exited 0 after cleanup.
- **Build, lint and type-check:** Prisma generation and production build passed
  in the guarded runner; `npm run format:check`, `npm run lint`,
  `npm run typecheck`, shell/JavaScript syntax and diff checks passed.
- **Security and tenant-isolation considerations:** Synthetic accounts only;
  private/no-store inbox, generic payload, exact recipient and destination
  authorization, foreign-school exclusion and post-review suppression checked.
  No shared/production data, external notifications, GitHub Actions, merge or
  deployment. Database container, application, fixture and Chrome profile
  were removed; ports 5434 and 3001 were free.
- **Known limitations:** Full Vitest and official `verify:local` wrapper were
  not run; 22 tests were filtered from the focused selection. Prior 529/1
  cumulative evidence remains at `64eb68e`, not this candidate source. Genuine
  persisted BFCache remains unverified under private `no-store`; the historical
  enrollment-withdrawal HTTP 500 remains an unresolved separate diagnostic.
- **Deviations from documentation:** The supplied worker replay calls were
  changed from concurrent to sequential because existing history records a
  concurrent outbox conflict; this preserves two actual replays without
  relaxing assertions.
- **Documentation files updated:** `docs/quality/PHASE10_SUBMISSION_REVISION_ACCEPTANCE_CANDIDATE_20261113.md`,
  `docs/quality/PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md`,
  `docs/quality/PHASE10_11_ACCEPTANCE_GAPS_20261112.md`,
  `docs/quality/PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md`,
  `docs/requirements/REQUIREMENTS_TRACEABILITY_MATRIX.md`,
  `docs/roadmap/CURRENT_STATUS.md`,
  `docs/roadmap/MILESTONE_CHECKLIST.md`, and
  `docs/roadmap/IMPLEMENTATION_ROADMAP.md`.
- **Remaining tasks:** Reconcile remaining supported Phase 10 source/browser
  acceptance and whole-phase P10-08; leave D-064 audiences pending; preserve
  BFCache limitation; complete Phase 11 production retention operations
  without an arbitrary schedule.
- **Exit-gate result:** **PASS** for this source-specific submission-revision
  slice; **BLOCKED** for whole Phase 10/11 acceptance and merge readiness.

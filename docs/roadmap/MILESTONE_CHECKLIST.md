# Milestone Checklist

## MVP Deployment — status 4 December 2026

**Status: BLOCKED / NOT DEPLOYED.** The current canonical baseline is `f142a68657731a5ee51f60524858f52161793fc8`. No application URL, UAT service, database, storage, or test accounts exist on Wilson. GitHub Actions did not run and is not required for this milestone.

- [ ] Approve Wilson-local, private-network, or public HTTPS access scope.
- [ ] Separately authorize any domain, DNS, proxy changes, or externally exposed service.
- [ ] Approve the initial Platform Super Admin identity and a secure password/recovery process; do not broaden the development seed or use direct SQL.
- [ ] Implement/approve a supported, auditable first-admin bootstrap and role-account provisioning path.
- [ ] Select UAT modules and exact feature-flag allowlist; keep unapproved workflows disabled.
- [ ] Provision a project-owned PostgreSQL 17 UAT database with loopback-only binding and independent target attestation.
- [ ] Configure production-mode application secrets outside Git; keep test-only variables unset.
- [ ] Apply and verify Prisma migrations on the dedicated UAT database; do not reuse existing Wilson databases/containers.
- [ ] Create private project-owned file storage only for approved synthetic upload cases.
- [ ] Configure automatic app restart, structured logs, basic process/health checks, and an operator-owned smoke-test runbook.
- [ ] Provision synthetic school data and distinct test identities for every selected role using supported application workflows.
- [ ] Run authenticated role, tenant-isolation, mobile/usability, database migration, storage, worker, and health smoke checks.
- [ ] Record the actual deployment URL/access boundary, source SHA, build identity, migration status, service status, and UAT outcome.

Production backup ownership, retention, encryption/key custody, RPO/RTO, authorized disaster-recovery exercises, production scheduling, durable monitoring, and alert routing remain **deferred and incomplete**, not passed.

## Controlled Phase 10–11 integration — status through 16 November 2026

- [x] Local Phase 11 CLI process-termination recovery passed on 16 November
      2026 in the `integration/phase10-11-d064` worktree based on `02ac6f5`:
      focused test 1/1, lifecycle integration 15/15, 89/89 migration
      checksums, nonce attestation, synthetic seed, format/lint/typecheck and
      diff checks. The test accepts only a complete transaction outcome and
      verifies authenticated retry converges to one transition. This is not
      production scheduler/restart or monitoring acceptance; DEL-REQ-001
      remains partial.

- [x] Retention CLI transaction-failure/retry acceptance passed at
      `dd81156ba921aff4e5580520fdaa66099a8f7873`: focused test 1/1, lifecycle
      integration 14/14, 221/221 Node guards, 532 passed/1 skipped Vitest,
      89 exact migration checksums, formatting, ESLint, TypeScript, production
      build and dependency audit (0 vulnerabilities). A forced synthetic
      outbox failure rolled back without changing state/event/outbox; an
      independently authenticated new process retried once and replay was
      idempotent. The disposable DB was removed and port 5434 released. This
      is not process-crash or production restart evidence; DEL-REQ-001 remains
      partial. See
      [failure/retry record](../quality/PHASE11_RETENTION_CLI_FAILURE_RETRY_CANDIDATE_20261114.md).

- [x] Authenticated retention CLI acceptance passed at
      `98507e69e448ceb0905acfb88d3be96f60787973`: focused CLI test 1/1,
      lifecycle integration 13/13, 221/221 Node guards, 531 passed/1 skipped
      Vitest, exact 89 migration checksums, formatting, ESLint, TypeScript,
      production build and dependency audit (0 vulnerabilities); the disposable
      database was removed and port 5434 released. DEL-REQ-001 remains partial
      because production scheduling/monitoring/recovery are not verified. See
      [CLI acceptance record](../quality/PHASE11_RETENTION_OPERATOR_CLI_E2E_CANDIDATE_20261113.md).

- [x] Phase 11 local retention telemetry passed 14/14 focused Node tests at
      `e2925ee2f9b810fa2a3652e19451f7cb726faa98`; Node guards 221/221,
      lifecycle integration 12/12, 89 exact migration checksums, and cumulative
      Vitest 530 passed/1 skipped. Formatting, lint, typecheck, production
      build, dependency audit and disposable database cleanup passed. This is
      local structured command output only, not production monitoring or a
      scheduler. See
      [candidate checkpoint](../quality/PHASE11_RETENTION_TELEMETRY_CANDIDATE_20261113.md).

- [x] `LearningSubmissionRevision` task-author-only browser acceptance passed
      10/10 at `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`; focused disposable
      database integration/fixture selection passed 3/3 (22 unrelated tests
      filtered), with 89 exact migration checksums, production build and
      complete runner cleanup. See
      [candidate checkpoint](../quality/PHASE10_SUBMISSION_REVISION_ACCEPTANCE_CANDIDATE_20261113.md).

- [x] Created an isolated integration branch from Phase 10; Phase 11 reconciled
      without merging either feature branch into `main`.
- [x] Preserved both Phase 10 capabilities and Phase 11 lifecycle APIs/schema;
      integrated migration inventory is 89 (87 + 2).
- [x] Kept lifecycle notifications capture-only under D-064; no audience,
      delivery, actor/subject inference, or external send was added.
- [x] Fresh nonce-attested PostgreSQL 17 bootstrap and all 89 exact integrated
      migration checksums passed.
- [x] Phase 10's 87-to-89 forward upgrade preserved synthetic User, School and
      Membership counts; lifecycle integration passed 12/12 including the
      concurrent restore/custody-removal and D-064 delivery-isolation regressions.
- [x] Integrated format, ESLint and TypeScript passed; authenticated browser
      smoke verified the trash route and fail-closed unaffiliated access.
- [x] Authenticated result-sheet notification browser acceptance passed 6/6
      on Chrome 148.0.7778.96 using a fresh nonce-attested 89-migration database,
      exact checksums and a production build; see the cumulative checkpoint.
- [x] Historical authenticated learning browser passed 8/8 at
      `47808369b17a9b9f1fda1f49a80b58198ea6a5b8`; verified asset-rights
      intersection and same-session enrollment revocation after a positive
      pre-withdrawal baseline, with exact 89 migration checksums and clean
      runner/resource teardown. The later 9/9 run at `64eb68e` is the current
      LearningSubmissionReview and enrollment/asset-rights acceptance record.
- [x] Integrated Phase 11 source at
      `839744e55df1c381de9821e7302eb16ab5cd8ed1` passed 89 migration checksums,
      lifecycle integration 12/12, production build and authenticated browser
      7/7, including exact retention boundaries and holds.
- [x] Phase 11 lifecycle integration rerun at
      `eb09316d59d4c6f3b9d3181966bfd67929fb17d8` passed 12/12 on a fresh
      nonce-attested 89-migration database; no Phase 11 runtime code changed.
- [x] Resolved the earlier learning-browser teardown failure and transient
      port-3001 block with the clean 9/9 learning run at
      `64eb68ea662b4f096328f3205b2db65000b68e25`; unrelated port 3002 process
      was not modified.
- [x] Fresh Phase 10 notice browser passed 12/12 on Chrome/axe; its supporting
      integration file passed 15/15, all 89 migration checksums and production
      build passed. Chromium did not persist the private `no-store` page, so the
      genuine BFCache gate remains explicitly open.
- [x] Current integrated class-announcement browser passed 6/6 and
      catalog/approved-asset browser passed 7/7 at
      `e599b2d512dbd805e01ae6df73d6348bffa7360e`, with fresh nonce-attested
      PostgreSQL 17, 89 exact migration checksums, production build and
      successful resource teardown.
- [x] Authenticated teacher-assignment notification browser passed 6/6 at
      `29f9b8dd9fda46b549b6e03dac8ac935961927b4`; the focused source
      integration and fixture staging tests passed 1/1 each, all 89 fresh
      migration checksums and the production build passed, and the complete
      runner exited 0 after cleanup.
- [x] LearningSubmissionReview and enrollment/asset-rights browser acceptance
      passed 9/9 at `64eb68ea662b4f096328f3205b2db65000b68e25`; selected
      learning fixture/source integration tests passed 2/2, all 89 fresh
      migration checksums and the production build passed, and the complete
      runner exited 0 after database, app, fixture and Chrome-profile cleanup.
- [x] PaymentVerificationDecision family browser passed 4/4 at
      `86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`, including exact active
      submitter delivery and financial-content privacy; its source integration
      test passed 1/1. No live settlement/provider was used.
- [x] At `29f9b8dd9fda46b549b6e03dac8ac935961927b4`, Node regression guards
      passed 207/207; formatting, ESLint, TypeScript and dependency audit
      passed, with 0 high-severity dependency vulnerabilities.
- [x] Document the Phase 10 source-event recipient matrix and Phase 11
      retention deployment/operations contract; D-064 audiences and production
      scheduler/monitoring approval remain explicitly open.
- [x] Earlier current-source local gates passed at
      `e599b2d512dbd805e01ae6df73d6348bffa7360e`: 207/207 Node guards,
      527/527 Vitest tests in 58/58 files, fresh PostgreSQL 17 with 89 exact
      migration checksums, formatting, ESLint, TypeScript, production build
      and strict dependency audit (0 vulnerabilities).
- [x] Current-source local cumulative gates passed at
      `64eb68ea662b4f096328f3205b2db65000b68e25`: 207/207 Node guards,
      529 passed/1 skipped Vitest across 58 passed/1 skipped files, fresh
      nonce-attested PostgreSQL 17 with 89 exact checksums, Prettier, ESLint,
      TypeScript, production build and audit with 0 vulnerabilities. Commands
      ran sequentially; `npm ci` and the `verify:local` wrapper were not run
      because dependencies were already present and manifests were unchanged.
- [ ] Remaining supported-source browser/requirements reconciliation for
      P10-07/P10-08; LearningSubmissionReview is verified at 9/9,
      LearningSubmissionRevision at 10/10, and PaymentVerificationDecision at
      4/4 above. The full Vitest suite was not rerun at the revision-test
      source. Keep permission-audit audiences pending under D-064. Persisted
      BFCache restoration remains unverified under private `no-store`;
      whole-phase acceptance remains open.
- [ ] Approve and implement production retention scheduler cadence,
      production restart/retry operations and backlog/failure monitoring before treating
      DEL-REQ-001 as fully accepted. A deployment contract is documented in
      `PHASE11_RETENTION_OPERATIONS_CONTRACT_20261112.md`; locally verified
      telemetry at `e2925ee` remains stdout/stderr only and does not provide
      measured backlog, alerts, an approved schedule, implemented production
      runbook or production evidence.

## Phase 10 permission-change evidence — 9 November 2026

- [x] Actual membership role/status/identity and ScopeGrant changes captured
      immutably with no-op suppression and no actor inference.
- [x] Source envelope/outbox atomicity and injected rollback verified.
- [x] Owner-only school audit projection and account-delete cascade evidence
      verified; school cleanup does not emit orphan events.
- [x] Credential set/change/removal evidence and current-subject delivery
      passed the focused 9/9 auth/security integration suite on a fresh
      nonce-attested 89-migration database at `39e07c670f6f03c081cdc7efe5e8716c452edbec`.
- [x] 207 guards, TypeScript, Prisma generation, exact/fresh 87-migration checks.
- [x] Complete assignment integration: 23 passed; cumulative Vitest: 515 passed
      across 57 files; cumulative Node guards: 207 passed.
- [x] Formatting, ESLint, TypeScript, production build and dependency audit
      passed; audit reported zero vulnerabilities.
- [x] Integrated-browser owner notice, read/unread, student visibility and
      keyboard-focus checks passed.
- [x] Owner approved D-064: uncontracted permission, operational lifecycle and
      Phase 11 lifecycle outboxes remain pending; no recipient is inferred.
- [ ] Complete remaining P10-07 source/audience contracts and broad
      cross-surface P10-08 privacy acceptance; unsupported recipients remain
      pending under D-064.

## Phase 10 security in-app delivery — 8 November 2026

- [x] Separate current-subject account and current-operator platform alert channels.
- [x] Atomic retry/replay, 101-recipient paging, terminal suppression and actual role-lock race.
- [x] Private read/unread/cursor APIs, accessible inbox UI and authenticated CLI.
- [x] 207 guards, 512 tests, 83 exact/fresh migrations and five native Chromium workflows.
- [ ] Remaining school operational and permission/credential-change adapters.
- [ ] Full cumulative source/browser/privacy/load acceptance and integration review.

## Phase 10 authentication evidence — 8 November 2026

- [x] Actual transactional session capture, minimal immutable evidence and outbox.
- [x] Email success/failure and logout intent/outcome hooks; unknown failures have no guessed tenant.
- [x] Fail-closed audit/logout behavior, fixed safe diagnostics and cookie withholding.
- [x] Current own-account/platform-only API/UI with exact scoped pagination.
- [x] 207 guards, 504 Vitest tests, 82 exact/fresh migrations and four native Chromium workflows.
- [ ] Security notification delivery and remaining permission/credential-change adapters.
- [ ] Remaining operational notifications and cumulative P10-08 acceptance/review.

## Phase 10 subscription boundaries — 8 November 2026

- [x] Bounded database-clock expiry observation, uniqueness and concurrent workers.
- [x] Transactional immutable source/outbox capture and platform-only evidence API.
- [x] Suspended-school isolation and immediate platform-role revocation.
- [x] Independently verified fresh 79-migration bootstrap and exact checksums.
- [ ] School operational notification reader/delivery and authenticated UI acceptance.
- [ ] Permission/authentication security coverage and remaining P10-08 gates.

## Phase 10 module recovery — 8 November 2026

- [x] Five injected failures after insert roll back delivery and cursor atomically.
- [x] Cooldown, dead-letter, reasoned concurrent replay and immutable attempts.
- [x] 101 eligible recipients, committed page recovery and no duplicate delivery.
- [x] Forward membership insertion performance fix preserves revocation tests.
- [x] Independent fresh 78-migration bootstrap and exact checksums.
- [ ] Remaining operational/security adapters and cumulative acceptance.

## Phase 10 academic source adapters — 8 November 2026

- [x] Seven exact attendance/correction/lesson/result-review recipient contracts.
- [x] Transactional correction capture; 38 source tables / 18 recipient contracts.
- [x] 207 guards, 493 Vitest tests, 77 exact checksums and independent fresh bootstrap.
- [x] Lint, TypeScript, formatting and production build.
- [ ] Remaining lifecycle/subscription/permission/authentication source contracts.
- [ ] Complete cumulative P10-08 browser, worker recovery/load and release review.

## Phase 10 family-source notifications — 8 November 2026

- [x] Six report/acknowledgment/financial contracts with source-owned visibility.
- [x] Separate channel regions in private staff/pupil/guardian inbox.
- [x] Actual recipient-revocation/delivery blocking test and forward SQL hardening.
- [x] 207 guards, 492 Vitest tests, exact/fresh 76 migrations and three family Chromium workflows.
- [ ] Remaining attendance/lesson/result-review/lifecycle/security source contracts.
- [ ] Complete P10-08 retries/recovery/load/browser/privacy/integration review.

## Phase 10 initial source adapters — 8 November 2026

- [x] Minimal transactional event/outbox capture from 36 registered school ledgers.
- [x] Five explicit learning/resource current-recipient contracts and private inbox.
- [x] Atomic rollback, concurrent delivery/deduplication and terminal revocation tests.
- [x] Fresh 75-migration bootstrap; 207 guards and 490 Vitest tests pass.
- [x] Seven authenticated learning/module/audit Chromium workflows pass.
- [ ] Remaining attendance/lesson/result/report/fee/operational/security adapters.
- [ ] Module failure/replay/paging/load/recovery and full P10-08 acceptance.

## Phase 10 audit inspection — 8 November 2026

- [x] Owner-only private registered-ledger metadata inspection.
- [x] Actual role revocation, tenant denial and >100-row cursor tests.
- [x] Authenticated audit UI accessibility and cross-tab sign-out acceptance.
- [ ] Remaining P10-07 source-event adapters, authentication and permission audit.
- [ ] Full P10-08 cumulative acceptance and integration review.

## Phase 10 learning checkpoint — 8 November 2026

- [x] P10-06 policy/task/approved-image-reference/submission implementation.
- [x] Eleven authenticated PostgreSQL tests and five native Chromium workflows.
- [x] Fresh 73-migration bootstrap, preserving applied SQL with a forward correction.
- [ ] Terminal learning revocation, delayed-response/sign-out/printing expansion.
- [ ] P10-07 existing domain adapters and scoped audit inspection.
- [ ] P10-08 cumulative acceptance and integration review.

See the [checkpoint](../quality/PHASE10_LEARNING_CHECKPOINT_20261108.md).

## Phase 10 catalog/asset checkpoint — 8 November 2026

- [x] P10-04/05 local catalog/raster implementation and seven browser checks.
- [x] Typed staff/pupil scope, independent rights, expiry, post-I/O revocation and integrity tests.
- [x] Fresh 71-migration bootstrap and exact checksums.
- [ ] P10-06 learning assignments/submissions.
- [ ] P10-07 existing-module adapters/scoped audit inspection.
- [ ] Full P10-08 integration/stress/operational acceptance and review.

This is local evidence, not whole-phase or production acceptance.

## Phase 10 implementation checkpoint — 7 November 2026

- [x] P10-01/02 official-notice and in-app workflow: actual local browser evidence.
- [x] P10-03 separate class author/review/release/withdraw and class inbox implementation.
- [x] Six class-browser workflows and tenant/guardian denials executed.
- [ ] Complete class stress/revocation/printing browser expansion under P10-08.
- [ ] P10-04/05 catalog, rights, quarantine/inspection and authorized assets.
- [ ] P10-06 learning assignments and permitted submissions.
- [ ] P10-07 existing-domain adapters and scoped audit inspection.
- [ ] P10-08 cumulative acceptance, integration review and whole-phase acceptance.

Evidence: [checkpoint](../quality/PHASE10_NOTICES_CLASS_ACCEPTANCE_20261107.md).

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

## Phase 9 manual-accounting acceptance — 6 November 2026

**FEE-REQ-001: implemented and locally accepted for development PR integration.**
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
GitHub PR integration remains pending API access; main is still accepted Phase 8
`83676cf9dcae2d416df991956e3dfa411b8ac6a0`, with no Phase 9 merge SHA.
See [current acceptance and limitations](../quality/PHASE9_CLOUD_ACCEPTANCE_20261106.md).
This current entry supersedes the historical authored/unverified Phase 9 notes below.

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

- [x] Teacher preparation and source reconciliation, including a real DB roster race.
- [x] Independent verified-section academic review and school owner approval.
- [x] Explicit adopted grading/aggregation policy and immutable source/composition.
- [x] Separate recipient publication and terminal audited withdrawal.
- [x] All four visibility choices and current verified student/guardian access.
- [x] Explicit version-bound acknowledgment; prior versions cannot unlock new reports.
- [x] Membership, identity, guardian, enrollment, school and release revocation tests.
- [x] Grading, printed output, role/tenant, lifecycle, delayed sign-out, keyboard and automated WCAG acceptance.
- [x] Full local regression, static/build, checksum and dependency audit gates.
- [ ] Complete remote PR/main integration after GitHub API network access applies.

## Phase 8 privately composed official-result evidence — [ ] AUTHORED / BLOCKED

- [x] Append-only exact-school private `PrivateOfficialReportComposition`, with composite FK references to frozen packet, final owner approval and pinned adopted aggregation/grade scale.
- [x] SQL row-locked reauthorization reuses full current review and source readiness; verify exact current adopted policy IDs, immutable weights and per-pupil source completeness.
- [x] Database derives category scores, raw/displayed percentages and grade bands according to explicitly chosen adopted formula/rounding, no browser-supplied marks or grade fallback.
- [x] Only one immutable composition per frozen source packet, preserving previous history for later independently reviewed revision/correction.
- [x] Same-school current School Super Admin private no-store POST and metadata-only GET; no student-level grades, report files or release routes.
- [x] Authored integration SQL parity/tenant/role/stale-packet/immutable mutation/privacy tests and Node guard without removing previous gates.
- [ ] Run disposable PostgreSQL + Prisma schema/migration/SQL mathematical parity, concurrent revocation and rollback, Node/Vitest, lint/types/build, browser, strict audit and CI acceptance.
- [ ] Define controlled **recipient release** and school visibility policy, verify student/guardian relationships, safe immutable amendments and official report-card export. Keep public result release DISABLED.

## Phase 8 adopted aggregation and private report composition mathematics — [ ] AUTHORED, BLOCKED

- [x] Owner-adopted, append-only, explicit per-school assessment-category aggregation semantics and integer precision, without fallback method.
- [x] School-row-locked SQL owner authorization, duplicate exclusion, trusted version/timestamp, UPDATE/DELETE/TRUNCATE audit immutability.
- [x] Private metadata GET and policy POST with strict validated inputs, no-store, same-school owner check and owner-only workspace/navigation.
- [x] Private pure composition using explicit source packet, frozen adopted category weights and pinned aggregation/grade-scale revisions; rejects missing category, mismatched grades and corrupt marks; never publishes.
- [x] Authored synthetic role/tenant/replay/immutable policy integration, pure arithmetic edge/unit tests and structural guard, added without reducing earlier suites.
- [ ] Execute cumulative isolated PostgreSQL/Prisma, full Node/Vitest, format/lint/types/Next build, security audit and CI.
- [ ] Next: SQL-revalidated immutable per-student official composition artifact pinning source packet + exact policy revisions, followed separately by authenticated audited recipient release and versioned correction/visibility safeguards.

## Phase 8 adopted report grading-scale rules — [ ] AUTHORED, BLOCKED

- [x] Immutable active School Super Admin grade-scale adoption, no school-wide hard-coded default.
- [x] SQL checks complete ascending 0–10000 integer basis-point coverage; strictly non-overlapping bands and unique labels, selected rounding mode, decimal precision and band classification basis.
- [x] Preserve successive per-school revisions, audit actor/reason/trusted timestamp; prevent UPDATE, DELETE and TRUNCATE.
- [x] Private no-store owner-only API, page, navigation and private deterministic score/label simulation; no official report calculation or release.
- [x] Authored malformed rule, duplicate, role, cross-tenant, history, immutability and unchanged-packet tests and registered new Node guard without removing gates.
- [ ] Execute cumulative disposable PostgreSQL, Prisma, Node/Vitest, format/lint/typecheck/build/security audit and CI-equivalent tests and repair failures.
- [ ] Implement explicit adopted formula/band version binding, frozen official report composition, independent release and configured guardian/student visibility; official publication DISABLED.

## Phase 8 immutable private report-card source foundation — [ ] AUTHORED, BLOCKED

- [x] Additive, server-built one-per-final-decision private pupil source snapshot with exact school/academic/policy/evidence version.
- [x] PostgreSQL reruns locked final owner readiness; binds current owner and valid latest independent academic approval and marks before accepting preparation.
- [x] Allowlist stored pupil/source marks and adopted QUIZ/TEST/EXAM weights; explicitly **do not** invent final grades, thresholds, rounding or visibility settings.
- [x] Immutable, duplicate-proof packet history; private same-school School Super Admin GET/POST returns only bounded non-pupil metadata and prevents forged source inputs.
- [x] Authored tests covering roles, tenant isolation, duplicate/revision change, tampering, no pupil data leakage and fresh owner approval requirement; registered structural guard.
- [ ] Run cumulative disposable PostgreSQL migrations, authenticated Vitest, Node guards, Prisma, formatting, lint, typecheck, build, security audit and CI-equivalent.
- [ ] Implement adopted grade-scale/rubric, frozen official report-card calculation/presentation, independently audited release and student/guardian relationship visibility. No official report is yet released.

## Phase 8 final School Super Admin approval audit — [ ] AUTHORED, BLOCKED

- [x] SQL-locked immutable per-evidence `APPROVED_AWAITING_RELEASE` record with exact frozen academic context and versioned per-context ordinal, actor/reason/trusted timestamp.
- [x] Mandatory final readiness rerun, current exact school-owner user+membership and independently verified section review; immutable audit UPDATE/DELETE/TRUNCATE guards.
- [x] School-owner private no-store approval POST (evidence ID + reason only), bounded metadata-only ledger GET, school-gated page and navigation.
- [x] Tests authored for role/tenant denial, duplicate/replayed approval, reviewer revocation, later policy adoption, second independent approval and immutable history.
- [ ] Apply/check migrations on disposable loopback PostgreSQL and execute full unchanged security, tests, quality and audit gates. CI failure cause unresolved.
- [ ] Complete official report-card calculation, explicitly configured visibility, a separately audited _release_ decision, and versioned corrections after verification. No student/guardian result exposure.

## Phase 8 protected final publication readiness predicate — [ ] AUTHORED, BLOCKED

- [x] Reusable additive SQL-only lock-and-recheck helper for future School Super Admin final release transaction.
- [x] Strict current exact active owner/teacher/scope/academic review/latest adopted policy and latest frozen source revision invariants.
- [x] SQL complete recomputed pupil source manifest and per-pupil mandatory weighted category rechecks; no release or result mutation.
- [x] Register Node structural guard and extend synthetic database tests for valid owner, wrong owner, wrong school, superseded evidence, revoked HM grant, and changed adoption.
- [ ] Apply cumulative migrations only to disposable PostgreSQL and run all Node/Vitest/Prisma/static/build/security acceptance gates.
- [ ] Separately implement immutable final School Super Admin publication event and audited visibility controls after verification; publication **DISABLED**.

## Phase 8 School Super Admin publication candidate inspection — [ ] AUTHORED, BLOCKED

- [x] Private owner-only GET for bounded latest independently approved result evidence metadata; repeat active same-school owner and reviewer exact SECTION checks within query.
- [x] Require latest evidence revision, latest explicit adopted grading policy, current exact teacher academic assignment and byte-equal recomputed pupil manifest; per-pupil positive-weight category recheck.
- [x] Read-only School Super Admin screen and school navigation; no pupil/guardian results, official grades, publishing API, export, or mutation.
- [x] Synthetic authenticated role/tenant/revocation/policy-change tests and Node structural guard authored and registered.
- [ ] Run disposable PostgreSQL integration, Node/Vitest, Prisma, static, build, browser and security gates on complete cumulative Phase 6–8 tree; resolve outstanding CI and dependency audit.
- [ ] Implement distinct immutable School Super Admin publication authority in a later, separately verified result release slice; remains DISABLED.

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

## Owner-approved Phase 1–7 development integration — 2026-11-01

- [x] Locally verify candidate application SHA `55dab6cd659d0200a3db86babbc274c9e5e5d8a8`: **37/37 migration checksums, 122/122 Node, 327/327 Vitest, formatting, lint, typecheck, Next build, strict and full npm audit (0 vulnerabilities)**.
- [x] Review target `main...verify/pr97-integrated-pupil-workflow` rather than relying only on stacked PR #98's 51-file diff; exclude Phase 8/9 implementation and production deployment.
- [x] Owner D-051 authorizes a **development integration checkpoint** into `main` using reproducible local acceptance evidence; failing hosted GitHub Actions infrastructure is not a gate. This is not a waiver of any local security/audit failure.
- [ ] Finish genuine 200% Chrome zoom, other Phase 1–7 browser/privacy/accessibility cases, and outstanding full feature requirements (subscriptions, admissions lifecycle and student CBT) with targeted tests.
- [ ] Declare full functional Phase 1–7 acceptance and production readiness **only** after their separately documented criteria have actual evidence. Merging the tested development baseline does not tick this box.

## Phase 3 subscription status visibility — source only, 2026-10-31

- [x] Author platform-only, no-store subscription status and operator
      aggregate pupil/staff usage visibility with no personal records.
- [x] Preserve NOT_TRACKED billing and NOT_ENABLED entitlements.
- [ ] Execute current-SHA DB and browser role/tenant/suspended-school tests.
- [ ] Complete entitlement policy and full Phase 3 acceptance.

## Phase 3 subscription foundation — 2026-10-31 (UNVERIFIED)

- [x] Author additive platform plan and non-overlapping school subscription
      period models, SQL constraints/triggers, platform-only no-store routes,
      independent actor and tenant checks, and tests.
- [x] Update the browser session's migration inventory constant to 37
      while retaining the exact applied checksum audit.
- [ ] In the verified disposable PostgreSQL worktree, apply only the new
      additive migration after exact Docker/URL checks; verify all 37 checksums.
- [ ] Run Prisma generation, new policy/SQL/route integration tests including
      concurrent overlap; all cumulative Node/Vitest, lint, format, typecheck,
      build, strict and full audit. Verify append-only and role guards at the
      precise candidate commit SHA.
- [ ] Verify the newly authored `/platform` console in a production-compiled
      synthetic browser: Platform Super Admin positive access, ordinary school
      role/anonymous denial, private HTML/RSC, form validation, keyboard, print,
      and 200% zoom.
- [ ] Complete subscription lifecycle policy, historical renewal visibility,
      large-campus pagination, entitlement/quota enforcement and operational audit views
      without automatic billing or school activation.
- [ ] Continue other mandatory Phase 1–7 acceptance items; no merge or
      production deployment on this authored-only evidence.

## Phase 1–7 authenticated pupil browser checkpoint — 2026-10-31 (SCOPED; NOT ACCEPTED)

- [x] Confirm exact branch and application commit
      `verify/pr97-integrated-pupil-workflow` /
      `686891dac5887601df401d35acc4b222159bd403`; preserve the existing
      uncommitted documentation and workflow edits.
- [x] Confirm the private configuration exists without displaying it;
      pass protected disposable-target preflight and 36/36 read-only migration
      checksums.
- [x] Execute the synthetic positive pupil workflow and production-browser
      list/detail, wrong-school, unlinked-student and unlinked-parent probes.
- [x] Persist positive student evidence before separately guarded
      `BROWSER_PUPIL_REVOKE=1` revocation.
- [x] Verify same-session API denial and clean fresh-browser post-revocation
      page/API/Flight, Back/Forward, duplicate-tab and print-after-navigation
      results.
- [x] Pass final focused workflow tests (9/9), local guards (108/108),
      configured formatting, ESLint, TypeScript and `git diff --check`.
- [x] Pass protected disposable-target preflight and all 36 exact migration
      checksum comparisons.
- [ ] Resolve the unattributed positive Flight responses with no cache header
      and `s-maxage=31536000`; the captured route is unavailable, so do not
      infer that either response was private lesson data or conclude its cache
      policy is safe.
- [ ] Capture stale snapshot and print behavior in the original already-open
      browser tab after revocation; fresh navigation does not establish erasure
      of prior browser content.
- [ ] Complete remaining BR-01..BR-10 and BR-13 subcases, broader BR-11 and
      BR-12, full BR-14/15 and positive guardian relationship acceptance.
- [ ] Complete all Phase 1–7 exit gates. BR-16 positive guardian access
      remains NOT IMPLEMENTED; do not claim full acceptance.

No migration, production/shared database, reset, deletion, push, deployment,
or GitHub Actions operation occurred. See the
[browser acceptance evidence](../quality/PHASE1_7_BROWSER_SECURITY_ACCEPTANCE.md)
and [local checkpoint](../quality/PHASE1_7_PR97_LOCAL_CHECKPOINT.md).

## Phase 1–7 authenticated-browser attempt — 2026-10-31 (BLOCKED)

- [x] Confirm clean exact checkout `686891dac5887601df401d35acc4b222159bd403`.
- [x] Verify this worktree's PostgreSQL 17 `postgres-test` Docker target:
      healthy, tmpfs-backed, no host bind, loopback-only port 5434.
- [x] Run guarded local preflight; it failed closed before database access
      because required test configuration is absent.
- [ ] Restore private synthetic-only test configuration locally; do not share
      credentials or borrow another worktree's environment.
- [ ] Run migration checksum verification and the production-compiled
      authenticated browser scenarios; capture positive pupil access before
      considering explicit guarded revocation.
- [ ] Complete BR-01..BR-16. BR-16 positive guardian portal remains
      NOT IMPLEMENTED; negative parent access was not tested in this attempt.

No database access, application request, fixture mutation, revocation, browser
status capture or code change occurred. See the
[browser acceptance record](../quality/PHASE1_7_BROWSER_SECURITY_ACCEPTANCE.md)
and [local checkpoint](../quality/PHASE1_7_PR97_LOCAL_CHECKPOINT.md).

## Phase 1–7 minimatch remediation — 2026-10-31 (ISOLATED CANDIDATE)

- [x] Identify the 16 moderate audit entries as one minimatch globparts DoS
      advisory in seven development-only ESLint/TypeScript-ESLint consumers.
- [x] Resolve consumers to patched `minimatch@11.0.3` in isolated branch
      `verify/minimatch-ghsa-20261031`; reviewed dependency-only commit:
      `5ca6f63643fc646db1bd3084138751ef632ffbbe`.
- [x] Pass clean `npm ci`, both audits (zero findings), 106/106 local guards,
      formatting, ESLint, TypeScript, and configured production build.
- [ ] Integrate and revalidate the override on the active Phase 1–7 branch.
- [ ] Run disposable-DB regression/migration checks and automated browser
      security acceptance (private HTML/RSC, history, print, revocation).
- [ ] Complete guardian relationship workflows and full BR-01..BR-16 matrix.

The candidate uses a deliberate semver override because current dependents
declare minimatch 3.x/10.x, while patched 11.0.1+ is outside those ranges.
Compatibility was checked against the lint toolchain and representative glob
patterns; full database-backed regression was unavailable. See the
[dependency advisory assessment](../security/DEPENDENCY_ADVISORY_ASSESSMENT.md).

## Phase 1–7 follow-up verification — 2026-10-30 (PARTIAL; NOT ACCEPTED)

- [x] Record owner-reported linked-pupil Chromium access, lesson list/detail,
      Back/Forward, duplicate tabs, authorized print preview and basic keyboard
      focus/navigation at `d8e80e0`.
- [x] Distinguish the streamed School B not-found UI (document HTTP 200) from
      the private student-lessons API denial (HTTP 404, `private, no-store`).
- [x] Verify an isolated dependency candidate removes the reported Next.js,
      Zod and fast-uri advisories; strict and full npm audits return zero findings.
- [ ] Execute automated browser assertions for private HTML/RSC, browser
      history, duplicate tabs, print and authorized post-revocation denial.
- [ ] Complete positive/revoked guardian relationship acceptance. Guardian
      relationship and portal implementation are currently NOT IMPLEMENTED.
- [ ] Execute final disposable-database integration and exact-commit
      Phase 1–7 exit gates; integrate/review the dependency candidate before
      considering the base branch's dependency blocker resolved.

Evidence and constraints:
[Phase 1–7 local checkpoint](../quality/PHASE1_7_PR97_LOCAL_CHECKPOINT.md);
[dependency assessment](../security/DEPENDENCY_ADVISORY_ASSESSMENT.md).

## PR #97 fixture verification — 2026-10-22

- [x] Execute nine fixture safety tests and synthetic fixture generator.
- [x] Verify 36 exact migration hashes after restoring the empty local tmpfs schema.
- [x] Pass formatting after two local corrections, lint, TypeScript and build.
- [x] Observe production-browser cross-school denial and synthetic teacher
      assignment option removal after authorized revocation.
- [ ] Complete BR-01..BR-16 including populated academic/student workflows,
      section boundaries/revocation, history, print and accessibility.
- [ ] Resolve audit gate and complete integrated review against main.

Scope, limitations and actual command results:
[PR #97 local checkpoint](../quality/PHASE1_7_PR97_LOCAL_CHECKPOINT.md).

## Phase 1–7 local regression success — 2026-10-21

- [x] Exact `5fc40e2`: clean, isolated worktree and
      verified local disposable PostgreSQL 17, 36 migrations.
- [x] `npm test`: **59/59 source guards** and **302/302
      Vitest tests** passed (37/37 files; zero skipped).
- [x] Format, ESLint, TypeScript, production build
      and production-only audit (zero findings) passed.
- [ ] Run the newly authored **read-only migration
      checksum verifier**, including six pure Node unit
      cases and actual comparison against the disposable
      database; no deployment/migration changes.
- [ ] Resolve, safely replace, or obtain an **explicit
      owner-approved scoped and expiring security
      disposition** for the five high development-tooling
      package findings derived from unpatched
      `GHSA-vfj7-8cjw-p6xm`. The unchanged strict
      audit continues failing; neither an exception nor
      a repaired dependency is currently verified.
- [ ] Run authenticated browser/print/privacy/a11y
      checks for exact school, class, section, teacher,
      student/guardian, revocation and history isolation.
- [ ] Complete the final merge review, including
      stacked PR base/head reconciliation and actual
      current-`main` change boundaries. **Do not merge
      into `main` or deploy before release gates
      and distinct owner approval.**

## Phase 1–7 cumulative matrix 2026-10-20 — active blocker

- [x] On exact `fa4eb78`, local format, lint, TypeScript,
      synthetic-target preflight and the six repaired integration
      fixture suites **42/42** passed.
- [x] The complete `npm test` command passed **59/59** source
      guards; Vitest **284 passed, 18 skipped** (37 files:
      **34 passed, three failed**). The 18 skipped cases are NOT
      verified: the remaining three suites stopped in their default
      10-second `beforeAll` fixtures.
- [ ] Verify `fix/phase1-7-remaining-auth-setup-hooks`: six
      synthetic authentication/tenant fixture `beforeAll` hooks
      now have **45-second per-hook** budgets; test assertions,
      global config, app authorization and DB schema are unchanged.
- [ ] Re-run the complete `npm test`, production build,
      `npm audit --audit-level=high`, and
      `npm audit --omit=dev --audit-level=high` on the same
      exact commit, retaining nonzero audit results.
- [ ] Resolve or formally disposition the unpatched
      `braces` security advisory before any merge/release,
      review historical migrations, and complete authenticated
      browser school-role/revocation, student/guardian, privacy,
      printing and accessibility checks.
- [ ] **Do not merge Phase 1–7 to `main` before the complete
      security and release verification exit gates pass.**

## Phase 1–7 full-matrix follow-up — 2026-10-20

- [x] Earlier exact commit `1404636`: 24/24 targeted assessment
      questions and lesson-review integration tests passed, with validated
      local tmpfs PostgreSQL 17, 36 migrated schema revisions.
- [x] Cumulative `npm test` run at `1404636` completed **59/59**
      source guards; Vitest **260 passed, 42 skipped; 6 of 37 suites failed**
      in their 10-second synthetic `beforeAll` fixtures. The 42 skipped
      cases are **not passed evidence**.
- [ ] Locally validate the six isolated, per-hook **45-second** fixture
      budget amendments on `fix/phase1-7-full-suite-fixture-hooks`;
      no test assertion, business rule, or global timeout changed.
- [ ] Rerun the complete `npm test` matrix on the exact new commit
      against the verified disposable PostgreSQL target; capture actual
      pass/fail/skip totals.
- [ ] Rerun `npm run build`, unchanged strict
      `npm audit --audit-level=high`, and
      `npm audit --omit=dev --audit-level=high` with correct exit codes.
- [ ] Complete browser authentication, cross-tenant/revoked student and
      staff privacy, print/a11y, historical migration checksum, and
      release-readiness gates. Audit and release acceptance **BLOCKED**;
      no merge to `main` or deployment.

## Cumulative Phase 1–7 verification checkpoint — 2026-10-19

- [x] Local developer-run Prettier, ESLint, TypeScript, Prisma Client
      generation and Next.js production build on experimental commit
      `2b361ed`; the reported build generated 31 static pages.
- [x] Local source guards `6/6` on `2b361ed`.
- [x] Targeted teacher-assignment/concurrency Vitest `58/58` on earlier
      experimental commit `7c30263` using the verified local disposable
      PostgreSQL 17 tmpfs service. This is NOT proof of complete full-stack
      integration on the later commit.
- [ ] Execute the full `npm test` including attendance correction,
      question-bank and lesson-review authentication fixtures against the
      previously verified disposable database. The narrowly scoped fixture
      `beforeAll` 45-second change is **authored only**, not verified.
- [ ] Resolve or formally disposition the five previously reported
      high-severity dev-tooling package audit entries from `braces`
      without disabling `npm audit --audit-level=high`. Upstream patched
      release not available as of 2026-10-19.
- [ ] Complete role/tenant isolation browser checks, migration checksum
      safety review, and all cumulative release/security exit criteria.
      **Phase 1–7 acceptance BLOCKED; no merge to `main` or deployment.**

## Phase 8 teacher result-source preparation — AUTHORED; ACCEPTANCE PENDING

- [x] Add teacher-only private/no-store source-preparation page and GET route using the existing independently authorized CBT and reviewed-written-mark readers.
- [x] Add fail-closed exact-roster reconciliation and private status/blockers; preserve teacher-only scope and exclude official grading/publication and student/parent result access.
- [x] Add pure readiness, authenticated source-review/role/tenant integration, and Node source-invariant tests; retain all existing guards and assessment integration tests.
- [ ] Run the conflict audit and review the complete integration diff for answer-key, official-grade, publication, guardian, student and cross-tenant exposure.
- [ ] Run the exact-SHA full local CI-equivalent suite on the guarded disposable PostgreSQL 17 tmpfs service; record migrations/checksums, test totals, lint/type/build and both audits.
- [ ] Verify authenticated teacher positive access, wrong-role/cross-school denials, exact academic scope, roster mismatch, assignment revocation and browser privacy after access changes.
- [ ] Complete Phase 8 acceptance and RES-REQ-001 only after all documented workflow stages have actual evidence; this preflight does not approve or publish results.

## Phase 7 returned-original-mark correction remediation — AUTHORED, UNVERIFIED

`feature/phase7-returned-manual-mark-remediation` resolves the returned-proposal dead end in the original manual grade review workflow. A **terminally RETURNED initial manual mark** may now be amended only through a new immutable reasoned `AssessmentManualCorrectionRequest` by its current exact assigned teacher, followed by the same independently verified PRIMARY HEAD_OF_SECTION or SECONDARY PRINCIPAL academic decision. SQL requires the original initial review to exist (APPROVED or RETURNED), the same active original teacher/enrollment/school and mark limits, a changed bounded value, and no already pending correction. It does **not** change or overwrite the original mark or returned decision.

Current teacher correction context shows a returned original's approved value as **not yet approved**; the verified reviewer queue includes its correction request. The approved-only gradebook remains incomplete while returned initial marks or correction requests lack approval; when the first correction is independently APPROVED, its points become the reviewed effective mark even if the immutable initial decision remains RETURNED. New `RETURNED_CORRECTION_PENDING` status makes the interim state explicit. Synthetic returned-first/reviewed-correction flow authored; Node regression guard updated. No official/student result, CBT key or report publication. Actual SQL/Node/Vitest/full CI checks NOT RUN, Phase 6/7 acceptance BLOCKED. D-050/ADR-036.

## Phase 9 — cumulative verification and database target attestation (2026-10-18)

- [x] Audited the existing loopback-only local runner and
      identified the absence of a proof INSIDE the target database;
      TCP forwarding can make a shared database look local.
- [x] Authored Phase 9 stricter wrapper requiring an
      operator-provisioned per-disposable-test-DB secret nonce,
      existing synthetic target controls, all finance write
      gates OFF, sanitized libpq connection parameters and
      read-only psql attestation **before migrations/seed**.
- [x] Authored fake-spawn cases for missing/incorrect nonce,
      untrusted PG overrides, unsafe URL options, wrong DB,
      command ordering and abort-before-npm. Registered
      tests and source guard in existing test/local guard scripts
      without changing GitHub CI or local CI command order.
- [x] Added exact safe runbook and D-P9-008 / ADR-P9-008.
- [x] Isolated V8 static guard: 2/2 structural predicates
      passed against freshly fetched GitHub source files.
- [ ] **NOT EXECUTED:** actual Node test suite,
      physical disposable DB attestation, Prisma schema
      validation/generation, cumulative PostgreSQL migrations,
      authenticated finance integration/races, typecheck,
      build and strict `npm audit --audit-level=high`.
- [ ] Phase 9 FEE-REQ-001 and full security acceptance
      remain BLOCKED; never run on shared/live DB or enable
      live payment writes.

## Phase 9 — bounded applied fee waivers (2026-10-16)

- [x] Authored append-only `FeeWaiverApplication` with
      same-school original debt, WAIVER proposal, independent
      APPROVED decision and actual School Super Admin actor.
      UUID request/key and source-linked unique constraints
      prevent double application; SQL copies exact minor units.
- [x] Authored SQL school-locked
      `sum(all VERIFIED bank-reference claims)+sum(applied waivers)
<= original debt`, including manually reversed allocations.
      Added companion INSERT guards for future VERIFIED reviews
      and manual allocations after an applied waiver.
- [x] Owner-only private no-store GET/POST, strict
      decisionId/UUID/reason and exact retry, distinct default-OFF
      waiver + master finance switches. Non-WAIVER corrections
      remain advisory.
- [x] Extended exact-decimal owner-only internal preview
      with applied waived money, adjusted charge and adjusted
      arithmetic remainder. Original fee and historic verified
      claims remain immutable. No settlement, refund or receipt.
- [x] Authored synthetic actor/tenant/policy/cap/replay and
      future-after-waiver verified-claim guard tests and
      source-invariant predicates.
- [ ] **NOT EXECUTED:** actual cumulative migration against
      confirmed disposable PostgreSQL, Prisma schema validation/
      generation, authenticated Vitest and concurrency/SQL forgery
      tests, TS/lint/format/build, browser/privacy review, strict
      dependency audit and full release gates.
- [ ] Design separately audited effective CORRECTION_PROPOSAL,
      waiver correction/reversal, real settled payments, actual
      refunds, reconciliation and verified receipts.
- [ ] FEE-REQ-001 Phase 9 acceptance remains BLOCKED and
      writes must remain default-OFF on shared/live data.

## Phase 9 — advisory waiver / fee correction governance (2026-10-16)

- [x] Authored immutable tenant-bound FeeAdjustmentProposal and
      FeeAdjustmentDecision with reason, actor, time, original fee and
      independent review (WAIVER/CORRECTION_PROPOSAL; APPROVED/REJECTED).
- [x] Authored school-locked SQL validators for real SCHOOL_ADMIN
      proposer, independent SCHOOL_SUPER_ADMIN reviewer, fee amount
      <= unchanged original, no history mutation, unique request/review.
- [x] Authored strict no-store own-admin proposal queue, owner queue
      and independent decision route. No client actor/money spoofing,
      actual adjustment application, paid status or receipt route.
- [x] Authored synthetic real-session idempotency, denial, direct
      SQL tamper and unchanged-fee/preview tests; source guard registered.
- [x] Added separately default-OFF adjustment-proposal flag.
- [ ] Execute cumulative disposable PostgreSQL migrations,
      Prisma schema validation, actual integration/concurrency tests,
      Node source guards, TS/lint/format/build, browser/privacy review
      and strict dependency-security audit.
- [ ] Design and verify actual accounting-effective adjustments,
      refund and settlement events, reconciliation, receipts and
      verified student/guardian access.
- [ ] FEE-REQ-001 and Phase 9 are NOT ACCEPTED/DEPLOYED.

## Phase 9 — manual allocation correction and reversal review (2026-10-16)

- [x] Authored immutable `ManualAllocationReversalRequest` tied to
      exactly one original manual allocation; current active School Admin
      alone may request whole-amount correction with UUID request key
      and reason; PostgreSQL copies original amount/currency/time.
- [x] Authored separate immutable `ManualAllocationReversalDecision`
      (APPROVED/REJECTED), requiring an independently verified same-school
      School Super Admin, unique terminal decision, school-locked SQL
      repeat authorization and no history mutation.
- [x] Authored scoped private no-store request/list and independent
      decision POST APIs, strict payloads and idempotent exact replay.
      Default-OFF master and new manual reversal write switches retained.
- [x] Updated owner-only internal preview to display gross allocation,
      approved reversals, effective net allocation, non-reusable claims
      and exact decimal remaining without PAID/refund/receipt claims.
- [x] Authored synthetic role/tenant/duplicate/replay/direct database
      forgery tests, approved/rejected state scenarios, nonmutating
      history and preview arithmetic. New source guard added to full
      existing `npm test` / local guard commands.
- [ ] **NOT EXECUTED:** Prisma/schema and migration verification,
      actual disposable PostgreSQL current-role/tenant/lock/concurrency
      tests, Node/Vitest, lint/format/typecheck/build, privacy/browser
      tests and strict dependency audit.
- [ ] Plan separately audited actual settlement, refund/charge
      adjustments/reversals, receipts, provider callbacks and
      child-relationship-scoped finance views. This slice is
      INTERNAL preview-only, not the final financial ledger.
- [ ] Phase 9 FEE-REQ-001 acceptance remains BLOCKED.

## Phase 9 — append-only manually reviewed payment allocations (2026-10-16)

- [x] Authored school-locked `ManualPaymentAllocation` with exact
      obligation/reference/verified-decision chain, SQL-copied money,
      one immutable allocation per evidence/decision, idempotency
      request key, current School Super Admin author and reason.
- [x] Authored owner-only no-store GET with scoped final SQL and
      exact numeric-string charge/reviewed/allocated/unallocated/remaining
      projections. A FULL_MANUAL_ALLOCATION is explicitly NOT paid/settled.
- [x] Authored private default-OFF POST with strict actor/decision/
      replay checking, serialized transactions and no client money input.
- [x] Authored synthetic concurrent duplicate, foreign role, rejected
      review, SQL actor tampering, history mutation, duplicate request,
      default-disabled and preview arithmetic test cases; added Node
      source guard to existing test and local guard scripts.
- [ ] **NOT EXECUTED:** disposable PostgreSQL SQL migrations/
      concurrency/tenant deletion, actual synthetic authenticated Vitest,
      Prisma validation/generate, TypeScript, static lint/format/build,
      browser/privacy checks and strict `npm audit --audit-level=high`.
- [ ] Implement immutable adjustment/reversal/refund ledgers before
      official outstanding balances. Distinguish banking settlement,
      payment provider callbacks, receipts and independent reconciliation
      from human-claimed references and manually allocated previews.
- [ ] Phase 9 full requirements and security exit remains BLOCKED.
      No production payments, receipt issue, parent/student finance views
      or merge/deployment authorized.

## Phase 9 — payment reference evidence and separate manual review (2026-10-16)

- [x] Authored append-only `PaymentEvidence` for one issued school
      obligation; `SUBMITTED` is not verified funds. Unique school
      request and reference-digest keys, amount/currency bounds, explicit
      submitter evidence, immutable history and tenant-composite foreign keys.
- [x] Authored independent `PaymentVerificationDecision`: active
      same-school SCHOOL_SUPER_ADMIN different from submitting SCHOOL_ADMIN,
      one terminal VERIFIED/REJECTED event, explicit bank-funds attestation
      only on verified, same bank reference digest and SQL school-locked
      verified-amount cap. No silent UPDATE or second decision.
- [x] Authored private no-store claim GET/POST and independent review
      POST; role-based per-school school-admin own-only claim projection;
      school-owner bounded queue. No file/provider/status spoofing,
      student/parent read, payment record, receipt or actual settlement.
- [x] Authored synthetic authenticated tests: duplicate idempotency,
      changed request, wrong reference, excess verified amount, spoofed
      actor/tenant, separated reviewer and immutable decisions.
- [x] Added independent default-OFF evidence and review environment
      flags in addition to existing Phase 9 master finance-write switch.
- [ ] **NOT EXECUTED:** PostgreSQL migration and trigger acceptance,
      Prisma validation/generation, database/role/replay/concurrent-approval
      tests, Node/Vitest, lint/typecheck/build, full CI security audit and
      browser/privacy review on a confirmed disposable environment.
- [ ] Implement private file uploads only after malware/type/size,
      secure tenant storage and scoped retrieval.
- [ ] Next roadmap slice: append-only verified payment allocations,
      reasoned reversals/refunds, arithmetic balance projection, verified
      receipts and reconciliation with strict school relationship access.
- [ ] Phase 9 FEE-REQ-001 exit remains BLOCKED; this is not live.

## Phase 9 — exact student fee obligations (AUTHORED; 2026-10-16)

- [x] Schema + additive migration: one immutable fee obligation per
      school/pupil/session/term/category, reference exact immutable revision,
      current school actor + active enrollment/section/period checked in SQL.
- [x] SQL locks same School row as fee configuration, derives student,
      class, period, price and currency from trusted rows, rejects stale
      price version, prevents silent charge changes/deletions/truncations.
- [x] Private no-store GET/POST, school-owner-only, with single UUID
      idempotency key and same-payload replay; never accepts client money,
      issuer, pupil, school period, or verification state.
- [x] Default-OFF `PHASE9_FEE_WRITE_ENABLED` environment switch for
      category, fee policy and charge POSTs; synthetic integration cases
      stub ON only in test session.
- [x] Source invariant guard extended with debt ledger; its **3
      predicates passed** in GitHub-fetched isolated V8, not Node.
- [ ] Run full Node test file and synthetic database integration suite
      in an operator-confirmed disposable PostgreSQL environment, including
      proper casefold/string issues, stale version, cross school, replay
      collision race, revocation, invalid enrollment and triggers.
- [ ] Inspect PostgreSQL migrations against Prisma generated schema,
      audit previous trigger/deletion-cascade safety and concurrency races.
- [ ] Run unchanged format, lint, typecheck, build, all tests and strict
      `npm audit --audit-level=high`; no weakening security controls.
- [ ] Design separate actual payment upload/evidence and independent
      verification authorization, idempotent callbacks (simulation only),
      refunds/reversals, verified receipt, allocation and reconciliation.
- [ ] **Exit BLOCKED:** obligations not verified, no real collection.

## Phase 9 — fee configuration foundation checkpoint (2026-10-16)

- [x] Select a committed Phase 7 baseline independent of uncommitted
      Phase 8 verification changes; create isolated `feature/phase9-fees-payments-foundation`.
- [x] Author school-owned immutable FeeCategory and FeeStructureRevision:
      explicit category/session/term/target/currency/positive minor-unit amount,
      version and actor evidence; no payment or obligation side effects.
- [x] Author additive PostgreSQL migration: active school and current
      School Super Admin actor, exact live scope, nonclosed academic periods,
      composite tenant FKs, school-lock revision serializing, immutable guards.
- [x] Author private configuration-only GET/POST routes with actual auth
      session, server-derived actor ID, strict request validation, bounded
      school-authorized reads and no-store responses.
- [x] Author synthetic authenticated integration tests and Node source guard;
      register guard in full test commands without weakening prior tests.
- [ ] Apply full cumulative Prisma SQL migrations to **only** operator-confirmed
      disposable PostgreSQL, verify migration history/checksums, schema generate
      and validate. Never migrate or reset a shared DB.
- [ ] Execute Phase 9 node guards, synthetic Vitest DB tests, SQL direct
      insert forged actor/foreign tenant checks, immutable UPDATE/DELETE/TRUNCATE,
      exact school-deletion cascade and simultaneous version concurrency.
- [ ] Execute unchanged format/lint/typecheck/build/CI-equivalent and strict
      high-severity dependency audit; resolve actual failures before acceptance.
- [ ] Validate school-only finance UI, identity, privacy, browser access,
      keyboard/navigation and explicit class/term selection before enabling.
- [ ] Next: pin each issued immutable student/enrollment fee obligation to
      its exact fee-structure revision, deduplicate issue requests, preserve
      historical charge amounts, create adjustment/reversal ledger and then
      separate upload evidence/verification/reconciliation and receipt control.
- [ ] Phase 9 FEE-REQ-001 exit gate: **BLOCKED / NOT VERIFIED**;
      neither Phase 8 nor Phase 9 is accepted or deployed.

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

### Phase 7 written/offline manual marks: unapproved proposals (UNVERIFIED)

- [ ] Run cumulative `20261012340000_phase7_manual_mark_proposals` on owner-confirmed disposable PostgreSQL; verify all exact school/assignment/student enrollment FK mappings, actor and point SQL triggers, concurrent duplicate proposals and immutable DML/truncate rules.
- [ ] Execute real-session teacher/other teacher/school-admin/HM/Principal/student/foreign school denial, active assignment/term/class/subject revocation, student withdrawal/cross-class/multiple enrollment, over-max/negative/decimal marks, forged SQL actor and row-count caps.
- [ ] Browser-test keyboard/a11y and last-query roster authorization; no unapproved marks in current objective class sheet or weighted preview, no public export/official result.
- [ ] Next reviewed correction/teacher marking workflows: immutable reasoned change requests, verified exact-section HM/Principal approval, separate policy-governed adoption into approved gradebook, and controlled Phase 8 result/report publishing; never directly overwrite a teacher proposal.
- [ ] Execute full local CI-equivalent and `npm audit --audit-level=high` without waivers, including all previous Phase 6/7 tests; do not merge or deploy until accepted.

### Phase 7 grading policy revision drafts and provisional preview (UNVERIFIED)

- [ ] Validate additive `20261012330000_phase7_grading_policy_revisions` on explicitly disposable PostgreSQL after cumulative migrations: exact cross-tenant context FKs, SQL actor/role/active period, row-serialized versioning under concurrent requests, weights sum 100, immutable history, school deletion lifecycle.
- [ ] Execute pure weight tests for missing required category, unscored component, zero-weight optional category, multiple assessment category average, integer/rounding and malformed weights.
- [ ] Execute synthetic real-session school super admin vs teacher/HM/Principal/admin/foreign actor, immutable revisions, latest contextual teacher-only preview, no revision/no score PENDING, no answer key or official-result disclosure.
- [ ] Review school-specific CA/exam marking policy, subjective/manual score corrections, teacher/head/principal validation, explicit official report-card policy and Phase 8 release separately; do NOT treat provisional preview as official.
- [ ] Run all local CI-equivalent, Prisma, browser/a11y, SQL injection/tenant/migration and `npm audit --audit-level=high` checks; no release/merge until all dependencies pass.

### Phase 7 restricted marking and class-sheet milestone (UNVERIFIED)

- [ ] Execute cumulative `20261012320000_phase7_cbt_objective_scoring` in verified disposable DB; prove private SQL key-only marking from highest submitted response revision, unanswered zero, weighted score/pass percentage and immutable duplicate/race behavior.
- [ ] Test teacher marking queue and POST actual signed-in exact assignment, no numeric client payload, foreign tenant/role denial, revocation/withdrawal, private no-store and no early solution exposure.
- [ ] Test class sheet current teacher/class/subject/session/term, only active ENROLLED pupils, unscored pending distinct from zero, best scored submitted attempt per reviewed/published assessment, withdrawn exclusion, no duplicate school-enrollment counting, strict row caps/response privacy.
- [ ] Browser/accessibility test private marking and class sheet workspaces. Confirm no student/parent/official grade endpoint or CSV export; resolve school-specific CA/exam weights, manual/theory marks, grade boundaries, approval and archival as separately audited future decisions.
- [ ] Run unchanged full disposable PostgreSQL local CI-equivalent, strict `npm audit --audit-level=high`, all Phase 6 prerequisite suites and cumulative migrations. Do not mark ASM-REQ-001 complete or merge/deploy until verified.

## Phase 7 internal objective CBT auto-scoring (AUTHORED, NOT VERIFIED)

`feature/phase7-cbt-objective-scoring` adds immutable `AssessmentAttemptScore` (one per exact school/attempt) with max/earned weighted marks, basis-point percentage, correct count, pass threshold and UTC timestamp. An authenticated current ACTIVE exact original TEACHER for the assessment class/subject/session invokes an **internal-only** serializable scoring function after a terminal submitted attempt on a sealed, APPROVED and PUBLISHED (not withdrawn) active assessment. SQL BEFORE INSERT repeats the exact actor/teacher/assignment/term/submission authorization and **computes all numeric results itself** by joining the private `AssessmentQuestionKey` in the database and selecting each question's highest accepted response revision, counting unanswered questions as zero. The service never selects keys or accepts numeric grades from the client. Score records cannot be updated/deleted/truncated or duplicated; idempotent calls return the one original snapshot. Student scoring/result endpoints and official report publication remain absent. Synthetic correct/latest-response, unauthorized scoring, replay and immutable audit tests plus Node guards AUTHORED BUT NOT EXECUTED; no migrations or full CI/e2e/audit run. This is objective marking only—manual theory marking, review and official results are separate. D-043/ADR-029. Phase 6 and Phase 7 exit BLOCKED.

## Phase 7 key-blind enrolled-student CBT resume (authored, NOT VERIFIED)

Cumulative `feature/phase7-cbt-private-resume-reader` implements `readInternalCbtAttempt`: an **internal-only** single final SQL query for one exact signed-in, active STUDENT membership → unrevoked administrator-attested StudentAccountLink → ENROLLED StudentRecord and ACTIVE exact class/session StudentEnrollment → sealed, separately APPROVED and PUBLISHED/not WITHDRAWN assessment, current teacher assignment/class/section/subject/session/term, and an unsubmitted attempt strictly inside its server deadline. Returns bounded (up to 50) ordered question prompts/options/points and **only that student's latest saved answer option/revision** with an attempt's ID/number/title/server time bounds; no answer key, `correctIndex`, grade, other student, pupil PII or staff questions. After submission, expiry, revocation or withdrawal, the query returns NOT_FOUND. This foundation deliberately creates **no student-facing API or browser path** pending full Phase 6/student/DB security acceptance. Synthetic real-session test cases for owner/wrong actor/tenant/latest revision/after-submission and read-only Node guards are AUTHORED BUT NOT EXECUTED. All previous strict local CI/audit gates still required. See D-042 / ADR-028.

### Phase 7 CBT immutable autosave and submission (unverified)

- [ ] Apply cumulative `20261012310000_phase7_cbt_answer_submission` only on approved disposable PostgreSQL and validate all composite FKs, PL/pgSQL lock order, trigger/row deletion lifecycle, Prisma drift and SQL parser.
- [ ] Execute synthetic authenticated exact enrolled student/foreign actor/revoked membership/binding/withdrawn publication/wrong class, stale term/teacher, not-in-draft question and out-of-options selectedIndex denials.
- [ ] Verify serialized answer revisions and request-key replay: exact same event acknowledged once, changed replay rejected, concurrent same-key and different-key requests, terminal submission, duplicate submit and all post-submit or post-deadline writes rejected.
- [ ] Verify trusted UTC DB save/submittedAt clocks cannot be backdated and audit UPDATE/DELETE/TRUNCATE blocked. No marking key or student score exposed in replies.
- [ ] Build independently authorized, minimum-data **key-blind** question and resume read, safe real student HTTP delivery only after Phase 6 local verification; subsequently implement restricted scoring/teacher moderation/class record sheets and separate result publication.
- [ ] Run all local CI-equivalent tests and `npm audit --audit-level=high` with no security-waivers, record exact tested commit and results. Keep all PRs draft/unmerged.

### Phase 7 internal CBT admission reservations (authoring checkpoint; unverified)

- [ ] Validate cumulative additive migration `20261012300000_phase7_cbt_attempt_admission` on owner-confirmed disposable loopback PostgreSQL: school/draft/student/member/link/enrollment composite FKs, SQL checked 1–3 attempt numbers and immutable deadline, no direct SQL actor/enrollment/clock spoofing or tampering.
- [ ] Execute real-session synthetic student/teacher/admin/foreign school attempts, absent/revoked admin-attested student binding, wrong class/session/term/enrollment, rejected approval-only or withdrawn exam and invalid window tests. Confirm failed attempts leave no reservations.
- [ ] Race two starts for the same pupil/draft: at most one reservation. Confirm last-write terminal publication withdrawal / student-account revocation and direct identity/enrollment changes deny admission, including SQL transaction races.
- [ ] Ensure server UTC clock sets startedAt/deadlineAt, ignores fabricated timestamps/attemptNumber, handles exact closing boundary, counts abandoned reservations and respects maxAttempts. No student API currently exists.
- [ ] Next: independently reviewed, idempotent resume/answer/autosave/submit/expiry ledger and key-blind student question projection, safe scoring and official class record sheet workflow. Do not enable student CBT until Phase 6 prerequisite, disposable database acceptance, full CI-equivalent and strict high-severity audit all pass.

### Phase 7 assessment publication authorization (unverified)

- [ ] On confirmed disposable PostgreSQL, validate `20261012290000_phase7_assessment_publication` with preceding cumulative migrations and Prisma drift, actor/membership FKs, immutable append-only event/withdrawal checks and school deletion lifecycle.
- [ ] Execute synthetic logged-in School Super Admin vs normal School Admin, Teacher, HM, Principal, foreign school and Platform roles. Ensure an APPROVED sealed draft is required; a RETURNED draft must never be published.
- [ ] Execute forged direct SQL actor, duplicate/parallel publish, rejected withdrawal before publish, terminal withdrawal, revoked membership and audit mutation/rollback tests. No early question/key/score/student disclosures.
- [ ] Browser-test private School Super Admin publication workflow/accessibility and no automatic CBT activation; confirm returned draft and withdrawn assessment never enter a future student queue.
- [ ] Add verified student publication reader only AFTER Phase 6 identity/enrollment CI evidence and separate CBT attempt clock/number SQL enforcement; complete full local CI-equivalent/security audit before milestone signoff.

### Phase 7 assessment section review and CBT admission-preflight checkpoint (unverified)

- [ ] On confirmed disposable PostgreSQL, apply cumulative migrations including repaired assessment-draft migration, new `20261012280000_phase7_assessment_review`, verify all dollar-quote delimiters, Prisma drift, SQL exact reviewer actor + verified section, active teacher/term, audit mutability denial and tenant school deletion.
- [ ] Execute synthetic authenticated HM PRIMARY/Principal SECONDARY review cases: wrong-section actor, direct spoofed actor on unreviewed draft, expired/revoked scope or assignment, duplicate/parallel terminal decisions, immutable event and no key disclosure in queue/preview.
- [ ] Execute CBT admission policy tests for server-minute deadlines, late entry, exact close, active/abandoned attempts and maxAttempts 1–3. These are pure rules only; independent SQL enforcement must precede any student use.
- [ ] Browser-test private reviewer preview, confirmation/accessibility and no score, answer-key, attempt or student question API exposure.
- [ ] Next safe milestone: separately controlled exam publication/release, verified exact enrolled student attempt ledger with atomic count and timing, idempotent autosave and submit; no student delivery before full local CI-equivalent and Phase 6 verification.
- [ ] Run unchanged high-severity dependency audit and full local CI-equivalent on one commit with all cumulative suites. Never mark ASM-REQ-001 complete based on static checks.

### Phase 7 assessment draft configuration (unverified)

- [ ] On confirmed disposable PostgreSQL, validate additive draft + seal migration, FK and SQL actor/term/question-key constraints after cumulative Phase 6 + question bank migrations; verify school deletion and rollback.
- [ ] Execute synthetic authenticated teacher/foreign/admin/assignment-revocation, duplicate or foreign question, schedule outside term, duration/attempt/percentage/point range and forged SQL actor cases.
- [ ] Verify create-with-items-and-seal atomicity; direct SQL post-seal insert/update/delete/truncate rejected and unsealed draft absent from metadata GET.
- [ ] Perform teacher form keyboard accessibility and raw HTTP privacy checks: neither questions nor configured draft endpoints expose correct answer keys or student exam attempts.
- [ ] Build a separately approved CBT assessment publication, verified active student enrollment, idempotent attempts/autosave/submit, per-attempt max and scoring/score validation before any live CBT/result exposure. Full unchanged local CI-equivalent and strict dependency audit remain mandatory.

### Phase 7 assessment question bank — unverified development checklist

- [ ] Validate additive `20261012260000_phase7_question_bank` on approved disposable PostgreSQL against the full cumulative migrations and Prisma generate/validate/drift; verify new school/assignment composite foreign keys and actor triggers.
- [ ] Execute synthetic real-session question POST and teacher-only list tests: foreign school, role-only teacher, revoked assignment, wrong term/session, malformed duplicate options, forged direct SQL actor, immutable question/key, no early key disclosure.
- [ ] Browser-test authoring accessibility and review metadata-only projection; inspect raw HTTP responses/caches and ensure no question keys or student exam routes are exposed.
- [ ] Build assessment configurations, bounded scoring/attempt rule definitions, and a separate future gated CBT delivery model before attempting a student release.
- [ ] Run unchanged full local CI-equivalent and `npm audit --audit-level=high` on the owner-confirmed disposable test environment. Do not mark Phase 7 or Phase 6 completed based on draft code.

### Phase 6 learner visibility and schemes of work acceptance (UNVERIFIED)

- [ ] On the owner-confirmed disposable PostgreSQL DB, apply all cumulative Phase 6 additive migrations in order, run Prisma drift comparison, confirm link/revocation FK and trigger validation, existing tenant lifecycle, typed scheme constraint and immutability.
- [ ] Execute synthetic authenticated STUDENT/Membership vs enrolled StudentRecord tests: unbound role, school/class/session/term mismatch, withdrawn or reclassified pupil, revoked link/membership, approved but not released, withdrawn release, stale revision, direct SQL forged link/actor and concurrency races.
- [ ] Execute teacher-owned scheme week-bound, same-class subject/term assignment, return/revise/submit, exact HM PRIMARY/Principal SECONDARY stage/section approval and separate immutable release/withdrawal tests. Confirm no pupil access before explicit release.
- [ ] Independently test admin attestation workflow and evidence, duplicate link and permanent terminal revocation; do not infer student linkage from names, email or admission-number string equivalence.
- [ ] Execute Next browser/accessibility and all earlier student, teacher, attendance, corrections, calendar, lesson-review suites; mandatory local CI-equivalent including `npm audit --audit-level=high` without disabling existing security gates.
- [ ] Mark ATT-REQ-001 and LES-REQ-001 complete only after executing and recording passing acceptance results against exact commit, including no outstanding high-severity audit blockers.

### Phase 6 approved lesson release (unverified)

- [ ] Apply only to disposable PostgreSQL and run release/withdrawal trigger and audit tamper tests, including concurrent reviewers, stage/scope revocation and stale approved revision.
- [ ] Run teacher-author, HM/Principal reviewer and independent release suites against real authenticated synthetic sessions. Check no student/parent content endpoints are reachable from released metadata.
- [ ] Implement explicit verified STUDENT membership → StudentRecord identity linkage and per-school/session/class/term enrollment reader with no inferred links.
- [ ] Run full browser accessibility and unchanged local CI-equivalent verification and strict dependency audit; leave LES-REQ-001 incomplete until all acceptance cases pass.

### Phase 6 teaching-day calendar acceptance (all unverified)

- [ ] Run additive SchoolAttendanceDayRevision migration on disposable PostgreSQL; test same-date write locking, forged membership, sequential revision, immutable history and no retroactive reclassification when any AttendanceRegister exists.
- [ ] Execute synthetic active administrator/foreign teacher denial and direct-SQL SUBMITTED event non-teaching-day tests, plus existing all-roster/section-review/correction suites.
- [ ] Browser-test bounded calendar list, explicit reasoned designation, denied status, UTC/timezone boundaries and accessibility.
- [ ] Preserve mandatory strict dependency audit and full local CI-equivalent; do not call Phase 6 complete before executed exit evidence.

### School timezone and attendance-window policy — unverified checklist

- [ ] Confirm additive migration `20261012210000_school_attendance_policy` applies cleanly **only** on operator-confirmed disposable PostgreSQL, including PostgreSQL timezone name table, SQL lock order, role validation, immutable policy history and UTC legacy boundary.
- [ ] Execute pure `school-date-policy.test.ts` across DST changes and UTC/local midnight overlap; verify calendar-day arithmetic rather than time duration.
- [ ] Execute synthetic policy integration suite for admin role, cross-school denial, version history, forged raw DB actors, stale revisions, membership revocation, direct SQL UPDATE/DELETE/TRUNCATE and school cascade behavior.
- [ ] Add live HTTP/Next UI keyboard and accessibility tests for policy editor; confirm audit actor, reason and version without ever altering historic attendance.
- [ ] Run unchanged full local CI-equivalent with explicit disposable DB, including format, lint, typecheck, whole Vitest/Node tests, build, and strict `npm audit --audit-level=high`; no waivers.

### Direct-SQL incomplete-roster prevention (unverified)

- [ ] Apply review-only `20261012200000_attendance_complete_roster_guard` **after** the earlier attendance migrations, only against confirmed disposable test PostgreSQL; assert full two-pupil register + immutable SUBMITTED event succeeds and a one-pupil direct-write attempt atomically rolls back.
- [ ] Run the read-only Node SQL/schema invariants through the existing `npm test` command; preserve all Vitest suites and `npm audit --audit-level=high`.
- [ ] Verify concurrency with enrollment changes, currently active student status transitions, Form Teacher revocation, stopped school/session, direct SQL tamper and explicit tenant deletion cascade. Capture exact test SHA, commands and output.
- [ ] Retain blocker until full local CI-equivalent is executed successfully; GitHub Actions billing remains separately blocked.

### Attendance correction readers / browser workspaces (verification still required)

- [ ] Run Form Teacher exact-class approved-register and effective-mark reads on disposable PostgreSQL, including withdrawn historical student entry access only via current class/session PRIMARY responsibility.
- [ ] Run pending correction queue/detail tests for empty unauthorized queues, no pupil identities or marks in index, stage-specific reviewer grants, foreign-school concealment, immediate scope revocation.
- [ ] Verify Form Teacher correction request and separate HM/Principal correction approval screens, explicit mark/reason, keyboard accessibility, stale mark/error messaging and immutable original on actual Next browser.
- [ ] Execute all new and existing Phase 2–6 tests, migration integrity, full build and unchanged high-severity dependency audit gate; record exit codes and exact tested commit.

### Phase 6 immutable correction candidate (all unchecked; unverified)

- [ ] Apply additive correction migration to **only** confirmed disposable PostgreSQL; verify exact composite keys, PostgreSQL trigger SQL, locking and school cascade behavior without live data.
- [ ] Execute authored synthetic correction API tests, inspect assertion counts and verified principal/stage/pupil boundaries; add stronger concurrent decision-revocation tests before release.
- [ ] Confirm original AttendanceEntry and original events cannot change, returned/pending revisions are excluded from effective marks and a newly approved later revision is the only newest effective value.
- [ ] Build least-privilege effective-mark reads, correction review queue, correction screens and school-configured correction windows/timezones.
- [ ] Execute unchanged complete local CI-equivalent and strict `npm audit --audit-level=high` gate; no risk acceptance or waiver inferred.

### Scoped attendance read and UI candidate — still pending verification

- [ ] Validate the Form Teacher roster endpoint only returns enrollment/name/mark inputs for an active exact PRIMARY responsibility in the same school/session/class, with no teacher-wide access.
- [ ] Validate pending-review queue excludes student PII and details require exact active, verified HM PRIMARY/Principal SECONDARY section ownership in each final SQL query.
- [ ] Run the newly authored real-session database read-suite (including inactive membership, revoked ScopeGrant, empty unauthorized queues and server page choices) against the explicitly disposable PostgreSQL database.
- [ ] Check browser navigation, full-roster marking, submit/duplicate/stale feedback, review detail, keyboard/focus and screen reader controls in local Next; run unchanged local CI-equivalent verification and audit gate.

### Attendance register candidate — pending Phase 6 exit checks

- [ ] Review and apply the additive attendance migration on **only** the operator-confirmed disposable PostgreSQL test DB; verify schema drift, composite tenant relationships, trigger validation, deferred events and school-deletion cascade.
- [ ] Run authored attendance policy unit tests and authenticated PostgreSQL API integration suite, including class/date collisions, duplicate/partial roster, role/grant revocation, direct event/entry tampering and concurrent submissions; retain command output and tested commit SHA.
- [ ] Run unchanged CI-equivalent preflight, format, lint, typecheck, full tests, Next build and `npm audit --audit-level=high`; audit findings remain mandatory blockers.
- [ ] Add Form Teacher-scoped active roster read and UI, HM/Principal submitted-queue reader and decision UI, explicit immutable correction/revision model and school timezone policy before marking ATT-REQ-001 complete.

## Phase 0 — Documentation baseline complete

- [x] Repository state documented with evidence
- [x] Documentation index and governance files established
- [x] Initial requirements, architecture, security, and roadmap baseline documented
- [x] Current status and blocker tracking updated to reflect the live repo state
- [x] Initial documentation commit created and pushed to origin/main

## Phase 1 — Local foundation implemented and verified

- [x] Approved technology stack selected and validated locally
- [x] Hosting and deployment model explicitly documented as pending
- [x] Engineering standards and local tooling baseline defined
- [x] CI workflow configured in [.github/workflows/ci.yml](../../.github/workflows/ci.yml)
- [x] Security baseline and secret-handling model defined for development use
- [x] Database strategy and migration approach validated locally and recorded
- [x] Local app skeleton and protected school access path implemented; focused authorization and DB tenant-context tests pass
- [ ] Complete authentication/session integration coverage for HTTP routes and broader tenant operations (remains in Phase 2/security work)
- [ ] Validate the new public liveness route, local CI safety tests, and entire original CI sequence on an explicitly disposable test database; the endpoint/runner are added but the full verification is still outstanding

## Phase 2 — Pending implementation work

- [ ] Run the newly authored D-020 school-admin teacher-assignment list/detail tests on the disposable database, review final-query tenant scoping, and independently verify Next HTTP transport. No development draft alone satisfies this gate.

- [ ] Verify [Phase 2 acceptance matrix](../quality/PHASE2_ACCEPTANCE_MATRIX.md) on the exact cumulative commit using a disposable PostgreSQL test database and real HTTP/browser checks as applicable; current follow-up tests are authored but unexecuted.
- [ ] Validate school-owned active class/subject scope resolution and assess stored unverified/cross-school grants before any merge.
- [ ] Obtain production identity/session policy decisions under P-007 ([issue #17](https://github.com/Wilberry/myschoolboard/issues/17)); leave optional section/child resource reads unavailable until tenant ownership is proven.

- [ ] Auth and role model
- [ ] Tenant isolation controls
- [ ] Authorization audit tests

## Phase 4 — Academic structure foundation authored, not yet verified

- [ ] Test period activation and closure against actual PostgreSQL partial unique indexes and race conditions; verify role denial, required reasons, immutable event history and the school setup browser controls.

- [ ] Verify school setup workspace navigation, server-side role checks, final-query tenant predicates, create forms, non-cacheable API responses and 100-row display caps in local browser and disposable-DB tests.

- [ ] Apply academic session/term/configuration event migration on only a disposable PostgreSQL test DB; inspect FK ownership, date checks, unique positions and audit immutability.
- [ ] Run new same-school administrator create tests, malformed date and term-range tests, cross-school denials and existing teacher-assignment regression suite.
- [ ] Finish school configuration UI, current session activation/closure workflow, sections/streams, grading-policy versioning, and session-scoped teacher assignment evolution without fabricating legacy period mappings.

## Phase 3 — Pending implementation work

- [ ] Run and review platform lifecycle migration and transaction/audit tests on the explicitly disposable local database.
- [ ] Finish platform-operator school management views, staff enrollment, subscription plans/entitlements and tenant recovery policies; onboarding lifecycle source alone does not complete PLAT-REQ-001/SUB-REQ-001.

- [ ] School onboarding lifecycle
- [ ] Subscription management
- [ ] Platform admin operations

## Phase 5 — Form Teacher and timetable integrity

- [ ] Validate the administrator timetable page, school-isolated server reads, room/slot creation, weekday/minute input conversion, AJAX error handling, cancellation history, accessibility and Next HTTP session transport against the reviewed cumulative commit.
- [ ] Verify the read cap behavior and add school-configurable large-campus timetable pagination before marking a full timetable module complete.

- [ ] Apply timetable GiST extension/constraint migration on an explicitly disposable PostgreSQL DB; prove exact tenant foreign keys and concurrency-safe teacher, class and room conflict rejection.
- [ ] Run slot-create/cancel route tests and existing teacher/Form Teacher tenant/audit suites; verify exact active session/term/teacher relationship and preserved cancellation audit.
- [ ] Add school-admin timetable listing and editing UI plus room lifecycle policies, then progress to Phase 6 attendance and lesson planning.

- [ ] Apply the Form Teacher schema/migration on an explicitly disposable local test database, inspect PostgreSQL partial unique indexes and school-bound foreign keys, and confirm legacy subject assignments remain untouched.
- [ ] Verify six new real-session route/DB scenarios, audit event immutability, support-policy transition rules, school membership deactivation, atomic handover, and denial of unauthorized subject/child access.
- [ ] Implement and test tenant-owned timetable slots and conflicts (teacher, class, room, and academic period) without assuming school-specific bell times or a fixed curriculum; proceed to Phase 6 attendance/lesson notes only after safe timetable foundations.

## Phase 5 — Session-aware staffing foundation authored

- [ ] Validate nullable session FK, the legacy partial unique index and new period-specific unique key on an explicitly disposable PostgreSQL database; preserve all pre-existing NULL-session rows and audit events.
- [ ] Test active same-school session requirements at assignment create/reactivation and exclusion of closed sessions from teacher policy principals.
- [ ] Continue with separately authorized Form Teacher responsibility, school-configurable curriculum eligibility and timetable conflict detection.

### Attendance register candidate — pending Phase 6 exit checks

- [ ] Review and apply the additive attendance migration on **only** the operator-confirmed disposable PostgreSQL test DB; verify schema drift, composite tenant relationships, trigger validation, deferred events and school-deletion cascade.
- [ ] Run authored attendance policy unit tests and authenticated PostgreSQL API integration suite, including class/date collisions, duplicate/partial roster, role/grant revocation, direct event/entry tampering and concurrent submissions; retain command output and tested commit SHA.
- [ ] Run unchanged CI-equivalent preflight, format, lint, typecheck, full tests, Next build and `npm audit --audit-level=high`; audit findings remain mandatory blockers.
- [ ] Add Form Teacher-scoped active roster read and UI, HM/Principal submitted-queue reader and decision UI, explicit immutable correction/revision model and school timezone policy before marking ATT-REQ-001 complete.

## Phase 6 — Lesson notes and attendance (safe foundation under development)

- [ ] Apply additive student registration/enrollment migration only to the confirmed disposable local PostgreSQL test DB; validate same-school composite FKs, active-only uniqueness index, SQL StudentEvent state/actor checks and cascade behavior.
- [ ] Run six real-session registration/enrollment/withdrawal DB cases and previous Phase 2–6 tenant, identity, Section, assignment, lesson review suites. Add concurrent duplicate admission/session enrollment attempts and revocation races before release.
- [ ] Build full audited admissions promotion/transfer/graduation lifecycle and a narrow school-admin student overview, then use **verified active student/class/session enrollment** plus explicit Form Teacher/section authority for attendance; no student/guardian read until their identity relationships are verified.

- [ ] Check the HM/Principal reviewer page via actual Next browser: verified section-only navigation, direct URL denial, pending queue and complete submitted revision, required reason/confirmation, successful approve/return, stale-status generic error and no student release.
- [ ] Run four new school-section reviewer navigation DB cases together with seven reviewer service cases, earlier lesson teacher authoring cases, ScopeGrant tests and audit triggers on disposable PostgreSQL.

- [ ] Migrate reviewer status/event enum values and review reason constraint on disposable PostgreSQL; confirm existing lesson-note author events remain valid, review-event triggers enforce stage/exact section and partial unique index rejects duplicate review decisions.
- [ ] Run seven real-session reviewer DB scenarios plus earlier lesson authoring/section security tests; add concurrent stale-version reviewer races, revocation race and rollback evidence.
- [ ] Verify returned-note re-edit permissions, APPROVED-not-released behavior, generic errors and private no-store responses through real Next HTTP, then add scoped reviewer UI and separate student-release controls only after verified enrollment.

- [ ] Verify the school section setup forms in the local browser, including creation, active class classification, a previously classified class having no move action, cross-school rejection, safe error messages and keyboard labels.
- [ ] Run two additional section-reader SQL predicate/isolation tests together with the section mutation tests and all previous Phase 2–6 suites.

- [ ] Apply SchoolSection schema/migration to disposable PostgreSQL and verify previous classes remain unclassified (NULL) and other-school section IDs are rejected.
- [ ] Run five section creation/class placement/grant tests and real cross-section/stage denial tests before enabling scoped HM/Principal lesson-note approvals or timetable mutations.

- [ ] Verify teacher lesson-note UI home navigation and server page authorization, active school-owned teacher assignment/term options, note creation/edit/reload/submit, browser keyboard/accessibility, and revision conflict handling.
- [ ] Run four option-reader database tests and the six author API integration cases against only the explicitly disposable test DB; reject all foreign roles, private student requests and inactive assignment/period access.

- [ ] Apply draft lesson-note tables, exact composite tenant FKs and immutable revision/event triggers on **only** an explicitly disposable PostgreSQL DB; verify rollback and revision concurrency.
- [ ] Run six authored teacher-only lesson-note API integration cases plus earlier Phase 2–5 tests; verify no teacher self-approval, no student reads and no leakage across classes/schools.
- [ ] Add verified school-owned Section/class/reviewer scope before HM/Principal lesson-note approval or revision-return; add enrollment and pupil-class-term ownership before attendance and released lesson visibility.
- [ ] Build teacher authoring workspace and school approver queue as separately scoped features after server permissions are in place.

## Future phases

All subsequent phases remain pending until their entry criteria and required product decisions are satisfied. The completed local Phase 1 foundation does not imply that Phase 2 or later requirements are implemented or complete.

## Phase 8 verification/remediation first — [ ] BLOCKED

- [x] Found missing/null JSON status fail-closed bug in the SQL private result composer and authored a **new forward-only** `20261013170000_phase8_private_composition_source_status_hardening` migration, without editing prior migration.
- [x] Authored PostgreSQL negative scenarios for missing, JSON-null, empty and changed source status, plus registered Node source guard; exact source-diff checks 10/10 passed (NOT database/runtime tested).
- [x] Inspected failed CI run `38391897336`: about two seconds, zero step details, log blob 404, two check annotations inaccessible. Root cause NOT verified.
- [ ] Obtain CI check annotation/root cause and successful full job evidence without weakening the workflow.
- [ ] Run all cumulative migrations and DB identity/approval/policy/score tests against confirmed disposable loopback PostgreSQL, then Prisma, Node/Vitest, Prettier, lint, typecheck, build and strict dependency audit.
- [ ] Implement recipient publication only after verification and separate current School Super Admin release/relationship/visibility safeguards.

## Phase 6–8 cumulative PL/pgSQL source-preflight hardening — [ ] BLOCKED

- [x] Added a cross-migration parser-shape guard across the 13 currently authored late Phase 7–8 migration files (23 PL/pgSQL function declarations), registered in both existing test commands.
- [x] Isolated GitHub-source V8 guard replay passed 2/2; introduced repeated-`DECLARE` and unpaired-dollar-delimiter synthetic mutations were both rejected.
- [ ] Run the **actual** registered Node test, full PostgreSQL migrations and grading/authorization regression, Prisma validate/generate, format/lint/types/build, dependency audit and full CI; no recipient release until accepted.

- [ ] Phase 8 merged SQL compatibility repair: verify PostgreSQL-safe reviewer
      aliases, apply forward-only grading-scale `bandBasis` width migration 48 to a
      protected disposable test DB, and rerun full local integration and browser
      privacy gates. Authored; **NOT YET ACCEPTED** (2026-11-05).

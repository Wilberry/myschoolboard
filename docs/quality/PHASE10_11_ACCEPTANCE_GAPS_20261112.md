# Phase 10–11 acceptance gap reconciliation — updated 16 November 2026

## Phase 11 local retention telemetry — 13 November 2026

At source `e2925ee2f9b810fa2a3652e19451f7cb726faa98`, the development-only
authenticated retention command emits a privacy-allowlisted structured run
record. Focused telemetry tests passed 14/14; Node guards passed 221/221;
Phase 11 lifecycle integration passed 12/12; and the cumulative Vitest run
passed 530 tests with 1 skipped. Fresh PostgreSQL 17.11 deployment verified
all 89 migration checksums; formatting, lint, typecheck, build and dependency
audit also passed. See the [candidate checkpoint](./PHASE11_RETENTION_TELEMETRY_CANDIDATE_20261113.md).

This is local command output only, not durable production telemetry, scheduler
monitoring, backlog/freshness measurement, alerting or a restart/recovery
exercise. The actual operator command was not run. DEL-REQ-001 remains partial;
D-063 protected history and D-064 pending notification audiences are
unchanged.

## LearningSubmissionRevision browser acceptance — 13 November 2026

At source `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`, the guarded learning
browser passed **10/10** and the selected database integration/fixture tests
passed **3/3** (22 unrelated tests filtered). The run used fresh,
nonce-attested PostgreSQL 17 on mountless tmpfs and loopback port 5434; all
**89/89 migration checksums**, Prisma generation and the production build
passed. The complete runner exited 0 after application, database, fixture and
Chrome-profile cleanup; ports 5434 and 3001 were free.

The new browser case verifies that an actual pending pupil submission creates
one generic notification for the exact task-author teacher, excludes other
school roles, pupils, guardians and a foreign-school account, persists keyboard
read state, follows an authorized deep link, remains deduplicated after worker
replay, and passes axe/overflow checks at 375/768/1280px. The subsequent
independent review suppresses that old teacher notice. Node guards passed
207/207; formatting, ESLint, TypeScript and dependency audit passed (0
vulnerabilities). Full Vitest and the official local wrapper were not run for
this test/harness-only slice. See the [candidate checkpoint](./PHASE10_SUBMISSION_REVISION_ACCEPTANCE_CANDIDATE_20261113.md).

The historical intermittent enrollment-withdrawal HTTP 500 remains a separate
unresolved diagnostic, not a proven production fix. Phase 10/11 stay PARTIAL.

## Latest focused source and cumulative-gate provenance

The latest focused learning source is
`6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`: authenticated browser 10/10,
focused integration/fixture tests 3/3, 89 exact migrations, production build,
207/207 Node guards, formatting/lint/typecheck and 0-vulnerability audit all
passed. The full Vitest and official `verify:local` wrapper were not rerun at
that source. The complete result is recorded in the
[submission-revision checkpoint](./PHASE10_SUBMISSION_REVISION_ACCEPTANCE_CANDIDATE_20261113.md).

At source `64eb68ea662b4f096328f3205b2db65000b68e25`, the authenticated
learning browser passed **9/9**, including LearningSubmissionReview delivery,
approved-asset rights intersection and terminal enrollment revocation; the
focused fixture/source integration selection passed **2/2**. The guarded
runner applied a fresh nonce-attested PostgreSQL 17 database with all
**89/89 exact checksums**, passed the production build, exited 0, and cleaned
the application, database, fixture and Chrome profile.

The separate PaymentVerificationDecision scenario passed in the guarded
family browser **4/4** at `86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`, with its
finance source integration **1/1**. The final source has no intervening
financial/notification runtime, schema or migration changes.

The last full current-source sequential local gates at `64eb68e` passed:
**207/207** Node
guards, **529 passed and 1 skipped** Vitest tests (**58 passed, 1 skipped
files**), 89/89 migration checksums, Prettier, ESLint, TypeScript, production
build and strict dependency audit (**0 vulnerabilities**). The nonce-attested
mountless database was removed and port 5434 released. `npm ci` and
`verify:local` were not invoked because manifests were unchanged; these are
individual local gate results, not an official wrapper invocation.

Phase 10 and Phase 11 remain **not merge-ready**. Remaining blockers include
the unverified persisted-BFCache case under private `no-store`, remaining
per-source P10-07/P10-08 reconciliation, D-064 audiences that must remain
pending, and Phase 11 production retention operations/scheduling evidence.

## Verified integrated baseline

- Branch: `integration/phase10-11-d064`.
- At source `29f9b8dd9fda46b549b6e03dac8ac935961927b4`, the guarded
  authenticated teacher-assignment browser passed 6/6; its source integration
  test and fixture staging passed 1/1 each, all 89 fresh migration checksums
  and the production build passed, and the runner exited 0 after cleanup.
  Exact-recipient, replacement isolation, idempotency, audit privacy, inbox,
  accessibility and sign-out evidence is recorded in the
  [cumulative verification](./PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).
- At the same source, Node regression guards passed 207/207; Prettier, ESLint,
  TypeScript and `npm audit --audit-level=high` passed (0 vulnerabilities).
  At that teacher-assignment checkpoint, the full Vitest suite and official
  `verify:phase9:local` wrapper had not been run. The current-source 529-pass,
  1-skip Vitest run and other sequential local gates subsequently passed at
  `64eb68ea662b4f096328f3205b2db65000b68e25`; the wrapper remains unrun.
- Cumulative evidence: `PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md`.
- At source `001657098ff086f5fc9406f6f8c296804668889f`, the fresh guarded
  family/report/finance browser run passed 3/3 with a 5/5 report fixture chain,
  1/1 finance fixture test, 89 exact migration checksums, production build and
  successful container/application/browser cleanup. This is the earlier
  report/finance workflow evidence; the later family browser passed 4/4 at
  `86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`, including the
  PaymentVerificationDecision scenario. Neither run closes all P10-07/P10-08
  source coverage.
- At source `a831f455946d53dd7382e283f60fe614b392d538`, the guarded attendance
  correction browser passed 5/5 with the source integration file 13/13, 89
  exact migration checksums, production build and successful cleanup. It
  verifies pending section-review delivery and exact requester decision
  delivery, including read/deep links and role/tenant isolation.
- 89 fresh migrations and exact checksums passed.
- At code source `e599b2d512dbd805e01ae6df73d6348bffa7360e`, the full
  sequential local gate passed on a fresh nonce-attested
  PostgreSQL 17 tmpfs database: 89 exact checksums, 207/207 Node guards,
  527/527 Vitest tests in 58/58 files, formatting, ESLint, TypeScript,
  production build and strict dependency audit (0 vulnerabilities). This was
  an earlier source checkpoint; the later 64eb current-source gate passed 529
  tests with 1 skipped and is recorded at the top of this document. See the
  [cumulative verification](./PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).
- The fresh current notice run separately passed its production build and
  15-test notice integration suite; exact scope is recorded below.
- Historical source-specific authenticated browser evidence: Phase 10 notices
  12/12 at
  `87b7c9df2d2a74a124bd74ac40dd5e9b5f38c4ce`, attendance 4/4,
  result-sheet notifications 6/6, learning assignments 8/8; current integrated
  Phase 11 lifecycle 7/7 with its database suite at 12/12.
- At current source `f4b9e5d0af2cff842f09cbc623edf9f4a800a449`, authenticated
  account-security browser acceptance passed 5/5, including actual credential
  change and delivery, after fresh nonce-attested
  database bootstrap, 89 exact migration checksums, production build and
  synthetic fixture setup. The runner exited successfully, removed the owned
  container and temporary files, and left ports 5434 and 3001 free.
- At current source `1c31189da76fead5261dfaa394e9d7f16a841588`, the fresh
  authenticated academic lesson browser passed 3/3 with exact migration
  checksums, synthetic identity and independent reviewer setup, production
  build, and successful database/browser/application cleanup. Attendance
  corrections and other academic notification sources remain separate.
- The notice workflow rechecked and denied withdrawn content on history return;
  genuine BFCache persistence was not exercised because Chromium excluded the
  private `no-store` response.
- Source commits and known limitations remain in the cumulative evidence.
- No production, shared database, GitHub Actions, push or merge.

## Historical evidence qualification

Nine Phase 10 browser reports contain 46 passing entries representing
31 distinct exact check names. Fifteen entries overlap across reports.

Several historical reports omit a source commit; two record dirty source
worktrees. Historical passes are supporting evidence, not proof that
every scenario was rerun against the latest integrated commit.

The historical Phase 11 outbox browser report has seven passing checks,
but the later fresh integrated Phase 11 run provides stronger evidence.

## P10-07 source-contract audit — 12 November 2026

The source registry, notification worker's `supportedSources()` gates,
source-specific SQL recipient predicates, integration tests, and D-P10-005 /
D-064 were reconciled. The 18 ordinary module-inbox adapters are gated by
their existing feature flags; an event is delivered only when its explicit
current source predicate authorizes a recipient. The teacher-assignment
adapter is a separate, exact contract. This audit distinguishes implemented
contracts from whole-phase acceptance:

The explicit source-event-to-recipient contract and evidence table is recorded
in the [Phase 10 source recipient matrix](./PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md).
It includes every registered module source, separate typed channels, current
authority, tenant/revocation/dedup/retry/privacy controls, selected browser
source commits, and D-064 pending audiences. It does not claim that every
source has current authenticated browser evidence.

| Source family                            | Contract and evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Status                                               | Remaining acceptance                                                                                                          |
| ---------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------- |
| Official notices and class announcements | Preserve independent typed outboxes and authorization. Notice/inbox browser passed 12/12 at `87b7c9df2d2a74a124bd74ac40dd5e9b5f38c4ce`; class browser passed 6/6 on the integrated source at `e599b2d512dbd805e01ae6df73d6348bffa7360e`.                                                                                                                                                                                                                                                                | Implemented; both slices verified                    | Full P10-08/browser coverage; BFCache remains unverified                                                                      |
| Academic (7 sources)                     | Attendance, correction request/decision, lesson note/release, and result-sheet evidence/review use source-specific predicates. Attendance browser 4/4, attendance corrections 5/5 at `a831f455946d53dd7382e283f60fe614b392d538`, lesson notification browser 3/3 at `1c31189da76fead5261dfaa394e9d7f16a841588`, and result-sheet browser 6/6 passed; correction integration suite 13/13 passed.                                                                                                         | Implemented; partially verified                      | Remaining per-source browser coverage and cumulative P10-08                                                                   |
| Learning and library (5 sources)         | Assignment, submission revision/review, catalog release, and approved asset release use current pupil/teacher/asset-rights predicates. LearningSubmissionReview passed 9/9 at `64eb68ea662b4f096328f3205b2db65000b68e25`; LearningSubmissionRevision passed 10/10 at `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`; catalog/asset browser passed 7/7 at `e599b2d512dbd805e01ae6df73d6348bffa7360e`.                                                                                                        | Implemented; learning and catalog slices verified    | Cumulative P10-08                                                                                                             |
| Reports and finance (6 sources)          | Report publication/guardian acknowledgment and fee-account release/receipt/payment-evidence/review use current publication, relationship, enrollment, and independent-review predicates. Guarded family browser passed 3/3 at `001657098ff086f5fc9406f6f8c296804668889f`; report/finance fixtures passed 5/5 and 1/1, respectively; the PaymentVerificationDecision scenario passed 4/4 at `86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`.                                                                  | Implemented; current workflow slice verified         | Remaining per-source browser coverage and cumulative P10-08                                                                   |
| Teacher assignment lifecycle             | `TeacherClassSubjectAssignmentEvent` notifies only the current school owner and exact active target teacher. Authenticated browser passed 6/6 at `29f9b8dd9fda46b549b6e03dac8ac935961927b4`; the current source integration and fixture staging tests passed 1/1 each. It is distinct from membership/ScopeGrant changes.                                                                                                                                                                               | Implemented; focused browser slice verified          | Cumulative P10-08                                                                                                             |
| Authentication and credentials           | Separate account/platform security channel. Focused integration passed 9/9 at `39e07c670f6f03c081cdc7efe5e8716c452edbec`, including synthetic `CREDENTIAL_SET`, password `CREDENTIAL_CHANGED`, `CREDENTIAL_REMOVED`, current-subject delivery and revocation. Current authenticated browser passed 5/5 at `f4b9e5d0af2cff842f09cbc623edf9f4a800a449`, including a real password change, current-subject notification, deduplicated replay, read state, deep links, worker authorization and revocation. | Implemented; account-security browser slice verified | Permission-audit recipient delivery remains pending under D-064; other source-specific browser evidence and cumulative P10-08 |
| Membership and ScopeGrant changes        | Immutable actual source/audit/outbox capture exists; no recipient is inferred from actor or subject.                                                                                                                                                                                                                                                                                                                                                                                                    | Policy-blocked under D-064                           | Keep events pending until recipient, authorization, inactive-school, and revocation rules are defined and tested              |
| School/subscription operations           | Actual lifecycle/boundary evidence and restricted platform metadata exist; no school-facing recipient contract is enabled.                                                                                                                                                                                                                                                                                                                                                                              | Policy-blocked under D-064                           | Keep events pending until the same source-specific contract is defined and tested                                             |
| Phase 11 trash lifecycle                 | `TrashEventOutbox` captures actual lifecycle events atomically; there is no Phase 10 recipient resolver.                                                                                                                                                                                                                                                                                                                                                                                                | Policy-blocked under D-064                           | Keep events pending; do not infer recipients or delivery success                                                              |
| Other captured source events             | Generic source capture is not delivery. Types without a registered exact resolver remain pending under D-P10-005; no wildcard broadcast is used.                                                                                                                                                                                                                                                                                                                                                        | Incomplete, not blanket D-064-blocked                | Continue only where an explicit source-specific recipient contract exists                                                     |

**P10-07 result: PARTIAL.** D-064 blocks only its listed recipient audiences;
it does not suspend independently authorized adapters. Legacy membership and
ScopeGrant mutations still lack trusted actor attribution, which must not be
fabricated. The authenticated result-sheet, notice, attendance and correction,
learning, family/report/finance, and lifecycle runs remain source-specific
rather than one cumulative acceptance run.

## Requirement acceptance matrix

| Requirement             | Evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                                     | Remaining gate                                                                                                                                                                                                                                                                                                          | Status            |
| ----------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| COM-REQ-001 / P10-01–02 | Fresh notice/inbox browser 12/12 at `87b7c9df2d2a74a124bd74ac40dd5e9b5f38c4ce`; 15/15 notice integration tests; 89 exact migrations; axe; withdrawal/history-return denial                                                                                                                                                                                                                                                                                                                                                   | Genuine persisted BFCache remains unexercised under private `no-store`; final traceability reconciliation                                                                                                                                                                                                               | Partial           |
| COM-REQ-001 / P10-03    | Historical 6-case class browser run                                                                                                                                                                                                                                                                                                                                                                                                                                                                                          | Integrated source/provenance reconciliation                                                                                                                                                                                                                                                                             | Partial           |
| LIB-REQ-001 / P10-04–05 | Historical 7-case library browser run                                                                                                                                                                                                                                                                                                                                                                                                                                                                                        | Current asset/rights revocation and integrated coverage                                                                                                                                                                                                                                                                 | Partial           |
| LIB-REQ-001 / P10-06    | Current authenticated learning browser 9/9 at `64eb68ea662b4f096328f3205b2db65000b68e25`, including positive enrollment/account-link baseline, authorized enrollment revocation, approved-asset rights and LearningSubmissionReview delivery                                                                                                                                                                                                                                                                                 | Broader source coverage and full P10-08 cumulative acceptance                                                                                                                                                                                                                                                           | Partial           |
| AUD-REQ-001 / P10-07    | Academic, family/report browser 3/3 at `001657098ff086f5fc9406f6f8c296804668889f`, PaymentVerificationDecision family browser 4/4 at `86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`, audit/security, attendance correction 5/5 at `a831f455946d53dd7382e283f60fe614b392d538`, teacher assignment 6/6 at `29f9b8dd9fda46b549b6e03dac8ac935961927b4`, result sheet 6/6, LearningSubmissionReview 9/9 at `64eb68ea662b4f096328f3205b2db65000b68e25`, LearningSubmissionRevision 10/10 at `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be` | Permission-audit audiences remain pending under D-064; uncovered source browsers and complete source/cumulative P10-08 evidence                                                                                                                                                                                         | Partial           |
| P10-08                  | Fresh database, exact migration checksums, focused source integration/browser checks, current-source Node guards, formatting, lint, TypeScript, build and dependency audit                                                                                                                                                                                                                                                                                                                                                   | Current-source gates passed at `64eb68e` (207 guards, 529 passed/1 skipped Vitest, static/type/build/audit); LearningSubmissionReview 9/9 at `64eb68e` and PaymentVerificationDecision family browser 4/4 at `86b7acc`; remaining source/requirements reconciliation and persisted BFCache under `no-store` remain open | Partial           |
| DEL-REQ-001             | Lifecycle integration 15/15 and focused local SIGKILL/uncertain-outcome recovery 1/1 at worktree `integration/phase10-11-d064` based on `02ac6f5`; prior browser 7/7, CLI failure/retry 14/14 and telemetry evidence remain separately scoped                                                                                                                                                                                                                                                                                | Supported source remains never-submitted lesson drafts; local crash outcome and fresh-process recovery are tested, but production scheduler/restart, durable monitoring, backlog/alerts, operational ownership and generic additional-source adapters remain unverified; preserve D-063/D-064                           | Partial           |
| D-063                   | Protected history and PURGE_BLOCKED controls                                                                                                                                                                                                                                                                                                                                                                                                                                                                                 | No physical purge without separate authorization                                                                                                                                                                                                                                                                        | Enforced boundary |
| D-064                   | Source capture without invented recipients                                                                                                                                                                                                                                                                                                                                                                                                                                                                                   | Explicit source-specific recipient, revocation, inactive-school and retention contracts                                                                                                                                                                                                                                 | Policy-blocked    |

## Priority engineering work

1. Reconcile remaining supported Phase 10 source/browser requirements and P10-08 privacy/traceability using the [source-recipient matrix](./PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md). LearningSubmissionReview passed 9/9 and the LearningSubmissionRevision slice passed 10/10 at `6c8a6e4`; the last full local gates passed at `64eb68e`; PaymentVerificationDecision passed 4/4 at `86b7acc`. Keep permission-audit audiences pending under D-064. Chromium excluded the private `no-store` page from BFCache, so persisted restoration remains unexercised without weakening privacy.
2. Keep Phase 11 expiry processing on the documented, tested source scope. Local SIGKILL and fresh-process uncertain-outcome recovery now pass on the integration worktree; approve production scheduler cadence and named operator contract, verify durable freshness/backlog/failure monitoring and production restart recovery, and assess additional supported sources before claiming full DEL-REQ-001. The local structured run record and subprocess test do not satisfy those production gates.
3. Keep unsupported D-064 recipients and delivery adapters disabled; never physically purge D-063 protected history.

## DEL-REQ-001 local backlog evidence — 1 December 2026

The local overlap checkpoint `916c91be5ac79b050fbccc60f9287449de400481`
verified one committed transition and one immutable event/outbox pair.
The subsequent disposable backlog candidate passed the 17-case lifecycle
suite and all 90 migration checksums. It adds a read-only aggregate
operator snapshot and retention-stage indexes. Production backlog
collection, durable monitoring, alert thresholds and routing, scheduling,
operator identity and restart acceptance are still open. DEL-REQ-001
remains PARTIAL.

## P10-08 cumulative execution plan — 1 December 2026

1. Pin one integrated source SHA and record it in the source-recipient
   matrix. Start fresh nonce-attested PostgreSQL with a private synthetic
   evidence directory. Apply and compare all 90 migration checksums.
   Run the local guards, full Vitest, formatting, ESLint, TypeScript,
   production-mode local build, and the audit. Record each pass, failure,
   and skip against the exact source. The staged runner is available for
   diagnosis alongside these gates.
2. Run the authenticated browser suites on that same integrated build.
   Use the notice and class/library runners, attendance and academic
   lesson scenarios, attendance corrections and result-sheet runners,
   the learning runner, the family runner, teacher assignment and
   account-security runners. Use fresh synthetic roles for each fixture.
3. For each enabled matrix row, record exact recipient delivery or
   explicitly label the evidence as workflow-only. Exercise current
   authorization and revocation, foreign/wrong-role denial, deduplication,
   read/deep-link behavior and appropriate privacy, accessibility and
   sign-out scenarios. Prioritize report guardian acknowledgment
   revocation and any catalog/asset or attendance/lesson scenarios where
   the historical browser result covered access without proving delivery.
   Add focused coverage only for approved contracts. D-064 source-only
   envelopes remain pending with no recipient inference.
4. Record back/forward navigation behavior with private `no-store`
   preserved. A browser that declines persisted BFCache restoration leaves
   that scenario unverified. Reconcile the resulting rows against P10-07,
   P10-08, COM-REQ-001, LIB-REQ-001 and AUD-REQ-001 before any acceptance
   status change.

## P10-08 pinned-source verification — 1 December 2026

The clean source was `80049a1a94792c1c5030a7718af84a1fc8d6c916`.
`node scripts/verify-phase10-11-stages.mjs` passed all 90 exact applied
migration checksums, formatting, ESLint, TypeScript, 221 Node guards,
full Vitest (535 passed, one skipped in 59 files), and the local
production build. It failed at `npm audit --audit-level=high` with one
critical, three high and one moderate package entry. The affected
packages are cross-spawn, Prisma, @prisma/config, Effect, and Next.js.
The independently verified Phase 12 remediation is outside this source.

The checked-in Google Chrome wrappers stopped at the executable
prerequisite. Unchanged Chromium-compatible browser suites were exercised
with isolated headed Chromium, fresh mountless PostgreSQL 17 tmpfs fixtures
and read-only nonce attestation, against the same pinned local production
build. See the [current-source results](./PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md#pinned-source-results--1-december-2026)
for passes, partial results, and unavailable suites. P10-07 and P10-08
remain open. The remaining work is to resolve the integration audit,
reproduce the notice and class history failures under supported Chrome,
rerun the unavailable attendance/correction, result-sheet, and assignment
suites, and add direct delivery/revocation coverage where the existing
browser evidence is workflow-only.

## Pinned local stabilization evidence

The 1 December 2026 run used
`7d8b06a7086b936f981ed563392be60d5d53872a` and one production build.
The [source-recipient matrix](PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md)
records the exact local gate results, browser outcomes and environment
limits. The installed-tree audit reports zero findings after the scoped
dependency remediation. Result-sheet mobile overflow, the teacher
assignment deep-link landing page and the two unexecuted signed-out checks
remain open. Guardian acknowledgment revocation, actual inbox delivery
for workflow-only sources, persisted BFCache and the guarded shell wrapper
run still require evidence before closing P10-07 or P10-08.

## Authenticated remediation follow-up

The later clean candidate `0278ad98e5365a6854692f761b3406b1ef827cb3`
passed the local gates and focused Phase 10 Chrome suites on one production
build. The result-sheet workspace passed the 375px and sign-out checks.
Teacher assignment deep links now reach a minimal private page for active
same-school teachers and leave the academic and administrator gates in
place. Separate family runs verify report withdrawal and terminal guardian
revocation after acknowledgment. The library suite now verifies distinct
catalog and asset inbox deliveries, deduplication and withdrawal
suppression. The [source-recipient matrix](PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md)
records verification commands, results and provenance.

The guarded wrapper run and persisted BFCache acceptance remain open.
D-064 pending recipient audiences and Phase 11 operational release gates
are unchanged. P10-07, P10-08, Phase 10, Phase 11 and DEL-REQ-001 remain
PARTIAL.

## Official local gate follow-up

The 2 December run at `85a0da36511b472950145736efb9261bc3647323` passed
all cumulative stages through the production build. A new audit finding
on the existing `minimatch` override blocked the final audit step. The
11.0.10 candidate passed isolated installation, audit, lint and formatting.
The official account-security and result-sheet wrappers passed. The
learning wrapper remained blocked by workspace storage, and the official
combined class/library wrapper reproduced a Forward-navigation failure
before reaching library. See the
[source-recipient matrix](PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md)
for commands, advisories and exact results. The previous direct browser
passes remain recorded for their tested configuration.

## Wilson official verification follow-up

The official cumulative gate and all targeted authenticated Phase 10 browser
slices passed on published source
`beefcc413eaec957338fb7fefd11c63bd17c59c6` using fresh, nonce-attested
disposable PostgreSQL 17. The integration dependency candidate passed the
installed-tree audit with zero findings. The official class/library wrapper
passed twice, including Forward, with no application change. Notice history
reauthorization passed and Chrome did not exercise persisted BFCache.
See the [source-recipient matrix](PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md)
for passing and interrupted runs and the exact scope of each result.

The browser wrappers rebuilt the same SHA separately. The same-build
criterion and source-specific evidence reconciliation remain open.
D-064 pending recipients and Phase 11 operational approvals are unchanged.
P10-07, P10-08, Phase 10, Phase 11 and DEL-REQ-001 remain PARTIAL.

## Wilson shared-build follow-up

The ten guarded browser runs passed against one verified Next.js build of
`3a972402affd0ebe63c34d579a2547cbf4944fbf`. The
[source-recipient matrix](PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md)
records the build fingerprint, outcome by slice and the recipient evidence
limitations for each approved source. Persisted BFCache was unexercised.
Prioritize the exact attendance reviewer and submitting-teacher paths,
teacher lesson outcomes and separate attribution of each fee notification.
D-064 pending audiences and Phase 11 operational release gates remain open.
Phase 10, Phase 11, P10-07, P10-08 and DEL-REQ-001 remain PARTIAL.

## Wilson exact-delivery checkpoint

The official cumulative gate and all targeted guarded browser slices
passed on one production build of `af486cae9d3537e180c03bcd184b8b4f18c421b5`.
The [source-recipient matrix](PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md)
records build identity and exact attendance, teacher-review and fee
notification evidence. History reauthorization passed. Persisted BFCache
remains unexercised. D-064 audiences and the Phase 11 operational release
gates remain open, and the Phase 10, Phase 11, P10-07, P10-08 and
DEL-REQ-001 statuses remain PARTIAL.

## Release restrictions

Phases 10 and 11 remain PARTIAL. PRs #111 and #112 remain draft.
Do not infer notification audiences, authorize protected-history purging,
trigger GitHub Actions, or merge into main based on this reconciliation.


## Wilson final local acceptance reconciliation — 3 December 2026

The final tested runtime candidate is `0803db324866ebda15325384d802258f8da8076d`. Its verified Next.js build ID is `Ze2XI98KYYeAnenyNF1m7` and artifact SHA-256 is `530fcc511ea3bf51761e36047ad3ca2439a3df84b848309f1d182883ba5fde6c`. The official cumulative gate passed: 90/90 exact migration checksums, Prisma validation and generation, synthetic seed, 222 Node guards, 536 Vitest tests passed with one intentional skip, dedicated skipped fixture passed in the guarded teacher-assignment run, installed-tree audit with zero findings, formatting, ESLint, TypeScript and production build. All ten guarded authenticated browser runs verified the same source/build/artifact and passed: class/library 6/6 and 7/7; security 5/5; result sheet 6/6; attendance corrections 5/5; teacher assignment 6/6; academic 3/3; learning 10/10; family 4/4; terminal guardian revocation 4/4; notices 12/12. Each used its own fresh nonce-attested disposable PostgreSQL 17 fixture, loopback-only binding and isolated runtime cache. Exact manifests and private logs remain on Wilson outside Git.

The source-recipient matrix now records the direct source-attribution and recipient evidence at `af486...` and `30fcd...`, plus the authenticated browser evidence at `0803...`. The exact attendance reviewer/submitter transitions (11/11), teacher lesson outcomes (11/11), separate fee-release/receipt deliveries (14/14), report-owner acknowledgment (20/20) and pre-release learning transitions (25/25) are verified at their cited focused commits. No currently approved recipient contract remains without direct engineering evidence. Do not treat D-064 sources as approved or infer new audiences. Phase 10, P10-07 and P10-08 remain **PARTIAL**; notice history reauthorization passed but persisted BFCache restoration remains unverified under private `no-store`.

### Phase 11 engineering versus operational readiness

Local lifecycle, concurrency, bounded backlog measurement and transactional recovery remain verified engineering evidence. The pinned candidate's focused lifecycle suite passed 17/17; the current full Vitest run passed 536/1. The dedicated process-kill case passed 1/1, with its lifecycle suite 15/15 at the separately recorded worktree based on `02ac6f5`; it verifies local uncertain-transaction recovery, not a production scheduler restart. Local backlog measurement is read-only and bounded; local telemetry/stdout is not durable production monitoring.

Before any production scheduling, obtain and document approval for: (1) scheduler/service and least-privilege application entry point; (2) cadence and bounded execution budget; (3) named operational owner, escalation, maintenance and holiday coverage; (4) fresh authenticated platform-operator identity without impersonation or shared credentials; (5) timeout, overlap policy and safe stop/disable control; (6) durable run-freshness, backlog-age, failure/retry and concurrency monitoring; (7) alert thresholds, routing and on-call response; (8) retention execution ownership and audited rollout/rollback; and (9) an authorized restart/recovery exercise. No scheduler was activated and no operational configuration was changed. Phase 11 and DEL-REQ-001 remain **PARTIAL**.

### Phase 12 readiness and preservation branch

The isolated `quality/phase12-production-readiness` branch records a passing local synthetic encrypted-restore verifier at `5097b6e4babebcffdeabaea7645f23efab0693f8`: fresh disposable PostgreSQL 17 tmpfs source/target, 58/58 checksums, wrong-key/tamper rejection, source fingerprint preservation, and PostgreSQL-aware verification of 84 tables, 65 rows, 453 constraints and function/index hashes. The separate transaction-recovery probe at `1b3a76bef300390a7e7b32cabda205848851a665` passed on a new nonce-attested, loopback-only, tmpfs PostgreSQL 17 container; rollback, fresh transaction, idempotent replay and explicit probe-schema cleanup passed, and the task-owned container was removed. These checks verify local tools on disposable resources only, not a production backup or recovery service.

The Phase 12 branch remains isolated and is not integrated. It spans finance request-body hardening, dependency changes, restore verification tooling and readiness documentation, and does not contain Phase 10/11 integration. The current local full-tree audit on that branch found 14 high-severity tooling entries (ESLint/TypeScript-ESLint/Next ESLint/minimatch); `npm audit --omit=dev` reported zero. This is separate from the final integration candidate's zero-finding audit and requires dependency/lockfile reconciliation before any branch integration. The main Phase 10–11 worktree was not modified by the probe.

Outstanding Phase 12 approvals: named backup owner and custodian; retention/expiry policy; encryption design and key custody/rotation; approved RPO and RTO; and a separately authorized recovery exercise against an approved non-production recovery source/target. Do not access shared/production databases. Production recovery readiness remains **NOT VERIFIED**.

Phase 10, Phase 11, P10-07, P10-08 and DEL-REQ-001 remain **PARTIAL**. The detailed source classifications, commit/test references, publication inventory and recommendation are in [the final local publication review](./PHASE10_12_FINAL_PUBLICATION_REVIEW_20261203.md).


## Superseding final candidate update — 3 December 2026

The earlier `0803db3` snapshot and its listed browser gaps are historical. The
final tested runtime candidate is `f6955ba168a052b441e3083fbb5abb96fcf5127f`
(build `TefNVaQuscS4Q2tTckzKZ`, artifact SHA-256
`05c19eaf3b7dced2e6b317488dc936c378aebd47ec7e48e531e21d662acdf923`). The
official cumulative gate passed: 90 exact migration checksums, Prisma validation and
generation, seed, 222 Node guards, 58 Vitest files (537 passed, 1 skipped),
formatting, ESLint, TypeScript, production build and complete installed-tree
dependency audit with zero findings.

All ten guarded authenticated browser executions passed against that same
verified source/build/artifact: class/library 6/6 and 7/7; security 5/5; result
sheet 6/6; attendance corrections 5/5; teacher assignment 6/6; academic 3/3;
learning 10/10; family/report/finance 4/4; terminal guardian revocation 4/4;
notices 12/12. The result-sheet 375px layout and signed-out denial, and the
teacher-assignment authorized deep-link landing and signed-out denial, are now
covered. Notices history reauthorization passed; persisted BFCache restoration
remains unverified because private `no-store` responses were not restored.

The `CREDENTIAL_SET` source was the remaining approved enabled recipient gap.
Its focused authenticated inbox integration passed 10/10 at `f6955ba`, proving
exact subject-only delivery, generic private/no-store projection, deduplication
and exclusion of other accounts/operators for the enabled credential-set path.
No broader authentication-provider or workflow coverage is claimed. The full
source-by-source evidence and classifications are in the
[source-recipient acceptance matrix](PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md).

No known engineering-evidence gap remains among the approved, enabled
recipient contracts audited in that matrix. D-064 and D-P10-005 remain business
approval items; they are not engineering work to infer recipients for. Phase 10,
P10-07 and P10-08 remain **PARTIAL**. Phase 11 lifecycle, concurrency, backlog
observability and process-kill recovery have local engineering evidence, but
production scheduling and operations remain unapproved; DEL-REQ-001 remains
**PARTIAL**. Phase 12 synthetic recovery tools are not production recovery
readiness. Required business, operational and recovery approvals/checklists are
recorded in the [final local publication review](PHASE10_12_FINAL_PUBLICATION_REVIEW_20261203.md).

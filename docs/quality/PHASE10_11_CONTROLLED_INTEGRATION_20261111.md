# Phase 10–11 controlled integration — 11 November 2026

## Phase and milestone

Phase 10 P10-07/P10-08 and Phase 11 DEL-REQ-001; isolated integration branch
`integration/phase10-11-d064`. The Phase 10 and Phase 11 feature branches remain
separate and unmerged into `main`.

## Requirement-level P10-07 inventory

| Slice                                                                                        | Status                                                                                                           | Evidence / remaining gate                                                                                                                                                                                                                                                                                                           |
| -------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Attendance, lesson, result-sheet and correction source adapters                              | Implemented and previously locally verified                                                                      | Explicit current school/section/teacher/pupil predicates and integration coverage are recorded in the [academic notification checkpoint](./PHASE10_ACADEMIC_NOTIFICATIONS_20261108.md). Cumulative integration branch regression is in progress.                                                                                    |
| Report publication and guardian acknowledgment                                               | Implemented and previously locally verified                                                                      | Separate publication and exact acknowledgment audiences; see [report/financial notification checkpoint](./PHASE10_REPORT_FINANCIAL_NOTIFICATIONS_20261108.md).                                                                                                                                                                      |
| Financial account, receipt and payment-review adapters                                       | Implemented and previously locally verified                                                                      | Existing financial publication and verification predicates; these do not authorize any lifecycle content. See [report/financial notification checkpoint](./PHASE10_REPORT_FINANCIAL_NOTIFICATIONS_20261108.md).                                                                                                                     |
| Learning assignment, pupil work, teacher feedback, catalog and approved asset adapters       | Implemented and previously locally verified                                                                      | Explicit task/resource audience contracts; guardians and unrelated tenants deny. See [source adapter checkpoint](./PHASE10_SOURCE_ADAPTER_CHECKPOINT_20261108.md).                                                                                                                                                                  |
| Delivery worker retry, replay, failure rollback, deduplication and >100-recipient pagination | Implemented and previously locally verified for registered notification channels                                 | Five bounded failures, reasoned replay, atomic pages and actual membership-revocation race are covered by the [module recovery checkpoint](./PHASE10_MODULE_RECOVERY_20261108.md) and [security in-app checkpoint](./PHASE10_SECURITY_INAPP_20261108.md). Full cumulative browser/privacy/load acceptance remains open.             |
| Session and password credential evidence                                                     | Implemented and previously locally verified for the documented Better Auth email/session/password mutation paths | Actual credential mutation, outbox delivery, audit failure, logout failure and revocation tests are recorded in the [authentication checkpoint](./PHASE10_AUTHENTICATION_SECURITY_20261108.md) and [permission audit checkpoint](./PHASE10_PERMISSION_AUDIT_20261109.md). Other providers and credential workflows are not claimed. |
| Membership and ScopeGrant permission evidence                                                | Implemented and previously locally verified as immutable actual-change audit evidence                            | Actual database changes, no-op suppression, atomic source/outbox rollback and owner-only reader are covered by the [permission audit checkpoint](./PHASE10_PERMISSION_AUDIT_20261109.md). Notification audience is **policy-blocked under D-064**, not inferred from actor or subject.                                              |
| Teacher assignment permission notifications                                                  | Adapter exists behind its explicit flag                                                                          | It is separate from Membership/ScopeGrant mutation evidence. Any broader delivery expansion requires its own tests and must preserve D-064's hold for membership/scope events.                                                                                                                                                      |
| Subscription-boundary capture and restricted operator metadata reads                         | Implemented and previously locally verified                                                                      | Actual database-clock observations are captured; no entitlement or school state changes. School-facing delivery and inactive-school audience behavior are **policy-blocked under D-064**. See the [subscription boundary checkpoint](./PHASE10_SUBSCRIPTION_BOUNDARIES_20261108.md).                                                |
| School/subscription operational lifecycle delivery                                           | Source capture and restricted operational inspection exist; school audience adapter is incomplete                | **Policy-blocked under D-064** until the source-specific recipient, inactive-school visibility, authorization, revocation and retention contract is explicitly established and tested. Keep source events pending.                                                                                                                  |
| Phase 11 `TrashEventOutbox` delivery                                                         | Durable actual-event capture exists; no Phase 10 adapter is registered                                           | **Policy-blocked under D-064.** Protected lesson data is never disclosed by lifecycle metadata. The outbox remains independent and capture-only; no notification recipient or success state is fabricated.                                                                                                                          |
| Full P10-08 cumulative acceptance                                                            | Incomplete                                                                                                       | Requires the integrated fresh/forward migration checks, complete test/build/audit suite and remaining authenticated browser/accessibility/privacy scenarios. Historical per-slice passes do not close this gate.                                                                                                                    |

## Phase 10–11 source and authorization contract

Phase 11 `TrashEventOutbox` version 1 records only an actual `TrashEvent`
identifier, school/case identifiers, action, source version, recorded actor, event
time and capture time. Database capture is atomic with the immutable lifecycle
event. It has no recipient, delivery-state, source body, academic topic, reason,
guardian identity or file pointer. Phase 10's typed `SchoolSourceEvent`/
`SchoolSourceOutbox` worker consumes only its registered source types and
source-specific SQL authorization predicates.

The integration adds no trash source type or audience predicate to that worker.
The regression invokes the real Phase 10 delivery batch with supported module
delivery enabled and asserts that Phase 11 outbox records and delivery counts do
not change and that no fabricated `SchoolSourceEvent` exists. This tests the
safe D-064 boundary without claiming delivery. A future adapter remains blocked
until its source-specific recipient, authorization, inactive-school, visibility,
revocation and retention policy is documented and tested.

## Phase 11 DEL-REQ-001 slices

- Implemented: never-submitted lesson-draft trash, authorized restoration,
  school-to-platform custody, platform recovery authorization, holds, bounded
  expiry processing, immutable events/outbox and bounded mutation request bodies.
- Verified in previous local checkpoints: scoped authorization, tenant
  concealment, exact retries, rollback, event immutability, holds and protected
  history retention as `PURGE_BLOCKED`; see the [Phase 11 lifecycle checkpoint](./PHASE11_LIFECYCLE_OUTBOX_20261108.md).
- Added in this continuation: actual same-version concurrent owner `RESTORE`
  versus `REMOVE_SCHOOL` test. Exactly one mutation may win; the test asserts
  one resulting state/version, matching immutable event/outbox counts, and
  retention of the lesson source.
- D-063 is preserved: protected academic/audit history is not physically purged.
- Whole DEL-REQ-001 remains partial pending cumulative integrated and full
  authenticated browser acceptance.

## Files and modules changed

- Integrated [Prisma schema](../../prisma/schema.prisma), additive migrations
  `20261106230000_phase11_trash_recovery` and
  `20261108034000_phase11_lifecycle_outbox`, route/service/UI and private-cache
  configuration from the independent Phase 11 branch.
- Migration inventory guards now require the combined **89** migrations and
  retain exact-checksum verification. All published migration SQL remains
  unchanged.
- Disposable verification rejects the Phase 11 trash capability flag during
  cumulative preflight, matching the existing Phase 10 capability guard.
- Added lifecycle concurrency and Phase 10-worker/Phase 11-outbox isolation
  integration cases.
- Reconciliation review found the Phase 11 concurrent
  `RESTORE`/`REMOVE_SCHOOL` regression absent from the initial integration
  version of the lifecycle suite; it has been restored, and the final integrated
  lifecycle suite passes all 12 cases.
- Wrapped the school trash page's server-side session and membership checks in
  Suspense for Next.js 16 request-time data handling; those checks still run
  before protected content is rendered.
- Updated the integrated requirement traceability, roadmap and checklist.

## Authorization and security implications

No roles, permissions or audience access were broadened. Lifecycle operator
metadata does not grant academic content access. Existing Phase 10 recipient
predicates and delivery gates remain separate. Protected-history policy D-063
and pending-event policy D-064 are unchanged. No real notification or external
provider is activated.

## Validation executed

- Fresh integrated database: a new PostgreSQL 17 container was confirmed
  mountless, tmpfs-backed and bound only to loopback. Prisma generation,
  deployment of all **89 migrations**, read-only nonce preflight and exact
  applied checksums passed.
- Phase 10-to-integrated forward upgrade: all **87 Phase 10 migrations** and
  their exact checksums passed before applying the two additive Phase 11
  migrations. All **89** integrated checksums then passed. Synthetic User,
  School and Membership counts remained `1:2:2` across the upgrade.
- Lifecycle test diagnosis: an earlier runner invocation first used an
  unsupported Vitest reporter; subsequent invocations omitted required
  disposable-test environment variables; a later teardown used a container
  already stopped by its cleanup trap. These were harness setup failures, not
  lifecycle assertions. A newly provisioned, migrated,
  nonce-attested database with `NODE_ENV=test`,
  `TEST_DATABASE_DISPOSABLE=1`, `ALLOW_DEMO_SEED=1`, and the matching
  `TEST_DATABASE_URL` passed `lifecycle.integration.test.ts` **12/12**,
  including concurrent lifecycle mutations and the D-064 Phase 10 worker
  isolation check.
- The integrated assignment suite passed **23/23** on a separate newly
  provisioned, nonce-attested database.
- Integrated `format:check`, ESLint and TypeScript passed. The Phase 11 route
  also passed focused Prettier, ESLint and TypeScript checks.
- Browser-tool smoke against the local integrated app verified synthetic
  sign-in, workspace rendering, the enabled school-trash page and its loaded
  state, sign-out, and fail-closed page/API access for a signed-out or
  unaffiliated synthetic account. This is not a full lifecycle workflow or
  accessibility/axe acceptance run.
- Browser harness portability: Phase 10 and Phase 11 browser scripts now accept
  `CHROME_EXECUTABLE`; the Phase 11 harness also accepts `PLAYWRIGHT_MODULE`
  and `AXE_SCRIPT`. Defaults retain the existing runtime paths. The harness
  assertions and disposable fixture/identity guards are unchanged. Playwright
  Core was installed outside the repository; installed Google Chrome, that
  Playwright module and the repository's axe-core passed a no-database
  synthetic WCAG 2.1 AA smoke. This validates tooling only, not authenticated
  lifecycle workflows or application accessibility.
- At this original checkpoint, full cumulative Node/Vitest, production build,
  dependency audit, and authenticated lifecycle/accessibility workflows
  remained to be run. The 12 November addendum below records the subsequently
  completed integrated Phase 11 checks; other residual gates remain open.
- No shared/production database, GitHub Actions, push, merge to `main` or
  deployment was used.

## Remaining tasks and exit gate

The initial integration checkpoint recorded the pending cumulative work below.
The 12 November addendum documents the fresh integrated Phase 11 lifecycle,
retention and authenticated-browser execution now completed. Phase 10, Phase 11
and this integration remain **PARTIAL** pending the specific residual gates in
that addendum and the acceptance-gap matrix.

## Current integrated Phase 11 retention and browser evidence — 12 November 2026

At exact integrated source `839744e55df1c381de9821e7302eb16ab5cd8ed1`, a fresh
nonce-attested PostgreSQL 17 tmpfs database passed Prisma generation, deployment
of all 89 migrations and exact checksum verification. The lifecycle integration
suite passed 12/12, including concurrent mutation serialization, rollback and
exact replay, 30/90-day database-clock boundaries, bounded idempotent expiry,
protected-history `PURGE_BLOCKED`, immutable audit/outbox capture and D-064
Phase 10 worker isolation. The production build passed.

The authenticated Chrome 148.0.7778.96 lifecycle browser passed 7/7: trash and
tenant isolation, native privacy/print, restoration, platform recovery and
holds, history/accessibility/keyboard, current-authority revocation and
sign-out. The owned DB/container, fixture, browser profiles and print PDF were
cleaned; ports 5434 and 3000 were free. D-063 remains enforced; no physical
purge was performed. No production schedule was run, no generic source
adapter was added, and D-064 lifecycle notification audiences remain pending.
Accordingly this closes the tested retention/recovery slice but not whole
DEL-REQ-001.

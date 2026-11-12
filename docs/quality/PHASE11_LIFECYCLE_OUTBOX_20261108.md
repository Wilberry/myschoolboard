# Phase 11 independent lifecycle outbox — 8 November 2026

DEL-REQ-001 / AUD-REQ-001 / SEC-REQ-001, D-023. Base:
`6ae1c1b2e590c205d532951334ac55ad640a0772`, already-published Phase 11 branch.
Existing PR: [#112](https://github.com/Wilberry/myschoolboard/pull/112), confirmed
from its Git head ref. The accepted independent draft-trash implementation is
retained, not restarted.
Phase 10 and Phase 12 remain on separate branches; no implementation is imported.

## Implemented independent contract

Migration `20261108034000_phase11_lifecycle_outbox` adds `TrashEventOutbox` and
atomic capture of each new actual `TrashEvent`. The version-1 envelope contains
only immutable event/case/school identifiers, actual recorded actor, action,
source version/time and capture time. It contains no draft body, title, reason,
pupil/guardian data, file pointer or supplied recipient list. Direct invented
inserts, tenant changes, rewrites, deletion and truncation are denied. The existing
explicit whole-school cascade convention is unchanged.

No historical envelope is fabricated or backfilled. Outbox failure rolls back
case state, source concealment and event together; the original source remains
readable, and retry produces exactly one event/envelope. This is durable capture,
not a claim of notification delivery. There is no Phase 10 table/service import,
worker acknowledgment, broad audience or external provider activation.

Unexpected database faults were previously mapped to HTTP 409. Only known
integrity/serialization conflicts now map to conflict; unexpected capture/storage
failures return a generic internal failure without false completion. Exact trusted
origin is required for school and platform trash mutations; missing/null/foreign
origins deny before state change. Private responses also vary by Cookie and use
nosniff. In-product teacher, owner and platform scopes remain unchanged.

## Phase 10 integration contract

The future consumer must register `TrashEventOutbox` schema version 1 explicitly,
resolve the real current lifecycle/source authority and record delivery/idempotency
independently. A lifecycle actor is not an inferred recipient. Guardian/report/fee
visibility grants no trash access. Platform metadata recovery authority never
confers academic-body access. Tenant, case and source version must remain pinned;
expired/held/platform-custody records must preserve their actual current restrictions.
No generic deletion adapter or fake source is registered in Phase 10 before the
real Phase 11 source is integrated and its acceptance checks pass.

## Verification evidence

The new PostgreSQL 17 tmpfs server was independently physically/nonce verified,
with no database host port or pre-existing data mount. Its original 59 migrations
were bootstrapped first; the original seven lifecycle scenarios passed with two
new outbox scenarios intentionally excluded until the new table existed. Retained
synthetic history was hashed before migration. The forward upgrade preserved the
exact event digest and produced zero historical envelopes. Another separately
attested empty PostgreSQL server bootstrapped all 60 migrations using its native
SQL client and the canonical exact-checksum verifier.

The first cumulative run failed: the new runner lacked the required private fee
image directory, and the fault test exposed the incorrect generic conflict mapping.
The private directory and error mapping were corrected; both affected suites
passed all 21 scenarios. The finalized cumulative run passed **207 guards and 423 Vitest tests (49 files)**;
all nine lifecycle scenarios also passed with fresh browser fixtures, including
school/platform cross-origin denial. Exact applied checksums (60), pinned official
Prisma JS/WASM schema/client generation, lint, TypeScript, formatting and production
build passed. A strict-TLS dependency audit reports **zero vulnerabilities**.

**Seven authenticated Chromium workflows passed on the final origin-protected
build**: trash/isolation, native blur/history/print privacy, authorized restoration,
platform recovery/holds, responsive axe/keyboard accessibility, actual terminal
authority revocation and real sign-out. Adjacent JSON records results. It identifies
the base HEAD because these changes were tested in the working tree before commit;
no nonexistent implementation SHA is claimed. Fixtures, PDFs and credentials remain
outside Git. Formatting failures while the new portable harness was being authored
were corrected before the final passing static/build checks. No test,
constraint, privilege check or timeout was weakened.

The browser harness now optionally verifies the explicit task-owned container
identity and runs preflight plus fixture-specific authority revocation inside the
matching runner. It does not connect the host's legacy localhost:5434 database.
Legacy guarded mode remains. New results use a separate path so prior evidence
is preserved. Native displays and databases are separate from Phase 10.

## Remaining gate

The Project Owner approved D-063: protected lesson and audit history remains
retained after expiry, with `PURGE_BLOCKED` and no physical purge. Under D-064,
unsupported Phase 10/11 lifecycle and permission outboxes remain pending until
their source-specific audience/authorization contracts are defined and tested.
Actual Phase 10 lifecycle delivery and integration review remain open. Phase 12
production gates remain separate. The Phase 10 authentication/logout
hardening in `71f2ed9dce7b3b0be3e053dcc06f404a8008a951` is not present on this branch;
its reconciliation and negative authentication acceptance are explicit integration
dependencies. Normal successful sign-out is locally verified; Phase 10's injected
authentication-failure coverage is not claimed for this independent baseline.
No database reset, real-record destruction, migration rewrite, Actions, force push,
production deployment or main merge occurred. Whole Phase 11 remains **PARTIAL**.

## Request-boundary hardening and cumulative verification (9 November 2026)

The school and platform trash mutation endpoints now reject spoofed JSON media
types and unsupported declared charsets. Both routes use a shared bounded
UTF-8 JSON reader: a maximum of 4,096 actual bytes, validated declared
Content-Length when supplied, and a five-second read deadline. The reader
rejects malformed UTF-8/JSON without logging private request contents.
Regression cases cover invalid media types, unsupported charsets, oversized
actual/declaration lengths, mismatched declared lengths, malformed UTF-8 on
both school and platform routes, and a valid declared length that still reaches
ordinary authorization.

The numeric Content-Length expression was corrected in follow-up commit
`ca94371`; the valid-length regression was added in `4ca3528`.
An existing long result-evidence integration case now has a 30-second test
timeout instead of Vitest's 5-second default; its assertions are unchanged.
The affected integration file passed 20/20.

On a newly created, nonce-attested, loopback-only PostgreSQL 17 tmpfs database,
fresh Prisma deploy and all 60 exact applied migration checksums passed.
Prisma Client generation and synthetic seeding passed. The cumulative local
suite passed **207 Node guards and 423 Vitest tests across 49 files**.
Formatting, ESLint, TypeScript, production build and `npm audit
--audit-level=high` passed; dependency audit reported **zero vulnerabilities**.

The native browser harness was not rerun: its configured Chromium, Playwright
and axe paths were unavailable locally. The seven authenticated Chromium
workflows above remain evidence from the earlier documented checkpoint, not a
new run for this request-boundary change.

The protected-history disposition policy is now owner-approved; no protected
history was physically purged. Lifecycle delivery remains intentionally pending
under D-064, and no recipient was inferred. Whole Phase 11 remains **PARTIAL**.
PR #112 remains draft; no merge or GitHub Actions were invoked.

## Conflicting lifecycle mutation race — 11 November 2026

**Phase/milestone:** Phase 11 — DEL-REQ-001 concurrent lifecycle mutations.

Added a synthetic PostgreSQL integration case that races an authorized School
Super Admin's `RESTORE` against `REMOVE_SCHOOL` for the same case version. The
test requires exactly one transition to succeed, the loser to be denied or
reported as a version conflict, one resulting state/version, and exactly one
event/outbox envelope per committed transition. It also confirms the protected
lesson source remains present. No authorization rule or lifecycle behavior was
changed, and no migration was added.

**Validation:** A newly created PostgreSQL 17 tmpfs container was verified as
mountless and loopback-bound to `127.0.0.1:5434`. Prisma Client generation and
fresh deployment of all **60 migrations** passed; exact applied checksums passed
for all 60. The focused lifecycle integration suite passed **11/11**. An initial
setup attempt created the verification marker before Prisma's fresh-schema
bootstrap and correctly failed with P3005; that disposable container was removed,
and the final run bootstrapped a new empty database before adding the marker and
passed. The focused run did not rerun the full cumulative, browser, format, lint,
type-check, build, or audit suites. Native Chromium, Playwright and axe paths
were unavailable in this environment, so earlier browser results are not
re-attributed to this new regression.

**Authorization/security:** Both competing requests use the documented active
school-owner role and the same expected version; no privilege or tenant scope
was broadened. D-063 protected history remains intact. D-064 lifecycle events
remain pending; no recipient or delivery was introduced.

**Remaining work:** Complete cumulative Phase 10/11 integration and authenticated
browser acceptance. No shared or production database, real notification,
GitHub Actions, merge or push was used. Exit gate: concurrent-mutation regression
**PASS**; overall DEL-REQ-001 and Phase 11 remain **PARTIAL**.

## Retention batch and browser smoke — 10 November 2026

The lifecycle integration file now exercises the actual `expireTrashBatch`
against an expired synthetic case. The batch moves it to `PURGE_BLOCKED`, then
an exact rerun processes zero cases. The synthetic LessonNote, revision,
LessonNoteEvent history and all existing TrashEvents/outbox rows remain; exactly
one expiry event and source envelope are added. To make the case due without a
production clock override, the test changes only that synthetic case's expiry
timestamp while the immutability trigger is disabled and re-enabled in one
transaction. The focused lifecycle file passed **10/10**.

A fresh nonce-attested PostgreSQL 17 tmpfs database applied all **60 exact
migrations**. Prisma Client generation, synthetic seed and checksum verification
passed. The cumulative local run passed **207 Node guards and 424 Vitest tests
across 49 files**; format, ESLint, TypeScript, production build and
`npm audit --audit-level=high` passed, with **zero vulnerabilities**.

Authenticated browser smoke used the synthetic seeded school owner and actual
school-trash UI. The UI showed no unauthorized or synthetic test-case content;
20 axe WCAG 2.0/2.1 A/AA rules passed with zero violations, keyboard tab
navigation exposed focus in the accessibility snapshot, and sign-out returned
to sign-in with lifecycle data concealed. This does not claim full lifecycle
workflow, revocation-race, mobile/responsive, or cumulative Phase 10/11 browser
acceptance. Chrome 148 was available and axe-core was served from the local
installed package; no external browser service or data was used.

The disposable container and private evidence directory were created only
for this run and cleaned up after validation. No real records, external
notifications, GitHub Actions, production deployment, merge or push occurred.
Phase 11 remains **PARTIAL**; Phase 10/11 outbox delivery still follows D-064.

## Fresh integrated lifecycle rerun — 12 November 2026

At source `eb09316d59d4c6f3b9d3181966bfd67929fb17d8`, a newly created
`postgres-test` container was verified as PostgreSQL 17, mountless,
tmpfs-backed and bound only to `127.0.0.1:5434`. Prisma generation and fresh
deployment, read-only nonce attestation, and exact checksums for all **89
integrated migrations** passed. The focused lifecycle file passed **12/12**,
covering its current tenant/role, restore, concurrency, hold, expiry,
`PURGE_BLOCKED`, atomicity, outbox-isolation and revocation tests. The command
itself exited successfully and the container was removed. The enclosing shell
returned 1 only in a post-test grep used to print the summary; the retained
private Vitest log confirmed one file and 12 passing tests.

This rerun adds database evidence only: it did not rerun the authenticated
browser, production build, cumulative suite or production scheduler. Protected
lesson/audit history remains retained under D-063; no generic source
disposition or Phase 10 lifecycle delivery is enabled under D-064.

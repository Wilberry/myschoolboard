# Phase 10–12 final local publication review — 3 December 2026

**Decision:** stop at the local publication-review gate. This report is not publication, merge, deployment, production-readiness, or business/operational approval.

## Candidate and repository checkpoint

- Published integration baseline and unchanged remote integration head: `beefcc413eaec957338fb7fefd11c63bd17c59c6`.
- Final tested runtime/evidence candidate: `0803db324866ebda15325384d802258f8da8076d`.
- Required ancestors confirmed: `af486cae9d3537e180c03bcd184b8b4f18c421b5`, `30fcd88b9373e91cfeb1a39eebb715f558b614a3`, and `0803db324866ebda15325384d802258f8da8076d` all descend from the published baseline.
- At the tested candidate, the branch was 12 commits ahead of `origin/integration/phase10-11-d064`; no local commit was discarded or rewritten. The remote `main` head remained `d4459d827e8529ea8daddb73f7e842d8c47c12ab`.
- This review adds documentation only after the tested candidate. The runtime candidate remains `0803...`; the final evidence-documentation commit is separate and is not represented by the tested build. No push occurred.

## Commit inventory and changed-file purpose

All 12 local commits after `beefcc4` are preserved. No production application route, schema or migration was changed in this stack; additions are acceptance tests, build/verification harnesses and evidence documentation.

| Commit | Purpose and files |
| --- | --- |
| `eeb02843caa5a460a3abfdefedd022077725b89c` | Record Wilson cumulative/browser evidence: `docs/quality/PHASE10_11_ACCEPTANCE_GAPS_20261112.md`, `docs/quality/PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md`. |
| `86ea81d16283b94570dc0f64235b855154002691` | Attest one browser build for reuse: `scripts/phase10-browser-build.mjs`; class/library, learning, result-sheet and security browser wrappers. |
| `3a972402affd0ebe63c34d579a2547cbf4944fbf` | Isolate runtime caches and guard build identity: `scripts/phase10-browser-build.mjs`, `scripts/phase10-browser-build.test.mjs`. |
| `731c5b140f29d69e455ba41f3999f0be11e2f63d` | Reconcile shared-build evidence: acceptance gaps and source-recipient matrix. |
| `6cec40077daff9f0ccab188e555d0670b63c2f2b` | Test exact attendance notification recipients: `src/modules/attendance/routes.integration.test.ts`, `src/modules/notifications/testing/delivery-evidence.ts`. |
| `04f430023550b6fd401c602c37baad2375fe22be` | Test teacher lesson outcome notifications: `src/modules/lesson-notes/review.integration.test.ts`. |
| `8418e3b96001176b0c80012d308121eef4f28881` | Attribute fee and receipt notifications to source events: `src/modules/fees/financial-accounts.integration.test.ts`. |
| `af486cae9d3537e180c03bcd184b8b4f18c421b5` | Record/guard the official cumulative build for browser reuse: `package.json`, `scripts/verify-local.mjs`. This is the last complete cumulative candidate. |
| `54f8801c15717fb876078dca94b7dc037992884d` | Document exact source attribution and cumulative evidence: acceptance gaps and source-recipient matrix. |
| `f93db7ab92acdc4716124a69c07395d81ef5d6d1` | Test report-owner acknowledgment delivery: `src/modules/assessments/questions.integration.test.ts`. |
| `30fcd88b9373e91cfeb1a39eebb715f558b614a3` | Test exact pre-release learning deliveries: `src/modules/learning-assignments/assignments.integration.test.ts`. |
| `0803db324866ebda15325384d802258f8da8076d` | Record scoped recipient delivery evidence in the source-recipient matrix. |

The complete baseline-to-candidate diff is 16 files (1,005 insertions, 92 deletions). Paths grouped by purpose above are the complete changed-file inventory for the 12 commits.

## Same-build cumulative and authenticated browser verification

The official cumulative run at `0803...` verified:

- Source SHA `0803db324866ebda15325384d802258f8da8076d`.
- Build ID `Ze2XI98KYYeAnenyNF1m7`.
- Artifact SHA-256 `530fcc511ea3bf51761e36047ad3ca2439a3df84b848309f1d182883ba5fde6c`.
- 90/90 exact migration checksums; Prisma validation and generation; synthetic seed; 222 regression guards; 58 Vitest files passed, 1 skipped; 536 tests passed, 1 skipped; the dedicated nonce-attested fixture was exercised by the guarded teacher-assignment wrapper; formatting, ESLint, TypeScript, production build and complete installed-tree audit (zero findings).
- Fresh disposable PostgreSQL 17, nonce attestation, loopback-only binding, project ownership checks, fail-closed guards and isolated runtime cache were retained. No shared or production database was accessed.

All ten guarded authenticated browser executions consumed the same recorded source/build/artifact and used fresh disposable fixtures:

| Browser execution | Result |
| --- | --- |
| Class and library | 6/6 and 7/7 |
| Security | 5/5 |
| Result sheet | 6/6 |
| Attendance corrections | 5/5 |
| Teacher assignment | 6/6; dedicated fixture and focused source integration also passed |
| Academic lesson | 3/3 |
| Learning | 10/10 |
| Family/report/finance | 4/4 |
| Terminal guardian revocation | 4/4 in an independent run |
| Official notices | 12/12 |

History reauthorization passed in the notices suite. Persisted BFCache restoration was not exercised: Chromium reported that the private `no-store` response was not restored. These are separate acceptance requirements; no cache or security header was weakened. Detailed source/event mappings are in the [source-recipient matrix](./PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md).

## Approved source-recipient audit

The newly closed engineering gaps have direct evidence: attendance exact reviewer/submitter delivery (11/11), lesson review outcomes (11/11), distinct fee-account/receipt source attribution (14/14), report-owner acknowledgment (20/20), and pre-release learning transitions (25/25). Their focused test files and exact tested SHAs are listed in the matrix. At `0803...`, all ten authenticated browser runs also passed. No remaining engineering gap was identified among enabled, explicitly approved recipient contracts.

**Awaiting business approval (D-064):** Membership/`ScopeGrant` permission notifications, school/subscription operational lifecycle audiences, and Phase 11 `TrashEventOutbox` delivery remain pending with no recipient resolver. Do not deliver or infer recipients. Unsupported sources under D-P10-005 remain pending.

**Awaiting operational approval:** Production retention scheduling, operator identity/ownership, durable monitoring and alert routing, retention execution and restart exercises remain unapproved. Local verification does not establish operational readiness.

## Phase 10 and Phase 11 status

Phase 10, P10-07 and P10-08 remain **PARTIAL**. Source-level delivery work for the approved adapters is directly tested, but whole-phase closure is not claimed. P10-08's cumulative and shared-build checks pass, while persisted BFCache remains unverified under private `no-store` and outstanding phase-level reconciliation remains open.

Phase 11 engineering evidence is preserved: authenticated retention lifecycle, concurrency, rollback/retry, exact backlog observability, `PURGE_BLOCKED` preservation and process-kill recovery. The pinned lifecycle suite recorded 17/17; the complete candidate Vitest passed 536/1. The separately recorded SIGKILL case passed 1/1 with lifecycle 15/15 on the worktree based on `02ac6f5`; this demonstrates local uncertain-transaction recovery only. DEL-REQ-001 remains **PARTIAL**.

Before any production scheduler is enabled, obtain written approval for the scheduler and least-privilege application entry point; cadence/execution budget; named owner and coverage/escalation; fresh authenticated operator identity; timeout/overlap and safe-stop controls; durable run freshness/backlog/failure metrics; alert thresholds/routing/on-call response; retention execution ownership and rollout/rollback; and an authorized restart/recovery exercise. No production schedule or operational change was made.

## Phase 12 readiness and preservation review

The independent `quality/phase12-production-readiness` branch at `5097b6e4babebcffdeabaea7645f23efab0693f8` records a successful **synthetic local** encrypted restore verifier: fresh disposable PostgreSQL 17 tmpfs source/target, 58/58 checksums, wrong-key/tamper rejection, 84 tables, 65 rows, 453 application constraints, function/index checks and unchanged source fingerprint. The separate transaction-recovery probe at `1b3a76bef300390a7e7b32cabda205848851a665` passed rollback, fresh transaction and idempotent replay on a task-owned nonce-attested loopback/tmpfs PostgreSQL 17 container; the probe schema was explicitly absent after cleanup, and the container was removed. Neither result proves production backup or recovery readiness.

The preservation branch remains isolated. Its reviewed scope includes body-size/UTF-8/deadline hardening across 13 finance routes, new request-reader tests, dependency/lockfile changes, encrypted restore verification tooling and readiness docs. It does not contain the Phase 10/11 integration stack. No automatic integration was attempted. On 3 December, the branch's full installed-tree audit reported 14 high-severity development-tooling entries; the separate `npm audit --omit=dev` reported zero. Reconcile this current audit and the manifest/lockfile with the integration candidate before any future incorporation.

Still requiring approval: backup owner/custodian; retention; encryption and key custody/rotation; RPO; RTO; and an authorized non-production recovery exercise with approved source and target. No shared or production database was accessed. Production recovery readiness remains **NOT VERIFIED**.

## Cleanup, publication boundary and recommendation

The main cumulative/browser PostgreSQL containers were removed; Phase 12's disposable container was removed after explicit schema cleanup; ports 5434 and 3001 were verified free. Private evidence logs/manifests remain on Wilson outside Git. The temporary notice launcher and task-installed dependencies in the preservation worktree are to be removed before final verification; preserve the separate branch and its tracked history.

PRs #111, #112 and #113 were verified open and draft; they were not edited. No push, merge, deployment, GitHub Actions run, production scheduling or shared/production DB access occurred.

**Recommendation:** retain `0803...` as the tested runtime candidate and keep this review/documentation commit separate. Do not publish or merge until the remaining product/operations approvals and P10-08/Phase 11/Phase 12 publication gates are reviewed. At the final local review gate, publish only after an authorized reviewer approves the exact commit stack, updated evidence, dependency state and outstanding acceptance limitations. Phase 10, Phase 11, P10-07, P10-08 and DEL-REQ-001 remain **PARTIAL**.

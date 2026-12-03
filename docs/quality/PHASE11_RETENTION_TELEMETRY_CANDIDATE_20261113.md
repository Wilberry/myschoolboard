# Phase 11 local retention telemetry candidate — 13 November 2026

**Status: LOCALLY VERIFIED at `e2925ee2f9b810fa2a3652e19451f7cb726faa98`;
Phase 11 DEL-REQ-001 remains PARTIAL. This is not a production scheduler.**

## Scope and rationale

The existing explicit `verify:phase11:retention` command requires a current
platform-operator session and nonce-attested, disposable PostgreSQL identity.
Its completion output previously contained only `processed` and
`physicalDeletes: 0`. This candidate provides bounded, privacy-safe structured
run outcomes for that **same development-only command**. It changes neither
`expireTrashBatch` nor lifecycle SQL, authorization rules, retention periods,
notification recipients, immutable history or any deployed endpoint.

A run now emits a single schema-versioned JSON record with an opaque random
run ID, UTC start/end, elapsed duration, outcome, processed count on confirmed
success, allowlisted failure stage on failure, and `physicalDeletes: 0`.
Records explicitly set `backlogMeasured: false` and
`alertingConfigured: false`; they do not purport to supply backlog measurements
or alerts. Raw exception messages, stack traces, session cookies, actor IDs,
case IDs, SQL, school identifiers and content are never added to the record.
A failed cleanup is a failed run, even if the batch previously committed;
operators must inspect authorized case history before retrying.

The entry point still attests **before** reading the operator session or
enabling Phase 11. Failed attestation and missing/revoked authentication never
invoke the batch. The application service continues to enforce actual
platform-operator authority. No automated retry or production schedule exists.

## Files and authorization implications

- `scripts/phase11-retention-telemetry.mjs`: strict allowlisted record builder
- `scripts/phase11-retention-operator.mjs`: single invocation, safe failure
  stages and unconditional disconnect, with injectable synthetic test boundaries
- `scripts/phase11-retention-telemetry.test.mjs`: offline Node unit tests
- `scripts/run-phase11-retention.ts`: consumes the above within the existing
  disposable-only, authenticated command
- `package.json`: includes the new test in unchanged Node guard command chains
- This document: records exact scope and remaining evidence

**No migrations, application HTTP routes, scheduled tasks, access expansions,
new SQL queries, external sends or production configuration are introduced.**
D-063 protected history remains non-purgeable and `PURGE_BLOCKED`; D-064 trash,
permission and operational lifecycle notification audiences remain pending.

## Actual verification

The candidate was applied to clean integration source
`5d2589f403294f5dabb36b61fe3bcd53256ad1c6`; implementation source is committed
as `e2925ee2f9b810fa2a3652e19451f7cb726faa98`.

- **PASS 14/14** focused dependency-free Node tests with synthetic injected
  authentication, attestation and batch results. They cover bounded successful
  and zero-work records, safe failure stages, malformed counts/IDs/timestamps,
  omitted sensitive input, preflight ordering, denied/missing authentication,
  cleanup reporting and no scheduler.
- **PASS 221/221** Node regression guards.
- **PASS 12/12** Phase 11 lifecycle integration tests on a fresh PostgreSQL
  17.11 database.
- **PASS 530 tests; 1 skipped** across 58 passed and 1 skipped Vitest files
  through `npm test`. The skipped test remains skipped and is not counted as a
  pass.
- **PASS 89/89 exact applied migration checksums** after fresh deployment;
  Prisma generation and synthetic seed (2 schools) passed.
- **PASS** Prettier, ESLint, TypeScript, production build using synthetic
  local configuration, and `npm audit --audit-level=high` (0 vulnerabilities).
  `npm run verify:local:guards` also passed 221/221.
- Local environment: Node 22.23.2, npm 10.9.8, Docker 29.7.2 over
  `unix:///var/run/docker.sock`; PostgreSQL 17.11 ran mountless on tmpfs with
  only `127.0.0.1:5434` exposed. Preflight attested the database read-only.
  At least 5 GB remained available; the test service was removed and port
  5434 released.
- An initial migration attempt stopped at Prisma P3005 because the nonce marker
  had been created before deployment. Inspection showed it was the only public
  table; only that test-created marker was removed from the disposable database.
  Migrations then deployed successfully and the nonce marker was recreated
  afterward. No migrations were changed.
- `npm ci` and the `verify:local` wrapper were not run; dependencies were
  already installed and dependency manifests were unchanged. The local CI
  commands were executed manually and sequentially. No browser was needed for
  this command-only change. The authenticated retention command itself was not
  invoked; the orchestration tests use synthetic dependencies and no database
  mutation, cookie, session or operator identity.

## Remaining acceptance and operational limits

DEL-REQ-001 remains PARTIAL. This candidate emits one allowlisted JSON record
to the explicit local command's stdout/stderr; it is not durable or monitored
telemetry, backlog/staleness monitoring, alert routing, a restart rehearsal,
approved scheduler cadence, production identity or a production runbook.
Production operational evidence and an authenticated operator-run exercise
remain open. Review unknown transaction outcomes before any retries. Do not
use this development command on a shared or production system.

## AGENTS.md checkpoint

- Phase and milestone: Phase 11, safe local retention-run observability
- Requirements: DEL-REQ-001 and operations/security evidence only
- Source/data migrations: none
- Tests authored: 14 dependency-free Node test cases
- Actual tests: 14/14 focused Node, 221/221 guards, 12/12 lifecycle integration,
  530 passed/1 skipped Vitest; 89 exact migration checksums
- Build/lint/typecheck: production build, ESLint, TypeScript and formatting PASS;
  dependency audit 0 vulnerabilities
- Authorization/privacy: existing operator attestation preserved; no audiences
- Deviations: initial disposable DB marker ordering corrected; no production
  schedule, physical deletion or live operator run
- Documentation updated: candidate, operations contract, cumulative checkpoint,
  acceptance gaps, traceability, functional requirement status and roadmap
- Remaining action: define/approve production monitoring and scheduler contract,
  exercise authorized restart/recovery, and complete remaining Phase 11 sources
- Exit: **PASS for local telemetry and cumulative local gates; BLOCKED for
  DEL-REQ-001 acceptance**

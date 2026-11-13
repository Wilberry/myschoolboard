# Phase 11 authenticated retention CLI — local acceptance candidate

**Status: LOCALLY VERIFIED, DISPOSABLE DATABASE ONLY.** The authenticated
child-process acceptance passed at source commit
`98507e69e448ceb0905acfb88d3be96f60787973`. No application retention logic,
notification resolver, database schema, operator authorization, production
scheduler, or protected-history policy was changed.

## Acceptance contract

The new focused integration test builds a fresh synthetic teacher note and
platform-trash case using existing authenticated routes. Only inside the
pre-attested, disposable local test database, it advances this synthetic
case's expiry timestamp using the repository's existing transactional
fixture technique. It invokes `scripts/run-phase11-retention.ts` through the
installed `tsx` binary in a separate Node process, with a minimal allowlisted
environment. The child must perform its own database nonce attestation and
session authentication before enabling the Phase 11 mutation flag.

The test checks that:

- A mismatched nonce fails at `ATTESTATION`, without processing the due case.
- A missing session fails at `AUTHENTICATION`, without processing the case.
- A current but unauthorized teacher session fails at `EXECUTION`.
- The exact authenticated platform operator transitions the one due case to
  `PURGE_BLOCKED`; the immutable event and outbox each gain exactly one entry.
- Source lesson notes and revisions remain present: `physicalDeletes: 0`.
- A second independent CLI invocation succeeds with zero new transitions,
  preserving the event/outbox counts (at-least-once idempotency).
- Every command result contains a single strictly allowlisted JSON run record;
  no session cookie, SQL details or authentication secret are displayed.

This verifies the **local disposable-only operator path**, not production
operator provisioning, durable telemetry, monitoring, alerting, backlog
measurement, deployment scheduling, retries after process crashes, or a live
recovery procedure. D-063 protected academic and audit history remains
non-purgeable; D-064 lifecycle outbox recipient delivery remains pending.

## Local verification and evidence

The test ran on a fresh PostgreSQL 17 database with all migrations deployed
before nonce-marker creation. The database was nonce-attested, mountless on
tmpfs and bound only to `127.0.0.1:5434`. Exact migration checksum verification
passed **89/89**. The focused command and full lifecycle suite both exited 0:

```bash
npx vitest run src/modules/trash/lifecycle.integration.test.ts \
  -t 'runs authenticated retention CLI with safe replay'
npx vitest run src/modules/trash/lifecycle.integration.test.ts
```

- Focused CLI case: **1 passed, 12 filtered out**.
- Complete Phase 11 lifecycle integration file: **13/13 passed**.
- Current-source cumulative gates at `98507e69e448ceb0905acfb88d3be96f60787973`:
  **221/221** Node guards; **531 passed, 1 skipped** Vitest tests across
  **58 passed, 1 skipped** files; Prettier, ESLint, TypeScript, production
  build and `npm audit --audit-level=high` passed, with **0 vulnerabilities**.
- Prisma generation and fresh migration deployment passed; the migration
  checksum gate passed **89/89**. Synthetic local seed and read-only nonce
  attestation passed.
- The full runner command exited 0. Cleanup removed the disposable PostgreSQL
  container and released port 5434. No application server or browser profile
  was started for this integration test.
- `npm ci` and the `verify:local` wrapper were not run; dependencies were
  already installed and the wrapper's first step is the CI-only `npm run ci`
  command. Equivalent local database, format, lint, type, Node/Vitest, build
  and audit gates were run sequentially. No GitHub Actions were used.

The test uses 60-second bounded child-process invocations and a 240-second
Vitest timeout. Results verify only the local disposable operator path, not
production scheduler identity, durable telemetry, monitoring, backlog
measurement, alerting, process-crash recovery or a live runbook. DEL-REQ-001
remains **PARTIAL**. D-063 protected history and D-064 pending notification
audiences are unchanged.

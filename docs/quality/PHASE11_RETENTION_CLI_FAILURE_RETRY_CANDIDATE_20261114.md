# Phase 11 retention CLI failure/retry — local acceptance

**Scope:** DEL-REQ-001, Phase 11 operations contract; D-063 and D-064 unchanged.

At source commit `dd81156ba921aff4e5580520fdaa66099a8f7873`, the lifecycle
integration suite verifies a synthetic transactional outbox failure followed
by an independently authenticated CLI retry. This is local disposable-database
evidence only. No application runtime, migration, authorization contract or
notification audience changed.

## Acceptance results

- A synthetic teacher draft was moved to school trash and into platform
  custody through existing authorized operations.
- In the nonce-attested disposable database only, a uniquely named trigger
  forced the retention transition's outbox insert to fail. The CLI returned a
  safe `EXECUTION` failure record. The case remained `PLATFORM` at version 2;
  event and outbox counts were unchanged.
- The test removed only its own trigger and function in `finally`.
- A new CLI process reattested and reauthenticated, committed exactly one
  `PURGE_BLOCKED` transition and one immutable event/outbox pair, and preserved
  the lesson and revisions. A third process reported zero work and did not
  duplicate history.
- This is a controlled transaction failure followed by fresh-process retry.
  It does not simulate SIGKILL or prove deployment restart behavior.

## Local verification

- Fresh PostgreSQL 17 database: **PASS**, empty before migrations,
  mountless-tmpfs, no mounts, loopback-only on `127.0.0.1:5434`.
- Prisma generation and fresh migration deploy: **PASS**; exact checksums
  **89/89 PASS**; read-only nonce attestation: **PASS**.
- Focused failure/retry test: **1/1 PASS**, 13 unrelated tests filtered out.
- Complete lifecycle integration file: **14/14 PASS**.
- Node regression guards: **221/221 PASS**.
- Full Vitest: **532 passed, 1 skipped** (58 passed and 1 skipped files).
- Prettier, ESLint, TypeScript, production build and
  `npm audit --audit-level=high`: **PASS**, 0 vulnerabilities.
- Complete local gate command exited 0. The owned disposable container was
  removed and port 5434 released. No browser or application server was started.
- `npm ci`, the `verify:local` wrapper and GitHub Actions were not run;
  local gates were run sequentially. No shared or production database,
  external notification, deployment or physical purge was used.

## Remaining boundaries

DEL-REQ-001 remains **PARTIAL**. Production scheduler identity/cadence,
durable metrics, backlog/freshness monitoring, alerting, process-crash recovery
and production operator credentials remain unverified. D-063 protected history
remains non-purgeable, and D-064 notification audiences remain pending.

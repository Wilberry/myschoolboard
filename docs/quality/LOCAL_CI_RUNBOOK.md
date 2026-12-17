# Local CI Verification Runbook

## Purpose and scope

GitHub-hosted Actions jobs for draft PR #1 could not acquire a runner on 2026-10-11. The owner reports an account billing restriction and has chosen **local execution** of the existing CI checks until GitHub Actions is available. This is a delivery workaround, not a bypass of the failing security audit or a production-release exception.

The script `scripts/verify-local.mjs` executes the **same GitHub CI npm commands in the same order**, plus `npm run verify:migration-checksums` **immediately after `db:deploy` and before `db:seed`**, including the final unchanged `npm audit --audit-level=high`. The extra step performs exact SHA-256 checks of every applied migration on the guarded disposable local database and fails closed for missing, altered, duplicated or unfinished migrations. It stops at the first failed command and returns a nonzero exit status. The Node built-in test `scripts/verify-local.test.mjs` checks target guards, verifies the hosted-CI command list remains identical to the tracked workflow, and checks the extra local checksum step ordering. The GitHub Actions workflow is not modified or disabled.

The script **does not start Docker, create databases, select a shared environment, merge branches, or deploy**. The owner must inspect and start the disposable database deliberately.

## Prerequisites

- Use a checked-out and reviewed branch/commit. Fetch or switch branches without overwriting local untracked work. Record `git rev-parse HEAD` before verifying.
- Install **Node.js 22**, npm, and Docker with Docker Compose. Verify that TCP port **5434** is not forwarded to a shared system or occupied by an unrelated database.
- Use a **disposable local PostgreSQL test instance only**, created from the repository `postgres-test` Compose service. It uses tmpfs and loopback port `127.0.0.1:5434`. **Never point the runner at the development database (port 5433), a production database, shared DB, or an SSH tunnel to one.**
- Use synthetic test credentials only. Environment variables below belong in the local shell; do not commit a credentials file.

## Start disposable PostgreSQL

From the project root, after confirming port 5434 and the Docker context target your own development machine:

```sh
docker compose --profile test up -d postgres-test
docker compose --profile test ps postgres-test
```

The database starts empty on first run. The `postgres-test` service has an ephemeral tmpfs data directory; removing the service discards its data. Do not use the development `postgres` service for CI.

## Configure test-only environment (bash / zsh)

```sh
export NODE_ENV=test
export TZ=UTC
export TEST_DATABASE_DISPOSABLE=1
export ALLOW_DEMO_SEED=1
export TEST_DATABASE_URL='postgresql://myschoolboard:local_test_password@localhost:5434/myschoolboard_test?schema=public'
export DATABASE_URL="$TEST_DATABASE_URL"
export BETTER_AUTH_SECRET='synthetic-local-test-secret-32-characters-minimum'
export BETTER_AUTH_URL='http://localhost:3000'
export DEV_ADMIN_EMAIL='admin@myschoolboard.test'
export DEV_ADMIN_PASSWORD='synthetic-local-test-password-42'
```

These examples are **local test data, not production secrets**. Do not reuse them in staging or production. Shell variables override ordinary `.env` defaults used by Prisma and application tooling.

The disposable PostgreSQL session must report `UTC` from `SHOW TimeZone`.
The supplied `postgres-test` service sets this explicitly. If running a
standalone disposable cluster instead, start that cluster with
`-c timezone=UTC` before applying migrations. The ordinary development, shared
and production services are not changed by this test configuration.

## Preflight and run (only when ready to verify)

```sh
node --test scripts/verify-local.test.mjs
npm run verify:local:preflight
npm run verify:local
```

The preflight validates environment markers, exact URL equality, PostgreSQL protocol, loopback host, port 5434, database `myschoolboard_test`, local Better Auth origin, and synthetic seed credentials **before** migrations or seeding. Validation of URL strings cannot prove that a localhost port is not tunneled to a shared system; the operator must verify the Docker context and endpoint.

The full runner then executes:

1. `npm ci`
2. `npm run db:generate`
3. `npm run db:deploy`
4. **`npm run verify:migration-checksums` — local-only exact applied-migration verification**
5. `npm run db:seed`
6. `npm run format:check`
7. `npm run lint`
8. `npm run typecheck`
9. `npm test`
10. `npm run build`
11. `npm audit --audit-level=high`

The final audit must run without reduced thresholds. Historical security-advisory counts are not current evidence: inspect the **actual** audit output for the exact commit. **Do not remove, skip, weaken, or fake that result.** An apparently successful test/build stage is not a successful full local acceptance gate. When a step fails, capture its command, exit code, relevant log excerpt, and exact commit SHA without exposing tokens or credentials. Rerun after a reviewed fix.

The Vitest test setup also requires the disposable database guard. Neither this runbook nor the runner authorizes a reset of the development/production database.

## Cleanup and reporting

When the user explicitly finishes with the disposable test service:

```sh
docker compose --profile test stop postgres-test
docker compose --profile test rm -f postgres-test
```

This addresses **only** `postgres-test`; do not run `docker compose down -v`, which could remove the separate development database volume.

Report the exact commit SHA, Node/npm versions, Docker test service confirmation, commands executed and outcomes, test counts, migrations applied, audit findings, and residual blockers. If GitHub billing/runner scheduling is restored later, the **unchanged** GitHub workflow must also be run and reviewed before any production release.

## Private school route prerender validation

With Next.js 16 Cache Components enabled, school portal pages can read
`headers()`, `params` and school-specific PostgreSQL data only after an
incoming request. The shared `app/schools/[schoolId]/layout.tsx` renders an
authorization-neutral, non-identifying `Suspense` placeholder around school
pages. The child pages retain all their separate active-membership,
role, verified-section and tenant-specific authorization checks. The layout
does **not** authorize requests, cache private data or provide access to a
school. Do not insert personally identifiable data or school identities into
the shared fallback.

Run `node --test scripts/school-private-rendering-guard.test.mjs` as a
focused regression check; the guard also runs through the repository's
existing `npm test` and `npm run verify:local:guards` commands.
A passing source guard does not replace the `npm run build` prerender gate
or signed-in, revoked, foreign-tenant and unauthenticated browser checks.
If the build reports another uncached-runtime page, preserve the route name
and first useful error without weakening authorization or using
`instant = false` just to bypass the failure.

## Synthetic fixture setup and hook timeouts

The Phase 6 attendance corrections, Phase 7 private question bank, and
section-scoped lesson-review integration suites each register multiple
synthetic users through real Better Auth sign-up and sign-in operations,
then construct a tenant-bound academic test fixture before running assertions.
On the verified local laptop, their implicit Vitest 10-second `beforeAll`
timeout intermittently expired even when other authenticated suites passed.

Only those three **fixture-setup hooks** have an explicit 45-second timeout.
Test-case timeouts, authorization checks, tenant scoping, assertions,
transaction semantics and the global `vitest.config.ts` timeout remain
unchanged. This is not evidence that the suites pass: rerun each against the
previously inspected disposable, loopback-only PostgreSQL service and report
the full suite results. A hook timeout after 45 seconds is a real failing gate;
do not skip or silently retry until green. No migration/reset is required
when the expected schema already exists.

## Full-suite authentication-fixture hook budget checkpoint (2026-10-20)

The first owner-run cumulative `npm test` on commit `1404636` completed all
59 Node source guards and reported **260 Vitest passes**, **42 skipped**
tests and **six failed suites** out of 37. All six failures were
`beforeAll` hooks that exhausted Vitest's 10-second default while
creating and signing in synthetic users and preparing disposable database
fixtures. No test assertions from the 42 skipped cases were executed.

The follow-up branch `fix/phase1-7-full-suite-fixture-hooks` supplies an
explicit **45-second limit only for the `beforeAll` hook** in each of
these six suites: `attendance/reads.integration.test.ts`,
`attendance/routes.integration.test.ts`,
`form-teachers/route.integration.test.ts`,
`sections/routes.integration.test.ts`,
`students/routes.integration.test.ts`, and
`timetable/routes.integration.test.ts`. These match the already
established bounded setup-hook allowance for attendance corrections,
assessment questions and lesson reviews.

The global Vitest configuration, per-test timeout and every security,
tenant, membership, audit and rollback assertion remain unchanged.
This is **authored remediation, not yet locally verified**. Check each
fixture setup against the previously inspected tmpfs-backed PostgreSQL
`postgres-test` service, first in a focused run, then the full `npm test`.
A setup exceeding 45 seconds or any HTTP/assertion failure still fails.
Do not disable isolation globally to improve startup time without a
separate investigation into shared authentication mocks and state leakage.
The local `npm run verify:local:preflight` verifies environment
markers but cannot establish that the database server is reachable.

## Full-suite authentication fixtures: remaining hooks (2026-10-20)

The local full-matrix verification at exact commit `fa4eb78` confirmed
that the **six suites** updated in PR #92 now all execute and pass
(**42/42**). `npm run format:check`, `npm run lint`, `npm run
typecheck` and the disposable-test preflight all passed. The full
`npm test` run again passed all **59/59** source guards and reported
**284 passed / 18 skipped** Vitest tests across 37 files: **34
passing files, three failing files**. All 18 skipped cases came from
10-second synthetic-account `beforeAll` timeouts in:

- `src/modules/academics/config.integration.test.ts` (five cases)
- `src/modules/attendance/policy.integration.test.ts` (seven cases)
- `src/modules/lesson-notes/routes.integration.test.ts` (six cases)

A repository-wide scan of all **25 integration test files** also
identified three previously passing suites with *unbounded*
authentication/tenant fixture hooks:
`academics/period-lifecycle.integration.test.ts`,
`platform/school-lifecycle.integration.test.ts` and
`tenancy/school-route.integration.test.ts`. The three
teacher-assignment suites already have explicit 30-second setup hooks;
other multi-account suites previously received explicit 45-second
setup hooks. The six remaining unbounded authentication `beforeAll`
hooks therefore receive the same **45-second** budget in the next
stacked verification branch. Each test-file diff is exactly **one
hook-timeout argument**, with all existing test bodies, assertions,
audits, authorization checks, global configuration and source behavior
untouched.

This is **authored, not locally executed** on the new branch. The
18 skipped tests from `fa4eb78` have **no verdict**. First verify
the complete set of six bounded fixtures, then run `npm test` and
preserve the full pass/fail/skip summary. If the same setup fails at
45 seconds, investigate Better Auth fixture throughput and database
latency; do not silently skip, raise global timeouts or disable
Vitest isolation to mask it. Separately run the production build and
both strict/production-only dependency audits. The full strict
dependency audit remains a release blocker until a verified fix
or separately authorized security disposition.

## Read-only migration checksum verification (2026-10-21)

Prisma `migrate status` reports whether migrations are applied;
it does not by itself provide independent
byte-for-byte evidence that every tracked historical
`migration.sql` still matches the checksum recorded
in the target database. The new optional
`npm run verify:migration-checksums` step compares the
SHA-256 of every tracked `prisma/migrations/*/migration.sql`
with the immutable `_prisma_migrations.checksum` metadata.
It **fails closed** on missing, unexpected, duplicate,
rolled-back, unfinished, or edited migration records.
It performs only a `BEGIN READ ONLY` transaction plus
a single `SELECT` against
`public."_prisma_migrations"`. No migration,
reset, seed, audit modification or database
repair is performed.

Run this **only after** confirming the actual local
Docker context, exact disposable PostgreSQL service,
its tmpfs mount, real loopback-only port 5434, and
the synthetic environment used by
`npm run verify:local:preflight`. Then run:

```sh
npm run verify:local:preflight
npx prisma migrate status
npm run verify:migration-checksums
```

Expected checkpoint: **36 exact applied migration file hashes**.
An altered existing migration is a blocking
historical integrity incident: do not silently
edit the old SQL, delete the record or reset
a shared database to force a match.
The new pure Node tests for this verifier
run in `npm test` and
`npm run verify:local:guards`.
The new command is **not yet locally executed**
at its draft PR head. A passing checksum check
does not validate all migration business semantics
or replace real browser privacy/security tests.

## Additional Phase 8 result-evidence migration preflight (2026-10-13)

Before `npm run verify:local` on the previously specified **disposable loopback-only** test service, inspect `_prisma_migrations` for `20261013100000_phase8_result_sheet_evidence_review`. The unmerged branch corrected three invalid repeated PL/pgSQL `DECLARE` sections in this draft migration, leaving all nine variable names/types intact. An already-applied migration with a different checksum **must not be silently rewritten or replayed**. If the disposable DB was used with earlier branch artifacts, stop and inspect migration history/failed attempts first; a fresh disposable-only test instance may be provisioned according to the documented operator-controlled procedure, never by resetting a shared database.

Run the newly registered structural guard in the normal `npm test`/`verify:local:guards` path before declaring local acceptance. This guard does not replace actual PostgreSQL syntax checking, data/tenant audit tests, Vitest, Prisma migration status or strict `npm audit --audit-level=high`. The existing `npm run verify:local` command order and CI workflow remain unchanged. This checkpoint did **not** execute migrations or seeding.

## Phase 8 forward-only grading-scale width repair (2026-11-05)

The original 47 applied migration files and SHA-256 checksums must stay
unchanged. The proposed migration
`20261105000000_phase8_grade_scale_band_basis_width` is migration **48**;
only the verified disposable localhost:5434 PostgreSQL database may receive
it during this development checkpoint. Verify the prior 47 exact applied
checksums first, take a private synthetic DB backup, apply the new migration
forward-only, then verify all 48 exact hashes. Do not reset or rebase existing
migrations, treat this as fresh-bootstrap proof, or publish student results.

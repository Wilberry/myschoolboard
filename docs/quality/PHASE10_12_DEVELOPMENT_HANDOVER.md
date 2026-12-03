# MySchoolBoard development preservation handover

Phase 10, Phase 11, P10-07, P10-08 and DEL-REQ-001 remain **PARTIAL**.
This checkpoint is for continuing development on disposable infrastructure.
Production release and scheduling require separate authorization.

## Branches and provenance

| Branch                                       | Exact checkpoint                                                                                                                                                                                      |
| -------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `integration/phase10-11-d064`                | Dependency candidate `5bc893d6987d4f8a4737dfaf59dc2313908626e5`, followed by this handover-only commit. Resolve the published tip with `git ls-remote origin refs/heads/integration/phase10-11-d064`. |
| `quality/phase12-production-readiness`       | `5097b6e4babebcffdeabaea7645f23efab0693f8`, existing draft PR #113                                                                                                                                    |
| `preservation/phase12-effect-recovery-probe` | `1b3a76bef300390a7e7b32cabda205848851a665`, experimental disposable-only probe. Syntax checked after an ownership cleanup change. The preserved revision has no runtime result.                       |

The independent Phase 10 and Phase 11 draft PRs are #111 and #112. The
integration checkpoint before the minimatch candidate was
`e64bce81c1d63b19f6ecbfc7ccb2bc5688d0d150`.
See the [source and recipient matrix](PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md)
and [acceptance gaps](PHASE10_11_ACCEPTANCE_GAPS_20261112.md) for the tested
SHAs and successful, failed, skipped and blocked results.

## Set up a verification machine

Use Node.js 22 (repository CI baseline), a compatible npm with lockfile
v3 support, PostgreSQL 17 server and client tools, Docker Engine with Compose
v2 and a local Unix socket, and headed Google Chrome with a real display.
The Cloud runs used Node 24.22.3, npm 11.19.1, Docker 29.9.2 and Chrome
158.0.8127.88. Those observed versions are reference points. Install
`psql`, Bash, OpenSSL and curl. Install isolated Playwright Core under
`~/.cache/myschoolboard-browser-tools` and use the repository's axe-core
dependency. Use a Chrome build supported by the selected Playwright version.

- **Laptop:** On Linux, use native Docker and headed Chrome under your
  desktop session. On macOS or Windows, use a Linux VM for the official
  guarded runs unless the local tooling provides the expected Unix socket,
  Chrome path and graphical session. Keep ports 3001 and 5434 local.
- **Linux VM:** Install Node, Chrome, PostgreSQL 17 client tools and Docker
  Compose v2. Use a desktop session or Xvfb with a private display and no
  TCP listener. Keep Docker local to the VM. For the result-sheet wrapper
  place the integration checkout at
  `~/Desktop/project/myschoolboard-phase10-11-integration`, which that
  wrapper resolves explicitly.

Use a writable checkout filesystem reporting at least **5,000,000 KiB free**
after installing tooling. Allow at least 15 GiB free before setup where
possible. A 30 GiB or larger Linux VM disk is a reasonable starting point
for dependencies, Docker images, builds and private reports. Confirm actual
headroom with `df -Pk .`.

```bash
git clone https://github.com/Wilberry/myschoolboard.git
cd myschoolboard
git switch integration/phase10-11-d064
git status --short
npm ci
npm install --prefix ~/.cache/myschoolboard-browser-tools playwright-core
```

## Official local gates

Use a clean shell and synthetic identities. Clear inherited application
feature flags and database variables before configuring the verification
environment. Check ports 5434 and 3001 are free. For the cumulative verifier,
start a fresh project-scoped container using
`docker compose -p msb-handover --profile test up -d --wait postgres-test`.
Inspect that the container belongs to that Compose project, publishes only
`127.0.0.1:5434`, and uses tmpfs at `/var/lib/postgresql/data` with no
persistent database volume. This service defines the synthetic
`myschoolboard_test` database and local test credentials in Compose.

Set `NODE_ENV=test`, `TEST_DATABASE_DISPOSABLE=1` and `ALLOW_DEMO_SEED=1`.
Point both `DATABASE_URL` and `TEST_DATABASE_URL` to that same database at
`127.0.0.1:5434` using the synthetic Compose credentials. Set
`BETTER_AUTH_URL=http://localhost:3001`, generate a fresh
`BETTER_AUTH_SECRET` with `openssl rand -hex 32`, and set synthetic
`DEV_ADMIN_EMAIL` ending in `.test` and a random `DEV_ADMIN_PASSWORD`
of at least 12 characters. Keep these values out of commits and logs.
Run `npm run verify:local:preflight`, generate Prisma with
`npm run db:generate`, and apply fresh migrations with `npm run db:deploy`
only after verifying container ownership and isolation.

Generate `PHASE9_TEST_DATABASE_NONCE` independently with
`openssl rand -hex 24`. In that confirmed disposable container only,
create `public.myschoolboard_disposable_verification_marker` with
`id text PRIMARY KEY, nonce text NOT NULL` and insert the `phase9-local`
row with the same nonce using a bound psql variable. Export the nonce,
run `npm run verify:phase9:preflight`, then
`npm run verify:phase9:local` and `npm audit --json`. The official runner
includes dependency installation, migration checksums, seed, static checks,
the full test suite, build and the mandatory audit. Remove the task-owned
Compose stack with `docker compose -p msb-handover --profile test down`
before the browser wrappers, which create and clean up their own databases.

```bash
npm run verify:phase10:class-library-browser
npm run verify:phase10:security-browser
bash scripts/verify-phase10-result-sheet-browser.sh
for suite in learning academic family attendance-corrections teacher-assignment; do
  bash scripts/verify-phase10-learning-browser.sh "$suite" || break
done
PHASE10_FAMILY_REPORT_END_STATE=guardian-revocation npm run verify:phase10:family-browser
```

For notices, use `npm run verify:phase10:browser` with the authenticated
synthetic fixture, guarded database identity and loopback production app
required by the runner. See its preflight, the source-recipient matrix and
the notice fixture staging test. Use the matrix to reconcile all suites
against a pinned source and build. Retain actual browser output privately.

## Continue in this order

1. Run the full cumulative gate on the minimatch 11.0.10 candidate.
   Isolated clean install, zero-finding installed-tree audit, lint and
   formatting passed. Full cumulative and browser evidence belongs to
   its separately pinned run.
2. Reproduce class Forward on the official combined wrapper. In
   P10-CLASS-BR-04, the student opens the released class announcement,
   returns Back to the list, then moves Forward to the release URL.
   Back passed twice. Forward showed “This page couldn’t load” before the
   current-record assertion timed out. Capture browser console and
   document/Flight response status and cache metadata with synthetic data.
   Keep the privacy checks, timeouts and original assertions in force.
3. Run the guarded learning suite with sufficient storage and reconcile
   P10-07 supported recipients and authenticated delivery, revocation,
   isolation, deduplication and privacy. P10-08 still needs cumulative
   evidence and a disposition for persisted BFCache under private no-store.
   Preserve D-064 pending audiences and unsupported delivery paths.
4. For Phase 11, use the
   [retention operations contract](PHASE11_RETENTION_OPERATIONS_CONTRACT_20261112.md).
   Verify concurrency, SIGKILL recovery and backlog telemetry against
   disposable fixtures. Operational ownership, least-privilege scheduler
   identity, cadence, restart and incident procedures, durable monitoring
   and alert thresholds remain release requirements. Keep scheduling off.
5. Continue Phase 12 independently from its quality branch. Consult
   `docs/quality/PHASE12_ACCEPTANCE_MATRIX_20261107.md` there. Run
   `npm run verify:local:guards` and the encrypted restore verifier
   `node scripts/verify-disposable-recovery.mjs` with the documented
   `PHASE12_DISPOSABLE_IDENTITY_FILE`, a nonce-attested synthetic source,
   and the PostgreSQL 17 client image built from
   `scripts/phase12-recovery.Dockerfile`. Verify wrong-key rejection,
   tamper rejection and strict restored data, schema and constraint,
   function and index equality. Production backup ownership, retention,
   RPO/RTO and operational restore exercises remain open.

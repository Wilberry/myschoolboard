# Phase 10 — Submission-revision notification acceptance candidate

**Status: CODE AND TESTS AUTHORED; POSTGRESQL/CHROME ACCEPTANCE NOT EXECUTED FOR THIS CANDIDATE.**

This change was prepared from the uploaded `myschoolboard-integration-source.zip`
archive exported from the clean local `integration/phase10-11-d064` checkout on
13 November 2026. The archive does not include `.git` history, so the reported
source commit must be checked again when applying the patch. Previous source
`64eb68ea662b4f096328f3205b2db65000b68e25` passed the 9/9 learning browser
and 529-passed/1-skipped cumulative Vitest gates; this candidate has no such
runtime evidence yet.

## Requirement, contract, and test scope

- **Requirements:** P10-07, P10-08, AUD-REQ-001, LIB-REQ-001.
- **Source event:** `LearningSubmissionRevision`, existing SQL predicate
  `can_read_module_notification`; no recipient, runtime API, migration, schema
  or feature-flag changes are included.
- **Authorized recipient:** exact currently eligible task author while the
  pupil's verified account-link/enrollment and the latest unreviewed submission
  remain valid. Owner, other staff, students, guardians, and foreign-school
  accounts must not receive this particular event.
- **Browser candidate:** new `P10-TASK-BR-10` creates actual pending pupil
  work through the authenticated UI before teacher review; verifies one
  generic teacher inbox delivery, two worker invocations and bounded drain,
  wrong-recipient exclusion, keyboard read state, authorized deep link,
  375/768/1280px axe checks and repeated-worker deduplication. Existing
  `P10-TASK-BR-02` must then review that exact work and assert old-notification
  suppression. The guarded wrapper now expects **10/10**, not an assumed PASS.
- **Integration candidate:** a separate real-session Vitest test finds the
  immutable source-event ID, verifies only the teacher's membership is
  delivered, asserts generic payload, read-action idempotency, no other
  actor's access, at-most-one delivery, two separately rolled-back
  teacher/pupil membership-revocation checks, and explicit suppression and
  denied interaction after the independent teacher decision.

The existing `LearningSubmissionReview` recipient contract remains separate;
its earlier 9/9 browser evidence is not reclassified. D-064 keeps unsupported
membership, ScopeGrant, operational and trash audiences pending. D-063 retains
protected history without physical purge.

## Executed checks in the isolated source-archive environment

- **PASS:** `node --check scripts/verify-phase10-learning-browser.mjs`,
  `bash -n scripts/verify-phase10-learning-browser.sh`, `git diff --check`,
  and TypeScript 5 syntax parsing of the changed integration test (0 syntax
  diagnostics).
- **PASS 6/6:** `node --test scripts/phase10-browser-process.test.mjs
scripts/verify-phase9-disposable.test.mjs` (process cleanup and disposable
  database attestation unit tests; no database mutation).
- **BLOCKED, not PASS:** `npm run verify:local:guards` reported 198 passing
  checks plus one failed-to-load test file because the source ZIP excludes
  `node_modules` and the `pg` package is not installed in this sandbox.
  This is a missing-dependency environment error, not a passing 207-guard
  local verification result. Full local Node/Vitest acceptance remains open.
- **NOT RUN:** PostgreSQL 17, migrations, Prisma generation, actual Vitest,
  authenticated Chrome, axe runtime, TypeScript semantic typecheck, full lint,
  Prettier and production build. No source modification or GitHub action was
  performed on the user's laptop or remote branch.

## Local execution required for acceptance

1. Apply the patch only on the expected clean integration branch and verify
   the actual starting HEAD/diff. Keep the other worktrees unchanged.
2. Check `df -h /` (at least 5 GB available), local Unix-socket Docker,
   free ports 5434/3001 and the existing fresh, nonce-attested, loopback-only
   mountless PostgreSQL 17 runner. Do not use a shared database.
3. Run syntax, Prettier/ESLint/TypeScript and the guarded
   `bash scripts/verify-phase10-learning-browser.sh learning`. The
   `npm run verify:phase10:learning-browser` entry invokes only the low-level
   Node harness and must not replace its guarded shell wrapper. The wrapper's
   selected source integration,
   synthetic fixture, 89 checksums, production build, all ten authenticated
   scenarios and full resource cleanup **must all exit 0**.
4. The runner now selects three named integration tests (asset-rights fixture,
   submission revision recipient, and submission review recipient); verify
   **3/3** pass before browser startup. The selection remains additive.
5. Then execute the required current-source local regression, security and
   audit checks with fresh attested disposable data. A passed former source
   SHA does not substitute for current-source evidence.
6. Record the actual tested commit, version, browser counts, Vitest totals,
   the reason for every skip, cleanup, security/privacy limitations and
   remaining P10-08 requirements; only then mark this slice accepted.

## Other open findings (not closed by this patch)

- The historical **529 passed / 1 skipped** Vitest run likely includes the
  `describe.skipIf(!enabled)` teacher-assignment browser fixture suite, but the
  actual verbose reporter output is required to attribute the skip precisely.
- Earlier authenticated enrollment-withdrawal attempts returned intermittent
  HTTP 500 before a later successful run. This source archive alone cannot
  establish the cause or prove a concurrency fix; retain the issue for
  targeted transaction/HTTP error capture under disposable conditions.
- Genuine BFCache persistence remains unobserved with `private, no-store`
  pages; never relax private caching just to force a browser test to run.
- The official local wrapper, final whole-phase traceability, and Phase 11
  deployment/scheduler/monitoring/restart gates remain outstanding.

**Exit gate: BLOCKED until the new code is executed and verified locally.**

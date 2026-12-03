# Phase 10 — Submission-revision notification acceptance candidate

**Status: SOURCE-SPECIFIC ACCEPTANCE PASSED; WHOLE PHASE 10 ACCEPTANCE REMAINS OPEN.**

This change was prepared from the uploaded source patch applied to clean
`integration/phase10-11-d064` at
`d8cd5a10e9a7708c60d6a5b26eaa3adffb8c8e5c`, then committed and verified at
`6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`. Prior full Vitest evidence
(`529 passed, 1 skipped`) remains at `64eb68e`; the full Vitest suite was not
repeated for this test/harness-only change.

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

## Executed checks on the integration worktree

- **PASS 3/3 focused PostgreSQL integration/fixture tests** (22 filtered
tests skipped) on a fresh, nonce-attested PostgreSQL 17 database with
mountless tmpfs storage, loopback-only port 5434 and all 89 exact migration
checksums verified.
- **PASS 10/10 authenticated Chrome browser scenarios** at source
`6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`, including the new
`P10-TASK-BR-10` task-author-only notification workflow and subsequent
post-review suppression in `P10-TASK-BR-02`. Chrome 148.0.7778.96 and local
axe-core were used.
- **PASS:** Prisma generation, fresh migration deployment and production
build in the guarded runner; Node regression guards **207/207**; Prettier,
ESLint, TypeScript and `npm audit --audit-level=high` (**0 vulnerabilities**).
- The full runner exited 0 after application, database, fixture and Chrome
profile cleanup. Ports 5434 and 3001 were free, no owned disposable
container or Chrome profile remained. Private run output was retained at
`/tmp/msb-phase10-learning-browser-waudLR`.
- `npm test` and the official `npm run verify:local` wrapper were not run.
The selected test run skipped the other 22 test cases by its name filter;
they are not reported as full-suite passes.

- **PASS:** `node --check scripts/verify-phase10-learning-browser.mjs`,
`bash -n scripts/verify-phase10-learning-browser.sh`, `git diff --check`,
## Evidence scope and remaining local acceptance

The verified recipient is the exact current task author while the source's
current pupil account-link, enrollment and unreviewed-submission predicates
allow access. D-064 membership/ScopeGrant, operational and trash audiences
remain pending; D-063 protected history remains non-purgeable. No runtime
authorization, recipient contract, schema, migration or dependency changed.

The previous source-archive notes below describe checks from that separate
environment; they are historical and are not acceptance evidence for the
integration worktree run above. The full Vitest suite and official local
wrapper remain outstanding at current source.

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

**Exit gate: PASS for this source-specific submission-revision slice; BLOCKED for whole-phase P10-07/P10-08 and Phase 11 acceptance.**

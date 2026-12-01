# Phase 12 acceptance and integration matrix — 7 November 2026

SEC-REQ-001 / OPS-REQ-001; D-023. Baseline main verified remotely at
`d4459d827e8529ea8daddb73f7e842d8c47c12ab`. This branch includes neither
Phase 10 nor Phase 11. Development acceptance is distinct from release readiness.
Historical authored-only entries in the ledger must not override dated acceptance
records; conversely a passing aggregate suite does not prove every listed criterion.

## Requirement coverage

| Requirement | Current evidence and independent checks | Remaining acceptance / release gate |
| --- | --- | --- |
| PLAT-REQ-001 (critical) | Platform lifecycle and subscription route integration suites | Complete platform audit/metrics and explicitly scoped support acceptance |
| TEN-REQ-001 (critical) | Authenticated foreign-school denials across school, academic and finance suites | Current cumulative browser/export/job isolation matrix after Phase 10/11 integration |
| SCH-REQ-001 (critical) | School structure, period, section, configuration and versioned grading tests | Complete configuration journey and school-policy sign-off |
| USR-REQ-001 (critical) | Real BetterAuth sessions, membership/section/assignment separation and verified identity tests | Production privileged MFA, account recovery and provider/session rollout evidence |
| ADM-REQ-001 (high) | Pupil lifecycle, enrollment and verified relationship integration tests | Entire inquiry-to-admission workflow, import/retention acceptance |
| TCH-REQ-001 (critical) | Assignment, timetable and Form Teacher integration tests | Consolidated authenticated browser matrix for handover/conflicts/revocation |
| ATT-REQ-001 (critical) | Immutable ledger, independent approval and correction tests | Complete attendance parent/recipient and browser acceptance evidence |
| LES-REQ-001 (high) | Revision/review/release routes, exact teacher and recipient guards | Consolidate full positive and revoked recipient/browser acceptance |
| ASM-REQ-001 (critical) | Question bank, CBT admission/answers/scoring, manual review/correction tests | Timed load/failure recovery, concurrency limits and complete current browser matrix |
| RES-REQ-001 (critical) | Accepted Phase 8 checkpoint: 19 browser checks; present cumulative academic suite passes | Persisted BFCache was not observed; retain limitation and rerun integrated lifecycle privacy |
| FEE-REQ-001 (high) | Accepted manual accounting PR #108; 11 browser checks; current finance regression | Live provider settlement/refunds are excluded, not implicitly accepted; production private storage/scanner/key operations |
| COM-REQ-001 (high) | Independent Phase 10 branch only; no implementation imported here | P10-01/02 browser acceptance and P10-03–08; independent branch review/integration |
| LIB-REQ-001 (medium) | Specified catalog/asset distinction | Phase 10 resource, private file/copyright and recipient acceptance |
| SEC-REQ-001 (critical) | Role/tenant/verified relationships; bounded JSON finance remediation; strict audit retained | Complete threat-model evidence, MFA, shared abuse limits, file controls, penetration and privacy review |
| DEL-REQ-001 (critical) | Published independent Phase 11 `6ae1c1b`: 421 Vitest, 7 browser, 59 checksums | Full requirement PARTIAL; protected-history disposition and Phase 10 source/notification adapters |
| AUD-REQ-001 (critical) | Immutable academic/finance evidence; independent Phase 10 outbox/inbox | All required event adapters, operational delivery/replay evidence, privileged audit inspection |
| SUB-REQ-001 (critical) | Lifecycle, entitlement and subscription integration suites | Full expiry/grace/service-policy and production operations acceptance |
| OPS-REQ-001 (critical) | Fresh 58-migration bootstrap, checksum checks, regression/static checks; test-only recovery verifier | Operational RPO/RTO and backup cadence, restore exercises, observability, deployment/rollback and load evidence |

## Independent recovered verification

New isolated PostgreSQL source: task-owned tmpfs, no host database port, no
existing mounts; physical container identity and live random nonce checked before
writes. Existing stopped databases were preserved without restart/reset.
Fresh SQL bootstrap: 58 forward migration files; this is not Prisma Rust CLI
execution. Current recovery run: 207 Node guards and 422 Vitest tests in 49 files
passed. Saved previous static/build/checksum/audit results are in the recovered
checkpoint; fresh reruns are reported separately when completed.

## Cloud evidence update — 1 December 2026

The independently checked Phase 12 head was
`100137ccd417fe1eafe585169490dafbddfa6bc8`. Its merge base matches the
fetched `main` tip `d4459d827e8529ea8daddb73f7e842d8c47c12ab`. Both
existing Phase 12 commits were preserved. The dependency manifest and lockfile
match that main revision. The matrix above covers all 13 requirements listed
as critical in the current functional requirements catalog.

| Requirement | Evidence verified on this Phase 12 head | Open acceptance |
| --- | --- | --- |
| SEC-REQ-001 | The lockfile-only audit failed the high threshold. npm reported one critical `cross-spawn` finding, three high entries on one Prisma/Effect dependency chain, and one moderate Next.js entry. | Review remediation and application exposure separately. Rerun the audit and applicable security and privacy checks after reviewed changes. |
| OPS-REQ-001 | `npm run verify:local:guards` passed 207/207 after installing locked dependencies. The initial attempt lacked the `pg` package for the verification launcher. | The focused JSON request suite stopped at the disposable-database setup guard before running any tests. Database-backed verification and operational recovery remain open for this source. |
| COM-REQ-001 / LIB-REQ-001 / AUD-REQ-001 | The Phase 10 integration evidence is tracked on its separate integration branch. | Verify supported source contracts, browser coverage, revocation and replay when integrated. |
| DEL-REQ-001 | The separately reviewed Phase 11 retention test passed against its own integration source in the earlier Cloud run. | Carry forward the protected-history and pending-recipient decisions. Production scheduling, monitoring and restart evidence remain open. |

Repository formatting, ESLint, Prisma client generation, TypeScript and the
production build passed. The first build stopped because its synthetic auth
settings were missing. The successful build used transient synthetic auth
settings and an unreachable loopback database URL. Earlier results above
remain historical. Production readiness remains blocked.

## Dependency remediation follow-up — 1 December 2026

- Change log: update Next.js and its ESLint config from `16.4.3` to
  `16.4.6`. Refresh the shared `cross-spawn` lockfile resolution from
  `7.0.6` to `7.1.2`. The lockfile version changes are limited to those
  packages and the matching Next.js packages.
- OPS-REQ-001: a clean install, 207 Node guards, Prettier, ESLint, Prisma
  client generation, TypeScript and the local Next.js 16.4.6 production build
  passed with the updated dependencies. Database and browser verification
  were not run for this dependency change.
- SEC-REQ-001: the installed-tree audit clears the Next.js and
  `cross-spawn` findings. The high gate remains open for three npm entries
  on the Prisma `7.10.1` → `@prisma/config@7.10.1` → `effect@3.20.0`
  path. The latest stable Prisma 7 release available in the registry still
  uses this exact Effect pin.
- SEC-REQ-001 / OPS-REQ-001: an isolated experiment scoped an
  `effect@3.22.1` override to `@prisma/config`. A clean install, Prisma
  schema validation, client generation and the installed-tree audit passed.
  The override is outside the upstream pin. See the disposable compatibility
  verification below for the subsequent adoption evidence.

## Disposable Effect compatibility verification — 1 December 2026

Source: Phase 12 commit `100137ccd417fe1eafe585169490dafbddfa6bc8` with the
local Next.js and cross-spawn dependency updates recorded above. The isolated
candidate used Prisma and @prisma/config `7.10.1` with the scoped Effect
`3.22.1` override. The control used the same application source and
Effect `3.20.0`. Each run used a fresh task-owned PostgreSQL 17 tmpfs
container bound to loopback, a read-only nonce attestation and synthetic seed.

| Requirement | Command and observed evidence |
| --- | --- |
| OPS-REQ-001 | On the candidate and control, `npm exec -- prisma validate`, `npm run db:generate`, `npm run db:deploy`, `npm run verify:phase9:preflight`, `npm run verify:migration-checksums` and `npm run db:seed` passed. All 58 migration checksums matched in both runs. |
| SEC-REQ-001 / OPS-REQ-001 | Candidate `npm audit --audit-level=high` exited 0, zero findings across the entire installed tree. Control audit exited 1 with three high entries on the Prisma → @prisma/config → Effect chain. |
| OPS-REQ-001 | The isolated `node transaction-recovery-probe.mjs` passed. It killed a separate Prisma client while its synthetic state/event transaction was open, confirmed neither write was visible or committed, then observed one state row and one event row after an idempotent retry. |
| ASM-REQ-001 / RES-REQ-001 / FEE-REQ-001 | The initial candidate `npm test` passed all 207 Node guards and returned 413 Vitest passes and 9 failures in 49 files. One assessment scenario exceeded the existing 5-second test timeout and two later assessment scenarios failed. Six finance scenarios failed. |
| ASM-REQ-001 / RES-REQ-001 / FEE-REQ-001 | Targeted no-override control: `vitest run src/modules/assessments/questions.integration.test.ts src/modules/fees/financial-accounts.integration.test.ts`. All 20 assessment tests passed and the same 6 finance tests failed (26 passed, 6 failed). Both initial runs omitted the required private evidence directory. |
| ASM-REQ-001 / RES-REQ-001 / FEE-REQ-001 | The candidate rerun used a private, task-owned `PHASE9_EVIDENCE_STORAGE_DIR` and the repository's stock timeouts and test gates. `npm test` passed: 207/207 Node guards and 422/422 Vitest tests in 49/49 files. The 58/58 migration and checksum checks, nonce attestation, synthetic seed, transaction recovery probe, and zero-finding audit all passed again. |
| SEC-REQ-001 | The exact tested manifest and lockfile are applied to the local, uncommitted Phase 12 worktree. The three findings remain open on the published Phase 12 baseline until the remediation is reviewed and published. The override retains Prisma 7 and applies only under `@prisma/config`. |

The SIGKILL probe establishes transaction rollback and retry with this
candidate. The prior encrypted backup/restore fingerprint mismatch remains
a separate open operational recovery gate.

## Encrypted backup/restore constraint verification — 1 December 2026

OPS-REQ-001 / SEC-REQ-001. Baseline
`071ede69ad6783ed30a2d0dd336efbd4b33a02b2`. The PostgreSQL 17 source
and restored target contained the same constraint catalog identities. These
12 CHECK definitions differed in the default deparser output:

| Parsed cause | Constraints |
| --- | --- |
| Same ordered AND operands in nested and flattened `BoolExpr` nodes | `AssessmentAttemptAnswerEvent_selection_check`, `AssessmentAttemptScore_validity_check`, `AssessmentDraftQuestion_rules_check`, `AssessmentManualComponent_content_check`, `AssessmentQuestion_content_check`, `FeeCategory_name_check` |
| AND regrouping plus implicit/explicit display flags on otherwise identical cast nodes | `AssessmentDraft_rules_check` |
| AND regrouping plus a reassigned database-local OID on the `features` variable. The catalog identifies the same `public.PlatformPlanFeature` enum array with the same ordered labels. | `PlatformPlanRevision_bounds` |
| Whole-array `ArrayCoerceExpr` versus individual literal `RelabelType` nodes. The same bytes, element order, types and collation were retained. `pg_cast` verifies binary-compatible varchar-to-text conversion. These four also differed under pretty rendering. | `FeeAccountRelease_action_check`, `FeeAccountRelease_visibility_check`, `ReportAggregationRuleRevision_policy_check`, `ReportPublication_visibility_check` |

The restore verifier preserves exact constraint inventory, catalog metadata
and non-CHECK definitions. A differing CHECK must have a supported
PostgreSQL 17 expression tree and a proven match under the narrow rules
above. Unrecognized expressions or database-local identities fail
comparison. Row, function and index hashes, enum-array identity, source
immutability, nonce attestation, target isolation, and encryption checks
remain part of the full verifier.

The full `node scripts/verify-disposable-recovery.mjs` run passed on fresh
task-owned PostgreSQL 17 tmpfs containers, with no published target port.
Prisma generation, deployment, nonce preflight, synthetic seed, and
58/58 exact migration checksums passed before snapshotting. AES-256-GCM
wrong-key and tampering tests passed. Restore verified 84 tables, 65 rows,
453 application constraints, all 12 accepted rendering differences, exact
function/index hashes, and an unchanged source fingerprint. The disposable
nonce marker was attested separately and excluded from row and constraint
hashes. `npm run verify:local:guards` passed 231/231, including 24 new
comparator tests. Formatting, focused ESLint, and `git diff --check` passed.

To build a runner containing Node and matching PostgreSQL client tools,
use `docker build -f scripts/phase12-recovery.Dockerfile -t msb-recovery-runner .`.
The operator supplies the nonce-attested disposable source and its runner
identity file. Both fingerprint processes use the same runner image, and
the restored target fingerprint mounts only the project checkout read-only.

This closes the local synthetic restore fingerprint gap for this candidate.
Production backup ownership, retention, RPO/RTO, and operational exercises
remain open. Phase 10, Phase 11, and DEL-REQ-001 remain PARTIAL.

## Phase 10 and 11 integration contracts

- Review independently on their own branches. Do not cherry-pick migrations
  blindly: their inventories are respectively baseline + four and baseline + one.
  A later integration must reconcile inventory guards and bootstrap the union,
  preserving every applied migration checksum and original branch ancestry.
- Revalidate every current school/member/identity/enrollment/source permission
  at read, transition and delivery. Trash restoration cannot restore authority,
  old acknowledgments, suppressed notifications or withdrawn publications.
- Capture source events in the same transaction as the authorized transition;
  pin school/source/version, deduplicate by durable event and recipient, and
  check current authorization before disclosure or replay. Never backfill private
  historical content or infer guardian rights from another module's policy.
- Test retention/hold/expiry, delivery leases/retries, terminal revocation,
  withdrawal, history, sign-out, visibility and print privacy against the combined
  production build with synthetic actors. Required Phase 10/11 tests remain gates.

## Release gates

No production readiness, release or main merge is approved. Mandatory outstanding
evidence includes all prior phase acceptance, actual Phase 10/11 integration,
production TLS/secrets/MFA/private storage and scanner controls, centralized abuse
protection, monitoring/incident response, measured load and recovery objectives,
legal retention/disposition, provider-specific acceptance if activated, and explicit
integration/release review. Local synthetic recovery cannot certify production
backup operations. GitHub Actions and deployment were not used.

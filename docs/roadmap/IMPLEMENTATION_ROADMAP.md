# Implementation Roadmap

The Project Owner's [Standing Development Mandate](../project/STANDING_DEVELOPMENT_MANDATE.md) (D-023) authorizes routine roadmap delivery, safe engineering defaults, development branches and draft PRs without repeated per-module approvals. Any unresolved vendor or school-policy decision blocks **only** its unsafe or irreversible operation, not independent implementation. In-product authorization, approval workflows, security tests, and deployment/release gates remain mandatory.

## Phase 0 — Repository baseline and documentation foundation

- Objective: establish the documentation source of truth and capture the specification baseline.
- Requirements covered: PLAT-REQ-001, SEC-REQ-001, OPS-REQ-001
- Dependencies: none
- Exit criteria: documentation is navigable, unresolved decisions are explicit, and repository state is correctly documented
- Status: complete for the documentation baseline

## Phase 1 — Architecture and engineering foundation

- Objective: establish and verify the approved local technical stack, environment, and engineering foundation.
- Requirements touched: OPS-REQ-001 (local tooling/migration subset), SEC-REQ-001 (local session and tenant-boundary subset); neither requirement is fully complete.
- Dependencies: Phase 0
- Entry criteria satisfied for the local foundation, with production items deferred:
  1. local technology stack approved; hosting provider and domain deferred
  2. local dev environment and tooling baseline defined
  3. database and migration approach approved or explicitly deferred
  4. security and secret-handling baseline established
  5. CI and quality gates defined
  6. tenant-scoping model and authorization architecture reviewed
- Deliverables: application skeleton, environment template, quality tooling, smoke tests, security baseline, ADRs
- Local acceptance evidence: app builds, CI is configured, Prisma migration and seed run locally, and implemented tenant checks have focused tests. This is not proof that every SEC-REQ-001 or TEN-REQ-001 acceptance criterion is met.
- Status: local foundation implemented and validated for its stated scope; broader Phase 1 definition of done remains incomplete (see CURRENT_STATUS.md)

## Phase 2 — Identity, tenancy, and authorization

- Objective: authentication, roles, scopes, and tenant context.
- Requirements covered: TEN-REQ-001, USR-REQ-001, SEC-REQ-001
- Dependencies: Phase 1

## Phase 3 — Platform administration and subscriptions

- Objective: onboarding, plans, subscriptions, and platform lifecycle.
- Requirements covered: PLAT-REQ-001, SUB-REQ-001
- Dependencies: Phase 2

## Phase 4 — School setup and academic structure

- Objective: school configuration, class, subject, student, and academic structure.
- Requirements covered: SCH-REQ-001, ADM-REQ-001
- Dependencies: Phase 2, Phase 3

## Phase 5 — Teacher assignments and timetables

- Objective: assignments, section logic, and timetable integrity.
- Requirements covered: TCH-REQ-001
- Dependencies: Phase 4

## Phase 6 — Attendance and lesson planning

- Objective: attendance, lesson notes, approval, and release.
- Requirements covered: ATT-REQ-001, LES-REQ-001
- Dependencies: Phase 4, Phase 5

## Phase 7 — Assessments, CBT, and class record sheets

- Objective: tests, question bank, scoring, and result sheets.
- Requirements covered: ASM-REQ-001
- Dependencies: Phase 4, Phase 5, Phase 6

## Phase 8 — Results and report cards

- Objective: result approval, publication, and report visibility.
- Requirements covered: RES-REQ-001
- Dependencies: Phase 7

## Phase 9 — Fees and payments

- Objective: fee obligations and payment evidence processing.
- Requirements covered: FEE-REQ-001
- Dependencies: Phase 2, Phase 4

## Phase 10 — Communications and learning resources

- Objective: notices, announcements, portals, library, and notifications.
- Requirements covered: COM-REQ-001, LIB-REQ-001, AUD-REQ-001
- Dependencies: Phase 4, Phase 8
- Status: **partial**. The official cumulative gate passed on final runtime
  candidate `f6955ba168a052b441e3083fbb5abb96fcf5127f`: 90 exact migration
  checksums, Prisma validation/generation, seed, 222 Node guards, 58 Vitest
  files (537 passed, 1 skipped), formatting, ESLint, TypeScript, production
  build and zero-finding installed-tree audit. All ten guarded authenticated
  browser runs passed against build `TefNVaQuscS4Q2tTckzKZ` and artifact
  SHA-256 `05c19eaf3b7dced2e6b317488dc936c378aebd47ec7e48e531e21d662acdf923`.
  The approved enabled source-recipient contracts have direct evidence; D-064
  audiences remain pending business approval, persisted BFCache remains
  unverified under private `no-store`, and P10-07/P10-08 whole-phase acceptance
  remains partial. See the [source/recipient matrix](../quality/PHASE10_SOURCE_RECIPIENT_ACCEPTANCE_MATRIX_20261112.md)
  and [final local publication review](../quality/PHASE10_12_FINAL_PUBLICATION_REVIEW_20261203.md).

## Phase 11 — Trash, recovery, and lifecycle management

- Objective: school and platform trash retention and recovery.
- Requirements covered: DEL-REQ-001
- Dependencies: Phase 2, Phase 10
- Status: **partial**. At final runtime candidate
  `f6955ba168a052b441e3083fbb5abb96fcf5127f`, the full Vitest suite passed
  537 tests with one intentional skip; the Phase 11 lifecycle suite passed
  17/17, including concurrency, backlog observability and uncertain-transaction
  process-kill recovery. This is local disposable-resource engineering evidence
  only, not production scheduling, durable monitoring or an authorized
  production restart. Preserve D-063 non-purgeable academic/audit history and
  D-064 pending notification audiences. Scheduler configuration, operator
  identity and ownership, durable monitoring, alert routing, retention execution
  and authorized restart/recovery approval remain outstanding; DEL-REQ-001
  remains PARTIAL. See the [final local publication review](../quality/PHASE10_12_FINAL_PUBLICATION_REVIEW_20261203.md)
  for the approval checklist.

## Phase 12 — Quality, security, and production readiness

- Objective: final verification, testing, and release readiness.
- Requirements covered: SEC-REQ-001, OPS-REQ-001, all critical high-severity requirements
- Dependencies: All prior phases
- Status: **not production-ready**. The final Phase 10/11 local cumulative
  candidate is verified, and isolated Phase 12 synthetic restore tooling is
  recorded on a separate preservation branch. Production backup/recovery
  readiness remains NOT VERIFIED; owner, retention, encryption/key custody,
  RPO/RTO and authorized recovery-exercise approvals remain open. See the
  [final local publication review](../quality/PHASE10_12_FINAL_PUBLICATION_REVIEW_20261203.md).
  The integration candidate was published and merged by PR #114 at
  `33e391014c9bc7b6600501267fcb753c10285247`. Its GitHub Actions check did not
  start because of an account billing lock; this is not passing CI evidence.
  MVP Deployment is a separate milestone and is **not deployed**: no application
  URL, project-owned database, application service, or approved external access
  route exists. GitHub Actions did not run and is not required for this
  milestone. The [role-based UAT plan](../quality/MVP_USER_ACCEPTANCE_TEST_PLAN_20261203.md)
  remains proposed and unexecuted; local exploratory testing is not deployment
  or production-readiness evidence.

## MVP Deployment milestone — separate from production readiness

- **Status:** Not deployed; no user-accessible URL or persistent UAT environment.
- **Canonical baseline:** `main` at `f142a68657731a5ee51f60524858f52161793fc8`, including PR #116's 13-route finance JSON body limit. Its focused local verification passed; GitHub Actions was not run and is not required for MVP Deployment.
- **Observed host boundary:** Wilson exposed only loopback and private `172.16.0.4/24` interfaces during inspection. No project service, database, storage, or proxy configuration was changed. No domain, DNS, or external exposure was approved.
- **Engineering blockers:** no supported first Platform Super Admin bootstrap, no role-complete synthetic account provisioning, and no selected UAT module/flag allowlist. The existing demo seed is development/disposable-test only and must not be widened or used against persistent UAT.
- **Approval blockers:** choose local/private/public access scope; authorize any domain, DNS, proxy, or external exposure; approve the administrator identity and credential-delivery path.
- **Required gates:** isolated PostgreSQL 17, verified target and migrations, private storage where needed, production-mode configuration, automatic process restart, authenticated functional smoke tests, synthetic role accounts, and basic monitoring before shared UAT.
- Production backups/recovery, retention and key custody, RPO/RTO, disaster-recovery exercises, production scheduling, and durable operational monitoring remain deferred, not passed or complete.

## Roadmap rules

- Separate MVP from future enhancements.
- Deferred requirements remain visible and traceable.
- Do not claim delivery estimates without approved team capacity.
- Do not mark future phases as complete because documentation exists; completion requires implementation evidence and validation.

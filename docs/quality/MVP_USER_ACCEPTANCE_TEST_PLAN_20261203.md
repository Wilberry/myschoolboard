# MVP UAT readiness and role-based test plan — updated 4 December 2026

## Decision and scope

**Status: NOT READY for shared-user UAT.** No project-owned MVP Deployment, accessible URL, application process, persistent UAT database, private storage, or UAT account set is provisioned on Wilson. The inspected host interfaces show loopback and private `172.16.0.4/24`; no public domain, DNS, or external access route has been approved. Existing services were left unchanged.

The canonical baseline is `main` at `f142a68657731a5ee51f60524858f52161793fc8`, including PR #116's bounded JSON parsing for 13 finance mutation routes. Its focused local tests, lint, type-check, and production build passed; GitHub Actions did not run and is not required for MVP Deployment. PR #114's earlier Actions job did not start because of the account billing lock; that is not passing evidence. Previously accepted cumulative and browser evidence remains documented in the [final local publication review](./PHASE10_12_FINAL_PUBLICATION_REVIEW_20261203.md), but is not deployment or shared-UAT evidence.

A deployment blocker remains in account bootstrap: the existing demo seed is restricted to local development or an explicitly disposable test database, creates one School Super Admin and two demo schools, and does not provision a Platform Super Admin or role-complete UAT identities. Do not bypass this with direct SQL or by broadening seed guards. Define and approve a supported, auditable initial-admin and account-recovery process before creating shared test accounts.

This plan is a proposed manual UAT of the already implemented product flows. It does not redefine phase acceptance, authorize a release, approve D-064 audiences, or mark any requirement complete. Requirement IDs and the canonical functional acceptance criteria remain authoritative in the roadmap and traceability matrix. Relevant roadmap IDs include TEN-REQ-001, USR-REQ-001, SEC-REQ-001, PLAT-REQ-001, SUB-REQ-001, SCH-REQ-001, ADM-REQ-001, TCH-REQ-001, ATT-REQ-001, LES-REQ-001, ASM-REQ-001, RES-REQ-001, FEE-REQ-001, COM-REQ-001, LIB-REQ-001, AUD-REQ-001, DEL-REQ-001, and OPS-REQ-001. The plan tests representative workflows; it is not a substitute for their full acceptance suites.

### Evidence boundary

- Runtime/browser candidate: `f6955ba168a052b441e3083fbb5abb96fcf5127f`; verified build ID `TefNVaQuscS4Q2tTckzKZ`, artifact SHA-256 `05c19eaf3b7dced2e6b317488dc936c378aebd47ec7e48e531e21d662acdf923`. The cumulative and ten guarded-browser results are recorded in [the final local publication review](./PHASE10_12_FINAL_PUBLICATION_REVIEW_20261203.md).
- Integration branch documentation head before this UAT addition: `e025a57f6284ed789ccbfce6fdc1633c343440d1`; 14 commits ahead of the published integration baseline. This documentation-only UAT addition is not part of the tested runtime artifact.
- Phase 8 has a local acceptance record. Phase 9 has a historical local acceptance record and was integrated through PR #108; however, the current permission/acceptance documents still mark specific effective-waiver and reversal workflows authored/unexecuted. Do not treat those narrower flows as accepted or test-enable them as ordinary MVP finance.
- Phases 10 and 11 remain **PARTIAL**. The selected Phase 10 recipient paths and Phase 11 lifecycle have local evidence, but broader acceptance and operational criteria remain open. Phase 12 is not production-ready.
- Prior project test evidence was generated against guarded disposable databases and synthetic fixtures. It does not prove that UAT accounts or shared services exist. This plan has not been executed; no test account or school record is created by documenting it.

## Readiness findings

| Area | Verified repository evidence | MVP/UAT status |
|---|---|---|
| Authentication | Better Auth email/password sign-in is implemented; the sign-in page exposes login only. Email verification is disabled, and no sign-up, invitation, or password-recovery UI was found. | **Gate:** provision pilot accounts through an approved, auditable non-production process before users start. If self-service onboarding or recovery is MVP scope, that behavior is a blocker and needs its own acceptance. Never distribute passwords in this document. |
| Platform and school onboarding | Platform and school routes exist; PLAT-REQ-001/SUB-REQ-001 and school setup criteria remain governed by their specifications. | **Needs scenario validation:** create/configure a synthetic school and roles through supported UI/API. If a necessary account-provisioning step has no supported route, record it as a product blocker rather than using direct SQL or bypassing authorization. |
| Roles and tenant isolation | Role policies and explicit student/guardian scoping are documented in the authorization matrix; targeted authenticated tests exist. | **Must pass in UAT:** verify both allowed and denied views using two schools and negative accounts. Prior focused tests do not imply whole-product role acceptance. |
| Academic, teacher, attendance, learning, assessment, results | Pages and APIs exist; selected attendance, lesson, learning, result and report scenarios have guarded browser evidence. Earlier phase acceptance is not uniformly declared complete. | **Partial:** run the role scenarios below. Do not treat route presence or targeted browser results as full-phase acceptance. |
| Fees and receipts | Phase 9 manual accounting has implementation and historical local acceptance evidence; it does not represent provider settlement, a bank transfer, or a refund. [the permissions matrix](../authorization/PERMISSIONS_MATRIX.md) and [acceptance criteria](../requirements/ACCEPTANCE_CRITERIA.md) still label effective waivers and reversal subflows authored/unverified or unexecuted. | **Scoped:** test only the documented, separately authorized manual claim/review/allocation/receipt behavior. Keep waiver, reversal, and all unverified finance features disabled unless independently accepted. |
| Notices, library, in-app notifications | Approved source/recipient paths have selected evidence. Phase 10, P10-07 and P10-08 remain partial; D-064 audiences remain pending business decisions. | **Partial:** use only approved event/recipient paths; validate inbox behavior, never infer delivery from action authorization. Do not enable D-064 audiences. |
| Background work | Local one-shot/watch worker and Phase 11 retention tooling have local evidence. No production scheduler is configured or approved. | **Manual UAT only:** an identified operator can invoke an approved one-shot worker against the synthetic UAT DB and record its outcome. Periodic automatic processing is not ready until an isolated non-production scheduler is configured and tested. Production scheduling remains prohibited/deferred. |
| Health and operations | `GET /api/health/live` is deliberately dependency-free and proves process liveness only. No readiness endpoint or staging operations are documented. | **Gate:** preflight DB/migrations, authentication, required flags, storage permissions, and a representative authorized request separately. Do not treat liveness as DB readiness. |
| Environment | `.env.example` is local development configuration; all Phase 9–11 feature flags default off. Compose exposes local development and test databases, not staging. | **Blocker for shared UAT:** no isolated non-production service, URL, database, secret store, or file store is configured. Do not reuse the persistent development DB or access any shared/production DB. |
| Publication/CI | Candidate published and merged by PR #114 at `33e391014c9bc7b6600501267fcb753c10285247`. The workflow job did not start because of the GitHub account billing lock; this is not a CI pass. PRs #111/#112 were marked merged as their commits are in the combined ancestry; #113 remains a separate Phase 12 preservation draft. | **Not a shared-UAT blocker after publication**, but CI evidence is unavailable and the account billing issue remains. No staging environment or deployment exists. Do not integrate #113 as part of this test plan. |

## MVP blockers versus post-feedback work

### Blocking a representative shared MVP pilot

1. **Provision a segregated non-production UAT environment.** The repository has no configured staging host/domain. Provide a private HTTPS endpoint, isolated PostgreSQL 17 UAT database, private file storage, environment-specific secret storage, and named operator/owner. Synthetic data only. This plan does not create that infrastructure.
2. **Choose and document the pilot scope and feature switches.** Flags in `.env.example` are all off. Enable only the switches required by the approved test scenarios after verifying dependencies and migration state. Do not enable effective waivers, reversals, D-064, or any flag merely because it exists.
3. **Create and verify synthetic accounts through supported controls.** Use individual accounts and least privilege; no shared passwords. The UI currently presents sign-in but no sign-up/invitation/recovery flow. Decide whether controlled pre-provisioning is sufficient for the pilot; if end-user account lifecycle is in scope, treat missing workflows as a blocker.
4. **Resolve status ambiguity for earlier phases before asserting MVP readiness.** The roadmap says Phase 1's broader definition of done is incomplete; Phases 2–9 do not all have a current phase-level completion declaration; finance subflows remain explicitly authored/unexecuted. Run the applicable established acceptance suites and reconcile status without weakening criteria. This is a gate to a claim of broad MVP acceptance, not evidence that every listed screen is broken.
5. **Exercise core tenant/role denials.** A synthetic School B user, unrelated guardian, unlinked student, revoked membership, and signed-out browser must be denied School A records, private finance evidence, unauthorized reports, and cross-tenant APIs. Stop the pilot on any leakage or authorization bypass.
6. **Agree how pilot communications/background jobs work.** For the first isolated pilot, in-app notifications may be processed by a supervised one-shot worker; no transactional email/SMS or production scheduler is configured. If automatic delivery cadence is an MVP requirement, add and verify an isolated non-production scheduler before the pilot rather than claiming manual processing is equivalent.

### Scope-dependent blockers; decide before inviting testers

- Self-service registration, invitation acceptance, email verification, password reset and outbound email delivery.
- Online payments, bank integrations, refunds or settlement; the tested Phase 9 manual accounting is not any of these.
- Public-facing guardian/student onboarding or multi-school access.
- Automated notification timing, delivery retry and non-in-app channels.
- Any of the currently unverified Phase 9 waiver/reversal subflows or pending D-064 audiences.

### Appropriate for feedback after a bounded pilot, if not required by the approved MVP scope

- Production backup/recovery setup, retention and key custody, RPO/RTO, and authorized disaster-recovery exercises.
- Production scheduler, retention ownership, monitoring/alert routing, and authorized restart exercises. These remain approvals, not passed requirements.
- Experimental Phase 12 preservation branch integration.
- Persisted BFCache restoration. Preserve private `no-store`; history reauthorization and BFCache restoration remain distinct requirements.
- Unapproved D-064 notification audience expansion; this awaits business approval and is not an ordinary post-feedback implementation decision.
- Visual polish and additional convenience workflows that do not block access, correctness, privacy, or an explicitly approved user journey.

Deferred means **not verified and not complete**. Phase 10, Phase 11, P10-07, P10-08 and DEL-REQ-001 stay **PARTIAL** while applicable criteria remain outstanding.

## Proposed non-production environment

No environment is currently provisioned. The following is a target configuration, not a claim that setup has occurred:

1. The integration stack is published and merged by PR #114; the GitHub Actions job did not start due to an account billing lock, so do not claim a CI pass. For Wilson-only exploratory work, label results local and do not call it a pilot deployment. Any future code change still requires normal review and available CI evidence.
2. Use an isolated UAT deployment built from the reviewed production artifact, with HTTPS and a private DNS name. Set environment-specific secrets in an approved secret manager, not Git, ticket text, shell history, screenshots, or this plan. Keep cookies/security headers at production settings.
3. Create a fresh PostgreSQL 17 database dedicated to UAT with loopback/private-network-only access. Do not connect to port 5433's persistent development database, port 5434's test database, or a shared/production database. Apply migrations with the approved deployment path, verify the expected schema/checksums, and use only project-owned synthetic records.
4. Separate the runtime DB identity from migration/administrative access where the deployment supports it. Keep UAT file storage private and outside the public web root, separately namespaced for finance evidence and library assets, with restrictive ownership/permissions. No real bank images, student documents, or production exports.
5. Build the minimum flag allowlist from the selected workflows; leave all unselected flags false. Use only a supervised, authenticated one-shot worker in the initial UAT; capture its run outcome and operator identity without logging secrets or unnecessary student data. Do not install/enable a production scheduler.
6. Set `ALLOW_DEMO_SEED=0` and `ALLOW_LOCAL_DB_RESET=0` in the UAT application. Never set disposable-test database guards for UAT. Do not use browser test fixture/reset scripts against a persistent UAT DB.
7. Before a session, check service process liveness, DB connection and migration state, login, one authorized tenant-scoped read/write, private storage permissions, worker access and logs. Liveness alone is insufficient. Verify no real external payment/email/SMS provider can be reached.
8. Record environment/build identity, synthetic fixture version, test case IDs, tester role, pass/fail, and sanitized issue references. Purge only by an approved UAT cleanup process after retaining the agreed non-sensitive feedback; do not manually delete records through SQL.

### Configuration inventory

Exact runtime needs depend on the chosen host and reviewed pilot modules. Current repository configuration documents these names; values must be generated and stored per environment, not copied from the example:

| Setting | UAT treatment |
|---|---|
| `NODE_ENV` | `production` for a production-mode build, even though the environment is non-production. |
| `DATABASE_URL` | Dedicated isolated PostgreSQL 17 UAT database; never shared or production. |
| `BETTER_AUTH_SECRET` | New random secret of at least 32 characters in the UAT secret manager; distinct from all other environments. |
| `BETTER_AUTH_URL` | Exact private HTTPS UAT origin used by browser testers. |
| `DEV_ADMIN_EMAIL`, `DEV_ADMIN_PASSWORD` | Development bootstrap only; do not use as shared UAT credentials or expose to testers. Prefer approved account provisioning. |
| `ALLOW_DEMO_SEED`, `ALLOW_LOCAL_DB_RESET` | Both `0`; no ad hoc reset/seed access in persistent UAT. |
| `PHASE9_*`, `PHASE10_*`, `PHASE11_TRASH_ENABLED` | All default off. Select only the approved MVP scenario flags; verify each module's guards first. Keep unverified finance flags and D-064 audiences off. |
| `PHASE9_EVIDENCE_STORAGE_DIR`, `PHASE10_LIBRARY_STORAGE_DIR` | Only if the approved UAT scenarios exercise file uploads; private, separate, non-public paths with restricted ownership. |
| `TEST_DATABASE_URL`, `TEST_DATABASE_DISPOSABLE`, `PHASE9_TEST_DATABASE_NONCE` | Guarded test-harness controls, not UAT runtime configuration. Do not point them at UAT or generate a UAT nonce. |
| Payment/email/SMS provider secrets | None for the proposed pilot. Do not configure production or real-money integrations. |

## Synthetic fixture set and test identities

These are **proposed aliases and fixture labels only**. They are not provisioned accounts or credentials. Create each account through an approved UAT provisioning process, verify its school membership and role, use individual unique passwords delivered out-of-band, and remove/disable access at pilot close. The reserved `.example.test` domain is non-routable.

| Alias | Role | Fixture scope |
|---|---|---|
| `uat.platform@example.test` | Platform Super Admin | Create/view tenant lifecycle metadata only; verify no automatic access to school academic records. |
| `uat.owner.a@example.test` | School Super Admin — School A | Configure School A; owner-only approvals/publication and finance review. |
| `uat.admin.a@example.test` | School Administrator — School A | Operational setup and only policy-authorized submissions; no owner-only reports or decisions. |
| `uat.hm.a@example.test` | HM / Head of Primary — School A | Primary section attendance/lesson/result review only. |
| `uat.principal.a@example.test` | Principal — School A | Secondary structure and approvals within approved scope. |
| `uat.formteacher.a@example.test` | Form Teacher — School A | Assigned primary class attendance and class coordination. |
| `uat.subjectteacher.a@example.test` | Subject/Specialist Teacher — School A | Assigned class/subject lesson and score entry only. |
| `uat.student.a01@example.test` | Student — School A | Self-only learning, assessment and released records. |
| `uat.guardian.a01@example.test` | Parent/Guardian — School A | One explicitly linked child only. |
| `uat.guardian.unlinked@example.test` | Parent/Guardian — School A | No linked child; negative access fixture. |
| `uat.owner.b@example.test` | School Super Admin — School B | Second-tenant isolation fixture; cannot see School A. |
| `uat.student.b01@example.test` | Student — School B | Foreign-tenant negative fixture. |

Use a fictional School A (“Kijani Demo School”) and School B (“Maple Demo School”), one active academic session and term, one primary and one secondary section in School A, a parallel class in School B, synthetic classes/subjects/assignments, and no real personal information. Include a small set of synthetic students with one active linked guardian, one unrelated guardian, and one foreign-school student. Create only the records needed for the scenarios: one attendance register and correction, one draft and one approved/released lesson, one permitted learning resource and assignment, one assessment with results and a released report, one fee obligation with a manual reference claim/review/allocation/receipt only if that feature set is approved, and one approved notice with its exact currently authorized recipients. Keep one never-submitted draft for the Trash UI and one protected published/history-bearing record to verify it is not purged. Use fake identifiers and synthetic values; no real phone, email, bank evidence, or uploaded person data.

The fixture must be created via supported UI/API or an existing approved fixture process after code review. No direct SQL role grants, policy bypass, or test-reset script against UAT. If a supported path cannot provision a required identity or relation, record a blocker and request a fixture/provisioning decision.

## Role-based end-to-end scenarios

Run in order after the publication, environment and account gates pass. Each test is **planned, not executed**. Record actual observed output and evidence in a separate run record; do not mark acceptance from this plan.

| ID | Actor(s) | Steps | Expected outcome |
|---|---|---|---|
| UAT-01 Identity and tenant onboarding | Platform Super Admin; School Super Admin A/B | Sign in/out; create or inspect the synthetic tenant lifecycle through supported controls; verify the assigned owner and school context; attempt opening a school record from the platform role without an explicit school-scoped entitlement. | Authentication succeeds for valid accounts; platform-level tenant operations are auditable; no implicit academic-record access; sign-out/expired session cannot reuse protected data. If account provisioning is not supported, stop and mark the gap. |
| UAT-02 School setup and permissions | School Super Admin A; School Administrator A; Principal A | Configure the active session/term, sections, classes, subjects and assignments; submit one permitted administrative change; attempt an owner-only or principal-only action with the wrong role. | Same-tenant changes obey role rules, preserve history, and reject unauthorized actions server-side. School B remains invisible. |
| UAT-03 Teacher assignment and lesson | Principal A; Subject Teacher A; School Super Admin A | Assign the teacher to the exact class/subject; create a lesson draft; submit for review; reviewer decides under policy; attempt stale or superseded interaction. | Only active authorized assignment permits action; approval/release state is visible only in its allowed scope; stale or duplicate requests do not create an extra transition. |
| UAT-04 Attendance and correction | Form Teacher A; HM A; School Administrator A | Record the synthetic register; attempt a duplicate; submit a reasoned correction; reviewer decides; inspect immutable actor/reason history. | Assigned teacher can perform only the permitted class action; duplicate and out-of-scope changes are rejected; approved correction retains its history and produces no cross-tenant visibility. |
| UAT-05 Learning and student self-service | Subject Teacher A; Student A01 | Publish an approved resource/assignment; submit as Student A01; open a valid in-app notification/deep link; try another student's task and an unapproved asset. | Student sees only own eligible task and approved resource; delivery uses the exact approved recipient; unauthorized content and stale links are denied; replay is deduplicated. |
| UAT-06 Assessment, result and report release | Subject Teacher A; Principal/HM A; School Super Admin A; Student A01; Guardian A01 | Enter scores for assigned scope; follow the configured review and official publication steps; open the released report as student and linked guardian; withdraw/revoke and retry stale access. | Values and publication state follow policy; only the correct self/linked-child view is available; unreleased, withdrawn, revoked and foreign records are denied. Report-owner acknowledgement is not proof of other delivery. |
| UAT-07 Manual finance and receipt (only if approved) | School Administrator A; School Super Admin A; Student A01; Guardian A01 | Submit a synthetic unverified reference for an existing obligation; independent owner reviews; allocate only an independently verified claim; issue the eligible receipt; inspect visibility and exact totals. | Submission does not itself credit a balance; independent review and current same-school authority are enforced; exact amounts/receipt state match the ledger; private bank evidence stays private. No real payment or refund occurs. Skip all waiver/reversal scenarios unless their separate authored/unexecuted criteria are first accepted. |
| UAT-08 Library and notice/inbox | School Administrator A; School Super Admin A; Student A01; Guardian A01; School B actor | Add metadata and a rights-approved resource; publish an approved notice to a documented audience; process its in-app delivery; test read/deep-link and revoke/withdraw, then attempt foreign/unapproved recipient access. | Only approved catalog/file rights and source-recipient contracts apply; generic private notification content contains no sensitive record details; only exact eligible linked recipients receive it; no D-064 audience is inferred. |
| UAT-09 Trash/recovery | School Administrator A; School Super Admin A; platform operator only for platform-scoped records | Move/restore the never-submitted synthetic draft using the authorized workflow; attempt lifecycle action on the protected published/history-bearing record; inspect audit event/backlog after the supervised one-shot worker. | Authorized soft lifecycle behavior is auditable; protected academic/audit history is retained and cannot be physically purged; retry is idempotent. No production scheduler, real records or physical purge. |
| UAT-10 Isolation and privacy regression | All actors, especially School B, unlinked guardian, signed-out browser and revoked membership | Repeat direct URL/API attempts for School A/School B, another student's report, private evidence, inbox deep links and stale-session pages; inspect browser back/history and sign-out. | Every request rechecks current tenant and relationship; unauthorized access fails closed with no stale/private content. Preserve `private, no-store`; history reauthorization and persisted BFCache are distinct, and this UAT cannot claim BFCache restoration acceptance. |
| UAT-11 Worker and health operations | Named non-production operator; one authorized source actor | Check liveness, DB/migration state and authenticated app action; invoke only the approved one-shot in-app or retention worker with a scoped run; inspect sanitized outcome and duplicate replay. | Process liveness and DB readiness are independently checked; worker acts only on eligible synthetic records, is attributable, safe to replay, and reports errors; no external dispatch or scheduler activation. |

**Stop conditions:** any cross-tenant or unauthorized record access, leaked private finance evidence, a notification delivered to an ineligible user, mutation of protected history, security-header weakening, real external payment/message delivery, production/shared database connection, unknown destructive behavior, or missing operator authorization. Preserve logs/evidence safely and raise a blocking defect; do not continue by bypassing a guard.

## Deferred approvals and post-pilot gate

The following are explicitly **deferred, not passed or complete**: production backup and recovery configuration; backup ownership/retention/encryption and key custody; RPO/RTO; authorized production recovery exercises; production scheduler configuration and retention execution; durable monitoring and alert routing; production restart exercises; experimental Phase 12 preservation branch integration; further persisted BFCache investigation; and unapproved D-064 recipient audiences. Retain the implementation, recovery tooling and existing evidence. Revisit only after MVP feedback and the required owner/business/operations approvals.

Before calling UAT successful, require: published and reviewed commit ancestry; exact deployed build/artifact identity; passing required CI; approved flag allowlist; isolated UAT operations and synthetic fixture approval; completed role matrix with actual pass/fail evidence; no unresolved critical/high security or tenant-isolation defects; and product-owner agreement on the MVP scope. Even then, successful UAT is not production readiness or deployment authorization.

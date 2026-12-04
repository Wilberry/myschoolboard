# Deployment and Environments

## Environment model

- **Development:** local developer environment and loopback PostgreSQL configuration.
- **MVP Deployment:** isolated, non-production environment for synthetic-data verification and role-based UAT.
- **Production:** separate environment and operational approval gate; not authorized by MVP UAT.

Environment separation must prevent cross-environment leakage. Secrets, databases, file storage, and service identities are environment-specific. Production backups, retention, recovery, monitoring, and scheduling require their own approved controls.

## MVP Deployment status — 4 December 2026

**Not deployed. No application URL is available.** The current canonical baseline is `main` at `f142a68657731a5ee51f60524858f52161793fc8` (PR #116). The finance request-body hardening is merged; the local focused tests, lint, type-check, and build are recorded in the PR and do not represent a deployment. GitHub Actions did not run and is not required for this milestone. PR #114's earlier workflow was not started because of the account billing lock; that remains non-passing evidence.

Wilson was inspected as Ubuntu 24.04.5 LTS with only loopback and private `172.16.0.4/24` interfaces visible. No MySchoolBoard application process, database, storage, systemd unit, or deployment secret was created. Existing Wilson services and containers were left unchanged. No domain, DNS, public address, or external access path has been approved or configured; the existing private proxy was not modified.

### Proposed isolated architecture (not applied)

1. Run the reviewed Next.js production build under the existing Node.js runtime with a project-owned systemd user unit and automatic restart. Bind to loopback until the access boundary and HTTPS endpoint are approved.
2. Use a project-owned PostgreSQL 17 database with loopback-only binding, dedicated runtime and migration identities, and `prisma migrate deploy` only after independently verifying the target. Do not reuse the development/test database or any existing Wilson database/container.
3. Keep finance evidence and library files under separate private, project-owned storage paths outside the web root, with restrictive ownership and permissions. Enable these paths only for approved scenarios.
4. Store environment-specific secrets outside Git in an approved secret store or a protected environment file with owner-only permissions. Do not place credentials in shell history, documentation, or tester accounts.
5. Keep optional module flags off unless the UAT scenario and that module's acceptance evidence authorize them. No production scheduler or external payment, email, or SMS provider is included.
6. Use application logs plus a basic process/health check; `/api/health/live` alone is only a liveness signal and does not prove database, migration, authorization, or tenant readiness.

### Configuration inventory

- Required application values: `NODE_ENV=production`, `DATABASE_URL`, `BETTER_AUTH_SECRET` (at least 32 characters), and `BETTER_AUTH_URL` (the exact approved browser origin).
- `PHASE9_EVIDENCE_STORAGE_DIR` and `PHASE10_LIBRARY_STORAGE_DIR` are needed only if the corresponding approved upload workflows are enabled; both must remain private and outside the public web root.
- `PHASE9_*`, `PHASE10_*`, and `PHASE11_TRASH_ENABLED` flags remain off unless explicitly selected and verified for UAT. Test-only variables such as `TEST_DATABASE_URL`, `TEST_DATABASE_DISPOSABLE`, and `PHASE9_TEST_DATABASE_NONCE` must never be set for UAT.
- Set `ALLOW_DEMO_SEED=0` and `ALLOW_LOCAL_DB_RESET=0` for any persistent UAT database. `DEV_ADMIN_EMAIL` and `DEV_ADMIN_PASSWORD` are development bootstrap inputs, not shared-user credentials.

### Deployment blockers and approval gates

- Choose and approve the access scope: Wilson-local only, an approved private network/proxy, or a public HTTPS endpoint. Domain/DNS changes or externally exposed services require separate authorization; no port or proxy change is authorized by this record.
- Define a supported, auditable first `Platform Super Admin` bootstrap and account-recovery path. The current demo seed is restricted to local development or an explicitly disposable test database, creates one school super-admin and two demo schools, and does not provision a platform super-admin or role-complete UAT accounts. Do not bypass this with direct SQL or broaden the seed guard.
- Approve the initial administrator identity and secure credential delivery, then provision distinct synthetic accounts for every selected role using supported application workflows.
- Select the UAT module/feature-flag allowlist, synthetic fixture, worker procedure, test owner, and access route. No external provider credentials or real student records are authorized.

### Actual loopback MVP Deployment status — 4 December 2026

- Canonical deployment branch/worktree: `mvp/local-deployment` at `c65709ff864ff412625c32a32fa4fcf143132b02`.
- The production-mode Next.js build is running under a project-owned user systemd service at `127.0.0.1:3117`; the health endpoint returns HTTP 200. The service is loopback-only and has automatic restart plus a local 60-second health timer.
- PostgreSQL 17.12 is running in the dedicated `myschoolboard-mvp-pg17` container on loopback `127.0.0.1:55432`, with database `myschoolboard_mvp`, separate runtime and migration identities, 90 applied migrations, and private application/storage/configuration directories.
- The guarded initial Platform Super Admin bootstrap completed for the exact approved email `gladtechh@gmail.com`; login and secure/HttpOnly session cookies passed a loopback smoke check. The protected credential and audit files remain owner-only mode `0600`.
- Synthetic fixture provisioning created 11 role memberships, 2 synthetic schools, 2 academic sessions, 2 terms, 2 sections, 2 classes, 1 subject, 1 student, 1 enrollment and one guardian relationship. It is not yet a complete role-complete UAT fixture: generated credentials for synthetic role accounts were not retained, and direct fixture linkage is not an approved substitute for supported provisioning workflows.
- No public URL, DNS name, reverse proxy, external port, Azure networking change, production backup/recovery configuration, scheduler, or shared/production database was configured.
- Supported synthetic account provisioning is now implemented through authenticated platform and school APIs. Platform Super Admin and School Super Admin/Admin can create or rotate a `.example.test` credential and membership; credentials are written only to a protected mode-`0600` Wilson file and prior sessions are revoked. All 11 existing synthetic memberships were reconciled through this workflow. Authentication smokes pass with HTTP 200; rapid repeated login attempts trigger HTTP 429 rate limiting. Shared-user UAT still requires an approved HTTPS/private access route and a manual secure credential-handoff procedure.

Production backup ownership, retention, encryption/key custody, RPO/RTO, disaster-recovery exercises, production scheduling, and durable monitoring remain deferred and incomplete.

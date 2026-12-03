# Phase 10 membership and scope permission audit checkpoint

- **Date:** 9 November 2026
- **Phase/milestone:** Phase 10 — P10-07 permission-change audit slice
- **Status:** Implemented and locally verified; Phase 10 remains partial
- **Requirements:** AUD-REQ-001; supporting SEC-REQ-001 and USR-REQ-001
- **Branch:** `feature/phase10-school-notices-inapp-notifications-20261106`

## Files and modules changed

- `prisma/schema.prisma`: add `MembershipPermissionEvent`.
- `prisma/migrations/20261109020000_phase10_membership_scope_audit/`: capture
  actual membership and scope changes with immutable evidence and transactional
  source envelope/outbox rows.
- `prisma/migrations/20261109030000_phase10_cascaded_membership_audit/`: record
  membership removal cascaded from account deletion while the school exists;
  skip school-cleanup events that could no longer reference the tenant.
- `prisma/migrations/20261109040000_phase10_membership_change_classification/`:
  classify membership identity-only changes as `MEMBERSHIP_CHANGED`.
- `src/modules/audit/school-ledger.ts` and
  `src/components/school-audit-workspace.tsx`: register and privately project
  subject and bounded before/after permission metadata.
- `src/modules/learning-assignments/assignments.integration.test.ts`: cover
  actual role, active-state, identity and scope mutations, no-op updates,
  owner-only reads, rollback, immutability and account-delete cascade behavior.
- Migration-count guards and fresh-bootstrap expectations now require 87
  migrations.

## Database and authorization

The three new migrations are additive; previously applied migration files are
unchanged. The retained, explicitly nonce-attested Phase 10 disposable database
was upgraded forward from 84 to 87 migrations, and all 87 applied checksums
matched. A separate fresh tmpfs bootstrap applied and verified all 87
migrations. No shared or production database was accessed.

The audit reader retains its existing current school-owner authorization and
tenant concealment. No new role or permission was granted. Evidence records are
immutable, contain only actual changed membership/scope values, and have no
actor identity because legacy/direct mutation paths provide no trustworthy
authenticated actor contract. Account-cascade deletions are recorded only
while the owning school still exists; school cleanup does not create orphan
events.

Permission evidence is not a notification audience contract. The source and
durable outbox are captured atomically; unsupported permission notifications
remain pending. No actor or subject is used as an inferred recipient.

## Tests executed

- `npx prisma validate --schema prisma/schema.prisma` — passed.
- Prisma Client generation — passed.
- `npm run verify:local:guards` — 207 passed, 0 failed.
- `npm run typecheck` — passed.
- Complete assignment integration file — 23 passed, 0 failed.
- Cumulative `npm test` — 57 Vitest files, 515 passed, 0 failed; Node guards
  also passed 207/207.
- Local verification — Prisma Client generation, forward deploy (no pending
  migrations), 87 exact applied checksums, synthetic seed, formatting, ESLint,
  TypeScript, production build and `npm audit --audit-level=high` all passed;
  the audit reported 0 vulnerabilities. Dependency reinstall was omitted
  because manifests were unchanged and the locked dependencies were present.
- Focused membership/scope audit integration test — 1 passed, 22 skipped. It
  verifies row-derived role/status/identity/scope evidence, no-op suppression,
  source/outbox atomicity, injected outbox-failure rollback, immutable-history
  rejection, owner-only projection, account-delete cascade evidence and school
  cleanup.
- Focused password credential-change evidence and delivery integration test —
  1 passed, 8 skipped.
- Fresh tmpfs bootstrap — 87 migrations passed.
- Targeted Prettier check for changed TypeScript/JavaScript files — passed.
- `git diff --check` — passed.
- Integrated-browser checks passed for authenticated school-owner notice
  access, notification read/unread, student visibility filtering, and visible
  keyboard focus. The repository's native Chromium/axe harness was not run:
  its configured Chromium, Playwright and axe paths are unavailable here.

The first full assignment integration run found a test assertion that compared
one subject's evidence with the all-subject audit page and exposed a school
cascade capture/FK conflict. The assertion was narrowed to the exact subject;
the cascade behavior was corrected forward-only. The corrected focused test
passed, followed by the complete assignment file and cumulative suite.

## Known limitations and remaining work

- Actor attribution remains absent until a trusted authenticated mutation
  contract is introduced; audit consumers must not infer it.
- Under owner-approved D-064, permission-event outboxes remain pending until an
  explicit, tested recipient and revocation contract exists.
- Remaining P10-07 source adapters and full P10-08 acceptance are open.
- Phase 11 lifecycle events remain pending under D-064 until their actual
  source-specific recipient contract is defined; actors are not recipients by
  inference.
- Full native Chromium, axe accessibility, and integrated Phase 11 lifecycle
  notification acceptance remain open.

## Exit gate

**Pass for the P10-07 membership/scope audit slice.** Overall Phase 10 remains
partial; this checkpoint does not close P10-07 or P10-08.

# Audit and Notifications

## Audit log

The platform must maintain auditable records for authentication, permissions, student corrections, enrollment changes, attendance, results, publication, fee status, and trash operations.

Teacher assignment lifecycle changes are recorded in `TeacherClassSubjectAssignmentEvent`, including actor, school, target teacher, assignment, transition, database timestamp, and reason when supplied or required. Create, deactivate, revoke, reactivate, and event insert are one transaction; audit insert failure rolls back the mutation.

PostgreSQL triggers reject ordinary direct event updates, deletes, and truncation; a privileged database owner could disable or drop those triggers. The existing school cascade cleanup can remove a school's events, so the events are not immutable against tenant deletion. No audit event read API is exposed. Any later reader must enforce school scope and permission checks. `createdAt` and `updatedAt` on the assignment itself remain timestamps, not history.

## Notification system

- In-app alerts are mandatory.
- Email/SMS/WhatsApp are optional integrations only when explicitly approved.
- Notifications must be tenant-aware, deduplicated, and auditable.

## Logging rules

- Avoid storing plaintext credentials, payment secrets, or tokens.
- Logs must minimize exposure of sensitive data while retaining enough context for investigation.


## Phase 10 implemented audit readers and account-security boundary

The current school-owner audit index and separate account/platform security readers
are described in the [authentication checkpoint](../quality/PHASE10_AUTHENTICATION_SECURITY_20261108.md).
They supersede the historical no-reader statement for their registered sources.
Unknown authentication failures belong to restricted platform metadata; personal
account evidence is not a school disclosure capability. Security event/outbox
capture, tested password-change evidence/delivery and membership/scope permission
audit evidence are implemented. Broader credential coverage and remaining
source/audience contracts are open. Under owner-approved D-064, permission and
other unsupported source outboxes remain pending until each recipient contract
is defined and tested. Whole AUD-REQ-001 and COM-REQ-001 remain partial.

## Phase 10 membership and scope permission evidence

`MembershipPermissionEvent` captures actual membership additions/removals and
role, active-state, identity or tenant changes, plus actual `ScopeGrant`
additions, changes and revocations. It is an additive append-only ledger:
there is no history backfill, and no event is created for a no-op update.
PostgreSQL derives the changed subject and bounded before/after permission
metadata from the source rows. Because legacy/direct mutation paths do not
provide a trusted actor contract, actor identity remains explicitly absent.
The source envelope and durable outbox insert in the same transaction as the
permission event; any capture failure rolls the mutation back. The existing
school-owner-only audit reader is the only permission evidence reader.

These are audit source events, not notification-recipient contracts. Under
owner-approved D-064, no recipient is inferred from actor or subject, and
permission-event outbox rows remain pending until a source-specific contract is
defined and tested. School deletion cleanup does not write orphan evidence;
membership deletions cascaded from account deletion are captured while the
school still exists. Password-change evidence has a passing integration test;
remaining source/audience contracts and cumulative P10-08 acceptance remain open.

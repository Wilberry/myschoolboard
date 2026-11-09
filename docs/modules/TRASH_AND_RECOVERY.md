# Trash and Recovery

## School-level retention

- School Trash stores deleted items for 30 days.
- Restore is allowed only when the user has relevant scope authority.
- School Super Admin may permanently delete items from school Trash.
- Teachers cannot permanently delete from Trash.

## Platform-level retention

- Platform Trash retains eligible items for 90 days.
- Access is restricted to authorized platform administrators.
- School-level users cannot access Platform Trash.

## Recovery rules

- Recovery operations must be auditable.
- Recovery must preserve tenant ownership and record lineage.
- Expired objects must be purged through idempotent retention jobs.

## Current independent implementation

See [Phase 11 tested scope and policy boundaries](../quality/PHASE11_TRASH_RECOVERY_CHECKPOINT_20261107.md). Never-submitted lesson draft recovery is implemented; protected history is never physically erased, and source-specific Phase 10 adapters remain pending. Platform recovery authorization does not grant academic content access.
The Project Owner approved D-063: protected lesson/audit history remains retained after expiry and is not physically purged; `PURGE_BLOCKED` remains the disposition. D-064 keeps unsupported lifecycle notification outboxes pending until explicit source-specific audience contracts are approved and tested.


## Independent lifecycle event contract

Actual new lifecycle transitions also capture immutable version-1
`TrashEventOutbox` metadata in the same transaction. No recipient is inferred and
no history is backfilled. School/platform mutations require the exact trusted
origin. See the [executed independent contract](../quality/PHASE11_LIFECYCLE_OUTBOX_20261108.md).
Phase 10 delivery remains a separate integration gate.

## Mutation request boundary

School and platform trash mutations accept only `application/json`, optionally
with UTF-8 charset. The streamed body is limited to 4,096 bytes; a supplied
`Content-Length` must be numeric, within that bound and match the actual byte
count. Reads have a five-second deadline, and malformed UTF-8 or JSON is rejected
as invalid input. These limits apply before lifecycle mutation; the request body
is not logged.

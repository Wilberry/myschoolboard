-- Support bounded deadline-ordered scans without touching lifecycle data.
-- SCHOOL and PURGE_BLOCKED can use the existing state/expiry index.
CREATE INDEX "TrashCase_recovery_backlog"
ON "TrashCase" ("recoveryExpiresAt")
INCLUDE ("id") WHERE "state" = 'RECOVERY_AVAILABLE';

CREATE INDEX "TrashCase_platform_backlog"
ON "TrashCase" ("platformExpiresAt")
INCLUDE ("id") WHERE "state" IN ('PLATFORM', 'RECOVERY_AVAILABLE');

CREATE INDEX "TrashCase_held_backlog"
ON "TrashCase" ("legalHold") WHERE "legalHold";

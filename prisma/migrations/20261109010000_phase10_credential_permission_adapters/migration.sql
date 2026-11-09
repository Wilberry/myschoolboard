-- Record actual credential mutations in the same transaction as Account writes.
ALTER TABLE "AuthSecurityEvidence" DROP CONSTRAINT "AuthSecurityEvidence_kind_check";
ALTER TABLE "AuthSecurityEvidence" ADD CONSTRAINT "AuthSecurityEvidence_kind_check" CHECK(
 "kind" IN ('SESSION_CREATED','SESSION_CHANGED','SESSION_ENDED','AUTH_SUCCEEDED','AUTH_FAILED','LOGOUT_REQUESTED','LOGOUT_COMPLETED','LOGOUT_FAILED','CREDENTIAL_SET','CREDENTIAL_CHANGED','CREDENTIAL_REMOVED')
);
ALTER TABLE "AuthSecurityEvidence" DROP CONSTRAINT "AuthSecurityEvidence_method_check";
ALTER TABLE "AuthSecurityEvidence" ADD CONSTRAINT "AuthSecurityEvidence_method_check" CHECK(
 "method" IN ('DATABASE_SESSION','EMAIL_SIGN_IN','EMAIL_SIGN_UP','SIGN_OUT','DATABASE_CREDENTIAL')
);
ALTER TABLE "AuthSecurityEvidence" DROP CONSTRAINT "AuthSecurityEvidence_method_kind";
ALTER TABLE "AuthSecurityEvidence" ADD CONSTRAINT "AuthSecurityEvidence_method_kind" CHECK(
 ("kind" IN ('SESSION_CREATED','SESSION_CHANGED','SESSION_ENDED') AND "method"='DATABASE_SESSION' AND "actorUserId" IS NULL AND "sessionRecordId" IS NOT NULL)
 OR ("kind"='AUTH_SUCCEEDED' AND "method" IN ('EMAIL_SIGN_IN','EMAIL_SIGN_UP') AND "actorUserId" IS NOT NULL AND "actorUserId"="subjectUserId" AND "sessionRecordId" IS NOT NULL)
 OR ("kind"='AUTH_FAILED' AND "method" IN ('EMAIL_SIGN_IN','EMAIL_SIGN_UP','SIGN_OUT'))
 OR ("kind" IN ('LOGOUT_REQUESTED','LOGOUT_COMPLETED','LOGOUT_FAILED') AND "method"='SIGN_OUT' AND "actorUserId" IS NOT NULL AND "actorUserId"="subjectUserId" AND "sessionRecordId" IS NOT NULL)
 OR ("kind" IN ('CREDENTIAL_SET','CREDENTIAL_CHANGED','CREDENTIAL_REMOVED') AND "method"='DATABASE_CREDENTIAL' AND "actorUserId" IS NULL AND "sessionRecordId" IS NULL)
);

CREATE FUNCTION phase10_account_credential_security() RETURNS trigger AS $$
DECLARE action TEXT;
BEGIN
 IF NEW."providerId"<>'credential' THEN RETURN NULL;END IF;
 IF TG_OP='UPDATE' AND NEW."password" IS NOT DISTINCT FROM OLD."password" THEN RETURN NULL;END IF;
 IF TG_OP='INSERT' AND NEW."password" IS NULL THEN RETURN NULL;END IF;
 action:=CASE WHEN TG_OP='INSERT' THEN 'CREDENTIAL_SET' WHEN NEW."password" IS NULL THEN 'CREDENTIAL_REMOVED' ELSE 'CREDENTIAL_CHANGED' END;
 INSERT INTO "AuthSecurityEvidence"("kind","subjectUserId","method") VALUES(action,NEW."userId",'DATABASE_CREDENTIAL');
 RETURN NULL;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER "Account_credential_security_insert" AFTER INSERT ON "Account" FOR EACH ROW EXECUTE FUNCTION phase10_account_credential_security();
CREATE TRIGGER "Account_credential_security_update" AFTER UPDATE OF "password" ON "Account" FOR EACH ROW EXECUTE FUNCTION phase10_account_credential_security();

-- Keep the existing source-owned predicates and add a real, exact permission
-- change contract without granting delivery to the event actor by default.
ALTER FUNCTION can_read_module_notification(TEXT,UUID,TEXT) RENAME TO can_read_module_notification_before_permission;
CREATE FUNCTION can_read_module_notification(s TEXT,event UUID,u TEXT) RETURNS BOOLEAN AS $$
DECLARE source "SchoolSourceEvent"%ROWTYPE;
BEGIN
 SELECT * INTO source FROM "SchoolSourceEvent" WHERE "schoolId"=s AND "id"=event;
 IF source."id" IS NULL THEN RETURN false;END IF;
 IF source."sourceType"='TeacherClassSubjectAssignmentEvent' THEN
  RETURN phase10_owner(s,u) OR EXISTS(
   SELECT 1
   FROM "TeacherClassSubjectAssignmentEvent" e
   JOIN "Membership" target ON target."schoolId"=e."schoolId" AND target."id"=e."teacherMembershipId"
   WHERE e."schoolId"=s AND e."id"::text=source."sourceId"
    AND target."userId"=u AND target."role"='TEACHER' AND target."isActive"
  );
 END IF;
 RETURN can_read_module_notification_before_permission(s,event,u);
END;
$$ LANGUAGE plpgsql STABLE;

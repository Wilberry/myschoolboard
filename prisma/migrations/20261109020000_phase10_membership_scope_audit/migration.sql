CREATE TABLE "MembershipPermissionEvent" (
 "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
 "schoolId" TEXT NOT NULL,
 "subjectMembershipId" TEXT NOT NULL,
 "subjectUserId" TEXT NOT NULL,
 "actorUserId" TEXT,
 "action" VARCHAR(64) NOT NULL CHECK("action" IN ('MEMBERSHIP_ADDED','MEMBERSHIP_ROLE_CHANGED','MEMBERSHIP_STATUS_CHANGED','MEMBERSHIP_CHANGED','MEMBERSHIP_REMOVED','SCOPE_GRANTED','SCOPE_CHANGED','SCOPE_VERIFICATION_CHANGED','SCOPE_REVOKED')),
 "details" JSONB NOT NULL CHECK(jsonb_typeof("details")='object'),
 "createdAt" TIMESTAMPTZ NOT NULL DEFAULT clock_timestamp(),
 UNIQUE("schoolId","id"),
 FOREIGN KEY("schoolId") REFERENCES "School"("id") ON DELETE CASCADE,
 CHECK("actorUserId" IS NULL)
);
CREATE INDEX "MembershipPermissionEvent_school_time" ON "MembershipPermissionEvent"("schoolId","createdAt" DESC,"id");

CREATE FUNCTION phase10_permission_event_insert() RETURNS trigger AS $$
BEGIN
 IF pg_trigger_depth()<2 OR NEW."actorUserId" IS NOT NULL THEN RAISE EXCEPTION 'Permission evidence requires actual row capture' USING ERRCODE='23503';END IF;
 NEW."createdAt":=clock_timestamp();
 RETURN NEW;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER "MembershipPermissionEvent_capture_only" BEFORE INSERT ON "MembershipPermissionEvent" FOR EACH ROW EXECUTE FUNCTION phase10_permission_event_insert();
CREATE TRIGGER "MembershipPermissionEvent_immutable" BEFORE UPDATE OR DELETE ON "MembershipPermissionEvent" FOR EACH ROW EXECUTE FUNCTION phase10_immutable();
CREATE TRIGGER "MembershipPermissionEvent_no_truncate" BEFORE TRUNCATE ON "MembershipPermissionEvent" FOR EACH STATEMENT EXECUTE FUNCTION phase10_immutable();

CREATE FUNCTION phase10_membership_permission_capture() RETURNS trigger AS $$
DECLARE school_id TEXT; membership_id TEXT; subject_id TEXT; action TEXT; previous_state JSONB; current_state JSONB;
BEGIN
 IF pg_trigger_depth()>1 THEN RETURN NULL;END IF;
 IF TG_OP='UPDATE' AND NEW."role" IS NOT DISTINCT FROM OLD."role" AND NEW."isActive" IS NOT DISTINCT FROM OLD."isActive" AND NEW."userId" IS NOT DISTINCT FROM OLD."userId" AND NEW."schoolId" IS NOT DISTINCT FROM OLD."schoolId" THEN RETURN NULL;END IF;
 IF TG_OP='DELETE' THEN
  school_id:=OLD."schoolId";membership_id:=OLD."id";subject_id:=OLD."userId";action:='MEMBERSHIP_REMOVED';
  previous_state:=jsonb_build_object('role',OLD."role"::text,'active',OLD."isActive",'userId',OLD."userId");current_state:=NULL;
 ELSIF TG_OP='INSERT' THEN
  school_id:=NEW."schoolId";membership_id:=NEW."id";subject_id:=NEW."userId";action:='MEMBERSHIP_ADDED';
  previous_state:=NULL;current_state:=jsonb_build_object('role',NEW."role"::text,'active',NEW."isActive",'userId',NEW."userId");
 ELSE
  IF NEW."schoolId" IS DISTINCT FROM OLD."schoolId" THEN
   INSERT INTO "MembershipPermissionEvent"("schoolId","subjectMembershipId","subjectUserId","actorUserId","action","details")
   VALUES(OLD."schoolId",OLD."id",OLD."userId",NULL,'MEMBERSHIP_REMOVED',jsonb_build_object('previous',jsonb_build_object('role',OLD."role"::text,'active',OLD."isActive",'userId',OLD."userId"),'current',NULL));
   INSERT INTO "MembershipPermissionEvent"("schoolId","subjectMembershipId","subjectUserId","actorUserId","action","details")
   VALUES(NEW."schoolId",NEW."id",NEW."userId",NULL,'MEMBERSHIP_ADDED',jsonb_build_object('previous',NULL,'current',jsonb_build_object('role',NEW."role"::text,'active',NEW."isActive",'userId',NEW."userId")));
   RETURN NULL;
  END IF;
  school_id:=NEW."schoolId";membership_id:=NEW."id";subject_id:=NEW."userId";
  previous_state:=jsonb_build_object('role',OLD."role"::text,'active',OLD."isActive",'userId',OLD."userId");
  current_state:=jsonb_build_object('role',NEW."role"::text,'active',NEW."isActive",'userId',NEW."userId");
  IF NEW."role" IS DISTINCT FROM OLD."role" AND NEW."isActive" IS DISTINCT FROM OLD."isActive" THEN action:='MEMBERSHIP_CHANGED';
  ELSIF NEW."role" IS DISTINCT FROM OLD."role" THEN action:='MEMBERSHIP_ROLE_CHANGED';
  ELSE action:='MEMBERSHIP_STATUS_CHANGED';END IF;
 END IF;
 INSERT INTO "MembershipPermissionEvent"("schoolId","subjectMembershipId","subjectUserId","actorUserId","action","details")
 VALUES(school_id,membership_id,subject_id,NULL,action,jsonb_build_object('previous',previous_state,'current',current_state));
 RETURN NULL;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER "Membership_permission_insert" AFTER INSERT ON "Membership" FOR EACH ROW EXECUTE FUNCTION phase10_membership_permission_capture();
CREATE TRIGGER "Membership_permission_update" AFTER UPDATE OF "role","isActive","userId","schoolId" ON "Membership" FOR EACH ROW EXECUTE FUNCTION phase10_membership_permission_capture();
CREATE TRIGGER "Membership_permission_delete" AFTER DELETE ON "Membership" FOR EACH ROW EXECUTE FUNCTION phase10_membership_permission_capture();

CREATE FUNCTION phase10_scope_permission_capture() RETURNS trigger AS $$
DECLARE old_school TEXT; old_user TEXT; new_school TEXT; new_user TEXT; action TEXT;
BEGIN
 IF pg_trigger_depth()>1 THEN RETURN NULL;END IF;
 IF TG_OP='UPDATE' AND NEW."membershipId" IS NOT DISTINCT FROM OLD."membershipId" AND NEW."type" IS NOT DISTINCT FROM OLD."type" AND NEW."scopeId" IS NOT DISTINCT FROM OLD."scopeId" AND NEW."verified" IS NOT DISTINCT FROM OLD."verified" THEN RETURN NULL;END IF;
 IF TG_OP<>'INSERT' THEN
  SELECT m."schoolId",m."userId" INTO old_school,old_user FROM "Membership" m WHERE m."id"=OLD."membershipId";
 END IF;
 IF TG_OP<>'DELETE' THEN
  SELECT m."schoolId",m."userId" INTO new_school,new_user FROM "Membership" m WHERE m."id"=NEW."membershipId";
 END IF;
 IF TG_OP='INSERT' THEN
  IF new_school IS NULL THEN RETURN NULL;END IF;
  INSERT INTO "MembershipPermissionEvent"("schoolId","subjectMembershipId","subjectUserId","actorUserId","action","details")
  VALUES(new_school,NEW."membershipId",new_user,NULL,'SCOPE_GRANTED',jsonb_build_object('previous',NULL,'current',jsonb_build_object('type',NEW."type"::text,'scopeId',NEW."scopeId",'verified',NEW."verified")));
 ELSIF TG_OP='DELETE' THEN
  IF old_school IS NULL THEN RETURN NULL;END IF;
  INSERT INTO "MembershipPermissionEvent"("schoolId","subjectMembershipId","subjectUserId","actorUserId","action","details")
  VALUES(old_school,OLD."membershipId",old_user,NULL,'SCOPE_REVOKED',jsonb_build_object('previous',jsonb_build_object('type',OLD."type"::text,'scopeId',OLD."scopeId",'verified',OLD."verified"),'current',NULL));
 ELSIF OLD."membershipId" IS DISTINCT FROM NEW."membershipId" THEN
  IF old_school IS NOT NULL THEN
   INSERT INTO "MembershipPermissionEvent"("schoolId","subjectMembershipId","subjectUserId","actorUserId","action","details")
   VALUES(old_school,OLD."membershipId",old_user,NULL,'SCOPE_REVOKED',jsonb_build_object('previous',jsonb_build_object('type',OLD."type"::text,'scopeId',OLD."scopeId",'verified',OLD."verified"),'current',NULL));
  END IF;
  IF new_school IS NOT NULL THEN
   INSERT INTO "MembershipPermissionEvent"("schoolId","subjectMembershipId","subjectUserId","actorUserId","action","details")
   VALUES(new_school,NEW."membershipId",new_user,NULL,'SCOPE_GRANTED',jsonb_build_object('previous',NULL,'current',jsonb_build_object('type',NEW."type"::text,'scopeId',NEW."scopeId",'verified',NEW."verified")));
  END IF;
 ELSE
  IF new_school IS NULL THEN RETURN NULL;END IF;
  IF NEW."type" IS DISTINCT FROM OLD."type" OR NEW."scopeId" IS DISTINCT FROM OLD."scopeId" THEN action:='SCOPE_CHANGED';
  ELSE action:='SCOPE_VERIFICATION_CHANGED';END IF;
  INSERT INTO "MembershipPermissionEvent"("schoolId","subjectMembershipId","subjectUserId","actorUserId","action","details")
  VALUES(new_school,NEW."membershipId",new_user,NULL,action,jsonb_build_object('previous',jsonb_build_object('type',OLD."type"::text,'scopeId',OLD."scopeId",'verified',OLD."verified"),'current',jsonb_build_object('type',NEW."type"::text,'scopeId',NEW."scopeId",'verified',NEW."verified")));
 END IF;
 RETURN NULL;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER "ScopeGrant_permission_insert" AFTER INSERT ON "ScopeGrant" FOR EACH ROW EXECUTE FUNCTION phase10_scope_permission_capture();
CREATE TRIGGER "ScopeGrant_permission_update" AFTER UPDATE ON "ScopeGrant" FOR EACH ROW EXECUTE FUNCTION phase10_scope_permission_capture();
CREATE TRIGGER "ScopeGrant_permission_delete" AFTER DELETE ON "ScopeGrant" FOR EACH ROW EXECUTE FUNCTION phase10_scope_permission_capture();

CREATE FUNCTION phase10_permission_source_capture() RETURNS trigger AS $$
DECLARE captured UUID;
BEGIN
 INSERT INTO "SchoolSourceEvent"("schoolId","sourceType","sourceId","action","actorUserId","occurredAt")
 VALUES(NEW."schoolId",'MembershipPermissionEvent',NEW."id"::text,NEW."action",NULL,NEW."createdAt") RETURNING "id" INTO captured;
 INSERT INTO "SchoolSourceOutbox"("schoolId","eventId") VALUES(NEW."schoolId",captured);
 RETURN NULL;
END;
$$ LANGUAGE plpgsql;
CREATE TRIGGER "MembershipPermissionEvent_source_capture" AFTER INSERT ON "MembershipPermissionEvent" FOR EACH ROW EXECUTE FUNCTION phase10_permission_source_capture();

CREATE OR REPLACE FUNCTION phase10_membership_permission_capture() RETURNS trigger AS $$
DECLARE school_id TEXT; membership_id TEXT; subject_id TEXT; action TEXT; previous_state JSONB; current_state JSONB;
BEGIN
 IF TG_OP='DELETE' AND NOT EXISTS(SELECT 1 FROM "School" WHERE "id"=OLD."schoolId") THEN RETURN NULL;END IF;
 IF pg_trigger_depth()>1 AND TG_OP<>'DELETE' THEN RETURN NULL;END IF;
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
  IF NEW."userId" IS DISTINCT FROM OLD."userId" OR (NEW."role" IS DISTINCT FROM OLD."role" AND NEW."isActive" IS DISTINCT FROM OLD."isActive") THEN action:='MEMBERSHIP_CHANGED';
  ELSIF NEW."role" IS DISTINCT FROM OLD."role" THEN action:='MEMBERSHIP_ROLE_CHANGED';
  ELSIF NEW."isActive" IS DISTINCT FROM OLD."isActive" THEN action:='MEMBERSHIP_STATUS_CHANGED';
  ELSE action:='MEMBERSHIP_CHANGED';END IF;
 END IF;
 INSERT INTO "MembershipPermissionEvent"("schoolId","subjectMembershipId","subjectUserId","actorUserId","action","details")
 VALUES(school_id,membership_id,subject_id,NULL,action,jsonb_build_object('previous',previous_state,'current',current_state));
 RETURN NULL;
END;
$$ LANGUAGE plpgsql;

import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import pg from "pg";
import { verifyPhase9DatabaseIdentity } from "./verify-phase9-disposable.mjs";

verifyPhase9DatabaseIdentity(process.env);

const [fixturePath, operation] = process.argv.slice(2);
assert.match(
  fixturePath ?? "",
  /^\/tmp\/phase10-result-sheet-[A-Za-z0-9_-]+\.json$/,
);
assert.ok(["deliver-review", "revoke-reviewer-scope"].includes(operation));
const fixture = JSON.parse(await readFile(fixturePath, "utf8"));
assert.match(fixture.tag, /^[0-9a-f-]{36}$/i);
assert.match(fixture.school, /^asm-school-a-/);
assert.match(fixture.foreign, /^asm-school-b-/);
assert.ok(fixture.members?.head);

const database = new pg.Client({
  connectionString: process.env.TEST_DATABASE_URL,
});
await database.connect();
try {
  const identity = await database.query(
    "SELECT current_database() AS name FROM public.myschoolboard_disposable_verification_marker WHERE id='phase9-local' AND nonce=$1",
    [process.env.PHASE9_TEST_DATABASE_NONCE],
  );
  assert.equal(identity.rowCount, 1);
  assert.equal(identity.rows[0].name, "myschoolboard_test");

  if (operation === "revoke-reviewer-scope") {
    assert.ok(
      fixture.reviewerScopeId &&
        fixture.reviewerSectionId &&
        fixture.pending?.deliveryId,
    );
    await database.query("BEGIN");
    try {
      const school = await database.query(
        'SELECT "id" FROM "School" WHERE "id"=$1 FOR UPDATE',
        [fixture.school],
      );
      assert.equal(school.rowCount, 1);
      const revoked = await database.query(
        'UPDATE "ScopeGrant" SET "verified"=false WHERE "id"=$1 AND "membershipId"=$2 AND "type"=\'SECTION\' AND "scopeId"=$3 AND "verified"=true AND EXISTS (SELECT 1 FROM "Membership" WHERE "id"=$2 AND "schoolId"=$4 AND "role"=\'HEAD_OF_SECTION\' AND "isActive"=true) RETURNING "id"',
        [
          fixture.reviewerScopeId,
          fixture.members.head,
          fixture.reviewerSectionId,
          fixture.school,
        ],
      );
      assert.equal(revoked.rowCount, 1);
      await database.query("COMMIT");
    } catch (error) {
      await database.query("ROLLBACK");
      throw error;
    }
  }
} finally {
  await database.end();
}

if (operation === "revoke-reviewer-scope") {
  console.log(JSON.stringify({ outcome: "PASS" }));
} else {
  assert.ok(fixture.pending?.evidenceId && fixture.pending?.deliveryId);
  assert.ok(fixture.members?.teacher && fixture.operatorUserId);
  process.env.PHASE10_INAPP_ENABLED = "true";
  process.env.PHASE10_MODULE_INAPP_ENABLED = "true";
  process.env.PHASE10_ACADEMIC_NOTIFICATIONS_ENABLED = "true";

  const { prisma } = await import("../src/lib/db.ts");
  const { deliverModuleBatch } =
    await import("../src/modules/notifications/module-inapp.ts");
  try {
    const decision = await prisma.resultSheetReview.findFirst({
      where: {
        schoolId: fixture.school,
        evidenceId: fixture.pending.evidenceId,
      },
      select: { id: true, action: true },
    });
    assert.equal(decision?.action, "APPROVED");

    const staleDelivery = await prisma.moduleDeliverySuppression.findFirst({
      where: {
        schoolId: fixture.school,
        deliveryId: fixture.pending.deliveryId,
      },
      select: { deliveryId: true },
    });
    assert.ok(staleDelivery);

    const source = await prisma.schoolSourceEvent.findFirstOrThrow({
      where: {
        schoolId: fixture.school,
        sourceType: "ResultSheetReview",
        sourceId: decision.id,
      },
      select: { id: true },
    });

    let teacherDelivery = await prisma.moduleDelivery.findFirst({
      where: {
        schoolId: fixture.school,
        eventId: source.id,
        recipientMembershipId: fixture.members.teacher,
      },
      select: { id: true },
    });
    for (let attempt = 0; !teacherDelivery && attempt < 100; attempt += 1) {
      const result = await deliverModuleBatch(
        fixture.school,
        fixture.operatorUserId,
      );
      if (result.failed)
        throw new Error("Result-sheet browser worker delivery failed");
      teacherDelivery = await prisma.moduleDelivery.findFirst({
        where: {
          schoolId: fixture.school,
          eventId: source.id,
          recipientMembershipId: fixture.members.teacher,
        },
        select: { id: true },
      });
      if (!result.processed && !teacherDelivery) break;
    }
    assert.ok(teacherDelivery);

    const recipients = await prisma.moduleDelivery.findMany({
      where: { schoolId: fixture.school, eventId: source.id },
      select: { recipientMembershipId: true },
    });
    assert.deepEqual(
      recipients.map((recipient) => recipient.recipientMembershipId),
      [fixture.members.teacher],
    );

    const allowed = await prisma.$queryRaw`
    SELECT
      can_read_module_notification(
        ${fixture.school}, ${source.id}::uuid, ${fixture.users.teacher}
      ) AS "teacherAllowed",
      can_read_module_notification(
        ${fixture.school}, ${source.id}::uuid, ${fixture.users.head}
      ) AS "reviewerAllowed"
  `;
    assert.deepEqual(allowed, [
      { teacherAllowed: true, reviewerAllowed: false },
    ]);

    for (let attempt = 0; attempt < 5; attempt += 1) {
      const result = await deliverModuleBatch(
        fixture.school,
        fixture.operatorUserId,
      );
      if (result.failed)
        throw new Error("Result-sheet browser worker replay failed");
    }
    const finalStaleDelivery = await prisma.moduleDeliverySuppression.findFirst(
      {
        where: {
          schoolId: fixture.school,
          deliveryId: fixture.pending.deliveryId,
        },
        select: { deliveryId: true },
      },
    );
    const finalRecipients = await prisma.moduleDelivery.findMany({
      where: { schoolId: fixture.school, eventId: source.id },
      select: { recipientMembershipId: true },
    });
    assert.ok(finalStaleDelivery);
    assert.deepEqual(
      finalRecipients.map((recipient) => recipient.recipientMembershipId),
      [fixture.members.teacher],
    );
    console.log(
      JSON.stringify({
        outcome: "PASS",
        sourceEventId: source.id,
        deliveryId: teacherDelivery.id,
      }),
    );
  } finally {
    await prisma.$disconnect();
  }
}

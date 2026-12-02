import "dotenv/config";
import { randomUUID } from "node:crypto";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { writeFile, mkdtemp } from "node:fs/promises";
import sharp from "sharp";
import { readSchoolAudit } from "@/src/modules/audit/school-ledger";
import {
  deliverModuleBatch,
  readModuleInbox,
  changeModuleNotification,
  replayModuleDelivery,
} from "@/src/modules/notifications/module-inapp";
import {
  exactDeliveries,
  expectPrivateNotification,
} from "@/src/modules/notifications/testing/delivery-evidence";
import {
  createCatalogEntry,
  reviewCatalogEntry,
  releaseCatalogEntry,
} from "@/src/modules/learning-resources/catalog";
import {
  uploadLearningAsset,
  attestLearningAssetRights,
  releaseLearningAsset,
} from "@/src/modules/learning-resources/assets";
import { beforeAll, afterAll, it, expect, vi } from "vitest";
const context = vi.hoisted(() => ({ headers: new Headers() }));
vi.mock("next/headers", () => ({ headers: async () => context.headers }));
import { prisma } from "@/src/lib/db";
import { auth } from "@/src/lib/auth";
import { env } from "@/src/lib/env";
import { verifyPhase9DatabaseIdentity } from "@/scripts/verify-phase9-disposable.mjs";
import { attestStudentAccount } from "@/src/modules/students/account-link-service";
import { attestGuardianStudentLink } from "@/src/modules/students/guardian-link-service";
import {
  createTeacherClassSubjectAssignment,
  deactivateTeacherClassSubjectAssignment,
} from "@/src/modules/teacher-assignments/service";
import {
  adoptLearningPolicy as adopt,
  createLearningAssignment as create,
  reviseLearningAssignment as revise,
  transitionLearningAssignment as action,
  readLearningAssignments as feed,
} from "./service";
import {
  submitLearningWork as submit,
  reviewLearningWork as review,
  readLearningSubmissions as submissions,
} from "./submissions";

const tag = randomUUID();
const school = `p10-tasks-${tag}`,
  foreign = `${school}-foreign`;
const session = `${school}-session`,
  term = `${school}-term`;
const section = `${school}-section`,
  room = `${school}-class`;
const subject = `${school}-subject`,
  assignment = `${school}-assignment`;
const responsibility = `${school}-form`;
const users: Record<string, string> = {},
  members: Record<string, string> = {};
const cookies: Record<string, string> = {};
let task: string,
  releaseId: string,
  policyId: string,
  pupil: string,
  pupilEnrollmentId: string;
let browserAssetFixture:
  | {
      assignmentReleaseId: string;
      assetReleaseId: string;
      studentId: string;
      enrollmentId: string;
      studentEmail: string;
      otherStudentId: string;
      otherEnrollmentId: string;
      otherEmail: string;
    }
  | undefined;
const intent = (extra = {}) => ({
  requestKey: randomUUID(),
  reason: "Synthetic learning workflow verification",
  ...extra,
});
function actor(name: string) {
  context.headers = new Headers({
    cookie: cookies[name],
    origin: env.BETTER_AUTH_URL,
  });
}
const settings = {
  timeZone: "UTC",
  allowFormTasks: false,
  allowTextSubmissions: false,
  allowImageReferences: false,
  allowLateSubmissions: false,
  allowResubmission: false,
};
async function policy(options = {}) {
  actor("owner");
  policyId = (await adopt(school, intent({ ...settings, ...options }))).id;
  return policyId;
}
const content = () => ({
  title: "Synthetic learning assignment",
  body: "Synthetic instructions; no automatic grade",
  dueAt: new Date(Date.now() + 3600000).toISOString(),
  submissionsEnabled: false,
  imageReferencesEnabled: false,
  assetReleaseIds: [],
});
async function published(options: Record<string, unknown> = {}) {
  actor("teacher");
  const n = await create(
    school,
    intent({
      ...content(),
      assignmentId: assignment,
      termId: term,
      policyId,
      ...options,
    }),
  );
  await action(school, n.id, intent({ action: "SUBMIT", expectedRevision: 1 }));
  actor("reviewer");
  await action(
    school,
    n.id,
    intent({ action: "APPROVE", expectedRevision: 1 }),
  );
  actor("teacher");
  const r = await action(
    school,
    n.id,
    intent({ action: "RELEASE", expectedRevision: 1 }),
  );
  return { taskId: n.id, releaseId: r.id };
}
beforeAll(async () => {
  verifyPhase9DatabaseIdentity(process.env);
  vi.stubEnv("PHASE10_LEARNING_ASSIGNMENTS_ENABLED", "true");
  await prisma.school.createMany({
    data: [
      { id: school, name: "Synthetic tasks school", slug: school },
      { id: foreign, name: "Synthetic foreign school", slug: foreign },
    ],
  });
  for (const [name, role, tenant] of [
    ["owner", "SCHOOL_SUPER_ADMIN", school],
    ["admin", "SCHOOL_ADMIN", school],
    ["teacher", "TEACHER", school],
    ["form", "FORM_TEACHER", school],
    ["reviewer", "HEAD_OF_SECTION", school],
    ["student", "STUDENT", school],
    ["parent", "PARENT", school],
    ["foreign", "TEACHER", foreign],
  ] as const) {
    const email = `p10-task-${name}-${tag}@example.test`,
      password = "Synthetic-learning-task-password-42";
    const created = await auth.api.signUpEmail({
      body: { email, password, name: "Synthetic learning actor" },
    });
    users[name] = created.user.id;
    members[name] = (
      await prisma.membership.create({
        data: { schoolId: tenant, userId: created.user.id, role },
      })
    ).id;
    const signed = await auth.api.signInEmail({
      body: { email, password },
      headers: new Headers({ origin: env.BETTER_AUTH_URL }),
      returnHeaders: true,
    });
    cookies[name] = signed.headers
      .getSetCookie()
      .map((value) => value.split(";")[0])
      .join("; ");
  }
  await prisma.academicSession.create({
    data: {
      id: session,
      schoolId: school,
      name: "Synthetic current session",
      status: "ACTIVE",
      startsOn: new Date(Date.now() - 14 * 86400000),
      endsOn: new Date(Date.now() + 60 * 86400000),
    },
  });
  await prisma.academicTerm.create({
    data: {
      id: term,
      schoolId: school,
      sessionId: session,
      name: "Synthetic current term",
      position: 1,
      status: "ACTIVE",
      startsOn: new Date(Date.now() - 7 * 86400000),
      endsOn: new Date(Date.now() + 30 * 86400000),
    },
  });
  await prisma.schoolSection.create({
    data: { id: section, schoolId: school, name: "Primary", stage: "PRIMARY" },
  });
  await prisma.schoolClass.create({
    data: {
      id: room,
      schoolId: school,
      sectionId: section,
      name: "Synthetic task class",
    },
  });
  await prisma.subject.create({
    data: { id: subject, schoolId: school, name: "Synthetic subject" },
  });
  await prisma.teacherClassSubjectAssignment.create({
    data: {
      id: assignment,
      schoolId: school,
      membershipId: members.teacher,
      classId: room,
      subjectId: subject,
      sessionId: session,
    },
  });
  await prisma.formTeacherResponsibility.create({
    data: {
      id: responsibility,
      schoolId: school,
      membershipId: members.form,
      classId: room,
      sessionId: session,
    },
  });
  await prisma.scopeGrant.create({
    data: {
      membershipId: members.reviewer,
      type: "SECTION",
      scopeId: section,
      verified: true,
    },
  });
  pupil = (
    await prisma.studentRecord.create({
      data: {
        schoolId: school,
        admissionNumber: tag,
        givenName: "Synthetic",
        familyName: "Learning pupil",
        status: "ENROLLED",
      },
    })
  ).id;
  pupilEnrollmentId = (
    await prisma.studentEnrollment.create({
      data: {
        schoolId: school,
        studentId: pupil,
        classId: room,
        sessionId: session,
      },
    })
  ).id;
  actor("admin");
  await attestStudentAccount(school, {
    studentId: pupil,
    studentMembershipId: members.student,
    identityVerified: true,
    reason: "Synthetic independently verified pupil identity",
  });
  await attestGuardianStudentLink(school, {
    studentId: pupil,
    guardianMembershipId: members.parent,
    relationshipVerified: true,
    reason: "Synthetic independently verified guardian relationship",
  });
}, 45000);
afterAll(async () => {
  const fixture = process.env.PHASE10_LEARNING_BROWSER_FIXTURE_FILE;
  vi.unstubAllEnvs();
  if (fixture) {
    verifyPhase9DatabaseIdentity(process.env);
    if (!/^\/tmp\/phase10-learning-[\w-]+\.json$/.test(fixture))
      throw Error("Private fixture path required");
    // Terminal revocation tests remain terminal. Browser staging creates a new
    // identity and relationship instead of reactivating the tested membership.
    const email = `p10-task-browserstudent-${tag}@example.test`;
    const fresh = await auth.api.signUpEmail({
      body: {
        email,
        password: "Synthetic-learning-task-password-42",
        name: "Synthetic fresh browser pupil",
      },
    });
    const membership = await prisma.membership.create({
      data: { schoolId: school, userId: fresh.user.id, role: "STUDENT" },
    });
    const student = await prisma.studentRecord.create({
      data: {
        schoolId: school,
        admissionNumber: `${tag}-browser`,
        givenName: "Synthetic",
        familyName: "Fresh browser pupil",
        status: "ENROLLED",
      },
    });
    await prisma.studentEnrollment.create({
      data: {
        schoolId: school,
        studentId: student.id,
        classId: room,
        sessionId: session,
      },
    });
    actor("admin");
    const browserStudentLink = await attestStudentAccount(school, {
      studentId: student.id,
      studentMembershipId: membership.id,
      identityVerified: true,
      reason: "Independent synthetic fresh browser identity verification",
    });
    await attestGuardianStudentLink(school, {
      studentId: student.id,
      guardianMembershipId: members.parent,
      relationshipVerified: true,
      reason: "Independent synthetic fresh browser guardian relationship",
    });
    await writeFile(
      fixture,
      JSON.stringify({
        tag,
        school,
        foreign,
        assignment,
        responsibility,
        term,
        users: { ...users, student: fresh.user.id },
        members: { ...members, student: membership.id },
        pupil: student.id,
        studentAccountLinkId: browserStudentLink.id,
        emails: {
          student: email,
          assetStudent: browserAssetFixture?.studentEmail,
          assetOther: browserAssetFixture?.otherEmail,
        },
        assetRights: browserAssetFixture,
        password: "Synthetic-learning-task-password-42",
      }),
      { mode: 0o600, flag: "wx" },
    );
    await prisma.$disconnect();
    return;
  }
  await prisma.school.deleteMany({ where: { id: { in: [school, foreign] } } });
  await prisma.user.deleteMany({ where: { id: { in: Object.values(users) } } });
  await prisma.$disconnect();
}, 45_000);
it("requires explicit owner policy and defaults submission/Form permissions off", async () => {
  actor("teacher");
  await expect(adopt(school, intent(settings))).rejects.toMatchObject({
    code: "NOT_FOUND",
  });
  await policy();
  actor("form");
  await expect(
    create(
      school,
      intent({
        ...content(),
        formResponsibilityId: responsibility,
        termId: term,
        policyId,
      }),
    ),
  ).rejects.toMatchObject({ code: "NOT_FOUND" });
  actor("teacher");
  await expect(
    create(
      school,
      intent({
        ...content(),
        assignmentId: assignment,
        termId: term,
        policyId,
        submissionsEnabled: true,
      }),
    ),
  ).rejects.toMatchObject({ code: "NOT_FOUND" });
  const data = intent({
    ...content(),
    assignmentId: assignment,
    termId: term,
    policyId,
  });
  const n = await Promise.all([create(school, data), create(school, data)]);
  task = n[0].id;
  expect(n.map((value) => value.replay).sort()).toEqual([false, true]);
  for (const who of ["parent", "student", "owner", "foreign"]) {
    actor(who);
    await expect(
      create(
        school,
        intent({
          ...content(),
          assignmentId: assignment,
          termId: term,
          policyId,
        }),
      ),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  }
});
it("requires independent section review and original author release of the unchanged revision", async () => {
  const flags = ["PHASE10_INAPP_ENABLED", "PHASE10_MODULE_INAPP_ENABLED"];
  const previous = flags.map((flag) => process.env[flag]);
  for (const flag of flags) vi.stubEnv(flag, "true");

  async function verifyDelivery(
    sourceId: string,
    transition: "SUBMIT" | "RETURN" | "APPROVE",
    recipient: "reviewer" | "teacher",
  ) {
    await drainModules();
    await drainModules();
    const [delivery] = await exactDeliveries(
      school,
      "LearningAssignmentEvent",
      sourceId,
      transition,
      [members[recipient]],
    );
    actor(recipient);
    await expectPrivateNotification(
      school,
      delivery.id,
      "learning-assignments",
    );
    for (const excluded of [
      "owner",
      "student",
      "form",
      recipient === "teacher" ? "reviewer" : "teacher",
    ]) {
      actor(excluded);
      expect(
        (await readModuleInbox(school)).items.some(
          (item) => item.id === delivery.id,
        ),
      ).toBe(false);
      await expect(
        changeModuleNotification(school, delivery.id, {
          action: "READ",
          requestKey: randomUUID(),
        }),
      ).rejects.toMatchObject({ code: "NOT_FOUND" });
    }
    actor("foreign");
    await expect(readModuleInbox(school)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    return delivery.id;
  }

  async function expectStale(recipient: string, id: string) {
    actor(recipient);
    expect(
      (await readModuleInbox(school)).items.some((item) => item.id === id),
    ).toBe(false);
    await expect(
      changeModuleNotification(school, id, {
        action: "READ",
        requestKey: randomUUID(),
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  }

  try {
    actor("teacher");
    const submitted = await action(
      school,
      task,
      intent({ action: "SUBMIT", expectedRevision: 1 }),
    );
    const pending = await verifyDelivery(submitted.id, "SUBMIT", "reviewer");
    actor("teacher");
    await expect(
      action(school, task, intent({ action: "APPROVE", expectedRevision: 1 })),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    actor("owner");
    await expect(
      action(school, task, intent({ action: "APPROVE", expectedRevision: 1 })),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    actor("reviewer");
    const returned = await action(
      school,
      task,
      intent({ action: "RETURN", expectedRevision: 1 }),
    );
    const returnAlert = await verifyDelivery(returned.id, "RETURN", "teacher");
    await expectStale("reviewer", pending);
    actor("teacher");
    await revise(
      school,
      task,
      intent({
        ...content(),
        expectedRevision: 1,
        title: "Revised synthetic task",
      }),
    );
    await expectStale("teacher", returnAlert);
    const resubmitted = await action(
      school,
      task,
      intent({ action: "SUBMIT", expectedRevision: 2 }),
    );
    const revisedPending = await verifyDelivery(
      resubmitted.id,
      "SUBMIT",
      "reviewer",
    );
    actor("reviewer");
    const approved = await action(
      school,
      task,
      intent({ action: "APPROVE", expectedRevision: 2 }),
    );
    const approvedAlert = await verifyDelivery(
      approved.id,
      "APPROVE",
      "teacher",
    );
    await expectStale("reviewer", revisedPending);
    actor("teacher");
    releaseId = (
      await action(
        school,
        task,
        intent({ action: "RELEASE", expectedRevision: 2 }),
      )
    ).id;
    actor("student");
    expect((await feed(school, releaseId)).tasks[0]).toMatchObject({
      title: "Revised synthetic task",
      submissionsEnabled: false,
      timeZone: "UTC",
    });
    await expect(
      submit(school, releaseId, {
        expectedSubmissionRevision: 0,
        text: "Denied by explicit default",
        requestKey: randomUUID(),
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    await expectStale("teacher", approvedAlert);
  } finally {
    for (const [index, flag] of flags.entries())
      vi.stubEnv(flag, previous[index]);
  }
});
it("denies verified guardians, foreign actors and forged submission identity", async () => {
  for (const who of ["parent", "foreign"]) {
    actor(who);
    await expect(feed(school, releaseId)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(submissions(school, releaseId)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  }
  actor("student");
  await expect(
    submit(school, releaseId, {
      studentId: pupil,
      expectedSubmissionRevision: 0,
      text: "Spoofed identity",
      requestKey: randomUUID(),
    }),
  ).rejects.toMatchObject({ code: "INVALID_INPUT" });
});
it("preserves pupil work under concurrent exact retry and teacher return/resubmission", async () => {
  await policy({ allowTextSubmissions: true, allowResubmission: true });
  const n = await published({ submissionsEnabled: true });
  actor("student");
  const data = {
    expectedSubmissionRevision: 0,
    text: "Original synthetic pupil work",
    assetReleaseIds: [],
    requestKey: randomUUID(),
  };
  const results = await Promise.all([
    submit(school, n.releaseId, data),
    submit(school, n.releaseId, data),
  ]);
  expect(results[0].id).toBe(results[1].id);
  await expect(
    submit(school, n.releaseId, { ...data, text: "Changed replay" }),
  ).rejects.toMatchObject({ code: "CONFLICT" });
  actor("owner");
  await expect(
    review(school, results[0].id, intent({ action: "APPROVE" })),
  ).rejects.toMatchObject({ code: "NOT_FOUND" });
  actor("teacher");
  await review(school, results[0].id, intent({ action: "RETURN" }));
  actor("student");
  const revised = await submit(school, n.releaseId, {
    expectedSubmissionRevision: 1,
    text: "Revised synthetic pupil work",
    requestKey: randomUUID(),
  });
  expect((await submissions(school, n.releaseId)).submissions).toHaveLength(2);
  actor("teacher");
  await review(school, revised.id, intent({ action: "APPROVE" }));
  actor("student");
  await expect(
    submit(school, n.releaseId, {
      expectedSubmissionRevision: 2,
      text: "Not returned again",
      requestKey: randomUUID(),
    }),
  ).rejects.toMatchObject({ code: "NOT_FOUND" });
  expect(
    (
      await prisma.$queryRaw<
        Array<{ count: string }>
      >`SELECT count(*)::text AS count FROM "AssessmentAttemptScore" WHERE "schoolId"=${school}`
    )[0].count,
  ).toBe("0");
}, 120_000);
it("rejects retrospective deadlines and late work when policy denies it", async () => {
  await policy({ allowTextSubmissions: true });
  actor("teacher");
  await expect(
    create(
      school,
      intent({
        ...content(),
        assignmentId: assignment,
        termId: term,
        policyId,
        dueAt: new Date(Date.now() - 1000).toISOString(),
      }),
    ),
  ).rejects.toMatchObject({ code: "NOT_FOUND" });
  const n = await published({
    submissionsEnabled: true,
    dueAt: new Date(Date.now() + 2500).toISOString(),
  });
  await new Promise((resolve) => setTimeout(resolve, 2600));
  actor("student");
  await expect(
    submit(school, n.releaseId, {
      expectedSubmissionRevision: 0,
      text: "Too late",
      requestKey: randomUUID(),
    }),
  ).rejects.toMatchObject({ code: "NOT_FOUND" });
}, 10000);
it("permits explicit late-work and actual Form Teacher tasks without grade authority", async () => {
  await policy({
    allowFormTasks: true,
    allowTextSubmissions: true,
    allowLateSubmissions: true,
  });
  actor("form");
  const n = await create(
    school,
    intent({
      ...content(),
      formResponsibilityId: responsibility,
      termId: term,
      policyId,
      submissionsEnabled: true,
      dueAt: new Date(Date.now() + 2500).toISOString(),
    }),
  );
  await action(school, n.id, intent({ action: "SUBMIT", expectedRevision: 1 }));
  actor("reviewer");
  await action(
    school,
    n.id,
    intent({ action: "APPROVE", expectedRevision: 1 }),
  );
  actor("form");
  const r = await action(
    school,
    n.id,
    intent({ action: "RELEASE", expectedRevision: 1 }),
  );
  await new Promise((resolve) => setTimeout(resolve, 2600));
  actor("student");
  const submitted = await submit(school, r.id, {
    expectedSubmissionRevision: 0,
    text: "Explicitly permitted late work",
    requestKey: randomUUID(),
  });
  actor("form");
  await review(school, submitted.id, intent({ action: "APPROVE" }));
}, 10000);
it("denies attachment forgery and protects immutable task/submission ledgers", async () => {
  actor("teacher");
  await expect(
    create(
      school,
      intent({
        ...content(),
        assignmentId: assignment,
        termId: term,
        policyId,
        assetReleaseIds: [randomUUID()],
      }),
    ),
  ).rejects.toMatchObject({ code: "NOT_FOUND" });
  for (const table of [
    "LearningAssignmentPolicy",
    "LearningAssignmentRevision",
    "LearningAssignmentEvent",
    "LearningSubmissionRevision",
    "LearningSubmissionReview",
  ])
    await expect(
      prisma.$executeRawUnsafe(`TRUNCATE "${table}" CASCADE`),
    ).rejects.toThrow();
});
it("revokes task/submission reads on withdrawal and checks current membership", async () => {
  const n = await published();
  actor("owner");
  await action(
    school,
    n.taskId,
    intent({
      action: "WITHDRAW",
      expectedRevision: 1,
      targetReleaseId: n.releaseId,
    }),
  );
  actor("student");
  await expect(feed(school, n.releaseId)).rejects.toMatchObject({
    code: "NOT_FOUND",
  });
  await expect(submissions(school, n.releaseId)).rejects.toMatchObject({
    code: "NOT_FOUND",
  });
  const rollback = Symbol("rollback synthetic membership transition");
  await expect(
    prisma.$transaction(async (tx) => {
      await tx.membership.update({
        where: { id: members.student },
        data: { isActive: false },
      });
      expect(
        (
          await tx.$queryRaw<
            Array<{ allowed: boolean }>
          >`SELECT can_read_learning_assignment(${school},${releaseId}::uuid,${users.student}) AS allowed`
        )[0].allowed,
      ).toBe(false);
      throw rollback;
    }),
  ).rejects.toBe(rollback);
});
it("rejects invalid policy zones and stale policy publication without changing history", async () => {
  actor("owner");
  await expect(
    adopt(school, intent({ ...settings, timeZone: "Invalid/School" })),
  ).rejects.toThrow();
  await policy();
  actor("teacher");
  const n = await create(
    school,
    intent({ ...content(), assignmentId: assignment, termId: term, policyId }),
  );
  await action(school, n.id, intent({ action: "SUBMIT", expectedRevision: 1 }));
  actor("reviewer");
  await action(
    school,
    n.id,
    intent({ action: "APPROVE", expectedRevision: 1 }),
  );
  await policy({ timeZone: "Africa/Lagos" });
  actor("teacher");
  await expect(
    action(school, n.id, intent({ action: "RELEASE", expectedRevision: 1 })),
  ).rejects.toMatchObject({ code: "NOT_FOUND" });
  expect(
    await prisma.learningAssignmentEvent.count({
      where: { schoolId: school, taskId: n.id, action: "RELEASE" },
    }),
  ).toBe(0);
});
it("validates submission cursor ownership and derives the current deadline window", async () => {
  await policy({ allowTextSubmissions: true });
  const n = await published({ submissionsEnabled: true });
  actor("student");
  expect((await feed(school, n.releaseId)).tasks[0].submissionWindowOpen).toBe(
    true,
  );
  const own = await submit(school, n.releaseId, {
    expectedSubmissionRevision: 0,
    text: "Cursor ownership verification",
    requestKey: randomUUID(),
  });
  expect((await submissions(school, n.releaseId)).nextCursor).toBeNull();
  expect(
    (await submissions(school, n.releaseId, own.id)).submissions,
  ).toHaveLength(0);
  await expect(
    submissions(school, n.releaseId, randomUUID()),
  ).rejects.toMatchObject({ code: "NOT_FOUND" });
  actor("foreign");
  await expect(submissions(school, n.releaseId, own.id)).rejects.toMatchObject({
    code: "NOT_FOUND",
  });
});
it("intersects approved image rights with each pupil instead of widening the task audience", async () => {
  vi.stubEnv("PHASE10_LIBRARY_ENABLED", "true");
  vi.stubEnv("PHASE10_ASSETS_ENABLED", "true");
  vi.stubEnv("PHASE10_RASTER_INSPECTION_ENABLED", "true");
  vi.stubEnv(
    "PHASE10_LIBRARY_STORAGE_DIR",
    process.env.PHASE10_LIBRARY_STORAGE_DIR ??
      (await mkdtemp(join(tmpdir(), "myschoolboard-task-images-"))),
  );
  actor("teacher");
  const entry = await createCatalogEntry(
    school,
    intent({
      kind: "DIGITAL_RESOURCE",
      title: "Synthetic task raster",
      author: "Synthetic author",
      publisher: "Synthetic publisher",
      isbn: null,
      description: "Generated original test image",
      provenance: "Original synthetic raster solely for verification",
    }),
  );
  actor("owner");
  await reviewCatalogEntry(
    school,
    entry.id,
    intent({ expectedRevision: 1, action: "APPROVE" }),
  );
  const catalog = await releaseCatalogEntry(
    school,
    entry.id,
    intent({ expectedRevision: 1, scope: "STUDENT", studentId: pupil }),
  );
  actor("teacher");
  const raster = await sharp({
    create: { width: 3, height: 3, channels: 3, background: "#456789" },
  })
    .png()
    .toBuffer();
  const asset = await uploadLearningAsset(school, entry.id, {
    ...intent(),
    expectedRevision: 1,
    file: new File([new Uint8Array(raster)], "synthetic.png", {
      type: "image/png",
    }),
  });
  actor("owner");
  const rights = await attestLearningAssetRights(
    school,
    asset.id,
    intent({
      catalogReleaseId: catalog.id,
      basis: "PUBLIC_DOMAIN",
      sourceLicense: "Synthetic raster generated solely for verification",
      permittedUse: "EDUCATIONAL_VIEW_DOWNLOAD",
      expiresAt: null,
    }),
  );
  const image = await releaseLearningAsset(
    school,
    asset.id,
    intent({ rightsId: rights.id }),
  );
  await policy({
    allowTextSubmissions: true,
    allowImageReferences: true,
    allowResubmission: true,
  });
  const n = await published({
    submissionsEnabled: true,
    imageReferencesEnabled: true,
    assetReleaseIds: [image.id],
  });
  actor("student");
  expect((await feed(school, n.releaseId)).tasks[0].assetReleaseIds).toEqual([
    image.id,
  ]);
  const work = await submit(school, n.releaseId, {
    expectedSubmissionRevision: 0,
    text: "Original pupil text with authorized reference",
    assetReleaseIds: [image.id],
    requestKey: randomUUID(),
  });
  expect((await submissions(school, n.releaseId)).submissions[0].id).toBe(
    work.id,
  );
  actor("teacher");
  await review(school, work.id, intent({ action: "RETURN" }));
  const signed = await auth.api.signUpEmail({
    body: {
      email: `p10-task-other-${tag}@example.test`,
      password: "Synthetic-learning-task-password-42",
      name: "Synthetic other pupil",
    },
  });
  users.other = signed.user.id;
  const member = await prisma.membership.create({
    data: { schoolId: school, userId: users.other, role: "STUDENT" },
  });
  const other = await prisma.studentRecord.create({
    data: {
      schoolId: school,
      admissionNumber: `${tag}-other`,
      givenName: "Synthetic",
      familyName: "Other pupil",
      status: "ENROLLED",
    },
  });
  const otherEnrollment = await prisma.studentEnrollment.create({
    data: {
      schoolId: school,
      studentId: other.id,
      classId: room,
      sessionId: session,
    },
  });
  actor("admin");
  await attestStudentAccount(school, {
    studentId: other.id,
    studentMembershipId: member.id,
    identityVerified: true,
    reason: "Independent synthetic identity verification",
  });
  const login = await auth.api.signInEmail({
    body: {
      email: `p10-task-other-${tag}@example.test`,
      password: "Synthetic-learning-task-password-42",
    },
    headers: new Headers({ origin: env.BETTER_AUTH_URL }),
    returnHeaders: true,
  });
  cookies.other = login.headers
    .getSetCookie()
    .map((v) => v.split(";")[0])
    .join("; ");
  actor("other");
  expect((await feed(school, n.releaseId)).tasks[0].assetReleaseIds).toEqual(
    [],
  );
  await expect(
    submit(school, n.releaseId, {
      expectedSubmissionRevision: 0,
      text: "Must not attach another pupil image",
      assetReleaseIds: [image.id],
      requestKey: randomUUID(),
    }),
  ).rejects.toMatchObject({ code: "NOT_FOUND" });
  const otherWork = await submit(school, n.releaseId, {
    expectedSubmissionRevision: 0,
    text: "Independent authorized text only",
    requestKey: randomUUID(),
  });
  actor("teacher");
  await review(school, otherWork.id, intent({ action: "RETURN" }));
  browserAssetFixture = {
    assignmentReleaseId: n.releaseId,
    assetReleaseId: image.id,
    studentId: pupil,
    enrollmentId: pupilEnrollmentId,
    studentEmail: `p10-task-student-${tag}@example.test`,
    otherStudentId: other.id,
    otherEnrollmentId: otherEnrollment.id,
    otherEmail: `p10-task-other-${tag}@example.test`,
  };
}, 30_000);
it("delivers pending submission revisions to task author", async () => {
  vi.stubEnv("PHASE10_INAPP_ENABLED", "true");
  vi.stubEnv("PHASE10_MODULE_INAPP_ENABLED", "true");
  vi.stubEnv("PHASE10_LEARNING_ASSIGNMENTS_ENABLED", "true");
  const previous = { task, releaseId, policyId };
  try {
    await drainModules();
    const assignment = await published({ submissionsEnabled: true });
    const release = assignment.releaseId;
    actor("student");
    expect((await feed(school, release)).tasks).toHaveLength(1);
    const work = await submit(school, release, {
      expectedSubmissionRevision: 0,
      text: "Synthetic private work awaiting task-author review",
      requestKey: randomUUID(),
    });
    const source = await prisma.schoolSourceEvent.findFirstOrThrow({
      where: {
        schoolId: school,
        sourceType: "LearningSubmissionRevision",
        sourceId: work.id,
      },
    });
    await drainModuleOutboxUntil(source.id);
    const delivered = await prisma.$queryRaw<
      Array<{ id: string; recipientMembershipId: string }>
    >`SELECT "id","recipientMembershipId" FROM "ModuleDelivery" WHERE "schoolId"=${school} AND "eventId"=${source.id}::uuid`;
    expect(delivered).toHaveLength(1);
    expect(delivered[0].recipientMembershipId).toBe(members.teacher);
    const deliveryId = delivered[0].id;

    actor("teacher");
    const teacherInbox = await readModuleInbox(school);
    const notice = teacherInbox.items.find((item) => item.id === deliveryId);
    expect(notice).toMatchObject({
      id: deliveryId,
      text: "A school workflow update is available",
      href: `/schools/${school}/learning-assignments?releaseId=${release}`,
      read: false,
    });
    expect(JSON.stringify(notice)).not.toContain(work.id);
    expect(JSON.stringify(notice)).not.toContain(
      "Synthetic private work awaiting task-author review",
    );
    for (const name of [
      "owner",
      "admin",
      "form",
      "reviewer",
      "student",
      "other",
    ]) {
      actor(name);
      const inbox = await readModuleInbox(school);
      expect(inbox.items.some((item) => item.id === deliveryId)).toBe(false);
    }
    for (const name of ["parent", "foreign"]) {
      actor(name);
      await expect(readModuleInbox(school)).rejects.toMatchObject({
        code: "NOT_FOUND",
      });
    }

    actor("teacher");
    const interaction = { action: "READ" as const, requestKey: randomUUID() };
    await changeModuleNotification(school, deliveryId, interaction);
    await expect(
      changeModuleNotification(school, deliveryId, interaction),
    ).resolves.toMatchObject({ replay: true });
    expect(
      (await readModuleInbox(school)).items.find(
        (item) => item.id === deliveryId,
      )?.read,
    ).toBe(true);
    const repeat = await deliverModuleBatch(school, users.owner);
    expect(repeat.failed).toBe(false);
    expect(
      await prisma.moduleDelivery.count({
        where: { schoolId: school, eventId: source.id },
      }),
    ).toBe(1);
    for (const revokedMembershipId of [members.teacher, members.student]) {
      const rollback = Symbol("rollback synthetic recipient revocation");
      await expect(
        prisma.$transaction(async (tx) => {
          await tx.membership.update({
            where: { id: revokedMembershipId },
            data: { isActive: false },
          });
          const [{ allowed }] = await tx.$queryRaw<
            Array<{ allowed: boolean }>
          >`SELECT can_read_module_notification(${school},${source.id}::uuid,${users.teacher}) AS allowed`;
          expect(allowed).toBe(false);
          throw rollback;
        }),
      ).rejects.toBe(rollback);
    }

    await review(
      school,
      work.id,
      intent({
        action: "APPROVE",
        reason: "Synthetic independent task-author review",
      }),
    );
    expect(
      (await readModuleInbox(school)).items.some(
        (item) => item.id === deliveryId,
      ),
    ).toBe(false);
    await expect(
      changeModuleNotification(school, deliveryId, {
        action: "UNREAD",
        requestKey: randomUUID(),
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
    expect(
      await prisma.moduleDeliverySuppression.count({
        where: { schoolId: school, deliveryId },
      }),
    ).toBe(1);
    expect(
      await prisma.moduleDelivery.count({
        where: { schoolId: school, eventId: source.id },
      }),
    ).toBe(1);
  } finally {
    task = previous.task;
    releaseId = previous.releaseId;
    policyId = previous.policyId;
  }
}, 90_000);
it("delivers submission-review notifications only to the exact linked pupil", async () => {
  vi.stubEnv("PHASE10_INAPP_ENABLED", "true");
  vi.stubEnv("PHASE10_MODULE_INAPP_ENABLED", "true");
  vi.stubEnv("PHASE10_LEARNING_ASSIGNMENTS_ENABLED", "true");
  const previous = { task, releaseId, policyId };
  try {
    await drainModules();
    const assignment = await published({ submissionsEnabled: true });
    const release = assignment.releaseId;
    actor("student");
    const assigned = await feed(school, release);
    expect(assigned.tasks).toHaveLength(1);
    actor("other");
    expect((await feed(school, release)).tasks).toHaveLength(1);
    actor("student");
    const work = await submit(school, release, {
      expectedSubmissionRevision: 0,
      text: "Synthetic linked pupil work for independent teacher review",
      requestKey: randomUUID(),
    });
    actor("teacher");
    const reviewResult = await review(
      school,
      work.id,
      intent({
        action: "APPROVE",
        reason: "Synthetic independent teacher feedback",
      }),
    );
    const source = await prisma.schoolSourceEvent.findFirstOrThrow({
      where: {
        schoolId: school,
        sourceType: "LearningSubmissionReview",
        sourceId: reviewResult.id,
      },
    });
    await drainModuleOutboxUntil(source.id);
    const deliveries = await prisma.$queryRaw<
      Array<{ id: string; recipientMembershipId: string }>
    >`SELECT d."id",d."recipientMembershipId" FROM "ModuleDelivery" d WHERE d."schoolId"=${school} AND d."eventId"=${source.id}::uuid`;
    expect(deliveries).toHaveLength(1);
    expect(deliveries[0].recipientMembershipId).toBe(members.student);
    const deliveryId = deliveries[0].id;
    actor("student");
    const studentInbox = await readModuleInbox(school);
    const studentAlert = studentInbox.items.find(
      (item) => item.id === deliveryId,
    );
    expect(studentAlert).toMatchObject({
      id: deliveryId,
      text: "A school workflow update is available",
      href: `/schools/${school}/learning-assignments?releaseId=${release}`,
      read: false,
    });
    expect(JSON.stringify(studentAlert)).not.toContain(
      "Synthetic linked pupil work",
    );
    expect(JSON.stringify(studentAlert)).not.toContain(
      "Synthetic independent teacher feedback",
    );
    actor("other");
    const otherInbox = await readModuleInbox(school);
    expect(otherInbox.items.some((item) => item.id === deliveryId)).toBe(false);
    for (const name of ["parent", "foreign"]) {
      actor(name);
      await expect(readModuleInbox(school)).rejects.toMatchObject({
        code: "NOT_FOUND",
      });
    }
    actor("student");
    const interaction = { action: "READ" as const, requestKey: randomUUID() };
    await changeModuleNotification(school, deliveryId, interaction);
    await expect(
      changeModuleNotification(school, deliveryId, interaction),
    ).resolves.toMatchObject({ replay: true });
    expect(
      (await readModuleInbox(school)).items.find(
        (item) => item.id === deliveryId,
      )?.read,
    ).toBe(true);
    expect(
      await prisma.$queryRaw<
        Array<{ state: string }>
      >`SELECT "state" FROM "SchoolSourceOutbox" WHERE "schoolId"=${school} AND "eventId"=${source.id}::uuid`,
    ).toEqual([{ state: "DONE" }]);
    expect(
      await prisma.moduleDelivery.count({
        where: { schoolId: school, eventId: source.id },
      }),
    ).toBe(1);
  } finally {
    task = previous.task;
    releaseId = previous.releaseId;
    policyId = previous.policyId;
  }
}, 90_000);
it("restricts registered audit metadata to the current school owner without source contents", async () => {
  vi.stubEnv("PHASE10_AUDIT_ENABLED", "true");
  actor("owner");
  const all = await readSchoolAudit(school);
  expect(all.events.length).toBeGreaterThan(0);
  const tasks = await readSchoolAudit(school, "LearningAssignmentEvent");
  expect(tasks.events.length).toBeGreaterThan(0);
  for (const event of all.events) {
    expect(Object.keys(event).sort()).toEqual([
      "action",
      "actorUserId",
      "at",
      "details",
      "id",
      "source",
      "subjectUserId",
    ]);
    expect(event.at).toMatch(/\.\d{6}Z$/);
  }
  expect(JSON.stringify(all)).not.toContain("Original pupil text");
  for (const name of [
    "admin",
    "teacher",
    "reviewer",
    "student",
    "parent",
    "foreign",
  ]) {
    actor(name);
    await expect(readSchoolAudit(school)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  }
  actor("owner");
  await expect(readSchoolAudit(foreign)).rejects.toMatchObject({
    code: "NOT_FOUND",
  });
  await expect(readSchoolAudit(school, "Account")).rejects.toMatchObject({
    code: "INVALID_INPUT",
  });
  await expect(
    readSchoolAudit(school, undefined, "invalid-cursor"),
  ).rejects.toMatchObject({ code: "INVALID_INPUT" });
});
it("captures real membership and scope changes as immutable owner-only evidence with transactional outboxes", async () => {
  actor("owner");
  const memberId = members.admin;
  const initial = await prisma.membershipPermissionEvent.count({
    where: { schoolId: school, subjectMembershipId: memberId },
  });

  await prisma.membership.update({
    where: { id: memberId },
    data: { role: "SCHOOL_ADMIN" },
  });
  expect(
    await prisma.membershipPermissionEvent.count({
      where: { schoolId: school, subjectMembershipId: memberId },
    }),
  ).toBe(initial);
  await prisma.membership.update({
    where: { id: memberId },
    data: { role: "PRINCIPAL" },
  });
  await prisma.membership.update({
    where: { id: memberId },
    data: { role: "SCHOOL_ADMIN" },
  });
  const replacementAccount = await auth.api.signUpEmail({
    body: {
      email: `p10-task-membership-change-${tag}@example.test`,
      password: "Synthetic-learning-task-password-42",
      name: "Synthetic membership identity change",
    },
  });
  await prisma.membership.update({
    where: { id: memberId },
    data: { userId: replacementAccount.user.id },
  });
  await prisma.membership.update({
    where: { id: memberId },
    data: { userId: users.admin },
  });
  await prisma.membership.update({
    where: { id: memberId },
    data: { isActive: false },
  });
  await prisma.membership.update({
    where: { id: memberId },
    data: { isActive: true },
  });
  const scope = await prisma.scopeGrant.create({
    data: {
      membershipId: memberId,
      type: "CLASS",
      scopeId: room,
      verified: false,
    },
  });
  await prisma.scopeGrant.update({
    where: { id: scope.id },
    data: { verified: true },
  });
  await prisma.scopeGrant.delete({ where: { id: scope.id } });

  const captured = await prisma.membershipPermissionEvent.findMany({
    where: { schoolId: school, subjectMembershipId: memberId },
    orderBy: { createdAt: "asc" },
  });
  const added = captured.slice(initial);
  expect(added).toHaveLength(9);
  expect(new Set(added.map((event) => event.action))).toEqual(
    new Set([
      "MEMBERSHIP_CHANGED",
      "MEMBERSHIP_ROLE_CHANGED",
      "MEMBERSHIP_STATUS_CHANGED",
      "SCOPE_GRANTED",
      "SCOPE_VERIFICATION_CHANGED",
      "SCOPE_REVOKED",
    ]),
  );
  expect(added.every((event) => event.actorUserId === null)).toBe(true);
  expect(added.map((event) => event.details)).toContainEqual({
    previous: { role: "SCHOOL_ADMIN", active: true, userId: users.admin },
    current: { role: "PRINCIPAL", active: true, userId: users.admin },
  });
  expect(added.map((event) => event.details)).toContainEqual({
    previous: {
      role: "SCHOOL_ADMIN",
      active: true,
      userId: users.admin,
    },
    current: {
      role: "SCHOOL_ADMIN",
      active: true,
      userId: replacementAccount.user.id,
    },
  });
  expect(added.map((event) => event.details)).toContainEqual({
    previous: null,
    current: { type: "CLASS", scopeId: room, verified: false },
  });

  const sources = await prisma.schoolSourceEvent.findMany({
    where: {
      schoolId: school,
      sourceType: "MembershipPermissionEvent",
      sourceId: { in: added.map((event) => event.id) },
    },
  });
  expect(sources).toHaveLength(added.length);
  expect(sources.every((event) => event.actorUserId === null)).toBe(true);
  expect(sources.map((event) => event.action).sort()).toEqual(
    added.map((event) => event.action).sort(),
  );
  const outboxes = await prisma.schoolSourceOutbox.findMany({
    where: {
      schoolId: school,
      eventId: { in: sources.map((event) => event.id) },
    },
  });
  expect(outboxes).toHaveLength(added.length);
  expect(outboxes.every((outbox) => outbox.state === "PENDING")).toBe(true);

  vi.stubEnv("PHASE10_AUDIT_ENABLED", "true");
  actor("owner");
  const audit = await readSchoolAudit(school, "MembershipPermissionEvent");
  const subjectAudit = audit.events.filter(
    (event) => event.subjectUserId === users.admin,
  );
  expect(subjectAudit.map((event) => event.id).sort()).toEqual(
    captured
      .filter((event) => event.subjectUserId === users.admin)
      .map((event) => event.id)
      .sort(),
  );
  expect(subjectAudit.every((event) => event.actorUserId === null)).toBe(true);
  expect(subjectAudit.some((event) => event.details !== null)).toBe(true);

  const beforeInjectedFailure = await prisma.membershipPermissionEvent.count({
    where: { schoolId: school, subjectMembershipId: memberId },
  });
  await expect(
    prisma.$transaction(async (tx) => {
      await tx.$executeRaw`CREATE FUNCTION phase10_test_reject_outbox() RETURNS trigger AS $$ BEGIN RAISE EXCEPTION 'injected outbox failure'; END; $$ LANGUAGE plpgsql`;
      await tx.$executeRaw`CREATE TRIGGER "MembershipPermissionEvent_test_outbox_failure" BEFORE INSERT ON "SchoolSourceOutbox" FOR EACH ROW EXECUTE FUNCTION phase10_test_reject_outbox()`;
      await tx.membership.update({
        where: { id: memberId },
        data: { role: "PRINCIPAL" },
      });
    }),
  ).rejects.toThrow(/injected outbox failure/);
  expect(
    await prisma.membership.findUniqueOrThrow({ where: { id: memberId } }),
  ).toMatchObject({ role: "SCHOOL_ADMIN" });
  expect(
    await prisma.membershipPermissionEvent.count({
      where: { schoolId: school, subjectMembershipId: memberId },
    }),
  ).toBe(beforeInjectedFailure);

  await expect(
    prisma.$executeRaw`UPDATE "MembershipPermissionEvent" SET "action"='FORGED' WHERE "schoolId"=${school} AND "id"=${added[0]!.id}::uuid`,
  ).rejects.toThrow();
  await expect(
    prisma.$executeRaw`DELETE FROM "MembershipPermissionEvent" WHERE "schoolId"=${school} AND "id"=${added[0]!.id}::uuid`,
  ).rejects.toThrow();
  await expect(
    prisma.$executeRaw`TRUNCATE "MembershipPermissionEvent"`,
  ).rejects.toThrow();
  await expect(
    prisma.$executeRaw`INSERT INTO "MembershipPermissionEvent"("schoolId","subjectMembershipId","subjectUserId","action","details") VALUES(${school},${memberId},${users.admin},'MEMBERSHIP_ADDED','{}'::jsonb)`,
  ).rejects.toThrow();
  expect(
    await prisma.membershipPermissionEvent.count({
      where: { schoolId: school, subjectMembershipId: memberId },
    }),
  ).toBe(captured.length);

  const account = await auth.api.signUpEmail({
    body: {
      email: `p10-task-cascade-${tag}@example.test`,
      password: "Synthetic-learning-task-password-42",
      name: "Synthetic deleted account",
    },
  });
  const cascadeMembership = await prisma.membership.create({
    data: { schoolId: school, userId: account.user.id, role: "TEACHER" },
  });
  await prisma.user.delete({ where: { id: account.user.id } });
  const removed = await prisma.membershipPermissionEvent.findFirstOrThrow({
    where: {
      schoolId: school,
      subjectMembershipId: cascadeMembership.id,
      action: "MEMBERSHIP_REMOVED",
    },
  });
  expect(removed.subjectUserId).toBe(account.user.id);
  expect(removed.actorUserId).toBeNull();
  const source = await prisma.schoolSourceEvent.findFirstOrThrow({
    where: {
      schoolId: school,
      sourceType: "MembershipPermissionEvent",
      sourceId: removed.id,
    },
  });
  expect(source).toMatchObject({
    action: "MEMBERSHIP_REMOVED",
    actorUserId: null,
  });
  const outbox = await prisma.schoolSourceOutbox.findFirstOrThrow({
    where: { schoolId: school, eventId: source.id },
  });
  expect(outbox.state).toBe("PENDING");
}, 60_000);
it("paginates immutable audit evidence without duplicates and rejects cross-filter cursors", async () => {
  actor("owner");
  for (let i = 0; i < 101; i++) await policy();
  const first = await readSchoolAudit(school, "LearningAssignmentPolicy");
  expect(first.events).toHaveLength(100);
  expect(first.nextCursor).toBeTruthy();
  const second = await readSchoolAudit(
    school,
    "LearningAssignmentPolicy",
    first.nextCursor!,
  );
  const ids = [...first.events, ...second.events].map((e) => e.id);
  expect(new Set(ids).size).toBe(ids.length);
  expect(ids.length).toBe(
    await prisma.learningAssignmentPolicy.count({
      where: { schoolId: school },
    }),
  );
  await expect(
    readSchoolAudit(school, "LearningAssignmentEvent", first.nextCursor!),
  ).rejects.toMatchObject({ code: "INVALID_INPUT" });
}, 120_000);
it("revokes audit access immediately on actual owner role removal", async () => {
  const email = `p10-task-audit-owner-${tag}@example.test`,
    password = "Synthetic-learning-task-password-42";
  const signed = await auth.api.signUpEmail({
    body: { email, password, name: "Synthetic audit operator" },
  });
  users.auditOwner = signed.user.id;
  const m = await prisma.membership.create({
    data: {
      schoolId: school,
      userId: signed.user.id,
      role: "SCHOOL_SUPER_ADMIN",
    },
  });
  const login = await auth.api.signInEmail({
    body: { email, password },
    headers: new Headers({ origin: env.BETTER_AUTH_URL }),
    returnHeaders: true,
  });
  cookies.auditOwner = login.headers
    .getSetCookie()
    .map((v) => v.split(";")[0])
    .join("; ");
  actor("auditOwner");
  expect((await readSchoolAudit(school)).events.length).toBeGreaterThan(0);
  await prisma.membership.update({
    where: { id: m.id },
    data: { role: "SCHOOL_ADMIN" },
  });
  await expect(readSchoolAudit(school)).rejects.toMatchObject({
    code: "NOT_FOUND",
  });
});
it("captures minimal source events and one durable outbox entry under concurrent exact retry", async () => {
  actor("owner");
  const data = intent(settings);
  const [a, b] = await Promise.all([adopt(school, data), adopt(school, data)]);
  expect(a.id).toBe(b.id);
  const events = await prisma.schoolSourceEvent.findMany({
    where: {
      schoolId: school,
      sourceType: "LearningAssignmentPolicy",
      sourceId: a.id,
    },
  });
  expect(events).toHaveLength(1);
  expect(events[0]).toMatchObject({
    schoolId: school,
    schemaVersion: 1,
    actorUserId: users.owner,
    action: "RECORDED",
  });
  expect(
    await prisma.schoolSourceOutbox.count({
      where: { schoolId: school, eventId: events[0].id, state: "PENDING" },
    }),
  ).toBe(1);
  expect(Object.keys(events[0]).sort()).toEqual([
    "action",
    "actorUserId",
    "createdAt",
    "id",
    "occurredAt",
    "schemaVersion",
    "schoolId",
    "sourceId",
    "sourceType",
  ]);
});
it("rolls back source, envelope and outbox together without disabling integrity guards", async () => {
  const id = randomUUID(),
    request = randomUUID(),
    rollback = Symbol("synthetic source rollback");
  await expect(
    prisma.$transaction(async (tx) => {
      await tx.$executeRaw`INSERT INTO "LearningAssignmentPolicy"("id","schoolId","version","timeZone","actorUserId","requestKey","reason") VALUES(${id}::uuid,${school},1,'UTC',${users.owner},${request}::uuid,'Synthetic atomic source rollback')`;
      expect(
        await tx.schoolSourceEvent.count({
          where: { schoolId: school, sourceId: id },
        }),
      ).toBe(1);
      expect(
        await tx.schoolSourceOutbox.count({
          where: { schoolId: school, event: { sourceId: id } },
        }),
      ).toBe(1);
      throw rollback;
    }),
  ).rejects.toBe(rollback);
  expect(
    await prisma.learningAssignmentPolicy.count({
      where: { schoolId: school, id },
    }),
  ).toBe(0);
  expect(
    await prisma.schoolSourceEvent.count({
      where: { schoolId: school, sourceId: id },
    }),
  ).toBe(0);
});
it("denies invented envelopes and ordinary source-evidence rewriting", async () => {
  await expect(
    prisma.$executeRaw`INSERT INTO "SchoolSourceEvent"("schoolId","sourceType","sourceId","action","occurredAt") VALUES(${school},'LearningAssignmentPolicy','invented','RECORDED',clock_timestamp())`,
  ).rejects.toThrow();
  await expect(
    prisma.$executeRaw`UPDATE "SchoolSourceEvent" SET "action"='FORGED' WHERE "schoolId"=${school}`,
  ).rejects.toThrow();
  await expect(
    prisma.$executeRaw`TRUNCATE "SchoolSourceEvent" CASCADE`,
  ).rejects.toThrow();
});
async function drainModules() {
  for (let i = 0; i < 300; i++) {
    const batch = await deliverModuleBatch(school, users.owner);
    if (batch.failed)
      throw Error(
        `Synthetic module queue delivery failed for ${batch.sourceType} ${batch.eventId} (${batch.failureCode})`,
      );
    if (!batch.processed) return;
  }
  throw Error("Synthetic module queue exceeded bounded drain");
}
async function drainModuleOutboxUntil(eventId: string) {
  for (let i = 0; i < 300; i++) {
    const [outbox] = await prisma.$queryRaw<
      Array<{ state: string }>
    >`SELECT "state" FROM "SchoolSourceOutbox" WHERE "schoolId"=${school} AND "eventId"=${eventId}::uuid`;
    if (!outbox) throw Error("Synthetic learning review outbox is missing");
    if (outbox.state === "DONE") return;
    if (outbox.state === "DEAD_LETTER")
      throw Error("Synthetic learning review outbox entered dead letter");
    const batch = await deliverModuleBatch(school, users.owner);
    if (batch.failed)
      throw Error("Synthetic learning notification delivery failed");
    if (!batch.processed)
      throw Error("Synthetic learning review event remained pending");
  }
  throw Error("Synthetic learning review queue exceeded bounded drain");
}
it("delivers actual assignment-permission changes only to the affected teacher and current school owner", async () => {
  vi.stubEnv("PHASE10_INAPP_ENABLED", "true");
  vi.stubEnv("PHASE10_MODULE_INAPP_ENABLED", "true");
  vi.stubEnv("PHASE10_PERMISSION_NOTIFICATIONS_ENABLED", "true");
  try {
    actor("owner");
    await drainModules();
    actor("admin");
    const permissionSubject = `${subject}-permission`;
    await prisma.subject.create({
      data: {
        id: permissionSubject,
        schoolId: school,
        name: "Synthetic permission-change subject",
      },
    });
    const permissionAssignment = await createTeacherClassSubjectAssignment({
      schoolId: school,
      teacherMembershipId: members.teacher,
      classId: room,
      subjectId: permissionSubject,
      sessionId: session,
    });
    actor("owner");
    await drainModules();
    vi.stubEnv("PHASE10_PERMISSION_NOTIFICATIONS_ENABLED", "false");
    await deactivateTeacherClassSubjectAssignment({
      schoolId: school,
      assignmentId: permissionAssignment.id,
      reason: "Synthetic permission-change notification verification",
    });
    const event =
      await prisma.teacherClassSubjectAssignmentEvent.findFirstOrThrow({
        where: {
          schoolId: school,
          assignmentId: permissionAssignment.id,
          eventType: "DEACTIVATED",
        },
      });
    const source = await prisma.schoolSourceEvent.findFirstOrThrow({
      where: {
        schoolId: school,
        sourceType: "TeacherClassSubjectAssignmentEvent",
        sourceId: event.id,
      },
    });
    expect(
      await prisma.schoolSourceOutbox.findUniqueOrThrow({
        where: { eventId: source.id },
      }),
    ).toMatchObject({ state: "PENDING" });

    actor("owner");
    await deliverModuleBatch(school, users.owner);
    expect(
      await prisma.schoolSourceOutbox.findUniqueOrThrow({
        where: { eventId: source.id },
      }),
    ).toMatchObject({ state: "PENDING" });
    expect(
      await prisma.moduleDelivery.count({
        where: { schoolId: school, eventId: source.id },
      }),
    ).toBe(0);

    vi.stubEnv("PHASE10_PERMISSION_NOTIFICATIONS_ENABLED", "true");
    actor("owner");
    await drainModules();
    const deliveries = await prisma.moduleDelivery.findMany({
      where: { schoolId: school, eventId: source.id },
      select: { recipientMembershipId: true },
    });
    expect(
      deliveries.map((delivery) => delivery.recipientMembershipId).sort(),
    ).toEqual([members.owner, members.teacher].sort());
    actor("teacher");
    expect(
      (await readModuleInbox(school)).items.some((item) =>
        item.text.includes("teaching assignment"),
      ),
    ).toBe(true);
    actor("owner");
    expect(
      (await readModuleInbox(school)).items.some(
        (item) => item.href === `/schools/${encodeURIComponent(school)}/audit`,
      ),
    ).toBe(true);
  } finally {
    vi.stubEnv("PHASE10_PERMISSION_NOTIFICATIONS_ENABLED", "false");
  }
}, 120_000);
it("delivers current task/resource updates concurrently without consuming unregistered source contracts", async () => {
  vi.stubEnv("PHASE10_INAPP_ENABLED", "true");
  vi.stubEnv("PHASE10_MODULE_INAPP_ENABLED", "true");
  await policy({ allowTextSubmissions: true, allowResubmission: true });
  const policySource = await prisma.schoolSourceEvent.findFirstOrThrow({
    where: {
      schoolId: school,
      sourceType: "LearningAssignmentPolicy",
      sourceId: policyId,
    },
  });
  const n = await published({ submissionsEnabled: true });
  await drainModules();
  actor("student");
  const inbox = await readModuleInbox(school);
  const item = inbox.items.find((i) => i.href.endsWith(n.releaseId));
  expect(item).toBeTruthy();
  const read = { action: "READ", requestKey: randomUUID() };
  const decisions = await Promise.all([
    changeModuleNotification(school, item!.id, read),
    changeModuleNotification(school, item!.id, read),
  ]);
  expect(decisions.map((i) => i.replay).sort()).toEqual([false, true]);
  expect(
    (await readModuleInbox(school)).items.find((i) => i.id === item!.id)?.read,
  ).toBe(true);
  await changeModuleNotification(school, item!.id, {
    action: "UNREAD",
    requestKey: randomUUID(),
  });
  const work = await submit(school, n.releaseId, {
    expectedSubmissionRevision: 0,
    text: "Synthetic source-adapted pupil work",
    requestKey: randomUUID(),
  });
  await drainModules();
  actor("teacher");
  expect(
    (await readModuleInbox(school)).items.some((i) =>
      i.href.endsWith(n.releaseId),
    ),
  ).toBe(true);
  await review(school, work.id, intent({ action: "RETURN" }));
  await drainModules();
  actor("student");
  expect(
    (await readModuleInbox(school)).items.filter((i) =>
      i.href.endsWith(n.releaseId),
    ).length,
  ).toBeGreaterThanOrEqual(2);
  for (const who of ["parent", "foreign"]) {
    actor(who);
    await expect(readModuleInbox(school)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
    await expect(
      changeModuleNotification(school, item!.id, {
        action: "READ",
        requestKey: randomUUID(),
      }),
    ).rejects.toMatchObject({ code: "NOT_FOUND" });
  }
  expect(
    await prisma.schoolSourceOutbox.findUniqueOrThrow({
      where: { eventId: policySource.id },
    }),
  ).toMatchObject({ state: "PENDING" });
  const duplicates = await prisma.$queryRaw<
    Array<{ count: string }>
  >`SELECT count(*)::text AS count FROM (SELECT "eventId","recipientMembershipId" FROM "ModuleDelivery" WHERE "schoolId"=${school} GROUP BY "eventId","recipientMembershipId" HAVING count(*)>1) duplicate`;
  expect(duplicates[0].count).toBe("0");
}, 120_000);
it("terminally suppresses delivered task notifications on actual pupil membership revocation", async () => {
  const n = await published();
  await drainModules();
  actor("student");
  const item = (await readModuleInbox(school)).items.find((i) =>
    i.href.endsWith(n.releaseId),
  );
  expect(item).toBeTruthy();
  await prisma.membership.update({
    where: { id: members.student },
    data: { isActive: false },
  });
  await expect(readModuleInbox(school)).rejects.toMatchObject({
    code: "NOT_FOUND",
  });
  expect(
    await prisma.moduleDeliverySuppression.count({
      where: { schoolId: school, deliveryId: item!.id },
    }),
  ).toBe(1);
  await expect(
    changeModuleNotification(school, item!.id, {
      action: "READ",
      requestKey: randomUUID(),
    }),
  ).rejects.toMatchObject({ code: "NOT_FOUND" });
}, 120_000);
it("serializes delivery with an actual uncommitted recipient revocation", async () => {
  const email = `p10-task-racer-${tag}@example.test`;
  const registered = await auth.api.signUpEmail({
    body: {
      email,
      password: "Synthetic-learning-task-password-42",
      name: "Synthetic revocation race pupil",
    },
  });
  users.racer = registered.user.id;
  const member = await prisma.membership.create({
    data: { schoolId: school, userId: users.racer, role: "STUDENT" },
  });
  const raceStudent = await prisma.studentRecord.create({
    data: {
      schoolId: school,
      admissionNumber: `${tag}-race`,
      givenName: "Synthetic",
      familyName: "Race pupil",
      status: "ENROLLED",
    },
  });
  await prisma.studentEnrollment.create({
    data: {
      schoolId: school,
      studentId: raceStudent.id,
      classId: room,
      sessionId: session,
    },
  });
  actor("admin");
  await attestStudentAccount(school, {
    studentId: raceStudent.id,
    studentMembershipId: member.id,
    identityVerified: true,
    reason: "Independent synthetic race pupil identity",
  });
  const memberId = member.id;
  await policy();
  vi.stubEnv("PHASE10_INAPP_ENABLED", "true");
  vi.stubEnv("PHASE10_MODULE_INAPP_ENABLED", "true");
  const n = await published();
  let unlock!: () => void,
    locked!: () => void,
    backend = 0;
  const gate = new Promise<void>((resolve) => {
    unlock = resolve;
  });
  const ready = new Promise<void>((resolve) => {
    locked = resolve;
  });
  const holder = prisma.$transaction(
    async (tx) => {
      backend = (
        await tx.$queryRaw<
          Array<{ pid: number }>
        >`SELECT pg_backend_pid() AS pid`
      )[0].pid;
      await tx.membership.update({
        where: { id: memberId },
        data: { isActive: false },
      });
      locked();
      await gate;
    },
    { timeout: 15000 },
  );
  await Promise.race([
    ready,
    holder.then(() => {
      throw Error("Expected a live synthetic revocation lock");
    }),
  ]);
  const worker = drainModules();
  let observed = false;
  try {
    for (let i = 0; i < 50; i++) {
      observed = (
        await prisma.$queryRaw<
          Array<{ blocked: boolean }>
        >`SELECT EXISTS(SELECT 1 FROM pg_stat_activity activity WHERE activity.datname=current_database() AND activity.pid<>${backend} AND ${backend}=ANY(pg_blocking_pids(activity.pid))) AS blocked`
      )[0].blocked;
      if (observed) break;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
  } finally {
    unlock();
    await Promise.all([holder, worker]);
  }
  expect(observed).toBe(true);
  expect(
    await prisma.moduleDelivery.count({
      where: {
        schoolId: school,
        recipientMembershipId: memberId,
        event: { sourceId: n.releaseId },
      },
    }),
  ).toBe(0);
  expect(
    (await prisma.membership.findUniqueOrThrow({ where: { id: memberId } }))
      .isActive,
  ).toBe(false);
}, 120_000);

it("recovers atomic module pages after five injected failures and concurrent replay across 100 recipients", async () => {
  await drainModules();
  const pageUsers = Array.from({ length: 101 }, (_, i) => ({
    id: `${school}-page-user-${i}`,
    name: "Synthetic module paging owner",
    email: `p10-page-${i}-${tag}@example.test`,
  }));
  await prisma.user.createMany({ data: pageUsers });
  for (const [i, user] of pageUsers.entries()) users[`page-${i}`] = user.id;
  const pageMembers = pageUsers.map((user, i) => ({
    id: `${school}-page-member-${String(i).padStart(3, "0")}`,
    userId: user.id,
    schoolId: school,
    role: "SCHOOL_SUPER_ADMIN" as const,
  }));
  await prisma.membership.createMany({ data: pageMembers });
  actor("teacher");
  const entry = await createCatalogEntry(
    school,
    intent({
      kind: "PHYSICAL_BOOK",
      title: "Synthetic worker recovery catalog",
      author: "Synthetic author",
      publisher: "Synthetic publisher",
      isbn: null,
      description: "Synthetic pagination and fault recovery",
      provenance: "Original synthetic catalog data for isolated verification",
    }),
  );
  actor("owner");
  await reviewCatalogEntry(
    school,
    entry.id,
    intent({ expectedRevision: 1, action: "APPROVE" }),
  );
  const pageClassId = `${school}-page-class`;
  await prisma.schoolClass.create({
    data: {
      id: pageClassId,
      schoolId: school,
      sectionId: section,
      name: "Synthetic empty page-recipient class",
    },
  });
  const release = await releaseCatalogEntry(
    school,
    entry.id,
    intent({
      expectedRevision: 1,
      scope: "CLASS",
      classId: pageClassId,
    }),
  );
  const source = await prisma.schoolSourceEvent.findFirstOrThrow({
    where: {
      schoolId: school,
      sourceType: "LibraryCatalogRelease",
      sourceId: release.id,
    },
  });
  const fn = "p10_module_fault_" + tag.replaceAll("-", "");
  await prisma.$executeRawUnsafe(
    `CREATE FUNCTION "${fn}"() RETURNS trigger AS $$ BEGIN IF NEW."schoolId"='${school}' AND NEW."eventId"='${source.id}'::uuid THEN RAISE EXCEPTION 'Synthetic failure after delivery insert';END IF;RETURN NEW;END; $$ LANGUAGE plpgsql`,
  );
  await prisma.$executeRawUnsafe(
    `CREATE TRIGGER "${fn}" AFTER INSERT ON "ModuleDelivery" FOR EACH ROW EXECUTE FUNCTION "${fn}"()`,
  );
  try {
    for (let failure = 1; failure <= 5; failure++) {
      expect(await deliverModuleBatch(school, users.owner)).toMatchObject({
        processed: false,
        delivered: 0,
        failed: true,
        eventId: source.id,
        sourceType: "LibraryCatalogRelease",
        failureCode: expect.any(String),
      });
      const queued = await prisma.schoolSourceOutbox.findUniqueOrThrow({
        where: { eventId: source.id },
      });
      expect(queued.failures).toBe(failure);
      expect(queued.state).toBe(failure === 5 ? "DEAD_LETTER" : "RETRY_WAIT");
      expect(queued.cursorMembershipId).toBe(null);
      expect(
        await prisma.moduleDelivery.count({ where: { eventId: source.id } }),
      ).toBe(0);
      // Retry cooldown must prevent immediate reprocessing; only this fixture's
      // due timestamp is advanced below, never source or historical evidence.
      expect(await deliverModuleBatch(school, users.owner)).toEqual({
        processed: false,
        delivered: 0,
        failed: false,
      });
      expect(
        (
          await prisma.schoolSourceOutbox.findUniqueOrThrow({
            where: { eventId: source.id },
          })
        ).failures,
      ).toBe(failure);
      if (failure < 5)
        await prisma.$executeRaw`UPDATE "SchoolSourceOutbox" SET "nextAttemptAt"=clock_timestamp()-interval '1 second' WHERE "schoolId"=${school} AND "eventId"=${source.id}::uuid`;
    }
  } finally {
    await prisma.$executeRawUnsafe(`DROP TRIGGER "${fn}" ON "ModuleDelivery"`);
    await prisma.$executeRawUnsafe(`DROP FUNCTION "${fn}"()`);
  }
  expect(
    await prisma.moduleOutboxAttempt.count({
      where: { eventId: source.id, outcome: "FAILED" },
    }),
  ).toBe(5);
  const replay = intent({ eventId: source.id });
  for (const who of ["teacher", "student", "parent", "foreign"]) {
    actor(who);
    await expect(replayModuleDelivery(school, replay)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  }
  actor("owner");
  const repeated = await Promise.all([
    replayModuleDelivery(school, replay),
    replayModuleDelivery(school, replay),
  ]);
  expect(repeated[0].id).toBe(repeated[1].id);
  expect(repeated.map((r) => r.replay).sort()).toEqual([false, true]);
  await expect(
    replayModuleDelivery(school, {
      ...replay,
      reason: "Different replay intent must conflict",
    }),
  ).rejects.toMatchObject({ code: "CONFLICT" });
  const page = await deliverModuleBatch(school, users.owner);
  expect(page.processed).toBe(true);
  const partial = await prisma.schoolSourceOutbox.findUniqueOrThrow({
    where: { eventId: source.id },
  });
  expect(partial.state).toBe("PENDING");
  expect(partial.cursorMembershipId).toBeTruthy();
  const afterPage = await prisma.moduleDelivery.count({
    where: { eventId: source.id },
  });
  expect(afterPage).toBeGreaterThan(0);
  expect(afterPage).toBeLessThanOrEqual(100);
  // Subsequent independently invoked workers resume the committed cursor.
  await Promise.all([
    deliverModuleBatch(school, users.owner),
    deliverModuleBatch(school, users.owner),
  ]);
  await drainModules();
  expect(
    (
      await prisma.schoolSourceOutbox.findUniqueOrThrow({
        where: { eventId: source.id },
      })
    ).state,
  ).toBe("DONE");
  const deliveries = await prisma.moduleDelivery.findMany({
    where: { eventId: source.id },
    select: { recipientMembershipId: true },
  });
  expect(new Set(deliveries.map((d) => d.recipientMembershipId)).size).toBe(
    deliveries.length,
  );
  expect(
    pageMembers.every((m) =>
      deliveries.some((d) => d.recipientMembershipId === m.id),
    ),
  ).toBe(true);
  expect(
    deliveries.some((d) => d.recipientMembershipId === members.student),
  ).toBe(false);
  expect(
    await prisma.moduleOutboxAttempt.count({
      where: { eventId: source.id, outcome: "REPLAY" },
    }),
  ).toBe(1);
  expect(
    await prisma.moduleOutboxAttempt.count({
      where: { eventId: source.id, outcome: "PAGE" },
    }),
  ).toBe(1);
  const before = deliveries.length;
  await drainModules();
  expect(
    await prisma.moduleDelivery.count({ where: { eventId: source.id } }),
  ).toBe(before);
  await expect(
    prisma.$executeRaw`UPDATE "ModuleOutboxAttempt" SET "reason"='Rewritten recovery evidence' WHERE "schoolId"=${school} AND "eventId"=${source.id}::uuid`,
  ).rejects.toThrow();
}, 120_000);

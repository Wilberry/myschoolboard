import "dotenv/config";
import { randomUUID } from "node:crypto";
import { spawn, spawnSync } from "node:child_process";
import { writeFile } from "node:fs/promises";
import { beforeAll, afterAll, it, expect, vi } from "vitest";
const ctx = vi.hoisted(() => ({ headers: new Headers() }));
vi.mock("next/headers", () => ({ headers: async () => ctx.headers }));
import { prisma } from "@/src/lib/db";
import { auth } from "@/src/lib/auth";
import { env } from "@/src/lib/env";
import { verifyPhase9DatabaseIdentity } from "@/scripts/verify-phase9-disposable.mjs";
import {
  createLessonNote,
  readOwnLessonNotes,
  reviseLessonNote,
  submitLessonNote,
} from "@/src/modules/lesson-notes/service";
import { GET, POST } from "@/app/api/schools/[schoolId]/trash/route";
import { GET as PGET, POST as PPOST } from "@/app/api/platform/trash/route";
import { expireTrashBatch, measureTrashBacklog } from "./service";
import { deliverModuleBatch } from "@/src/modules/notifications/module-inapp";
const tag = randomUUID(),
  school = `p11-school-${tag}`,
  foreign = `p11-foreign-${tag}`,
  session = `p11-session-${tag}`,
  term = `p11-term-${tag}`,
  section = `p11-section-${tag}`,
  classId = `p11-class-${tag}`,
  subject = `p11-subject-${tag}`,
  assignment = `p11-assignment-${tag}`;
const users: Record<string, string> = {},
  members: Record<string, string> = {},
  cookies: Record<string, string> = {};
const password = "Synthetic-phase11-browser-password-42";
let noteId: string, caseId: string;
function actor(name: string) {
  ctx.headers = new Headers(cookies[name] ? { cookie: cookies[name] } : {});
}
function req(body?: unknown) {
  return new Request("http://localhost/api/trash", {
    method: body ? "POST" : "GET",
    ...(body
      ? {
          headers: {
            "content-type": "application/json",
            origin: new URL(env.BETTER_AUTH_URL).origin,
          },
          body: JSON.stringify(body),
        }
      : {}),
  });
}
function call(name: string, body?: unknown, schoolId = school) {
  actor(name);
  return (body ? POST : GET)(req(body), {
    params: Promise.resolve({ schoolId }),
  });
}
function platform(name: string, body?: unknown) {
  actor(name);
  return (body ? PPOST : PGET)(req(body));
}
function intent(action: string, extra: Record<string, unknown> = {}) {
  return {
    action,
    requestKey: randomUUID(),
    reason: "Synthetic isolated lifecycle acceptance",
    ...extra,
  };
}
async function event(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  id: string,
  action: string,
  version: number,
) {
  return tx.$executeRaw`INSERT INTO "TrashEvent" ("id","schoolId","caseId","action","actorUserId","requestKey","reason","version") VALUES (${randomUUID()}::uuid,${school},${id}::uuid,${action},${users.platform},${randomUUID()}::uuid,'Synthetic database clock boundary',${version})`;
}
/**
 * Spawn the actual development-only retention CLI with an explicit synthetic
 * allowlist. Each invocation is a new process and independently reattests
 * the disposable database; no cookie or environment secret enters test logs.
 */
function retentionCliEnvironment(
  cookie: string,
  nonce = process.env.PHASE9_TEST_DATABASE_NONCE,
) {
  // Explicit allowlist avoids inherited feature flags, cloud credentials,
  // database overrides and arbitrary service environment configuration.
  const childEnv: NodeJS.ProcessEnv = {
    PATH: process.env.PATH,
    HOME: process.env.HOME,
    NODE_ENV: "test",
    TEST_DATABASE_DISPOSABLE: "1",
    ALLOW_DEMO_SEED: "1",
    DATABASE_URL: process.env.DATABASE_URL,
    TEST_DATABASE_URL: process.env.TEST_DATABASE_URL,
    PHASE9_TEST_DATABASE_NONCE: nonce,
    BETTER_AUTH_URL: process.env.BETTER_AUTH_URL,
    BETTER_AUTH_SECRET: process.env.BETTER_AUTH_SECRET,
    DEV_ADMIN_EMAIL: process.env.DEV_ADMIN_EMAIL,
    DEV_ADMIN_PASSWORD: process.env.DEV_ADMIN_PASSWORD,
    PHASE11_OPERATOR_COOKIE: cookie,
  };
  // Override any local dotenv flags instead of inheriting accidental
  // notification, billing or lifecycle settings from the test host.
  for (const flag of [
    "PHASE9_FEE_WRITE_ENABLED",
    "PHASE10_NOTICES_ENABLED",
    "PHASE10_INAPP_ENABLED",
    "PHASE10_CLASS_ANNOUNCEMENTS_ENABLED",
    "PHASE10_LIBRARY_ENABLED",
    "PHASE10_LEARNING_ASSIGNMENTS_ENABLED",
    "PHASE10_AUDIT_ENABLED",
    "PHASE10_MODULE_INAPP_ENABLED",
    "PHASE10_REPORT_NOTIFICATIONS_ENABLED",
    "PHASE10_FINANCIAL_NOTIFICATIONS_ENABLED",
    "PHASE10_ACADEMIC_NOTIFICATIONS_ENABLED",
    "PHASE10_SUBSCRIPTION_BOUNDARIES_ENABLED",
    "PHASE10_AUTH_SECURITY_ENABLED",
    "PHASE10_SECURITY_INAPP_ENABLED",
    "PHASE10_PERMISSION_NOTIFICATIONS_ENABLED",
    "PHASE10_ASSETS_ENABLED",
    "PHASE10_RASTER_INSPECTION_ENABLED",
    "PHASE11_TRASH_ENABLED",
    "PHASE9_FINANCIAL_READ_ENABLED",
    "PHASE9_ACCOUNT_RELEASE_ENABLED",
    "PHASE9_RECEIPT_ENABLED",
    "PHASE9_EVIDENCE_UPLOAD_ENABLED",
    "PHASE9_PAYMENT_EVIDENCE_ENABLED",
    "PHASE9_PAYMENT_REVIEW_ENABLED",
    "PHASE9_MANUAL_ALLOCATION_ENABLED",
    "PHASE9_MANUAL_REVERSAL_ENABLED",
    "PHASE9_FEE_ADJUSTMENT_PROPOSALS_ENABLED",
    "PHASE9_EFFECTIVE_WAIVER_ENABLED",
  ]) {
    childEnv[flag] = "false";
  }
  return childEnv;
}

function startRetentionCli(cookie: string) {
  // Load tsx in the same process so SIGKILL targets the CLI, not a launcher.
  const child = spawn(
    process.execPath,
    ["--import", "tsx", "scripts/run-phase11-retention.ts"],
    {
      cwd: process.cwd(),
      env: retentionCliEnvironment(cookie),
      shell: false,
      stdio: "ignore",
      timeout: 30_000,
      killSignal: "SIGKILL",
    },
  );
  const exited = new Promise<{
    code: number | null;
    signal: NodeJS.Signals | null;
  }>((resolveExit, rejectExit) => {
    child.on("error", rejectExit);
    child.once("exit", (code, signal) => resolveExit({ code, signal }));
  });
  // Observe spawn errors immediately, even while the test is querying PostgreSQL.
  void exited.catch(() => {});
  const closed = new Promise<void>((resolveClose) => {
    child.once("close", () => resolveClose());
  });
  return { child, exited, closed };
}

function runCli(
  cookie: string,
  nonce = process.env.PHASE9_TEST_DATABASE_NONCE,
) {
  const childEnv = retentionCliEnvironment(cookie, nonce);
  // Match the asynchronous harness: use Node's loader directly. The tsx
  // launcher needs an IPC socket even though this CLI does not use one.
  const child = spawnSync(
    process.execPath,
    ["--import", "tsx", "scripts/run-phase11-retention.ts"],
    {
      cwd: process.cwd(),
      env: childEnv,
      shell: false,
      encoding: "utf8",
      timeout: 60_000,
      maxBuffer: 16_384,
    },
  );
  expect(child.error == null).toBe(true);
  expect(child.signal).toBeNull();
  expect([0, 1]).toContain(child.status);
  const emitted = `${child.stdout ?? ""}\n${child.stderr ?? ""}`;
  // Assert only booleans: a failing expectation must never echo a cookie.
  for (const secret of [cookie, process.env.BETTER_AUTH_SECRET]) {
    if (secret) expect(emitted.includes(secret)).toBe(false);
  }
  const nonEmptyLines = emitted.split(/\r?\n/).filter(Boolean);
  // No library diagnostics or raw service exceptions may accompany the
  // privacy-safe JSON record; failing expectations must not echo the lines.
  expect(nonEmptyLines.length).toBe(1);
  const lines = nonEmptyLines.filter((line) =>
    line.startsWith('{"event":"phase11_retention_run"'),
  );
  expect(lines.length).toBe(1);
  const record = JSON.parse(lines[0]) as Record<string, unknown>;
  expect(Object.keys(record).sort()).toEqual(
    [
      "event",
      "schemaVersion",
      "runId",
      "outcome",
      "startedAt",
      "finishedAt",
      "durationMs",
      "processed",
      "failureStage",
      "physicalDeletes",
      "backlogMeasured",
      "alertingConfigured",
    ].sort(),
  );
  expect(record).toMatchObject({
    event: "phase11_retention_run",
    schemaVersion: 1,
    physicalDeletes: 0,
    backlogMeasured: false,
    alertingConfigured: false,
  });
  return { status: child.status, record };
}

beforeAll(async () => {
  verifyPhase9DatabaseIdentity(process.env);
  vi.stubEnv("PHASE11_TRASH_ENABLED", "true");
  await prisma.school.createMany({
    data: [
      { id: school, name: "Synthetic lifecycle school", slug: school },
      { id: foreign, name: "Synthetic foreign lifecycle", slug: foreign },
    ],
  });
  for (const [name, role] of [
    ["teacher", "TEACHER"],
    ["other", "TEACHER"],
    ["owner", "SCHOOL_SUPER_ADMIN"],
    ["admin", "SCHOOL_ADMIN"],
    ["student", "STUDENT"],
    ["parent", "PARENT"],
    ["foreign", "SCHOOL_SUPER_ADMIN"],
    ["platform", "SCHOOL_ADMIN"],
  ] as const) {
    const u = await auth.api.signUpEmail({
      body: {
        email: `p11-${name}-${tag}@example.test`,
        name: `Synthetic ${name}`,
        password,
      },
    });
    users[name] = u.user.id;
    members[name] = (
      await prisma.membership.create({
        data: {
          schoolId: name === "foreign" ? foreign : school,
          userId: u.user.id,
          role,
        },
      })
    ).id;
    const signed = await auth.api.signInEmail({
      body: { email: `p11-${name}-${tag}@example.test`, password },
      headers: new Headers({ origin: env.BETTER_AUTH_URL }),
      returnHeaders: true,
    });
    cookies[name] = signed.headers
      .getSetCookie()
      .map((s) => s.split(";")[0])
      .join("; ");
  }
  await prisma.user.update({
    where: { id: users.platform },
    data: { platformRole: "SUPER_ADMIN" },
  });
  const dates = {
    startsOn: new Date("2026-09-01Z"),
    endsOn: new Date("2027-07-31Z"),
  };
  await prisma.academicSession.create({
    data: {
      id: session,
      schoolId: school,
      name: "Synthetic lifecycle session",
      status: "ACTIVE",
      ...dates,
    },
  });
  await prisma.academicTerm.create({
    data: {
      id: term,
      schoolId: school,
      sessionId: session,
      name: "Synthetic lifecycle term",
      position: 1,
      status: "ACTIVE",
      ...dates,
    },
  });
  await prisma.schoolSection.create({
    data: { id: section, schoolId: school, name: "Primary", stage: "PRIMARY" },
  });
  await prisma.schoolClass.create({
    data: {
      id: classId,
      schoolId: school,
      sectionId: section,
      name: "Synthetic class",
    },
  });
  await prisma.subject.create({
    data: { id: subject, schoolId: school, name: "Synthetic subject" },
  });
  await prisma.teacherClassSubjectAssignment.create({
    data: {
      id: assignment,
      schoolId: school,
      sessionId: session,
      membershipId: members.teacher,
      classId,
      subjectId: subject,
    },
  });
  actor("teacher");
  noteId = (
    await createLessonNote(school, {
      termId: term,
      assignmentId: assignment,
      topic: "Synthetic private lifecycle draft",
      objectives: "Synthetic objectives",
      content: "Synthetic protected draft content",
    })
  ).id;
}, 45000);
afterAll(async () => {
  vi.unstubAllEnvs();
  if (process.env.PHASE11_BROWSER_FIXTURE_FILE) {
    const path = process.env.PHASE11_BROWSER_FIXTURE_FILE;
    if (!/^\/tmp\/phase11-[\w-]+\.json$/.test(path))
      throw Error("Private path required");
    await writeFile(
      path,
      JSON.stringify({
        school,
        foreign,
        tag,
        users,
        members,
        password,
        noteId,
        caseId,
        assignment,
        term,
      }),
      { mode: 0o600, flag: "wx" },
    );
  } else {
    await prisma.school.deleteMany({
      where: { id: { in: [school, foreign] } },
    });
    await prisma.user.deleteMany({
      where: { id: { in: Object.values(users) } },
    });
  }
  await prisma.$disconnect();
});
it("reports an empty backlog only to the current platform operator", async () => {
  const zero = { count: 0, truncated: false };
  expect(await measureTrashBacklog(users.platform)).toEqual({
    overdueAfterSeconds: 0,
    due: zero,
    overdue: zero,
    oldestDueAgeSeconds: null,
    held: zero,
    purgeBlocked: zero,
  });
  for (const actor of ["owner", "foreign", "teacher", "student"]) {
    await expect(measureTrashBacklog(users[actor])).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  }
  vi.stubEnv("PHASE11_TRASH_ENABLED", "false");
  try {
    await expect(measureTrashBacklog(users.platform)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  } finally {
    vi.stubEnv("PHASE11_TRASH_ENABLED", "true");
  }
  await expect(measureTrashBacklog(users.platform, -1)).rejects.toMatchObject({
    code: "INVALID_INPUT",
  });

  for (const [cookie, status] of [
    ["", 1],
    [cookies.foreign, 1],
    [cookies.platform, 0],
  ] as const) {
    const result = spawnSync(
      process.execPath,
      ["--import", "tsx", "scripts/run-phase11-backlog.ts"],
      {
        env: {
          ...retentionCliEnvironment(cookie),
          PHASE11_BACKLOG_OVERDUE_SECONDS: "60",
        },
        encoding: "utf8",
        timeout: 30_000,
      },
    );
    expect(result.status).toBe(status);
    const output = JSON.parse(status ? result.stderr : result.stdout);
    expect(output).toEqual(
      status
        ? {
            event: "phase11_retention_backlog",
            schemaVersion: 1,
            outcome: "FAILED",
          }
        : {
            event: "phase11_retention_backlog",
            schemaVersion: 1,
            overdueAfterSeconds: 60,
            due: zero,
            overdue: zero,
            oldestDueAgeSeconds: null,
            held: zero,
            purgeBlocked: zero,
          },
    );
  }
}, 60_000);

it("keeps feature default-off and enforces real tenant and role boundaries", async () => {
  vi.stubEnv("PHASE11_TRASH_ENABLED", "false");
  expect((await call("owner")).status).toBe(404);
  vi.stubEnv("PHASE11_TRASH_ENABLED", "true");
  expect((await call("")).status).toBe(401);
  for (const a of ["admin", "student", "parent", "foreign", "platform"])
    expect((await call(a)).status).toBe(404);
  for (const a of ["teacher", "owner", "admin", "student", "foreign"])
    expect((await platform(a)).status).toBe(404);
  expect((await call("other", intent("TRASH", { noteId }))).status).toBe(404);
  expect(
    (await call("teacher", intent("TRASH", { noteId }), foreign)).status,
  ).toBe(404);
  actor("teacher");
  for (const origin of ["https://foreign.example", "null", ""]) {
    const response = await POST(
      new Request("http://localhost/api/trash", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          ...(origin ? { origin } : {}),
        },
        body: JSON.stringify(intent("TRASH", { noteId })),
      }),
      { params: Promise.resolve({ schoolId: school }) },
    );
    expect(response.status).toBe(400);
  }
  // Reject JSON lookalike media types before any state-changing service call.
  actor("teacher");
  for (const contentType of [
    "application/jsonp",
    "application/json-seq",
    "application/json; charset=iso-8859-1",
    "text/plain",
  ]) {
    const response = await POST(
      new Request("http://localhost/api/trash", {
        method: "POST",
        headers: {
          "content-type": contentType,
          origin: new URL(env.BETTER_AUTH_URL).origin,
        },
        body: JSON.stringify(intent("TRASH", { noteId })),
      }),
      { params: Promise.resolve({ schoolId: school }) },
    );
    expect(response.status).toBe(400);
  }
  actor("teacher");
  for (const [body, declaredLength] of [
    ["x".repeat(4097), undefined],
    [JSON.stringify(intent("TRASH", { noteId })), "999999"],
  ] as const) {
    const response = await POST(
      new Request("http://localhost/api/trash", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: new URL(env.BETTER_AUTH_URL).origin,
          ...(declaredLength ? { "content-length": declaredLength } : {}),
        },
        body,
      }),
      { params: Promise.resolve({ schoolId: school }) },
    );
    expect(response.status).toBe(400);
  }
  // A misleading but syntactically valid length is not sufficient: the
  // actual streamed byte count must match before any mutation occurs.
  actor("teacher");
  const mismatchedBody = JSON.stringify(intent("TRASH", { noteId }));
  for (const declaredLength of [
    String(Buffer.byteLength(mismatchedBody) - 1),
    String(Buffer.byteLength(mismatchedBody) + 1),
  ]) {
    const response = await POST(
      new Request("http://localhost/api/trash", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          origin: new URL(env.BETTER_AUTH_URL).origin,
          "content-length": declaredLength,
        },
        body: mismatchedBody,
      }),
      { params: Promise.resolve({ schoolId: school }) },
    );
    expect(response.status).toBe(400);
  }
  // A syntactically valid declared byte count must reach the ordinary
  // authorization path; the length guard must not reject every request.
  actor("other");
  const validBody = JSON.stringify(intent("TRASH", { noteId }));
  expect(
    (
      await POST(
        new Request("http://localhost/api/trash", {
          method: "POST",
          headers: {
            "content-type": "application/json; charset=utf-8",
            origin: new URL(env.BETTER_AUTH_URL).origin,
            "content-length": String(Buffer.byteLength(validBody)),
          },
          body: validBody,
        }),
        { params: Promise.resolve({ schoolId: school }) },
      )
    ).status,
  ).toBe(404);
  actor("platform");
  expect(
    (
      await PPOST(
        new Request("http://localhost/api/platform/trash", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            origin: new URL(env.BETTER_AUTH_URL).origin,
          },
          body: "x".repeat(4097),
        }),
      )
    ).status,
  ).toBe(400);
  actor("teacher");
  expect(
    (
      await POST(
        new Request("http://localhost/api/trash", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            origin: new URL(env.BETTER_AUTH_URL).origin,
          },
          body: new Uint8Array([0xff]),
        }),
        { params: Promise.resolve({ schoolId: school }) },
      )
    ).status,
  ).toBe(400);
  actor("platform");
  expect(
    (
      await PPOST(
        new Request("http://localhost/api/platform/trash", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            origin: new URL(env.BETTER_AUTH_URL).origin,
          },
          body: new Uint8Array([0xff]),
        }),
      )
    ).status,
  ).toBe(400);
  expect(
    (
      await PPOST(
        new Request("http://localhost/api/platform/trash", {
          method: "POST",
          headers: {
            "content-type": "application/json",
            origin: "https://foreign.example",
          },
          body: JSON.stringify(
            intent("HOLD", {
              schoolId: school,
              caseId: randomUUID(),
              expectedVersion: 1,
            }),
          ),
        }),
      )
    ).status,
  ).toBe(400);
  expect(
    await prisma.trashCase.count({ where: { schoolId: school, noteId } }),
  ).toBe(0);
  expect(
    (
      await call("teacher", {
        ...intent("TRASH", { noteId }),
        createdAt: "2000-01-01",
      })
    ).status,
  ).toBe(400);
});
it("trashes once under concurrent exact retries, conceals source and freezes revisions", async () => {
  const body = intent("TRASH", { noteId });
  const results = await Promise.all([
    call("teacher", body),
    call("teacher", body),
  ]);
  expect(results.map((r) => r.status).sort()).toEqual([200, 201]);
  caseId = (await results[0].json()).result.id;
  const c = await prisma.trashCase.findUniqueOrThrow({ where: { id: caseId } });
  expect(c.schoolExpiresAt.getTime() - c.createdAt.getTime()).toBe(
    30 * 86400000,
  );
  actor("teacher");
  expect(await readOwnLessonNotes(school)).toEqual([]);
  await expect(readOwnLessonNotes(school, noteId)).rejects.toThrow();
  await expect(
    reviseLessonNote(school, noteId, {
      expectedRevision: 1,
      topic: "Changed",
      objectives: "changed",
      content: "changed",
    }),
  ).rejects.toThrow();
  await expect(
    submitLessonNote(school, noteId, { expectedRevision: 1 }),
  ).rejects.toThrow();
  await expect(
    prisma.lessonNote.update({
      where: { id: noteId },
      data: { topic: "SQL bypass" },
    }),
  ).rejects.toThrow();
  expect(await prisma.trashEvent.count({ where: { caseId } })).toBe(1);
});
it("serializes concurrent restore and school-custody removal at one expected version", async () => {
  actor("teacher");
  const note = await createLessonNote(school, {
    termId: term,
    assignmentId: assignment,
    topic: "Synthetic concurrent lifecycle mutation",
    objectives: "One competing transition must win",
    content: "Protected source content remains retained.",
  });
  const trashed = await call("teacher", intent("TRASH", { noteId: note.id }));
  expect(trashed.status).toBe(201);
  const id = (await trashed.json()).result.id as string;
  const outcomes = await Promise.all(
    (["RESTORE", "REMOVE_SCHOOL"] as const).map((action) =>
      call("owner", intent(action, { caseId: id, expectedVersion: 1 })),
    ),
  );
  const statuses = outcomes.map((response) => response.status);
  expect(statuses.filter((status) => status === 201)).toHaveLength(1);
  expect(
    statuses.filter((status) => status === 404 || status === 409),
  ).toHaveLength(1);

  const winner = outcomes.findIndex((response) => response.status === 201);
  const winningAction = winner === 0 ? "RESTORE" : "REMOVE_SCHOOL";
  expect(
    await prisma.trashCase.findUniqueOrThrow({ where: { id } }),
  ).toMatchObject({
    state: winningAction === "RESTORE" ? "RESTORED" : "PLATFORM",
    version: 2,
  });
  expect(
    (
      await prisma.trashEvent.findMany({
        where: { caseId: id },
        orderBy: { version: "asc" },
      })
    ).map((event) => event.action),
  ).toEqual(["TRASH", winningAction]);
  expect(await prisma.trashEventOutbox.count({ where: { caseId: id } })).toBe(
    2,
  );
  expect(
    await prisma.lessonNote.findUnique({ where: { id: note.id } }),
  ).not.toBeNull();
});
it("preserves content and tenant lineage on scoped restoration; rejects stale keys and other teachers", async () => {
  expect(
    (await call("other", intent("RESTORE", { caseId, expectedVersion: 1 })))
      .status,
  ).toBe(404);
  const body = intent("RESTORE", { caseId, expectedVersion: 1 });
  expect((await call("teacher", body)).status).toBe(201);
  expect((await call("teacher", body)).status).toBe(200);
  expect(
    (await call("teacher", { ...body, reason: "Changed replay reason" }))
      .status,
  ).toBe(409);
  actor("teacher");
  const detail = await readOwnLessonNotes(school, noteId);
  expect(
    (Array.isArray(detail)
      ? (() => {
          throw Error("Single note required");
        })()
      : detail
    ).revisions[0].content,
  ).toBe("Synthetic protected draft content");
  expect(
    (await prisma.trashCase.findUniqueOrThrow({ where: { id: caseId } })).state,
  ).toBe("RESTORED");
});
it("separates school recovery removal from platform-only metadata and scoped recovery authorization", async () => {
  const r = await call("teacher", intent("TRASH", { noteId }));
  caseId = (await r.json()).result.id;
  expect(
    (
      await call(
        "teacher",
        intent("REMOVE_SCHOOL", { caseId, expectedVersion: 1 }),
      )
    ).status,
  ).toBe(404);
  expect(
    (
      await call(
        "owner",
        intent("REMOVE_SCHOOL", { caseId, expectedVersion: 1 }),
      )
    ).status,
  ).toBe(201);
  expect((await (await call("owner")).json()).items).toEqual([]);
  const p = await platform("platform");
  expect(p.status).toBe(200);
  expect(JSON.stringify(await p.json())).not.toMatch(
    /Synthetic private|protected draft content|objectives|reason|actorUserId/,
  );
  expect(
    (await call("teacher", intent("RESTORE", { caseId, expectedVersion: 2 })))
      .status,
  ).toBe(404);
  expect(
    (
      await platform(
        "owner",
        intent("AUTHORIZE_RECOVERY", {
          caseId,
          schoolId: school,
          expectedVersion: 2,
        }),
      )
    ).status,
  ).toBe(404);
  expect(
    (
      await platform(
        "platform",
        intent("AUTHORIZE_RECOVERY", {
          caseId,
          schoolId: school,
          expectedVersion: 2,
        }),
      )
    ).status,
  ).toBe(201);
  expect(
    (await call("teacher", intent("RESTORE", { caseId, expectedVersion: 3 })))
      .status,
  ).toBe(201);
});
it("enforces holds, immutable history, and never permits protected source deletion", async () => {
  caseId = (await (await call("teacher", intent("TRASH", { noteId }))).json())
    .result.id;
  expect(
    (
      await platform(
        "platform",
        intent("HOLD", { caseId, schoolId: school, expectedVersion: 1 }),
      )
    ).status,
  ).toBe(201);
  expect(
    (await call("teacher", intent("RESTORE", { caseId, expectedVersion: 2 })))
      .status,
  ).toBe(404);
  await expect(
    prisma.trashCase.update({
      where: { id: caseId },
      data: { legalHold: false },
    }),
  ).rejects.toThrow();
  await expect(
    prisma.trashEvent.deleteMany({ where: { caseId } }),
  ).rejects.toThrow();
  await expect(
    prisma.$executeRawUnsafe('TRUNCATE "TrashEvent"'),
  ).rejects.toThrow();
  await expect(
    prisma.lessonNote.delete({ where: { id: noteId } }),
  ).rejects.toThrow();
  expect(
    (
      await platform(
        "platform",
        intent("RELEASE_HOLD", {
          caseId,
          schoolId: school,
          expectedVersion: 2,
        }),
      )
    ).status,
  ).toBe(201);
});
it("checks exact database-clock 30/90-day boundaries without production clock overrides or resetting data", async () => {
  const rollback = Symbol("clock rollback");
  const c = await prisma.trashCase.findUniqueOrThrow({ where: { id: caseId } });
  await expect(
    prisma.$transaction(async (tx) => {
      // Test-only transactional DDL; always rolled back. No clock injection exists in API/config.
      const at = (
        await tx.$queryRaw<
          Array<{ stamp: string }>
        >`SELECT "schoolExpiresAt"::text AS stamp FROM "TrashCase" WHERE "id"=${caseId}::uuid`
      )[0].stamp;
      expect(at).toMatch(/^[0-9:. +\-]+$/);
      await tx.$executeRawUnsafe(
        `CREATE OR REPLACE FUNCTION phase11_now() RETURNS TIMESTAMPTZ LANGUAGE SQL VOLATILE AS $$ SELECT '${at}'::timestamptz $$`,
      );
      await event(tx, caseId, "EXPIRE_SCHOOL", 3);
      let row = await tx.trashCase.findUniqueOrThrow({ where: { id: caseId } });
      expect(row.state).toBe("PLATFORM");
      expect(row.platformEnteredAt?.toISOString()).toBe(
        c.schoolExpiresAt.toISOString(),
      );
      expect(
        row.platformExpiresAt!.getTime() - row.platformEnteredAt!.getTime(),
      ).toBe(90 * 86400000);
      const expiry = (
        await tx.$queryRaw<
          Array<{ stamp: string }>
        >`SELECT "platformExpiresAt"::text AS stamp FROM "TrashCase" WHERE "id"=${caseId}::uuid`
      )[0].stamp;
      expect(expiry).toMatch(/^[0-9:. +\-]+$/);
      await tx.$executeRawUnsafe(
        `CREATE OR REPLACE FUNCTION phase11_now() RETURNS TIMESTAMPTZ LANGUAGE SQL VOLATILE AS $$ SELECT '${expiry}'::timestamptz $$`,
      );
      await event(tx, caseId, "EXPIRE_PLATFORM", 4);
      row = await tx.trashCase.findUniqueOrThrow({ where: { id: caseId } });
      expect(row.state).toBe("PURGE_BLOCKED");
      expect(await tx.lessonNoteRevision.count({ where: { noteId } })).toBe(1);
      throw rollback;
    }),
  ).rejects.toBe(rollback);
  expect(
    (await prisma.trashCase.findUniqueOrThrow({ where: { id: caseId } })).state,
  ).toBe("SCHOOL");
  expect((await expireTrashBatch(users.platform)).processed).toBe(0);
  await expect(expireTrashBatch(users.teacher)).rejects.toThrow();
});
it("measures mixed retention states and exact deadlines without mutating history", async () => {
  async function stage(topic: string, moveToPlatform = false) {
    actor("teacher");
    const note = await createLessonNote(school, {
      termId: term,
      assignmentId: assignment,
      topic,
      objectives: "Observe synthetic deadlines",
      content: "Private diagnostic fixture",
    });
    const trashed = await call("teacher", intent("TRASH", { noteId: note.id }));
    expect(trashed.status).toBe(201);
    const id = (await trashed.json()).result.id as string;
    if (moveToPlatform)
      expect(
        (
          await call(
            "owner",
            intent("REMOVE_SCHOOL", { caseId: id, expectedVersion: 1 }),
          )
        ).status,
      ).toBe(201);
    return id;
  }
  const held = await stage("Synthetic held backlog case");
  const recovery = await stage("Synthetic recovery backlog case", true);
  const blocked = await stage("Synthetic blocked backlog case", true);
  const future = await stage("Synthetic future backlog case", true);
  expect(
    (
      await platform(
        "platform",
        intent("HOLD", {
          caseId: held,
          schoolId: school,
          expectedVersion: 1,
        }),
      )
    ).status,
  ).toBe(201);
  expect(
    (
      await platform(
        "platform",
        intent("AUTHORIZE_RECOVERY", {
          caseId: recovery,
          schoolId: school,
          expectedVersion: 2,
        }),
      )
    ).status,
  ).toBe(201);

  const original = await prisma.trashCase.findMany({
    where: { id: { in: [held, recovery, blocked, future] } },
  });
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`ALTER TABLE "TrashCase" DISABLE TRIGGER "TrashCase_immutable"`;
    await tx.$executeRaw`UPDATE "TrashCase" SET "platformExpiresAt"=phase11_now()-interval '1 second' WHERE "id"=${blocked}::uuid`;
    await tx.$executeRaw`ALTER TABLE "TrashCase" ENABLE TRIGGER "TrashCase_immutable"`;
    await event(tx, blocked, "EXPIRE_PLATFORM", 2);
  });

  // Freeze the disposable clock at a whole second for equality assertions.
  const [{ stamp }] = await prisma.$queryRaw<Array<{ stamp: string }>>`
    SELECT date_trunc('second', clock_timestamp())::text AS stamp
  `;
  expect(stamp).toMatch(/^[0-9:. +\-]+$/);
  await prisma.$transaction(async (tx) => {
    await tx.$executeRawUnsafe(
      `CREATE OR REPLACE FUNCTION phase11_now() RETURNS TIMESTAMPTZ LANGUAGE SQL VOLATILE AS $$ SELECT '${stamp}'::timestamptz $$`,
    );
    await tx.$executeRaw`ALTER TABLE "TrashCase" DISABLE TRIGGER "TrashCase_immutable"`;
    await tx.$executeRaw`UPDATE "TrashCase" SET "schoolExpiresAt"=phase11_now() WHERE "id"=${held}::uuid`;
    await tx.$executeRaw`UPDATE "TrashCase" SET "platformExpiresAt"=phase11_now()-interval '120 seconds', "recoveryExpiresAt"=phase11_now()-interval '60 seconds' WHERE "id"=${recovery}::uuid`;
    await tx.$executeRaw`UPDATE "TrashCase" SET "platformExpiresAt"=phase11_now()+interval '1 second' WHERE "id"=${future}::uuid`;
    await tx.$executeRaw`ALTER TABLE "TrashCase" ENABLE TRIGGER "TrashCase_immutable"`;
  });
  try {
    async function retainedState() {
      const where = { caseId: { in: [held, recovery, blocked, future] } };
      return {
        cases: await prisma.trashCase.findMany({
          where: { id: { in: where.caseId.in } },
          orderBy: { id: "asc" },
        }),
        events: await prisma.trashEvent.count({ where }),
        outbox: await prisma.trashEventOutbox.count({ where }),
      };
    }
    const before = await retainedState();
    const snapshot = await measureTrashBacklog(users.platform, 120);
    expect(snapshot).toEqual({
      overdueAfterSeconds: 120,
      due: { count: 2, truncated: false },
      overdue: { count: 0, truncated: false },
      oldestDueAgeSeconds: 120,
      held: { count: 1, truncated: false },
      purgeBlocked: { count: 1, truncated: false },
    });
    expect((await measureTrashBacklog(users.platform, 119)).overdue.count).toBe(
      1,
    );
    expect(await retainedState()).toEqual(before);
    for (const secret of [
      school,
      foreign,
      held,
      recovery,
      blocked,
      future,
      "Private diagnostic fixture",
    ]) {
      expect(JSON.stringify(snapshot)).not.toContain(secret);
    }
    await expect(measureTrashBacklog(users.foreign)).rejects.toMatchObject({
      code: "NOT_FOUND",
    });
  } finally {
    await prisma.$transaction(async (tx) => {
      await tx.$executeRaw`CREATE OR REPLACE FUNCTION phase11_now() RETURNS TIMESTAMPTZ LANGUAGE SQL VOLATILE AS $$ SELECT clock_timestamp() $$`;
      await tx.$executeRaw`ALTER TABLE "TrashCase" DISABLE TRIGGER "TrashCase_immutable"`;
      for (const row of original) {
        if (row.id === blocked) continue;
        await tx.$executeRaw`UPDATE "TrashCase" SET "schoolExpiresAt"=${row.schoolExpiresAt}, "platformExpiresAt"=${row.platformExpiresAt}, "recoveryExpiresAt"=${row.recoveryExpiresAt} WHERE "id"=${row.id}::uuid`;
      }
      await tx.$executeRaw`ALTER TABLE "TrashCase" ENABLE TRIGGER "TrashCase_immutable"`;
    });
  }
}, 60_000);

it("serializes overlapping bounded retention runs and retains protected source and audit history", async () => {
  actor("teacher");
  const note = await createLessonNote(school, {
    termId: term,
    assignmentId: assignment,
    topic: "Synthetic retention worker source",
    objectives: "Verify expiry retains protected history",
    content: "This synthetic draft must remain available as protected history.",
  });
  const trashed = await call("teacher", intent("TRASH", { noteId: note.id }));
  expect(trashed.status).toBe(201);
  const id = (await trashed.json()).result.id as string;
  expect(
    (
      await call(
        "owner",
        intent("REMOVE_SCHOOL", { caseId: id, expectedVersion: 1 }),
      )
    ).status,
  ).toBe(201);

  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`ALTER TABLE "TrashCase" DISABLE TRIGGER "TrashCase_immutable"`;
    await tx.$executeRaw`UPDATE "TrashCase" SET "platformExpiresAt"=clock_timestamp()-interval '1 second' WHERE "schoolId"=${school} AND "id"=${id}::uuid`;
    await tx.$executeRaw`ALTER TABLE "TrashCase" ENABLE TRIGGER "TrashCase_immutable"`;
  });

  const sourceEventCount = await prisma.lessonNoteEvent.count({
    where: { noteId: note.id },
  });
  const revisionCount = await prisma.lessonNoteRevision.count({
    where: { noteId: note.id },
  });
  const eventCount = await prisma.trashEvent.count({ where: { caseId: id } });
  const beforeOutbox = await prisma.trashEventOutbox.count({
    where: { caseId: id },
  });
  expect(beforeOutbox).toBe(eventCount);
  let release!: () => void;
  let signalReady!: (backend: number) => void;
  const ready = new Promise<number>((resolve) => {
    signalReady = resolve;
  });
  const released = new Promise<void>((resolve) => {
    release = resolve;
  });
  const holder = prisma.$transaction(
    async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "TrashCase" WHERE "id" = ${id}::uuid FOR UPDATE`;
      const [{ pid }] = await tx.$queryRaw<
        Array<{ pid: number }>
      >`SELECT pg_backend_pid() AS pid`;
      signalReady(pid);
      await released;
    },
    { timeout: 15_000 },
  );
  const runs: Array<ReturnType<typeof expireTrashBatch>> = [];
  try {
    const backend = await Promise.race([
      ready,
      holder.then(() => {
        throw new Error("Retention test row lock lost");
      }),
    ]);
    runs.push(
      expireTrashBatch(users.platform),
      expireTrashBatch(users.platform),
    );
    // Attach rejection handlers before observing the lock graph.
    void Promise.allSettled(runs);
    let blocked = 0;
    for (let attempt = 0; attempt < 100; attempt++) {
      const [row] = await prisma.$queryRaw<Array<{ count: number }>>`
        WITH RECURSIVE waiters(pid) AS (
          SELECT ${backend}::integer
          UNION
          SELECT activity.pid
          FROM pg_stat_activity activity JOIN waiters
            ON waiters.pid = ANY(pg_blocking_pids(activity.pid))
          WHERE activity.datname = current_database()
        )
        SELECT count(*)::integer - 1 AS count FROM waiters
      `;
      blocked = row.count;
      if (blocked === 2) break;
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    expect(blocked).toBe(2);
    expect((await measureTrashBacklog(users.platform)).due.count).toBe(1);
  } finally {
    release();
    await Promise.allSettled([holder, ...runs]);
  }
  await holder;
  const results = await Promise.all(runs);
  expect((await measureTrashBacklog(users.platform)).due.count).toBe(0);
  expect(results.map((result) => result.processed).sort()).toEqual([0, 1]);
  expect(results.flatMap((result) => result.results)).toMatchObject([
    {
      id,
      state: "PURGE_BLOCKED",
      version: 3,
      replay: false,
    },
  ]);
  expect(await expireTrashBatch(users.platform)).toMatchObject({
    processed: 0,
    results: [],
  });
  expect(
    await prisma.trashCase.findUniqueOrThrow({ where: { id } }),
  ).toMatchObject({ state: "PURGE_BLOCKED", version: 3 });
  expect(
    await prisma.lessonNote.findUnique({ where: { id: note.id } }),
  ).not.toBeNull();
  expect(
    await prisma.lessonNoteEvent.count({ where: { noteId: note.id } }),
  ).toBe(sourceEventCount);
  expect(
    await prisma.lessonNoteRevision.count({ where: { noteId: note.id } }),
  ).toBe(revisionCount);
  expect(await prisma.trashEvent.count({ where: { caseId: id } })).toBe(
    eventCount + 1,
  );
  expect(await prisma.trashEventOutbox.count({ where: { caseId: id } })).toBe(
    beforeOutbox + 1,
  );
}, 30_000);
/**
 * Actual child-process CLI acceptance. The parent already passed the
 * disposable-database nonce preflight; the child must independently attest
 * again before authenticating or attempting any lifecycle mutation.
 * Cookies and credentials are held only in memory, never printed or persisted.
 */
it("runs authenticated retention CLI with safe replay", async () => {
  actor("teacher");
  const newNote = await createLessonNote(school, {
    termId: term,
    assignmentId: assignment,
    topic: "Synthetic operator CLI retention source",
    objectives: "Verify authenticated operator and bounded replay",
    content: "Synthetic protected history retained by CLI expiry",
  });
  const staged = await call("teacher", intent("TRASH", { noteId: newNote.id }));
  expect(staged.status).toBe(201);
  const newCaseId = (await staged.json()).result.id as string;
  const removed = await call(
    "owner",
    intent("REMOVE_SCHOOL", { caseId: newCaseId, expectedVersion: 1 }),
  );
  expect(removed.status).toBe(201);

  // Exact existing test-only technique: mutate only this disposable synthetic
  // case to the due boundary, and re-enable the immutable trigger in the same
  // transaction. No production clock override or source-history deletion.
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`ALTER TABLE "TrashCase" DISABLE TRIGGER "TrashCase_immutable"`;
    await tx.$executeRaw`UPDATE "TrashCase"
      SET "platformExpiresAt"=clock_timestamp()-interval '1 second'
      WHERE "schoolId"=${school} AND "id"=${newCaseId}::uuid`;
    await tx.$executeRaw`ALTER TABLE "TrashCase" ENABLE TRIGGER "TrashCase_immutable"`;
  });
  const beforeEvents = await prisma.trashEvent.count({
    where: { caseId: newCaseId },
  });
  const beforeOutbox = await prisma.trashEventOutbox.count({
    where: { caseId: newCaseId },
  });

  const unattested = runCli(cookies.platform, "0".repeat(48));
  expect(unattested.status).toBe(1);
  expect(unattested.record).toMatchObject({
    outcome: "FAILED",
    failureStage: "ATTESTATION",
    processed: null,
  });
  const anonymous = runCli("");
  expect(anonymous.status).toBe(1);
  expect(anonymous.record).toMatchObject({
    outcome: "FAILED",
    failureStage: "AUTHENTICATION",
    processed: null,
  });
  const wrongRole = runCli(cookies.teacher);
  expect(wrongRole.status).toBe(1);
  expect(wrongRole.record).toMatchObject({
    outcome: "FAILED",
    failureStage: "EXECUTION",
    processed: null,
  });
  expect(
    (await prisma.trashCase.findUniqueOrThrow({ where: { id: newCaseId } }))
      .state,
  ).toBe("PLATFORM");
  expect(await prisma.trashEvent.count({ where: { caseId: newCaseId } })).toBe(
    beforeEvents,
  );

  const accepted = runCli(cookies.platform);
  expect(accepted.status).toBe(0);
  expect(accepted.record).toMatchObject({
    outcome: "SUCCEEDED",
    processed: 1,
    failureStage: null,
  });
  expect(
    await prisma.trashCase.findUniqueOrThrow({ where: { id: newCaseId } }),
  ).toMatchObject({ state: "PURGE_BLOCKED", version: 3 });
  expect(await prisma.trashEvent.count({ where: { caseId: newCaseId } })).toBe(
    beforeEvents + 1,
  );
  expect(
    await prisma.trashEventOutbox.count({ where: { caseId: newCaseId } }),
  ).toBe(beforeOutbox + 1);
  expect(
    await prisma.lessonNote.findUnique({ where: { id: newNote.id } }),
  ).not.toBeNull();
  expect(
    await prisma.lessonNoteRevision.count({ where: { noteId: newNote.id } }),
  ).toBeGreaterThan(0);

  const replay = runCli(cookies.platform);
  expect(replay.status).toBe(0);
  expect(replay.record).toMatchObject({
    outcome: "SUCCEEDED",
    processed: 0,
    failureStage: null,
  });
  expect(await prisma.trashEvent.count({ where: { caseId: newCaseId } })).toBe(
    beforeEvents + 1,
  );
  expect(
    await prisma.trashEventOutbox.count({ where: { caseId: newCaseId } }),
  ).toBe(beforeOutbox + 1);
}, 240_000);

/**
 * This exercises a failed CLI process followed by independent, authenticated
 * restart/retry. It is not an operating-system crash or production scheduler
 * simulation: the fault is a synthetic outbox trigger on an attested DB.
 */
it("retries an outbox-failed retention CLI in a new process without partial writes", async () => {
  actor("teacher");
  const note = await createLessonNote(school, {
    termId: term,
    assignmentId: assignment,
    topic: "Synthetic operator retry source",
    objectives: "Preserve exact lifecycle audit across failed CLI invocation",
    content: "Protected synthetic draft must survive retention retries.",
  });
  const staged = await call("teacher", intent("TRASH", { noteId: note.id }));
  expect(staged.status).toBe(201);
  const id = (await staged.json()).result.id as string;
  expect(
    (
      await call(
        "owner",
        intent("REMOVE_SCHOOL", { caseId: id, expectedVersion: 1 }),
      )
    ).status,
  ).toBe(201);

  // This test-only due-date setup touches only its own synthetic row. The
  // immutable trigger is always re-enabled in the same transaction.
  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`ALTER TABLE "TrashCase" DISABLE TRIGGER "TrashCase_immutable"`;
    await tx.$executeRaw`UPDATE "TrashCase"
      SET "platformExpiresAt"=clock_timestamp()-interval '1 second'
      WHERE "schoolId"=${school} AND "id"=${id}::uuid`;
    await tx.$executeRaw`ALTER TABLE "TrashCase" ENABLE TRIGGER "TrashCase_immutable"`;
  });

  const before = {
    events: await prisma.trashEvent.count({ where: { caseId: id } }),
    outbox: await prisma.trashEventOutbox.count({ where: { caseId: id } }),
    revisions: await prisma.lessonNoteRevision.count({
      where: { noteId: note.id },
    }),
  };
  const fn = "p11_cli_retry_" + tag.replaceAll("-", "");
  await prisma.$executeRawUnsafe(
    `CREATE FUNCTION "${fn}"() RETURNS trigger AS $$ BEGIN IF NEW."caseId"='${id}'::uuid THEN RAISE EXCEPTION 'Synthetic CLI outbox failure'; END IF; RETURN NEW; END; $$ LANGUAGE plpgsql`,
  );
  try {
    await prisma.$executeRawUnsafe(
      `CREATE TRIGGER "${fn}" AFTER INSERT ON "TrashEventOutbox" FOR EACH ROW EXECUTE FUNCTION "${fn}"()`,
    );
    const failure = runCli(cookies.platform);
    expect(failure.status).toBe(1);
    expect(failure.record).toMatchObject({
      outcome: "FAILED",
      failureStage: "EXECUTION",
      processed: null,
      physicalDeletes: 0,
    });
    expect(
      await prisma.trashCase.findUniqueOrThrow({ where: { id } }),
    ).toMatchObject({ state: "PLATFORM", version: 2 });
    expect(await prisma.trashEvent.count({ where: { caseId: id } })).toBe(
      before.events,
    );
    expect(await prisma.trashEventOutbox.count({ where: { caseId: id } })).toBe(
      before.outbox,
    );
  } finally {
    // Remove only the uniquely named, test-created trigger and function.
    await prisma.$executeRawUnsafe(
      `DROP TRIGGER IF EXISTS "${fn}" ON "TrashEventOutbox"`,
    );
    await prisma.$executeRawUnsafe(`DROP FUNCTION IF EXISTS "${fn}"()`);
  }

  // A fresh child process independently reattests and authenticates; the
  // rolled-back transition is retried once, not inferred from prior exit.
  const recovered = runCli(cookies.platform);
  expect(recovered.status).toBe(0);
  expect(recovered.record).toMatchObject({
    outcome: "SUCCEEDED",
    processed: 1,
    failureStage: null,
    physicalDeletes: 0,
  });
  expect(
    await prisma.trashCase.findUniqueOrThrow({ where: { id } }),
  ).toMatchObject({ state: "PURGE_BLOCKED", version: 3 });
  expect(await prisma.trashEvent.count({ where: { caseId: id } })).toBe(
    before.events + 1,
  );
  expect(await prisma.trashEventOutbox.count({ where: { caseId: id } })).toBe(
    before.outbox + 1,
  );
  expect(
    await prisma.lessonNote.findUnique({ where: { id: note.id } }),
  ).not.toBeNull();
  expect(
    await prisma.lessonNoteRevision.count({ where: { noteId: note.id } }),
  ).toBe(before.revisions);

  const replay = runCli(cookies.platform);
  expect(replay.status).toBe(0);
  expect(replay.record).toMatchObject({
    outcome: "SUCCEEDED",
    processed: 0,
    physicalDeletes: 0,
  });
  expect(replay.record.runId).not.toBe(recovered.record.runId);
  expect(await prisma.trashEvent.count({ where: { caseId: id } })).toBe(
    before.events + 1,
  );
  expect(await prisma.trashEventOutbox.count({ where: { caseId: id } })).toBe(
    before.outbox + 1,
  );
}, 240_000);

it("recovers an uncertain retention transaction after its CLI process is killed", async () => {
  actor("teacher");
  const note = await createLessonNote(school, {
    termId: term,
    assignmentId: assignment,
    topic: "Synthetic operator crash-recovery source",
    objectives: "Preserve lifecycle atomicity across process termination",
    content: "Protected synthetic draft must survive process termination.",
  });
  const staged = await call("teacher", intent("TRASH", { noteId: note.id }));
  expect(staged.status).toBe(201);
  const id = (await staged.json()).result.id as string;
  expect(
    (
      await call(
        "owner",
        intent("REMOVE_SCHOOL", { caseId: id, expectedVersion: 1 }),
      )
    ).status,
  ).toBe(201);

  await prisma.$transaction(async (tx) => {
    await tx.$executeRaw`ALTER TABLE "TrashCase" DISABLE TRIGGER "TrashCase_immutable"`;
    await tx.$executeRaw`UPDATE "TrashCase"
      SET "platformExpiresAt"=clock_timestamp()-interval '1 second'
      WHERE "schoolId"=${school} AND "id"=${id}::uuid`;
    await tx.$executeRaw`ALTER TABLE "TrashCase" ENABLE TRIGGER "TrashCase_immutable"`;
  });
  const before = {
    events: await prisma.trashEvent.count({ where: { caseId: id } }),
    outbox: await prisma.trashEventOutbox.count({ where: { caseId: id } }),
    revisions: await prisma.lessonNoteRevision.count({
      where: { noteId: note.id },
    }),
  };
  const fn = "p11_cli_crash_" + tag.replaceAll("-", "");
  const lockKey = Number.parseInt(tag.replaceAll("-", "").slice(0, 7), 16);
  await prisma.$executeRawUnsafe(
    `CREATE FUNCTION "${fn}"() RETURNS trigger AS $$ BEGIN IF NEW."id"='${id}'::uuid THEN PERFORM pg_advisory_xact_lock(${lockKey}::bigint); END IF; RETURN NEW; END; $$ LANGUAGE plpgsql`,
  );
  try {
    await prisma.$executeRawUnsafe(
      `CREATE TRIGGER "${fn}" BEFORE UPDATE ON "TrashCase" FOR EACH ROW EXECUTE FUNCTION "${fn}"()`,
    );
    let unlock!: () => void,
      locked!: () => void,
      backend = 0;
    const release = new Promise<void>((resolve) => {
        unlock = resolve;
      }),
      ready = new Promise<void>((resolve) => {
        locked = resolve;
      });
    const holder = prisma.$transaction(
      async (tx) => {
        backend = (
          await tx.$queryRaw<Array<{ pid: number }>>`
            SELECT pg_backend_pid() AS pid
          `
        )[0].pid;
        await tx.$executeRaw`
          SELECT pg_advisory_xact_lock(${BigInt(lockKey)})
        `;
        locked();
        await release;
      },
      { timeout: 15_000 },
    );
    let cli: ReturnType<typeof startRetentionCli> | undefined;
    let blockedBackend = 0;
    try {
      await Promise.race([
        ready,
        holder.then(() => {
          throw new Error("Expected a held synthetic crash-test lock");
        }),
      ]);

      cli = startRetentionCli(cookies.platform);
      const { child, exited } = cli;
      const prematureExit = exited.then(({ code, signal }) => {
        throw new Error(
          `Retention CLI exited before SIGKILL (code ${code}, signal ${signal})`,
        );
      });
      void prematureExit.catch(() => {});
      for (let attempt = 0; attempt < 200; attempt++) {
        blockedBackend =
          (
            await prisma.$queryRaw<Array<{ pid: number }>>`
            SELECT activity.pid
            FROM pg_stat_activity activity
            WHERE activity.datname=current_database()
              AND activity.pid<>${backend}
              AND ${backend}=ANY(pg_blocking_pids(activity.pid))
            LIMIT 1
          `
          )[0]?.pid ?? 0;
        if (blockedBackend) break;
        await Promise.race([
          prematureExit,
          new Promise((resolve) => setTimeout(resolve, 25)),
        ]);
      }
      expect(blockedBackend).not.toBe(0);
      const killSent = child.kill("SIGKILL");
      expect(await exited).toEqual({ code: null, signal: "SIGKILL" });
      expect(killSent).toBe(true);
      expect(
        await prisma.trashCase.findUniqueOrThrow({ where: { id } }),
      ).toMatchObject({ state: "PLATFORM", version: 2 });
      expect(await prisma.trashEvent.count({ where: { caseId: id } })).toBe(
        before.events,
      );
      expect(
        await prisma.trashEventOutbox.count({ where: { caseId: id } }),
      ).toBe(before.outbox);
    } finally {
      try {
        if (cli && !cli.child.killed && cli.child.pid !== undefined) {
          cli.child.kill("SIGKILL");
        }
      } finally {
        unlock();
        // Drain both resources before dropping the trigger, even if either failed.
        await Promise.allSettled([holder, cli?.closed]);
      }
    }
    await holder;
    let backendClosed = false;
    for (let attempt = 0; attempt < 200; attempt++) {
      const active = (
        await prisma.$queryRaw<Array<{ active: boolean }>>`
          SELECT EXISTS(
            SELECT 1 FROM pg_stat_activity WHERE pid=${blockedBackend}
          ) AS active
        `
      )[0].active;
      if (!active) {
        backendClosed = true;
        break;
      }
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    expect(backendClosed).toBe(true);

    const afterCrash = await prisma.trashCase.findUniqueOrThrow({
      where: { id },
      select: { state: true, version: true },
    });
    const eventsAfterCrash = await prisma.trashEvent.count({
      where: { caseId: id },
    });
    const outboxAfterCrash = await prisma.trashEventOutbox.count({
      where: { caseId: id },
    });
    const committedBeforeRetry = afterCrash.state === "PURGE_BLOCKED";
    if (committedBeforeRetry) {
      expect(afterCrash.version).toBe(3);
      expect(eventsAfterCrash).toBe(before.events + 1);
      expect(outboxAfterCrash).toBe(before.outbox + 1);
    } else {
      expect(afterCrash).toEqual({ state: "PLATFORM", version: 2 });
      expect(eventsAfterCrash).toBe(before.events);
      expect(outboxAfterCrash).toBe(before.outbox);
    }

    const recovered = runCli(cookies.platform);
    expect(recovered.status).toBe(0);
    expect(recovered.record).toMatchObject({
      outcome: "SUCCEEDED",
      processed: committedBeforeRetry ? 0 : 1,
      failureStage: null,
      physicalDeletes: 0,
    });
    expect(
      await prisma.trashCase.findUniqueOrThrow({ where: { id } }),
    ).toMatchObject({ state: "PURGE_BLOCKED", version: 3 });
    expect(await prisma.trashEvent.count({ where: { caseId: id } })).toBe(
      before.events + 1,
    );
    expect(await prisma.trashEventOutbox.count({ where: { caseId: id } })).toBe(
      before.outbox + 1,
    );
    expect(
      await prisma.lessonNote.findUnique({ where: { id: note.id } }),
    ).not.toBeNull();
    expect(
      await prisma.lessonNoteRevision.count({ where: { noteId: note.id } }),
    ).toBe(before.revisions);
  } finally {
    await prisma.$executeRawUnsafe(
      `DROP TRIGGER IF EXISTS "${fn}" ON "TrashCase"`,
    );
    await prisma.$executeRawUnsafe(`DROP FUNCTION IF EXISTS "${fn}"()`);
  }
}, 240_000);

it("captures one immutable minimal envelope per actual lifecycle event without foreign or invented sources", async () => {
  const events = await prisma.trashEvent.findMany({
    where: { schoolId: school },
  });
  expect(events.length).toBeGreaterThan(0);
  for (const e of events) {
    const outbox = await prisma.trashEventOutbox.findUniqueOrThrow({
      where: { eventId: e.id },
    });
    expect(outbox).toMatchObject({
      schoolId: e.schoolId,
      caseId: e.caseId,
      schemaVersion: 1,
      action: e.action,
      sourceVersion: e.version,
      actorUserId: e.actorUserId,
    });
    const exact = await prisma.$queryRaw<
      Array<{ exact: boolean }>
    >`SELECT o."occurredAt"=e."createdAt" AS exact FROM "TrashEventOutbox" o JOIN "TrashEvent" e ON e."id"=o."eventId" WHERE e."id"=${e.id}::uuid`;
    expect(exact[0].exact).toBe(true);
    expect(Object.keys(outbox).sort()).toEqual([
      "action",
      "actorUserId",
      "capturedAt",
      "caseId",
      "eventId",
      "occurredAt",
      "schemaVersion",
      "schoolId",
      "sourceVersion",
    ]);
  }
  const e = events[0];
  await expect(
    prisma.trashEventOutbox.create({
      data: {
        eventId: randomUUID(),
        schoolId: foreign,
        caseId: e.caseId,
        action: e.action,
        sourceVersion: e.version,
        actorUserId: e.actorUserId,
        occurredAt: e.createdAt,
      },
    }),
  ).rejects.toThrow();
  await expect(
    prisma.trashEventOutbox.update({
      where: { eventId: e.id },
      data: { schoolId: foreign },
    }),
  ).rejects.toThrow();
  await expect(
    prisma.trashEventOutbox.delete({ where: { eventId: e.id } }),
  ).rejects.toThrow();
  await expect(
    prisma.$executeRaw`TRUNCATE "TrashEventOutbox"`,
  ).rejects.toThrow();
});
it("keeps Phase 11 lifecycle outbox undisclosed to Phase 10 delivery under D-064", async () => {
  const lifecycleOutboxCount = await prisma.trashEventOutbox.count({
    where: { schoolId: school },
  });
  const deliveryCount = await prisma.moduleDelivery.count({
    where: { schoolId: school },
  });
  expect(lifecycleOutboxCount).toBeGreaterThan(0);

  vi.stubEnv("PHASE10_INAPP_ENABLED", "true");
  vi.stubEnv("PHASE10_MODULE_INAPP_ENABLED", "true");
  vi.stubEnv("PHASE10_REPORT_NOTIFICATIONS_ENABLED", "true");
  expect(await deliverModuleBatch(school, users.owner)).toMatchObject({
    processed: false,
    delivered: 0,
    failed: false,
  });
  expect(
    await prisma.trashEventOutbox.count({ where: { schoolId: school } }),
  ).toBe(lifecycleOutboxCount);
  expect(
    await prisma.moduleDelivery.count({ where: { schoolId: school } }),
  ).toBe(deliveryCount);
  expect(
    await prisma.schoolSourceEvent.count({
      where: { schoolId: school, sourceType: "TrashEvent" },
    }),
  ).toBe(0);
});
it("rolls back trash state, source concealment and event when durable capture fails, then retries exactly once", async () => {
  actor("teacher");
  const note = await createLessonNote(school, {
    termId: term,
    assignmentId: assignment,
    topic: "Synthetic atomic lifecycle capture",
    objectives: "Verify all-or-nothing source transition",
    content: "Original synthetic draft retained after failed outbox capture.",
  });
  const fn = "p11_outbox_fault_" + tag.replaceAll("-", "");
  await prisma.$executeRawUnsafe(
    `CREATE FUNCTION "${fn}"() RETURNS trigger AS $$ BEGIN IF NEW."schoolId"='${school}' THEN RAISE EXCEPTION 'Synthetic lifecycle capture failure';END IF;RETURN NEW;END; $$ LANGUAGE plpgsql`,
  );
  await prisma.$executeRawUnsafe(
    `CREATE TRIGGER "${fn}" AFTER INSERT ON "TrashEventOutbox" FOR EACH ROW EXECUTE FUNCTION "${fn}"()`,
  );
  const body = intent("TRASH", { noteId: note.id });
  try {
    expect((await call("teacher", body)).status).toBe(500);
    expect(
      await prisma.trashCase.count({
        where: { schoolId: school, noteId: note.id },
      }),
    ).toBe(0);
    actor("teacher");
    expect(await readOwnLessonNotes(school, note.id)).toBeTruthy();
  } finally {
    await prisma.$executeRawUnsafe(
      `DROP TRIGGER "${fn}" ON "TrashEventOutbox"`,
    );
    await prisma.$executeRawUnsafe(`DROP FUNCTION "${fn}"()`);
  }
  expect((await call("teacher", body)).status).toBe(201);
  expect((await call("teacher", body)).status).toBe(200);
  const c = await prisma.trashCase.findFirstOrThrow({
    where: { schoolId: school, noteId: note.id },
  });
  expect(await prisma.trashEvent.count({ where: { caseId: c.id } })).toBe(1);
  expect(await prisma.trashEventOutbox.count({ where: { caseId: c.id } })).toBe(
    1,
  );
});

it("revocation denies restoration and hides school metadata without resurrecting old authority", async () => {
  await prisma.teacherClassSubjectAssignment.update({
    where: { id: assignment },
    data: { status: "REVOKED" },
  });
  expect((await (await call("teacher")).json()).items).toEqual([]);
  expect(
    (await call("teacher", intent("RESTORE", { caseId, expectedVersion: 3 })))
      .status,
  ).toBe(404);
  expect(
    (await call("owner", intent("RESTORE", { caseId, expectedVersion: 3 })))
      .status,
  ).toBe(404);
  // Browser fixtures use a fresh authorized assignment and fresh draft, never reactivate revoked authority.
  if (process.env.PHASE11_BROWSER_FIXTURE_FILE) {
    const freshSubject = await prisma.subject.create({
      data: { schoolId: school, name: "Synthetic browser subject" },
    });
    const a = await prisma.teacherClassSubjectAssignment.create({
      data: {
        schoolId: school,
        sessionId: session,
        membershipId: members.teacher,
        classId,
        subjectId: freshSubject.id,
      },
    });
    actor("teacher");
    noteId = (
      await createLessonNote(school, {
        termId: term,
        assignmentId: a.id,
        topic: "Synthetic browser lifecycle draft",
        objectives: "Synthetic objectives",
        content: "Synthetic browser-only private draft",
      })
    ).id;
  }
});

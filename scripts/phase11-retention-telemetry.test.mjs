import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { phase11RetentionRunRecord } from "./phase11-retention-telemetry.mjs";

const sample = {
  runId: "bbd7ba4b-7cf3-4fab-9ee9-7c6d40202163",
  startedAt: "2026-11-13T19:00:00.000Z",
  finishedAt: "2026-11-13T19:00:02.000Z",
  durationMs: 2000,
};

test("successful run reports bounded counts and explicitly unmeasured operations", () => {
  const entry = phase11RetentionRunRecord({
    ...sample,
    outcome: "SUCCEEDED",
    processed: 300,
  });
  assert.deepEqual(entry, {
    event: "phase11_retention_run",
    schemaVersion: 1,
    ...sample,
    outcome: "SUCCEEDED",
    processed: 300,
    failureStage: null,
    physicalDeletes: 0,
    backlogMeasured: false,
    alertingConfigured: false,
  });
});

test("zero work is a valid successful run", () => {
  assert.equal(
    phase11RetentionRunRecord({ ...sample, outcome: "SUCCEEDED", processed: 0 })
      .processed,
    0,
  );
});

test("a failure reports only a safe stage, never uncommitted counts", () => {
  for (const failureStage of [
    "ATTESTATION",
    "AUTHENTICATION",
    "EXECUTION",
    "CLEANUP",
  ]) {
    const entry = phase11RetentionRunRecord({
      ...sample,
      outcome: "FAILED",
      failureStage,
    });
    assert.equal(entry.outcome, "FAILED");
    assert.equal(entry.failureStage, failureStage);
    assert.equal(entry.processed, null);
  }
});

test("disallows arbitrary failure categories and successful failure stages", () => {
  assert.throws(() =>
    phase11RetentionRunRecord({
      ...sample,
      outcome: "FAILED",
      failureStage: "database-password:synthetic",
    }),
  );
  assert.throws(() =>
    phase11RetentionRunRecord({
      ...sample,
      outcome: "SUCCEEDED",
      processed: 1,
      failureStage: "EXECUTION",
    }),
  );
});

test("rejects unsafe processed counts and malformed durations", () => {
  for (const processed of [-1, 301, 1.5, Number.NaN, "1", null])
    assert.throws(() =>
      phase11RetentionRunRecord({ ...sample, outcome: "SUCCEEDED", processed }),
    );
  for (const durationMs of [-1, 1.5, Infinity, "1"])
    assert.throws(() =>
      phase11RetentionRunRecord({
        ...sample,
        outcome: "SUCCEEDED",
        processed: 1,
        durationMs,
      }),
    );
});

test("rejects malformed IDs and non-UTC timestamps", () => {
  for (const runId of ["", "secret", "x".repeat(400)])
    assert.throws(() =>
      phase11RetentionRunRecord({
        ...sample,
        runId,
        outcome: "SUCCEEDED",
        processed: 1,
      }),
    );
  assert.throws(() =>
    phase11RetentionRunRecord({
      ...sample,
      startedAt: "today",
      outcome: "SUCCEEDED",
      processed: 1,
    }),
  );
  assert.throws(() =>
    phase11RetentionRunRecord({
      ...sample,
      finishedAt: "2026-11-13T20:00:02+01:00",
      outcome: "SUCCEEDED",
      processed: 1,
    }),
  );
});

test("extra sensitive input fields are never emitted", () => {
  const entry = phase11RetentionRunRecord({
    ...sample,
    outcome: "SUCCEEDED",
    processed: 1,
    userId: "private-operator-user",
    schoolId: "private-school-id",
    caseId: "private-case-id",
    cookie: "private-session-cookie",
    error: new Error("raw SQL password=private-secret"),
  });
  const text = JSON.stringify(entry);
  for (const secret of [
    "private-operator-user",
    "private-school-id",
    "private-case-id",
    "private-session-cookie",
    "private-secret",
  ])
    assert.equal(text.includes(secret), false);
});

test("operator entry point preserves attestation, auth, no-scheduler and cleanup", () => {
  const body = readFileSync(
    fileURLToPath(new URL("./run-phase11-retention.ts", import.meta.url)),
    "utf8",
  );
  assert.match(body, /attest: verifyPhase9DatabaseIdentity/);
  assert.match(body, /executePhase11RetentionOnce/);
  assert.match(body, /auth\.api\.getSession/);
  assert.match(body, /disconnect: \(\) => prisma\.\$disconnect\(\)/);
  assert.doesNotMatch(
    body,
    /console\.(?:log|warn|error|info)\([^\n]*\berr(?:or)?\b/,
  );
  assert.doesNotMatch(body, /setInterval|setTimeout|cron|createServer/);
});

// Single-run orchestration tests use synthetic injected dependencies only.
// They never load an application client, credential, database or network.
const { executePhase11RetentionOnce } =
  await import("./phase11-retention-operator.mjs");
function fakeRun(overrides = {}) {
  const actions = [];
  const environment = { PHASE11_OPERATOR_COOKIE: "synthetic-private-cookie" };
  const dependencies = {
    environment,
    attest: () => actions.push("attest"),
    authenticate: async (cookie) => {
      assert.equal(cookie, "synthetic-private-cookie");
      actions.push("authenticate");
      return { user: { id: "synthetic-operator" } };
    },
    expireBatch: async (userId) => {
      assert.equal(userId, "synthetic-operator");
      assert.equal(environment.PHASE11_TRASH_ENABLED, "true");
      actions.push("expire");
      return { processed: 2, results: [{ privateCaseId: "no-leak" }] };
    },
    disconnect: async () => {
      actions.push("disconnect");
    },
    now: () => new Date("2026-11-13T19:00:00.000Z"),
    monotonic: () => 1200,
    createRunId: () => sample.runId,
    ...overrides,
  };
  return {
    actions,
    environment,
    run: () => executePhase11RetentionOnce(dependencies),
  };
}

test("operator run attests before auth, enables flag only after auth, and disconnects", async () => {
  const x = fakeRun();
  const { record, exitCode } = await x.run();
  assert.equal(exitCode, 0);
  assert.deepEqual(x.actions, [
    "attest",
    "authenticate",
    "expire",
    "disconnect",
  ]);
  assert.equal(record.processed, 2);
  assert.equal(record.outcome, "SUCCEEDED");
  assert.equal(x.environment.PHASE11_TRASH_ENABLED, undefined);
  assert.equal(JSON.stringify(record).includes("synthetic-operator"), false);
  assert.equal(JSON.stringify(record).includes("no-leak"), false);
});

test("failed disposable attestation never authenticates or runs retention", async () => {
  const x = fakeRun({
    attest: () => {
      throw Error("nonce=private-test-secret");
    },
  });
  const { record, exitCode } = await x.run();
  assert.equal(exitCode, 1);
  assert.equal(record.failureStage, "ATTESTATION");
  assert.deepEqual(x.actions, ["disconnect"]);
  assert.equal(x.environment.PHASE11_TRASH_ENABLED, undefined);
  assert.equal(JSON.stringify(record).includes("private-test-secret"), false);
});

test("failed or missing authentication never enables retention", async () => {
  for (const overrides of [
    { environment: {} },
    {
      authenticate: async () => {
        throw Error("cookie=private-test-secret");
      },
    },
    { authenticate: async () => null },
  ]) {
    const x = fakeRun(overrides);
    const { record, exitCode } = await x.run();
    assert.equal(exitCode, 1);
    assert.equal(record.failureStage, "AUTHENTICATION");
    assert.equal(x.environment.PHASE11_TRASH_ENABLED, undefined);
    assert.equal(JSON.stringify(record).includes("private-test-secret"), false);
  }
});

test("batch exception is not shown and no committed count is claimed", async () => {
  const x = fakeRun({
    expireBatch: async () => {
      throw Error("SQL private-student-data=secret");
    },
  });
  const { record, exitCode } = await x.run();
  assert.equal(exitCode, 1);
  assert.equal(record.failureStage, "EXECUTION");
  assert.equal(x.environment.PHASE11_TRASH_ENABLED, undefined);
  assert.equal(record.processed, null);
  assert.equal(JSON.stringify(record).includes("private-student-data"), false);
});

test("failed cleanup overrides a completed batch without claiming final success", async () => {
  const x = fakeRun({
    disconnect: async () => {
      throw Error("connection error with secret");
    },
  });
  const { record, exitCode } = await x.run();
  assert.equal(exitCode, 1);
  assert.equal(record.outcome, "FAILED");
  assert.equal(record.failureStage, "CLEANUP");
  assert.equal(record.processed, null);
  assert.equal(JSON.stringify(record).includes("secret"), false);
});

test("unbounded or malformed service count fails rather than reporting a false success", async () => {
  for (const processed of [-1, 301, 1.2, "5", undefined]) {
    const x = fakeRun({ expireBatch: async () => ({ processed }) });
    const { record, exitCode } = await x.run();
    assert.equal(exitCode, 1);
    assert.equal(record.failureStage, "EXECUTION");
  }
});

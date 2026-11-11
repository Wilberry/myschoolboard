import assert from "node:assert/strict";
import { mkdtempSync, readFileSync, rmSync, statSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import test from "node:test";
import {
  STAGES,
  assertSplitTestCoverage,
  parseArgs,
  runStage,
  runVerification,
} from "./verify-phase10-11-stages.mjs";

test("rejects unknown, duplicated or unsafe selections", () => {
  assert.equal(parseArgs([]).selected.length, STAGES.length);
  assert.deepEqual(parseArgs(["--only=vitest,guards"]).selected, [
    "guards",
    "vitest",
  ]);
  assert.equal(parseArgs(["--plan"]).plan, true);
  for (const value of [
    "--only=",
    "--only=vitest,vitest",
    "--only=unknown",
    "--only=vitest,",
    "--skip=checksums",
    "extra",
  ]) {
    assert.throws(() => parseArgs([value]));
  }
});

test("splitting npm test cannot silently drop added guards", () => {
  assert.doesNotThrow(() =>
    assertSplitTestCoverage({
      test: "node --test a && vitest run",
      "verify:local:guards": "node --test a",
    }),
  );
  assert.throws(() =>
    assertSplitTestCoverage({
      test: "node --test a && node --test b && vitest run",
      "verify:local:guards": "node --test a",
    }),
  );
});

test("records private stage stdout, exit codes and timeouts", async () => {
  const directory = mkdtempSync(join(tmpdir(), "msb-stage-test-"));
  try {
    const options = {
      root: directory,
      environment: process.env,
      directory,
      heartbeatMs: 30000,
    };
    const success = await runStage(
      {
        id: "success",
        exec: process.execPath,
        args: ["-e", "process.stdout.write('test-ok')"],
        timeoutMs: 4000,
      },
      options,
    );
    assert.equal(success.status, "PASS");
    assert.equal(readFileSync(success.log, "utf8"), "test-ok");
    assert.equal(statSync(success.log).mode & 0o777, 0o600);
    const failure = await runStage(
      {
        id: "failure",
        exec: process.execPath,
        args: ["-e", "process.exit(7)"],
        timeoutMs: 4000,
      },
      options,
    );
    assert.equal(failure.status, "FAIL");
    assert.equal(failure.exitCode, 7);
    const timeout = await runStage(
      {
        id: "timeout",
        exec: process.execPath,
        args: ["-e", "setInterval(()=>{}, 2000)"],
        timeoutMs: 175,
      },
      options,
    );
    assert.equal(timeout.status, "TIMEOUT");
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("continues independent checks after a failed test, but never bypasses the DB guard", async () => {
  const directory = mkdtempSync(join(tmpdir(), "msb-report-test-"));
  const safety = { calls: 0 };
  try {
    const runner = async (stage) => ({
      stage: stage.id,
      status: stage.id === "format" ? "FAIL" : "PASS",
      elapsedMs: 1,
    });
    const result = await runVerification({
      root: directory,
      selected: ["format", "lint"],
      attester: async () => {
        safety.calls++;
      },
      runner,
      reportRoot: directory,
    });
    assert.equal(result.ok, false);
    assert.deepEqual(
      result.report.stages.map((s) => s.status),
      ["FAIL", "PASS"],
    );
    assert.equal(safety.calls, 3); // initial and before each stage
    assert.equal(statSync(result.directory).mode & 0o777, 0o700);
    const saved = JSON.parse(
      readFileSync(join(result.directory, "summary.json"), "utf8"),
    );
    assert.equal(
      statSync(join(result.directory, "summary.json")).mode & 0o777,
      0o600,
    );
    assert.deepEqual(saved.stages, result.report.stages);
    const blocked = await runVerification({
      root: directory,
      selected: ["format", "lint"],
      attester: async () => {
        if (++safety.calls === 5) throw new Error("synthetic safety denial");
      },
      runner,
      reportRoot: directory,
    });
    assert.equal(blocked.ok, false);
    assert.deepEqual(
      blocked.report.stages.map((s) => s.status),
      ["SAFETY_GUARD_FAILED"],
    );
  } finally {
    rmSync(directory, { recursive: true, force: true });
  }
});

test("the runner has no migration, seed, reset, Git or deployment stages", () => {
  const commands = STAGES.map((s) => [s.exec, ...s.args].join(" "));
  assert.ok(
    commands.every(
      (c) =>
        !/\b(?:migrate|seed|db:deploy|db:reset|git|push|deploy|npm ci)\b/.test(
          c,
        ),
    ),
  );
});

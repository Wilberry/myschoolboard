#!/usr/bin/env node
/**
 * MySchoolBoard Phase 10/11 post-bootstrap staged verification.
 *
 * Does not create, migrate, reset, seed, stop or remove a database. It only
 * runs checks after the repository's nonce-backed, read-only disposable-DB
 * identity guard passes. This is diagnostic acceptance evidence, NOT a
 * replacement for the official cumulative local gate or browser acceptance.
 *
 * Usage (from the integration worktree):
 *   node scripts/verify-phase10-11-stages.mjs --plan
 *   node scripts/verify-phase10-11-stages.mjs
 *   node scripts/verify-phase10-11-stages.mjs --only=vitest,build
 */
import { spawn, spawnSync } from "node:child_process";
import { createWriteStream, mkdtempSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const mainPath = fileURLToPath(import.meta.url);

export const STAGES = Object.freeze([
  {
    id: "checksums",
    label: "Exact applied migration checksums",
    exec: "npm",
    args: ["run", "verify:migration-checksums"],
    timeoutMs: 120_000,
  },
  {
    id: "format",
    label: "Prettier format check",
    exec: "npm",
    args: ["run", "format:check"],
    timeoutMs: 180_000,
  },
  {
    id: "lint",
    label: "ESLint",
    exec: "npm",
    args: ["run", "lint"],
    timeoutMs: 420_000,
  },
  {
    id: "typecheck",
    label: "TypeScript",
    exec: "npm",
    args: ["run", "typecheck"],
    timeoutMs: 240_000,
  },
  {
    id: "guards",
    label: "Node regression guards",
    exec: "npm",
    args: ["run", "verify:local:guards"],
    timeoutMs: 240_000,
  },
  {
    id: "vitest",
    label: "Sequential Vitest regression",
    exec: "LOCAL_VITEST",
    args: ["run", "--no-file-parallelism", "--maxWorkers=1"],
    timeoutMs: 1_200_000,
  },
  {
    id: "build",
    label: "Next.js production build",
    exec: "npm",
    args: ["run", "build"],
    timeoutMs: 600_000,
  },
  {
    id: "audit",
    label: "High-severity dependency audit",
    exec: "npm",
    args: ["audit", "--audit-level=high"],
    timeoutMs: 240_000,
  },
]);

export function parseArgs(argv) {
  if (argv.length === 0)
    return { plan: false, selected: STAGES.map((s) => s.id) };
  if (argv.length === 1 && argv[0] === "--help") return { help: true };
  if (argv.length === 1 && argv[0] === "--plan")
    return { plan: true, selected: STAGES.map((s) => s.id) };
  if (argv.length === 1 && argv[0].startsWith("--only=")) {
    const tokens = argv[0].slice("--only=".length).split(",");
    const accepted = STAGES.map((s) => s.id);
    if (
      tokens.length === 0 ||
      tokens.some((x) => !x || !accepted.includes(x)) ||
      new Set(tokens).size !== tokens.length
    )
      throw new Error(
        "Invalid --only selection; use unique stage IDs from --plan",
      );
    return {
      plan: false,
      selected: accepted.filter((x) => tokens.includes(x)),
    };
  }
  throw new Error(
    "Invalid arguments; use --plan, --help, or --only=stage1,stage2",
  );
}

export function assertSplitTestCoverage(scripts) {
  if (
    typeof scripts?.test !== "string" ||
    typeof scripts?.["verify:local:guards"] !== "string" ||
    scripts.test.trim() !==
      `${scripts["verify:local:guards"].trim()} && vitest run`
  ) {
    throw new Error(
      "npm test no longer matches guards + Vitest; review staged coverage before running",
    );
  }
}

function gitField(root, args) {
  const r = spawnSync("git", args, {
    cwd: root,
    encoding: "utf8",
    timeout: 5000,
    shell: false,
  });
  return r.status === 0 ? (r.stdout ?? "").trim() : null;
}

export async function attestDisposableDatabase(root, environment) {
  // Load the repository's own verified guards; do not recreate their semantics.
  const target = await import(
    pathToFileURL(join(root, "scripts", "verify-local.mjs")).href
  );
  const identity = await import(
    pathToFileURL(join(root, "scripts", "verify-phase9-disposable.mjs")).href
  );
  target.assertLocalVerificationTarget(environment);
  for (const [key, value] of Object.entries(environment)) {
    if (/^PHASE(?:9|10|11)_[A-Z0-9_]*_ENABLED$/.test(key) && value === "true")
      throw new Error(
        "Disable all ambient Phase 9/10/11 feature flags for cumulative verification",
      );
  }
  identity.verifyPhase9DatabaseIdentity(environment);
}

function terminateGroup(child, signal) {
  if (!child.pid) return;
  try {
    if (process.platform !== "win32") process.kill(-child.pid, signal);
    else child.kill(signal);
  } catch (e) {
    if (e?.code !== "ESRCH") throw e;
  }
}

/** A timed stage with private stdout/stderr capture and process-tree cleanup. */
export function runStage(
  stage,
  { root, environment, directory, heartbeatMs = 15_000 },
) {
  return new Promise((resolveStage) => {
    const startedAt = new Date();
    const started = Date.now();
    const logPath = join(directory, `${stage.id}.log`);
    const stream = createWriteStream(logPath, { flags: "wx", mode: 0o600 });
    const executable =
      stage.exec === "LOCAL_VITEST"
        ? join(
            root,
            "node_modules",
            ".bin",
            process.platform === "win32" ? "vitest.cmd" : "vitest",
          )
        : process.platform === "win32" && stage.exec === "npm"
          ? "npm.cmd"
          : stage.exec;
    let child;
    let timedOut = false;
    let terminatedByUser = false;
    let settled = false;
    let error = null;
    try {
      child = spawn(executable, stage.args, {
        cwd: root,
        env: environment,
        stdio: ["ignore", "pipe", "pipe"],
        detached: process.platform !== "win32",
        shell: false,
      });
    } catch {
      stream.end();
      resolveStage({
        stage: stage.id,
        status: "SPAWN_ERROR",
        startedAt: startedAt.toISOString(),
        elapsedMs: Date.now() - started,
        log: logPath,
      });
      return;
    }
    const stop = (sig) => {
      terminatedByUser = true;
      terminateGroup(child, sig);
    };
    const onSigint = () => stop("SIGTERM");
    const onSigterm = () => stop("SIGTERM");
    process.on("SIGINT", onSigint);
    process.on("SIGTERM", onSigterm);
    child.stdout?.on("data", (chunk) => stream.write(chunk));
    child.stderr?.on("data", (chunk) => stream.write(chunk));
    child.on("error", (e) => {
      error = e?.code || "spawn_error";
    });
    const heartbeat = setInterval(() => {
      console.info(
        `[${stage.id}] running for ${Math.round((Date.now() - started) / 1000)}s; private log: ${logPath}`,
      );
    }, heartbeatMs);
    heartbeat.unref?.();
    const deadline = setTimeout(() => {
      timedOut = true;
      terminateGroup(child, "SIGTERM");
      const force = setTimeout(() => terminateGroup(child, "SIGKILL"), 5000);
      force.unref?.();
    }, stage.timeoutMs);
    const done = (code, signal) => {
      if (settled) return;
      settled = true;
      clearInterval(heartbeat);
      clearTimeout(deadline);
      process.off("SIGINT", onSigint);
      process.off("SIGTERM", onSigterm);
      stream.end(() =>
        resolveStage({
          stage: stage.id,
          status: timedOut
            ? "TIMEOUT"
            : terminatedByUser
              ? "INTERRUPTED"
              : error
                ? "SPAWN_ERROR"
                : code === 0
                  ? "PASS"
                  : "FAIL",
          exitCode: typeof code === "number" ? code : null,
          signal: signal || null,
          startedAt: startedAt.toISOString(),
          elapsedMs: Date.now() - started,
          log: logPath,
        }),
      );
    };
    child.on("close", done);
  });
}

export async function runVerification({
  root,
  environment = process.env,
  selected,
  attester = attestDisposableDatabase,
  runner = runStage,
  reportRoot = tmpdir(),
}) {
  // All database-writing tests require the repo's nonce check first.
  await attester(root, environment);
  const directory = mkdtempSync(join(reportRoot, "myschoolboard-phase10-11-"));
  const fs = await import("node:fs");
  fs.chmodSync(directory, 0o700);
  const report = {
    kind: "STAGED_POST_BOOTSTRAP_ONLY_NOT_FINAL_ACCEPTANCE",
    createdAt: new Date().toISOString(),
    repositoryHead: gitField(root, ["rev-parse", "HEAD"]),
    repositoryBranch: gitField(root, ["branch", "--show-current"]),
    dirty: Boolean(gitField(root, ["status", "--porcelain"])),
    stages: [],
  };
  const persist = () =>
    writeFileSync(
      join(directory, "summary.json"),
      `${JSON.stringify(report, null, 2)}\n`,
      { mode: 0o600 },
    );
  persist();
  console.info(`Private per-stage logs and JSON summary: ${directory}`);
  for (const stage of STAGES.filter((s) => selected.includes(s.id))) {
    // Re-attest before *every* stage, including later stages after a failed test.
    try {
      await attester(root, environment);
    } catch {
      report.stages.push({ stage: stage.id, status: "SAFETY_GUARD_FAILED" });
      persist();
      console.error(
        `Safety attestation failed before ${stage.id}; refusing further commands`,
      );
      return { report, directory, ok: false };
    }
    console.info(
      `[${stage.id}] ${stage.label} started ${new Date().toISOString()}`,
    );
    const result = await runner(stage, { root, environment, directory });
    report.stages.push(result);
    persist();
    console.info(
      `[${stage.id}] ${result.status}, ${Math.round((result.elapsedMs ?? 0) / 1000)}s`,
    );
    if (result.status === "INTERRUPTED") break;
  }
  return {
    report,
    directory,
    ok:
      report.stages.length === selected.length &&
      report.stages.every((s) => s.status === "PASS"),
  };
}

export async function main(
  argv = process.argv.slice(2),
  environment = process.env,
) {
  const parsed = parseArgs(argv);
  if (parsed.help) {
    console.log(
      "Usage: node scripts/verify-phase10-11-stages.mjs [--plan | --only=checksums,vitest,...]\nRequires an already bootstrapped, nonce-attested disposable database. Never migrates/seeds or pushes. Does not replace final browser or official CI-equivalent acceptance.",
    );
    return 0;
  }
  const root = resolve(dirname(mainPath), "..");
  const { readFileSync } = await import("node:fs");
  const packageJson = JSON.parse(
    readFileSync(join(root, "package.json"), "utf8"),
  );
  assertSplitTestCoverage(packageJson.scripts);
  if (parsed.plan) {
    console.log("Staged post-bootstrap plan (not full local acceptance):");
    for (const s of STAGES)
      console.log(`- ${s.id}: ${s.label} (watchdog ${s.timeoutMs / 1000}s)`);
    return 0;
  }
  const result = await runVerification({
    root,
    environment,
    selected: parsed.selected,
  });
  console.log(`Results: ${result.directory}/summary.json`);
  if (!result.ok) {
    console.error(
      "At least one stage failed, timed out or was interrupted; do not claim acceptance",
    );
    return 1;
  }
  console.log(
    "Selected staged checks passed; full official verification and authenticated browser acceptance remain separate gates.",
  );
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === mainPath) {
  main()
    .then((code) => {
      process.exitCode = code;
    })
    .catch(() => {
      // Do not print arbitrary thrown database errors or credential-bearing URLs.
      console.error(
        "Verification setup failed; check synthetic environment and repository safety requirements",
      );
      process.exitCode = 1;
    });
}

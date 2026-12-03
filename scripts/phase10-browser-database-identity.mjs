import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import {
  assertPhase9Target,
  verifyPhase9DatabaseIdentity,
} from "./verify-phase9-disposable.mjs";

function docker(args) {
  return execFileSync(
    "docker",
    ["--host=unix:///var/run/docker.sock", ...args],
    { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] },
  );
}

export function assertLocalPhase10BrowserDatabaseMode(environment) {
  assert.equal(environment.PHASE10_BROWSER_LOCAL_ATTESTED, "1");
  assert.equal(environment.PHASE10_DISPOSABLE_IDENTITY_FILE, undefined);
  assertPhase9Target(environment);
  assert.equal(environment.BETTER_AUTH_URL, "http://localhost:3001");
}

export async function verifyPhase10BrowserDatabaseIdentity() {
  const localAttested = process.env.PHASE10_BROWSER_LOCAL_ATTESTED === "1";
  const identityPath = process.env.PHASE10_DISPOSABLE_IDENTITY_FILE;

  if (localAttested) {
    assertLocalPhase10BrowserDatabaseMode(process.env);
    verifyPhase9DatabaseIdentity(process.env);
    return null;
  }

  assert.equal(process.env.PHASE10_BROWSER_LOCAL_ATTESTED, undefined);
  assert.ok(
    identityPath,
    "A disposable Phase 10 database identity is required",
  );
  const identity = JSON.parse(await readFile(identityPath, "utf8"));
  assert.equal(identity.phase, "phase10");
  assert.equal(identity.root, process.cwd());
  assert.equal(identity.port, 3001);

  const physical = JSON.parse(docker(["inspect", identity.id]))[0];
  assert.equal(physical.Config.Labels["codex.task"], "phase10");
  assert.deepEqual(physical.Mounts, []);
  assert.ok(physical.HostConfig.Tmpfs["/var/lib/postgresql/data"]);
  assert.ok(physical.State.Running);
  assert.equal(
    JSON.parse(docker(["inspect", identity.runner]))[0].HostConfig.NetworkMode,
    "container:" + identity.id,
  );
  docker([
    "exec",
    identity.runner,
    "node",
    "scripts/verify-phase9-disposable.mjs",
    "--preflight",
  ]);
  return identity;
}

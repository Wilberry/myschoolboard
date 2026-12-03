import assert from "node:assert/strict";
import { access, mkdtemp, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { spawn } from "node:child_process";
import { test } from "node:test";
import { stopPhase10Browser } from "./phase10-browser-process.mjs";

test("stops the owned browser process group before removing its private profile", async () => {
  const profile = await mkdtemp(join(tmpdir(), "phase10-browser-profile-"));
  const marker = join(profile, "cookie-bearing-profile-marker");
  await writeFile(marker, "synthetic");
  const child = spawn(process.execPath, ["-e", "setInterval(() => {}, 1000)"], {
    detached: process.platform !== "win32",
    stdio: "ignore",
  });

  try {
    await stopPhase10Browser(child, profile);
    assert.ok(child.exitCode !== null || child.signalCode !== null);
    await assert.rejects(access(profile), { code: "ENOENT" });
  } finally {
    if (child.exitCode === null && child.signalCode === null)
      child.kill("SIGKILL");
    await rm(profile, { recursive: true, force: true });
  }
});

test("removes the private profile when the browser has already exited", async () => {
  const profile = await mkdtemp(join(tmpdir(), "phase10-browser-profile-"));
  const child = spawn(process.execPath, ["-e", "process.exit(0)"], {
    detached: process.platform !== "win32",
    stdio: "ignore",
  });
  await new Promise((resolve, reject) => {
    child.once("error", reject);
    child.once("exit", resolve);
  });

  await stopPhase10Browser(child, profile);
  await assert.rejects(access(profile), { code: "ENOENT" });
});

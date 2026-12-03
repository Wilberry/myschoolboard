import { rm } from "node:fs/promises";
import { setTimeout as delay } from "node:timers/promises";

function hasExited(child) {
  return child.exitCode !== null || child.signalCode !== null;
}

function processGroupExists(pid) {
  if (process.platform === "win32") return false;

  try {
    process.kill(-pid, 0);
    return true;
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ESRCH"
    )
      return false;
    throw error;
  }
}

function signalOwnedProcess(child, signal) {
  if (!child.pid) return;

  try {
    if (process.platform === "win32") child.kill(signal);
    else process.kill(-child.pid, signal);
  } catch (error) {
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      error.code === "ESRCH"
    )
      return;
    throw error;
  }
}

async function waitForExit(child, timeoutMs) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if (hasExited(child) && !processGroupExists(child.pid)) return true;
    await delay(50);
  }
  return hasExited(child) && !processGroupExists(child.pid);
}

export async function stopPhase10Browser(child, profile) {
  if (child.pid && (!hasExited(child) || processGroupExists(child.pid))) {
    signalOwnedProcess(child, "SIGTERM");
    if (!(await waitForExit(child, 5000))) {
      signalOwnedProcess(child, "SIGKILL");
      if (!(await waitForExit(child, 5000))) {
        throw new Error(
          "Phase 10 browser process group did not exit; its profile was retained",
        );
      }
    }
  }

  await rm(profile, { recursive: true, force: true });
}

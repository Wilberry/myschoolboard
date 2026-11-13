import { randomUUID } from "node:crypto";
import { performance } from "node:perf_hooks";
import { phase11RetentionRunRecord } from "./phase11-retention-telemetry.mjs";

/**
 * Single explicit development-only run. Dependencies are injected solely so
 * failure boundaries can be tested without a database or an auth session.
 * There is no scheduler, service identity, HTTP handler, or automatic retry.
 */
export async function executePhase11RetentionOnce({
  environment,
  attest,
  authenticate,
  expireBatch,
  disconnect,
  now = () => new Date(),
  monotonic = () => performance.now(),
  createRunId = randomUUID,
}) {
  const runId = createRunId();
  const startedAt = now().toISOString();
  const start = monotonic();
  let outcome = "FAILED";
  let failureStage = "ATTESTATION";
  let processed = null;
  let exitCode = 1;
  const previousFlag = environment.PHASE11_TRASH_ENABLED;
  try {
    // Always attest first, while Phase 11 writes are disabled.
    attest(environment);
    failureStage = "AUTHENTICATION";
    if (!environment.PHASE11_OPERATOR_COOKIE) throw Error("Session required");
    const session = await authenticate(environment.PHASE11_OPERATOR_COOKIE);
    if (!session?.user?.id) throw Error("Current operator required");

    failureStage = "EXECUTION";
    environment.PHASE11_TRASH_ENABLED = "true";
    const result = await expireBatch(session.user.id);
    if (
      !Number.isSafeInteger(result?.processed) ||
      result.processed < 0 ||
      result.processed > 300
    )
      throw Error("Invalid bounded retention result");
    processed = result.processed;
    outcome = "SUCCEEDED";
    exitCode = 0;
  } catch {
    // A thrown error may embed database SQL, personal data or secret values.
    // Return only an allowlisted stage, not the exception or its message.
  } finally {
    // Restore the caller's original flag even after failed execution.
    if (previousFlag === undefined) delete environment.PHASE11_TRASH_ENABLED;
    else environment.PHASE11_TRASH_ENABLED = previousFlag;
    try {
      await disconnect();
    } catch {
      outcome = "FAILED";
      failureStage = "CLEANUP";
      exitCode = 1;
    }
  }
  return {
    exitCode,
    record: phase11RetentionRunRecord({
      runId,
      startedAt,
      finishedAt: now().toISOString(),
      durationMs: Math.max(0, Math.round(monotonic() - start)),
      outcome,
      processed: outcome === "SUCCEEDED" ? processed : null,
      failureStage: outcome === "SUCCEEDED" ? null : failureStage,
    }),
  };
}

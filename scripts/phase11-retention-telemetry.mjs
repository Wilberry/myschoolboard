/**
 * Privacy-safe, development-only retention run telemetry.
 * No database access, scheduler, notification resolver, or purge operation.
 */
const STAGES = new Set([
  "ATTESTATION",
  "AUTHENTICATION",
  "EXECUTION",
  "CLEANUP",
]);
const UUID =
  /^[a-f\d]{8}-[a-f\d]{4}-[1-8][a-f\d]{3}-[89ab][a-f\d]{3}-[a-f\d]{12}$/i;

export function phase11RetentionRunRecord({
  runId,
  startedAt,
  finishedAt,
  durationMs,
  outcome,
  processed = null,
  failureStage = null,
}) {
  if (!UUID.test(runId)) throw new TypeError("Invalid run identifier");
  if (
    typeof startedAt !== "string" ||
    typeof finishedAt !== "string" ||
    !Number.isFinite(Date.parse(startedAt)) ||
    !Number.isFinite(Date.parse(finishedAt)) ||
    new Date(startedAt).toISOString() !== startedAt ||
    new Date(finishedAt).toISOString() !== finishedAt
  )
    throw new TypeError("Invalid UTC run timestamps");
  if (!Number.isSafeInteger(durationMs) || durationMs < 0)
    throw new TypeError("Invalid run duration");
  if (outcome !== "SUCCEEDED" && outcome !== "FAILED")
    throw new TypeError("Invalid retention run outcome");
  if (
    outcome === "SUCCEEDED" &&
    (!Number.isSafeInteger(processed) ||
      processed < 0 ||
      processed > 300 ||
      failureStage !== null)
  )
    throw new TypeError("Invalid successful retention run");
  if (outcome === "FAILED" && (processed !== null || !STAGES.has(failureStage)))
    throw new TypeError("Invalid failed retention run");

  // Intentionally allowlist fields. Never accept an Error object, user ID,
  // school/case/source IDs, request data, SQL, secrets or arbitrary messages.
  return {
    event: "phase11_retention_run",
    schemaVersion: 1,
    runId,
    outcome,
    startedAt,
    finishedAt,
    durationMs,
    processed,
    failureStage,
    physicalDeletes: 0,
    backlogMeasured: false,
    alertingConfigured: false,
  };
}

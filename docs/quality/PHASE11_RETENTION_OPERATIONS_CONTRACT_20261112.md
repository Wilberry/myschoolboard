# Phase 11 retention operations and deployment contract

**Status: documented requirements; production scheduler and live operations
are not implemented or approved.** This contract does not select a cadence,
deployment system, production identity, or destructive disposition. Do not
invoke the disposable-only verification command against a shared or production
database.

## Verified local behavior

The retention service processes at most 100 due cases in each of its ordered
school-expiry, recovery-grant-expiry, and platform-expiry stages. Each
transition checks the expected case version and commits lifecycle state with
its immutable `TrashEvent` and `TrashEventOutbox` evidence in one transaction.
Version/not-found conflicts are deferred to a later run. A committed state
prevents duplicate transitions; a transaction failure rolls back the state and
outbox together. The focused lifecycle suite verifies exact 30/90-day
boundaries, bounded work, rerun idempotency, concurrency, rollback/retry,
holds, authorization revocation and `PURGE_BLOCKED`.

The existing local `npm run verify:phase11:retention` command is a
nonce-attested disposable-database verification path and requires a current
platform-operator session. It is not a production scheduler or production
operations entry point. At source
`e2925ee2f9b810fa2a3652e19451f7cb726faa98`, it emits one allowlisted,
schema-versioned JSON outcome record to stdout on success or stderr on
failure. The record includes an opaque run ID, timestamps, elapsed duration,
outcome, a bounded processed count only on confirmed success, a safe failure
stage, and `physicalDeletes: 0`; `backlogMeasured` and `alertingConfigured`
are explicitly false. It omits raw errors and user, school, case, SQL and
content data. This local command output is not durable operational audit
evidence or monitored production telemetry. Production invocation must remain
disabled until a separately reviewed deployment adapter and acceptance
evidence exist.

## Deployment decisions required before production scheduling

The responsible product and operations owners must approve and record:

- the deployment scheduler/service and its least-privilege application entry
  point;
- a cadence and bounded execution budget appropriate to the retention policy;
- named operational ownership, escalation, maintenance and holiday coverage;
- how the scheduler obtains a fresh authenticated platform-operator identity
  without impersonation, shared human credentials or a public cron endpoint;
- timeout, overlap/concurrency policy and a safe stop/disable mechanism;
- monitored service-level objectives for due-case backlog and successful run
  freshness; and
- an audited rollout/rollback procedure.

No values for these decisions are selected by this document. Do not add a
production cron route, bypass interactive authorization, use direct SQL
mutation, or schedule a destructive purge as a substitute.

## Monitoring and failure detection contract

Before enabling a scheduler, operations must be able to detect and alert on:

- absence or staleness of a successful run;
- run duration, processed count and the count/age of eligible due cases left
  after each bounded batch;
- repeated failures, transaction/outbox errors and retry backlog;
- repeated version conflicts or unexpectedly skipped cases;
- abnormal queue growth, a stalled oldest-due case, and concurrency/lease
  contention; and
- attempts to process held or protected cases.

Metrics and alerts must avoid pupil names, academic content, financial details,
credentials and raw source payloads. Operational logs should carry a
correlation/run identifier, counts, stage, outcome and safe failure category.
The current implementation has no verified production metrics, alerting,
missed-run detection or backlog dashboard; do not report these controls as
implemented. The locally emitted run record does not measure backlog, persist
run history, configure alerts, or establish scheduler freshness.

### Local backlog measurement — 1 December 2026

`npm run verify:phase11:backlog` emits a single schema-versioned aggregate
snapshot after disposable nonce attestation, session authentication and
current platform-role authorization. It has no tenant selector. The existing
platform operator scope is global; school owners and other tenant actors
receive no metrics. The measurement transaction is PostgreSQL READ ONLY
with a three-second statement limit. It returns no user, school, case or
source fields and writes no lifecycle state, events or outbox entries.

The measurement and worker share the same state/deadline predicates. One
database-clock snapshot includes deadlines at or before that instant.
A case eligible in two stages counts once, using the earlier deadline for
age. `PHASE11_BACKLOG_OVERDUE_SECONDS` sets the minimum age in whole
seconds (0–31,536,000, default 0). A case is overdue only when its deadline
is strictly older than that threshold. Held cases are counted separately;
the existing hold rule blocks restoration and leaves expiry eligibility
intact. Cases already in `PURGE_BLOCKED` are counted separately from due
work.

The indexed query reads at most 1,001 candidates per due stage and per
other count. Each count is exact through 1,000, with a truncation flag for
larger counts. The oldest due age remains exact in whole seconds when a
count is truncated, and is null when nothing is due. This snapshot is a
local diagnostic. Alert thresholds, durable storage, scheduling, operator
identity and production delivery remain governed by the deployment contract.

Verification on disposable PostgreSQL 17 from concurrency baseline
`916c91be5ac79b050fbccc60f9287449de400481` plus this observability change:
Prisma validation, generation, deployment, nonce preflight and synthetic
seed passed. Migration checksums matched 90/90. The lifecycle suite passed
17/17, including empty and mixed snapshots, exact due and overdue
boundaries, holds, a purge-blocked case, concurrent processing, denied
tenant actors, and unchanged case/event/outbox state. The default Node
guards passed 221/221 and the staged-runner/browser-process guards passed
7/7. Formatting, ESLint and TypeScript passed. No production scheduling or
alerting was exercised.

## Restart and retry

The future scheduler must treat each invocation as at-least-once. A process
restart may rerun the bounded worker: already committed transitions remain
complete, while failed transactions leave case state and outbox unchanged for
retry. Conflicting expected versions are not force-updated; they are deferred
and surfaced for the next run/monitoring cycle. Repeated failures must alert an
operator rather than trigger unbounded rapid retries.

The scheduler must prevent accidental overlapping work or rely on the
service's transaction/version concurrency controls with bounded overlap. It
must preserve immutable history and verify that the event and outbox committed
with each state transition. Never mark a case complete based on a process exit
alone if transaction outcome is unknown; inspect the authorized lifecycle
history before deciding whether a retry is needed.

### Local overlapping-run evidence — 1 December 2026

A disposable PostgreSQL 17 run on integration baseline `6f3081d` with
the updated lifecycle test held a synthetic due case row lock until
PostgreSQL reported two waiting retention invocations. After release, the
two invocations reported counts of 0 and 1. The case reached
`PURGE_BLOCKED` once, with one immutable event/outbox pair. Replay
processed zero cases, and the source lesson, revisions, and event history
were retained. The focused test passed 1/1 and the lifecycle suite passed
15/15 with 89/89 exact migration checksums. This exercises a bounded
overlap in the application service. Production scheduler overlap policy,
monitoring, identity, and restart acceptance remain open.

## Operator access and safe recovery

- Use a named, authenticated, currently authorized platform operator and the
  reviewed application operation only; require reauthorization for each
  invocation.
- Do not use shared passwords, service impersonation, school-owner elevation,
  direct database DML, manual event insertion, or unaudited state repair.
- Limit access to the minimum recovery metadata and record the operator,
  reason, run/correlation identifier, time, stage and outcome in protected
  operational audit evidence.
- On a failure or backlog alert, pause or disable the scheduler through its
  approved control, preserve logs and database evidence, inspect the case
  version/hold/history/outbox through authorized read-only surfaces, and
  retry only through the approved operation after the cause is understood.
- Escalate unresolved conflicts or suspected data corruption through the
  incident process. Any repair must be separately authorized, transactional,
  audited and non-destructive; this runbook grants no repair permission.
- Verify case state, legal hold, immutable history and outbox evidence after
  recovery. Confirm metrics recover and backlog declines before restoring
  normal scheduling.

## Protected history and notification boundaries

D-063 remains controlling: protected academic and audit history is
non-purgeable and remains `PURGE_BLOCKED`. Expiry is not authorization for
physical deletion. No `DELETE`, `TRUNCATE`, archive disposal or bypass is
authorized by this contract. Preserve holds and immutable lifecycle evidence.

D-064 also remains controlling: `TrashEventOutbox` notifications have no
approved recipient resolver. Keep them pending and do not infer recipients
from an event actor, subject or school role. This operations contract does not
enable external notifications or alter source-event retention.

## Acceptance status

Locally verified: bounded transactional worker behavior, 12/12 lifecycle
integration tests and 7/7 authenticated lifecycle browser workflows are
recorded in the [cumulative verification checkpoint](./PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md).
The local retention command's structured outcome and its privacy-safe failure
handling passed 14/14 focused Node tests at
`e2925ee2f9b810fa2a3652e19451f7cb726faa98`; the lifecycle suite passed 12/12
again at that source. The actual authenticated operator command was then
exercised at `98507e69e448ceb0905acfb88d3be96f60787973` in a separate process
against a fresh nonce-attested PostgreSQL 17 disposable database: mismatch,
anonymous and unauthorized-teacher attempts failed closed, the current
platform operator processed one due synthetic case to `PURGE_BLOCKED`, and a
replay processed zero additional cases. The source lesson and revisions,
immutable event and outbox evidence were retained. The focused test passed
1/1; the complete lifecycle file passed 13/13. Current-source cumulative local
gates and exact 89/89 migration checksums also passed; see the linked
cumulative checkpoint and [CLI evidence](./PHASE11_RETENTION_OPERATOR_CLI_E2E_CANDIDATE_20261113.md).

At `dd81156ba921aff4e5580520fdaa66099a8f7873`, a second focused disposable
database case forced a transactional `TrashEventOutbox` insert failure with a
unique synthetic trigger. The failed CLI invocation left the case at
`PLATFORM` version 2 and preserved the original event/outbox counts. After
removing only the test-owned trigger/function, a new authenticated process
reattested and retried: one transition to `PURGE_BLOCKED` and one matching
event/outbox were committed; a subsequent invocation processed zero. The
focused case passed 1/1, the complete lifecycle file 14/14, and current-source
cumulative gates passed with exact 89/89 checksums. This verifies application
transaction rollback and a fresh-process retry, not an operating-system crash
or deployment restart. See the [failure/retry evidence](./PHASE11_RETENTION_CLI_FAILURE_RETRY_CANDIDATE_20261114.md).

At worktree `integration/phase10-11-d064` based on `02ac6f5`, a test-only
disposable-database case passed **1/1**, and the lifecycle file passed
**15/15**. It sends SIGKILL to the authenticated CLI while its transaction is
blocked on a synthetic test lock, confirms no partial state/event/outbox is
visible, then accepts only a complete commit or rollback and verifies a fresh
authenticated invocation leaves exactly one transition and event/outbox pair.
The source lesson and revisions remain retained. Exact 89/89 migration
checksums, nonce attestation, Prisma generation/deployment, synthetic seed,
Prettier, ESLint and TypeScript passed. This is local uncertain-outcome
recovery evidence, not production scheduling or service-restart evidence.

Not verified or approved: production scheduler/deployment, cadence, named
operational ownership, durable production metrics/alerts/backlog detection,
production restart/recovery exercise, and any production operator path. Local
stdout/stderr is not durable operational evidence. The disposable
operator tests do not authorize or substantiate a production schedule.
DEL-REQ-001 therefore remains **PARTIAL** at phase level.

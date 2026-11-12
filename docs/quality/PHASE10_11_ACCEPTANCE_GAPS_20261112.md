# Phase 10–11 acceptance gap reconciliation — 12 November 2026

## Verified integrated baseline

- Branch: `integration/phase10-11-d064`.
- Cumulative evidence: `PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md`.
- 89 fresh migrations and exact checksums passed.
- 527 Vitest tests and 207 Node guards passed.
- Production build, formatting, lint, typecheck and dependency audit passed.
- Fresh authenticated browser: Phase 10 notices 12/12; Phase 11 lifecycle 7/7.
- Source commits and known limitations remain in the cumulative evidence.
- No production, shared database, GitHub Actions, push or merge.

## Historical evidence qualification

Nine Phase 10 browser reports contain 46 passing entries representing
31 distinct exact check names. Fifteen entries overlap across reports.

Several historical reports omit a source commit; two record dirty source
worktrees. Historical passes are supporting evidence, not proof that
every scenario was rerun against the latest integrated commit.

The historical Phase 11 outbox browser report has seven passing checks,
but the later fresh integrated Phase 11 run provides stronger evidence.

## Requirement acceptance matrix

| Requirement             | Evidence                                                               | Remaining gate                                                                          | Status            |
| ----------------------- | ---------------------------------------------------------------------- | --------------------------------------------------------------------------------------- | ----------------- |
| COM-REQ-001 / P10-01–02 | Fresh 12-case notice/inbox browser run                                 | BFCache and final traceability reconciliation                                           | Partial           |
| COM-REQ-001 / P10-03    | Historical 6-case class browser run                                    | Integrated source/provenance reconciliation                                             | Partial           |
| LIB-REQ-001 / P10-04–05 | Historical 7-case library browser run                                  | Current asset/rights revocation and integrated coverage                                 | Partial           |
| LIB-REQ-001 / P10-06    | Historical learning browser and SQL tests                              | Terminal identity/enrollment revocation and approved-asset intersection                 | Partial           |
| AUD-REQ-001 / P10-07    | Historical academic, family, audit, finance and security evidence      | Attendance/result-sheet workflows and complete supported-source inventory               | Partial           |
| P10-08                  | Fresh database, regression, build, audit and selected browser checks   | Final cumulative requirements acceptance and uncovered browser cases                    | Partial           |
| DEL-REQ-001             | Fresh 7-case lifecycle browser run and SQL concurrency/retention tests | Retention operations, policy disposition and final module traceability                  | Partial           |
| D-063                   | Protected history and PURGE_BLOCKED controls                           | No physical purge without separate authorization                                        | Enforced boundary |
| D-064                   | Source capture without invented recipients                             | Explicit source-specific recipient, revocation, inactive-school and retention contracts | Policy-blocked    |

## Priority engineering work

1. Add focused authenticated attendance and result-sheet notification coverage.
2. Add learning-resource identity/enrollment revocation and rights-intersection browser coverage.
3. Test genuine persisted BFCache restoration where reproducible; otherwise retain the explicit limitation.
4. Reconcile Phase 11 30/90-day operational retention and PURGE_BLOCKED behavior without deleting protected academic history.
5. Keep unsupported D-064 recipients and delivery adapters disabled.

## Release restrictions

Phases 10 and 11 remain PARTIAL. PRs #111 and #112 remain draft.
Do not infer notification audiences, authorize protected-history purging,
trigger GitHub Actions, or merge into main based on this reconciliation.

# Phase 10–11 acceptance gap reconciliation — 12 November 2026

## Verified integrated baseline

- Branch: `integration/phase10-11-d064`.
- Cumulative evidence: `PHASE10_11_CUMULATIVE_VERIFICATION_20261112.md`.
- 89 fresh migrations and exact checksums passed.
- Earlier cumulative checkpoint: 527 Vitest tests and 207 Node guards passed;
  formatting, lint, typecheck, production build and dependency audit also
  passed at their recorded source. They were not rerun at the current HEAD.
- The fresh current notice run separately passed its production build and
  15-test notice integration suite; exact scope is recorded below.
- Fresh authenticated browser: Phase 10 notices 12/12 at
  `87b7c9df2d2a74a124bd74ac40dd5e9b5f38c4ce`, attendance 4/4,
  result-sheet notifications 6/6, learning assignments 8/8; current integrated
  Phase 11 lifecycle 7/7 with its database suite at 12/12.
- The notice workflow rechecked and denied withdrawn content on history return;
  genuine BFCache persistence was not exercised because Chromium excluded the
  private `no-store` response.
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

| Requirement             | Evidence                                                                                                                                                                                        | Remaining gate                                                                                                                                    | Status            |
| ----------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- | ----------------- |
| COM-REQ-001 / P10-01–02 | Fresh notice/inbox browser 12/12 at `87b7c9df2d2a74a124bd74ac40dd5e9b5f38c4ce`; 15/15 notice integration tests; 89 exact migrations; axe; withdrawal/history-return denial                      | Genuine persisted BFCache remains unexercised under private `no-store`; final traceability reconciliation                                         | Partial           |
| COM-REQ-001 / P10-03    | Historical 6-case class browser run                                                                                                                                                             | Integrated source/provenance reconciliation                                                                                                       | Partial           |
| LIB-REQ-001 / P10-04–05 | Historical 7-case library browser run                                                                                                                                                           | Current asset/rights revocation and integrated coverage                                                                                           | Partial           |
| LIB-REQ-001 / P10-06    | Current learning browser 8/8 at `64c7333376c0960a50f1a66c73f9d443a7227f86`, including terminal identity and enrollment revocation plus approved-asset audience intersection                     | Broader source coverage and full P10-08 cumulative requirements acceptance                                                                        | Partial           |
| AUD-REQ-001 / P10-07    | Existing academic, family, audit, finance and security evidence; fresh attendance 4/4 and result-sheet 6/6 browser slices                                                                       | Complete supported-source inventory and authorized coverage of other applicable sources                                                           | Partial           |
| P10-08                  | Fresh database, regression, build, audit and selected browser checks                                                                                                                            | Final cumulative requirements acceptance and uncovered browser cases                                                                              | Partial           |
| DEL-REQ-001             | Current integrated source `839744e55df1c381de9821e7302eb16ab5cd8ed1`: lifecycle integration 12/12, authenticated browser 7/7, exact 89 migration checksums, 30/90-day and `PURGE_BLOCKED` tests | Supported source is never-submitted lesson drafts; no generic additional-source adapter or production schedule was verified; preserve D-063/D-064 | Partial           |
| D-063                   | Protected history and PURGE_BLOCKED controls                                                                                                                                                    | No physical purge without separate authorization                                                                                                  | Enforced boundary |
| D-064                   | Source capture without invented recipients                                                                                                                                                      | Explicit source-specific recipient, revocation, inactive-school and retention contracts                                                           | Policy-blocked    |

## Priority engineering work

1. Complete remaining cumulative P10-08/privacy coverage; Chromium excluded the private `no-store` page from BFCache, so persisted restoration remains unexercised without weakening privacy. Learning enrollment revocation and approved-asset rights intersection now pass.
2. Keep Phase 11 expiry processing on the documented, tested source scope; separately specify/verify production scheduling and any additional source adapters before claiming full DEL-REQ-001.
3. Keep unsupported D-064 recipients and delivery adapters disabled; never physically purge D-063 protected history.

## Release restrictions

Phases 10 and 11 remain PARTIAL. PRs #111 and #112 remain draft.
Do not infer notification audiences, authorize protected-history purging,
trigger GitHub Actions, or merge into main based on this reconciliation.

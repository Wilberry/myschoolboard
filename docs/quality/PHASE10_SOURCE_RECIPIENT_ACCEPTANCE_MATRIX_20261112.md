# Phase 10 source-event and recipient-contract acceptance matrix

**Status:** implementation and evidence reconciliation; P10-07/P10-08 remain
partial. This matrix records source contracts from the registered adapters and
current authorization predicates. It does not approve any new audience.

## Enabled school source adapters

The module worker enables only the listed source types behind their existing
feature flags. For every row, a source event is bound to the exact school and
source ID; a recipient is considered only when the current source-owned
predicate allows that user. Unknown source types are left pending. The inbox
projection contains generic text and a locally constructed link, not source
payloads, marks, financial references, credentials, or asset bytes.
The browser column records authenticated workflow/privacy evidence; a browser
authorization workflow is not by itself proof of notification delivery unless
the row explicitly says it exercised the inbox. Source-adapter delivery
predicates and retries have separate focused integration evidence.
No `app/`, `src/` or `prisma/` files changed between the class/catalog browser
source `e599b2d512dbd805e01ae6df73d6348bffa7360e` and the earlier family run
source `001657098ff086f5fc9406f6f8c296804668889f`; those runtime slices remain
applicable, although their browser suites were not rerun here. The later
teacher-assignment browser source `29f9b8dd9fda46b549b6e03dac8ac935961927b4`
adds only a test fixture, browser/runner harness and package command; it does
not change application runtime, migrations, Prisma schema or dependencies.
Its exact source-specific browser evidence is current, but it does not make
the earlier runs a current cumulative suite.
At source `64eb68ea662b4f096328f3205b2db65000b68e25`, the guarded learning
browser passed 9/9 and the full local cumulative gates passed. Between the
PaymentVerificationDecision browser source
`86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534` and `64eb68e`, only the learning
browser harness and learning integration test changed; financial notification
runtime, schema and migrations did not change, so the payment browser evidence
remains applicable.
The later source `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be` adds the
LearningSubmissionRevision integration/browser assertions only; its selected
database tests passed 3/3 and its guarded learning browser passed 10/10. The
application runtime, SQL, migrations and recipient predicate remain unchanged
from the tested 64eb source; the full Vitest suite was not rerun at 6c8a6e.

| Source event                         | Current recipient contract                                                                                                                                                           | Current-source evidence and remaining browser evidence                                                                                                                                                                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `AttendanceEvent`                    | Current section reviewer for a submitted register; on approval/return, the current active Form Teacher and exact submitting teacher under the current session/register state.        | Authenticated attendance browser 4/4 at `adfee0ec19dc7791c6f2e965ad28e68408574f17`; it covers Form Teacher delivery, isolation, inbox/read/deep link, responsive accessibility and sign-out.                                                                                                                                                                                                                                                                                                                                                 |
| `AttendanceCorrectionRequest`        | Current authorized section reviewer only while the request is still pending and its register/session remains eligible.                                                               | Authenticated attendance-correction browser 5/5 at `a831f455946d53dd7382e283f60fe614b392d538` verifies exact current section reviewer delivery, support/wrong-section/foreign denial, generic payload privacy, persisted read, and authorized review deep link while the request remains pending.                                                                                                                                                                                                                                            |
| `AttendanceCorrectionDecision`       | Exact active requester of the correction, with the current Form Teacher/session predicate.                                                                                           | Same browser 5/5 verifies the exact active requester receives the approved decision notification, no reviewer/old/revoked/foreign recipient sees it, and the requester's read/deep link opens the authorized correction page.                                                                                                                                                                                                                                                                                                                |
| `LessonNoteEvent`                    | Exact currently assigned teacher for their submitted note/review outcome, or current section reviewer for a pending submission; only the current note revision/status.               | Authenticated lesson browser 3/3 at `1c31189da76fead5261dfaa394e9d7f16a841588` verifies teacher submission, reviewer isolation, parent/foreign denial, and current pupil release delivery; attendance corrections remain separate.                                                                                                                                                                                                                                                                                                           |
| `LessonReleaseEvent`                 | Currently linked and enrolled pupil for the current approved, released note, exact active teacher assignment, session, and non-withdrawn revision.                                   | Same authenticated lesson browser 3/3 at `1c31189da76fead5261dfaa394e9d7f16a841588` verifies current pupil delivery, read/deep link and withdrawal suppression without duplicate redelivery.                                                                                                                                                                                                                                                                                                                                                 |
| `ResultSheetEvidence`                | Current section reviewer for the exact class/session/term/subject and active teacher assignment; no self-notification to the submitting teacher.                                     | Authenticated result-sheet browser 6/6 at `5a23445b8089e043807fd61b234052f2f0ab1683`; reviewer delivery/suppression, teacher review notice, revocation and privacy were covered at that source.                                                                                                                                                                                                                                                                                                                                              |
| `ResultSheetReview`                  | Exact active teacher who prepared the reviewed evidence, subject to the source's current review/evidence state.                                                                      | Same result-sheet browser 6/6 at `5a23445b8089e043807fd61b234052f2f0ab1683`; no evidence that later code changes were re-run in that browser suite.                                                                                                                                                                                                                                                                                                                                                                                          |
| `LearningAssignmentEvent`            | Current class/session/subject-authorized teacher/reviewer for current pending work; explicitly linked and enrolled pupils for a current released assignment.                         | Current authenticated learning browser 9/9 at `64eb68ea662b4f096328f3205b2db65000b68e25` verifies assignment access for two enrolled pupils, approved-asset rights intersection and immediate enrollment revocation. It does not claim whole-phase acceptance.                                                                                                                                                                                                                                                                               |
| `LearningSubmissionRevision`         | Exact current task author for the pupil's latest unrevised submission while that pupil's account link and enrollment remain current.                                                 | Guarded learning browser 10/10 at `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`; new `P10-TASK-BR-10` verifies exact teacher delivery, exclusions, generic/no-store inbox, read state, authorized deep link, deduplication, responsive axe checks and suppression after review. Focused integration selection passed 3/3 with 22 unrelated tests filtered.                                                                                                                                                                                      |
| `LearningSubmissionReview`           | Exact student account linked to the reviewed submission, while the exact pupil/enrollment and latest-submission predicates remain current.                                           | Guarded authenticated learning browser 9/9 at `64eb68ea662b4f096328f3205b2db65000b68e25`; its review-notification scenario verifies positive enrollment/account-link baseline, independent teacher review, exact linked-student delivery, generic content, read state, authorized deep link, peer/guardian/foreign exclusion, current-enrollment suppression and sign-out. Focused fixture/integration selection passed 2/2; all 89 migration checksums passed and the runner exited 0 after cleanup.                                        |
| `LibraryCatalogRelease`              | Users authorized by the current catalog release scope; withdrawal or loss of scope removes current metadata visibility.                                                              | Authenticated catalog browser 7/7 at `e599b2d512dbd805e01ae6df73d6348bffa7360e`, including catalog withdrawal and foreign/unrelated staff denial.                                                                                                                                                                                                                                                                                                                                                                                            |
| `LearningAssetRelease`               | Users authorized by the exact current catalog release and independently attested asset-rights release; only the explicitly released resource is available.                           | Authenticated catalog browser 7/7 at `e599b2d512dbd805e01ae6df73d6348bffa7360e`, including clean inspection, rights approval, download privacy, withdrawal and scoped denial.                                                                                                                                                                                                                                                                                                                                                                |
| `ReportPublication`                  | Active student/guardian accounts with a current verified relationship to a student represented in the current publication; student access is excluded for `PARENT_FIRST` visibility. | Authenticated family browser 3/3 at `001657098ff086f5fc9406f6f8c296804668889f` verifies parent-first guardian delivery/read/deep link, explicit acknowledgment and pupil-only unlock. Cross-school and relationship-revocation predicates also passed in the selected report integration chain (5/5); the browser did not itself revoke the relationship.                                                                                                                                                                                    |
| `ReportGuardianAcknowledgment`       | Current school owner or the exact student and still-authorized guardian link associated with that acknowledgment and publication visibility.                                         | Same family browser 3/3; explicit acknowledgment unlocks only the linked pupil. The selected report integration chain covers current relationship authorization/revocation; no standalone browser revocation mutation was performed.                                                                                                                                                                                                                                                                                                         |
| `FeeAccountRelease`                  | Current users authorized by the exact published fee-account release; superseded releases are not current.                                                                            | Same family browser 3/3 verifies guardian-only publication, receipt/deep link, student/unrelated denial, and withdrawal suppression.                                                                                                                                                                                                                                                                                                                                                                                                         |
| `FeeReceipt`                         | Current users authorized to read the exact fee account to which the receipt belongs.                                                                                                 | Same family browser 3/3 verifies guardian-only receipt visibility and current access suppression after withdrawal.                                                                                                                                                                                                                                                                                                                                                                                                                           |
| `PaymentEvidence`                    | Current school owner/reviewer, only for an active school-admin submission that is still awaiting a verification decision; never the submitter.                                       | Same family browser 3/3 covers pending evidence, independent current-owner review, and no student/guardian pending-evidence notification.                                                                                                                                                                                                                                                                                                                                                                                                    |
| `PaymentVerificationDecision`        | Exact active school-admin submitter of the evidence after a decision, while the school remains active.                                                                               | Guarded family browser 4/4 at `86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`, including the separate post-decision notification scenario; source-specific finance integration passed 1/1. It verifies independent owner rejection, exact active submitter delivery, pending-notice suppression, exclusion of other accounts, generic payload without bank reference/evidence identifiers/amount/reason, persisted read, authorized finance deep link, responsive axe checks, history and sign-out. No bank settlement or live provider was used. |
| `TeacherClassSubjectAssignmentEvent` | Current school owner and exact active target teacher for the recorded assignment event; no membership-wide or ScopeGrant audience.                                                   | Authenticated assignment browser passed 6/6 at `29f9b8dd9fda46b549b6e03dac8ac935961927b4`; the current source integration test passed 1/1 on the same source. The fresh runner verified all 89 migration checksums, owner/target-only delivery, idempotency, replacement isolation, generic history, read state, owner-only audit, accessibility and sign-out.                                                                                                                                                                               |

### Separate typed channels

| Channel/event                     | Recipient contract                                                                                                                       | Evidence status                                                                                                                                                                                                                                                                                                                                                                                                   |
| --------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Official school notice            | Exact notice publication visibility and current notice authorization; withdrawal suppresses disclosure without rewriting history.        | Authenticated browser 12/12 at `87b7c9df2d2a74a124bd74ac40dd5e9b5f38c4ce`; separate channel and outbox.                                                                                                                                                                                                                                                                                                           |
| Class announcement                | Current class-only audience and exact author/reviewer workflow; withdrawal removes content and inbox disclosure.                         | Current authenticated browser 6/6 at `e599b2d512dbd805e01ae6df73d6348bffa7360e`.                                                                                                                                                                                                                                                                                                                                  |
| Account credential/security event | Current authenticated account subject only, through the separate account-security channel; no password or credential payload is exposed. | Auth/security integration 9/9 at `39e07c670f6f03c081cdc7efe5e8716c452edbec`; authenticated account/platform browser 5/5 at `f4b9e5d0af2cff842f09cbc623edf9f4a800a449` verifies current authentication/failure and actual password-change notification delivery, read state, deep links, worker authorization, revocation and privacy. Permission-audit browser evidence and cumulative P10-08 remain outstanding. |

## Evidence freshness and provenance reconciliation

The following comparisons use the cited evidence commit as the base and
`e599b2d512dbd805e01ae6df73d6348bffa7360e` as the integrated code source:

- The notice authorization/runtime files did not change after `87b7c9d`.
  `scripts/verify-phase10-browser.mjs` changed only its Chrome process-group
  and profile cleanup/result-writing path; the 12 scenario assertions did not
  change. The notice evidence remains valid for those recorded scenarios, but
  the revised teardown itself was not rerun by the class/library runner.
- The attendance runtime/CSS paths did not change after `adfee0e`; the
  4-scenario browser evidence remains applicable to the current behavior.
- The results and notification runtime/browser paths did not change after
  `5a23445`; the 6-scenario result-sheet evidence remains applicable to the
  current behavior.
- The learning authorization/runtime paths did not change after `4780836`.
  The later `catalog.integration.test.ts` change only fixes exact temporary
  asset-directory cleanup. The 8-scenario learning authorization result
  remains applicable to that behavior; the new 7-scenario catalog browser run
  at `e599b2d` separately verifies current catalog/asset behavior.
- Phase 11 lifecycle code and `verify-phase11-browser.mjs` did not change
  after `839744e`; its 12/12 database and 7/7 browser evidence remains
  applicable to the current lifecycle implementation.
- The account-security browser harness was made locally nonce-attested and
  passed 5/5 at exact source `f4b9e5d`; it exercises actual account/platform
  and password-change notification delivery, deduplication, and revocation.
  Membership/scope permission outboxes remain pending under D-064 and are not
  treated as deliverable browser notifications.
- The lesson-notification browser harness passed 3/3 at exact source
  `1c31189`; its local runner uses a fresh nonce-attested database and confirms
  lesson reviewer/current-pupil delivery and withdrawal suppression. It does
  not cover attendance corrections or other academic source events.
- Family/report/finance and academic browser artifacts do not all
  preserve their exact original source SHA or a clean-worktree attestation.
  Their application runtime paths show no later change from the recorded
  cumulative code base, while family and academic browser scripts received
  cleanup-only changes (assertions unchanged). Because the
  original per-run SHA/provenance is missing or dirty, treat those runs as
  supporting history, not standalone current-source browser acceptance.

## Pinned-source results — 1 December 2026

These are scoped to `80049a1a94792c1c5030a7718af84a1fc8d6c916` with
headed Chromium 156 and nonce-attested disposable databases. The
checked-in browser assertions were unchanged. These direct suite results
supplement the historical wrapper evidence. The required system Google
Chrome executable was unavailable for the guarded wrappers and the
Chrome-only leaf suites.

| Source or channel                                                                                                                                                  | Current-source result and remaining gap                                                                                                                                                                                                                                                                                                       |
| ------------------------------------------------------------------------------------------------------------------------------------------------------------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `LearningAssignmentEvent`, `LearningSubmissionRevision`, `LearningSubmissionReview`                                                                                | Learning 10/10 and fixture/recipient integration 3/3. Confirms current enrollment and asset-rights intersection, exact submission notice recipients, privacy and suppression.                                                                                                                                                                 |
| `LibraryCatalogRelease`, `LearningAssetRelease`                                                                                                                    | Library 7/7, including private download, authorized rights, and withdrawal. This is workflow and access evidence. Dedicated browser delivery evidence remains open.                                                                                                                                                                           |
| `LessonNoteEvent`, `LessonReleaseEvent`                                                                                                                            | Academic 3/3, including current pupil notification, source-authorized read/deep link, and withdrawal without duplicate redelivery.                                                                                                                                                                                                            |
| `ReportPublication`, `ReportGuardianAcknowledgment`, `FeeAccountRelease`, `FeeReceipt`, `PaymentEvidence`, `PaymentVerificationDecision`                           | Family browser assertions 4/4 and exact payment-decision integration 1/1. The first browser process failed cleanup after all assertions. The rerun's browser command and result validation passed; its scratch orchestration returned nonzero. Guardian relationship revocation after acknowledgment still lacks standalone browser evidence. |
| Account security                                                                                                                                                   | Security 5/5, including current role revocation, sign-out, exact account delivery, and authenticated CLI evidence.                                                                                                                                                                                                                            |
| Official school notices                                                                                                                                            | 9/12 checks passed before withdrawal/history timed out. The API denial and inbox suppression assertions preceded the failed history check. Persisted BFCache, later revocation, and cross-tab sign-out remain open for this run.                                                                                                              |
| Class announcements                                                                                                                                                | 3/6 checks passed, including class-only notification and deep link. The Back-navigation revalidation wait timed out.                                                                                                                                                                                                                          |
| `AttendanceEvent`, `AttendanceCorrectionRequest`, `AttendanceCorrectionDecision`, `ResultSheetEvidence`, `ResultSheetReview`, `TeacherClassSubjectAssignmentEvent` | Full current-source Vitest passed. The relevant authenticated browser reruns remain open because the guarded scripts require installed Google Chrome. The earlier browser runs retain their original source scope.                                                                                                                            |

Unsupported recipient contracts and delivery paths remain pending under
D-064. Phase 10 remains PARTIAL.

## Phase 10 integration stabilization — 1 December 2026

The clean, pinned integration source was
`7d8b06a7086b936f981ed563392be60d5d53872a`. The lockfile was updated in
place. Next.js and its ESLint config are 16.4.6, cross-spawn is 7.1.2,
and the Effect 3.22.1 override is scoped to @prisma/config. Prisma
remains 7.10.1. Clean install and the complete installed-tree audit
passed with zero findings. The staged local runner passed 90/90 exact
migration checksums, 221 Node guards, 535 Vitest tests with one skip,
Prettier, ESLint, TypeScript and the production build.

Authenticated results on that single local production build used genuine
Google Chrome 158, fresh loopback-only PostgreSQL 17 tmpfs containers,
read-only nonce attestation and the repository browser assertions.
Workspace-local scratch orchestration provided the Chrome installation,
private display and process reaping. The guarded shell wrappers require 5 GB of free space, which the
workspace lacked. The direct suites ran their browser-process checks.
Wrapper-level verification remains open.

| Source or channel                                  | Current result                                                                                                                                                                                                                                                                             |
| -------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Official school notice                             | 12/12. The earlier withdrawal/history timeout cleared after the browser test foregrounded the recipient tab before history navigation. Chrome reported that private `no-store` prevented persisted BFCache restoration.                                                                    |
| Class announcement                                 | 6/6. The same foreground setup resolved the prior Back-navigation timeout. Exact class audience, inbox and withdrawal checks passed.                                                                                                                                                       |
| Learning assignment and submission revision/review | 10/10, with 3/3 focused fixture/recipient integration.                                                                                                                                                                                                                                     |
| Report and financial sources                       | Family 4/4 with clean exit and PaymentVerificationDecision focused recipient integration 1/1. Terminal guardian relationship revocation is covered at the database/API level. A standalone browser assertion for revocation after acknowledgment remains open.                             |
| Account security                                   | 5/5, including direct account delivery, current role revocation, sign-out and authenticated CLI evidence.                                                                                                                                                                                  |
| Attendance and corrections                         | 5/5, including the current Form Teacher, exact correction reviewer/requester, wrong-role and cross-school denial, private content and deep links. An earlier run passed all five assertions before rejecting the scratch report path. The rerun used the required path and exited cleanly. |
| Lesson note and release                            | Academic 3/3, including exact current delivery, read/deep link and withdrawal suppression.                                                                                                                                                                                                 |
| Library catalog and asset releases                 | 7/7 on rerun with a private writable Chrome download directory. The initial combined run stalled during native download. Current authorized access, guardian and cross-school byte denials, and asset/catalog withdrawal passed. Dedicated catalog/asset inbox delivery remains open.      |
| Result-sheet evidence and review                   | 4/6. Exact reviewer and teacher delivery, cross-school isolation, suppression and current reviewer-scope revocation passed. The evidence workspace overflowed at 375px. Sign-out was not run after that assertion failed.                                                                  |
| Teacher assignment                                 | 4/6 plus 1/1 focused source integration. Capture, exact delivery, deduplication, isolation and revocation/replacement passed. The teacher deep-link landing page did not expose a visible main region before timeout. The final signed-out check did not run.                              |

The two history fixes are confined to the test harnesses. They retain
the application focus guard, existing timeouts, private no-store headers,
and authorization assertions. Earlier family execution failed to reap
Chromium processes. Chrome with scratch process reaping passed the browser
assertions and outer orchestration on the pinned candidate.
Phase 10, Phase 11 and DEL-REQ-001 remain PARTIAL. D-064 audiences and
unsupported delivery paths remain pending.

## Phase 10 authenticated remediation — 1 December 2026

The first clean candidate, `04cc4e15de3dc5fd64785a7d736b6b47d15f3eee`,
passed the new Chrome checks for result-sheet evidence (6/6), library
(7/7) and family (4/4 in each of two independently bootstrapped runs).
The assignment source integration passed 1/1. Its browser run passed
4/6, then timed out at the school overview for the former assignment
recipient. The assignment alert points to the school overview, but
the overview's academic authorization requires an exact class and
subject for a teacher. The sign-out scenario was unexecuted in that run.

- Result evidence now wraps long identifiers and constrains form controls
  to the evidence panel. The existing 375px, accessibility, reviewer
  revocation and post-sign-out assertions ran.
- The library suite proves distinct catalog and asset delivery to the
  eligible pupil using the authenticated notification API. It verifies
  deduplication on another worker drain, generic payloads and private
  no-store responses, guardian and cross-tenant denial, asset-only
  suppression, stale interaction denial and catalog withdrawal.
- The family suite runs the original publication withdrawal scenario by
  default. A separate fresh run sets
  `PHASE10_FAMILY_REPORT_END_STATE=guardian-revocation`. It verifies an
  acknowledgment delivered to the linked pupil, denies an unauthorized
  revoke, revokes the exact guardian link as a school admin, and checks
  that the former guardian's existing session loses report and inbox
  access while the pupil loses the acknowledgment notification, report and
  ability to act on the stale delivery.
- `0278ad98e5365a6854692f761b3406b1ef827cb3` adds a minimal teacher
  landing view at the existing destination. It requires an active teacher
  membership in the active school and the existing notification feature
  flags. The view exposes the user's school name and navigation, with
  private no-store HTML and segment responses. Academic authorization and
  the existing school details and assignment APIs keep their current
  checks.

On clean `0278ad98e5365a6854692f761b3406b1ef827cb3`, Prisma
validation, client generation, migration deployment and 90/90 checksums
passed. `npm run format:check`, `npm run lint`, `npm run typecheck`,
`npm run verify:local:guards` (221/221), `npm run build` and
`npm audit --json` (zero findings at every severity) passed. The staged
Vitest command `vitest run --no-file-parallelism --maxWorkers=1` passed
535 tests with one skipped across 59 files.

All following focused suites used the same local production build of that
commit, with fresh synthetic fixtures for each suite.

| Authenticated Chrome suite         | Result                                                                                                                                                                                                                                                             |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Notices                            | 12/12. Chrome reported that private no-store prevented persisted BFCache restoration.                                                                                                                                                                              |
| Class announcements                | 6/6. The corrected combined run also passed class 6/6 and library 7/7.                                                                                                                                                                                             |
| Library catalog and asset delivery | 7/7.                                                                                                                                                                                                                                                               |
| Learning assignment and submission | 10/10, plus 3/3 focused fixture/recipient integration.                                                                                                                                                                                                             |
| Academic lesson notifications      | 3/3.                                                                                                                                                                                                                                                               |
| Teacher assignment notifications   | 6/6, plus 1/1 notification-source integration. The teacher deep link renders the school heading, cross-tenant/ineligible actors see no protected content, the school details and assignment APIs still deny teacher access, and the final signed-out check passes. |
| Result sheet evidence and review   | 6/6, including 375px and signed-out denial.                                                                                                                                                                                                                        |
| Family report and finance          | 4/4 with publication withdrawal and 4/4 on a separate guardian revocation run. The exact payment-decision integration passed 1/1 in both runs.                                                                                                                     |
| Account security                   | 5/5.                                                                                                                                                                                                                                                               |
| Attendance and corrections         | 5/5.                                                                                                                                                                                                                                                               |

The earlier cumulative invocation was interrupted because edits were
still being committed. Its results are excluded from this pinned run.
The first combined class/library scratch run passed class 6/6 and failed
its library step with HTTP 404 because that scratch launcher omitted the
module-inbox feature flag. The checked-in combined launcher includes it.

Chrome ran headed on disposable PostgreSQL 17 with a checked nonce and
90 exact applied migration checksums. The direct browser suites kept their
browser-process checks. The learning-family shell wrapper's 5 GB workspace
preflight remains unmet. The prior BFCache result remains unverified for
persisted restoration, and D-064 pending audiences remain outside the
current delivery contract. Phase 10, Phase 11 and DEL-REQ-001 remain PARTIAL.

## Official local gate — 2 December 2026

The clean checkout was `85a0da36511b472950145736efb9261bc3647323`.
Its application, tests and dependency files match the previous tested
candidate `0278ad98e5365a6854692f761b3406b1ef827cb3`. The remaining diff
at the checkpoint consists of acceptance documentation.

- `npm run verify:phase9:local` ran against a nonce-attested disposable
  PostgreSQL 17 database. Clean installation, Prisma generation, fresh
  migration deployment and 90/90 checksums, seed, formatting, lint,
  TypeScript, 221/221 guards, Vitest (535 passed, one skipped across 59
  files) and the production build passed. The official gate exited 1 at
  `npm audit --audit-level=high`.
- The existing development-tooling override resolves `minimatch` 11.0.3
  through ESLint and the Next.js ESLint configuration. The audit reported
  GHSA-cf2h-pxjq-68xw (high), GHSA-c859-jr93-m5j4 (moderate) and
  GHSA-hqmv-qgp3-jx75 (moderate). The separate JSON audit reported 18 high
  package entries including dependency-chain effects. All three reported
  ranges exclude 11.0.8 and later.
- A separate scratch copy verified the existing override updated to
  `minimatch` 11.0.10, with `@isaacs/nonrecursive-glob-match` 1.1.0 as
  the only other lockfile package change. Clean `npm ci`, installed-tree
  `npm audit --json` (zero findings), lint and Prettier passed.
  This candidate requires Node 20 or Node 22 and later, which includes
  the repository's configured Node 22. It remains outside the integration
  manifest and lockfile and awaits the full gate on a remediation candidate.
- The checked-in account-security and result-sheet shell wrappers passed
  5/5 and 6/6 respectively with genuine headed Google Chrome 158.0.8127.88.
  The first launch lacked the workspace PostgreSQL client on PATH. The
  passes are from the corrected environment. The wrappers each created
  and removed their own disposable PostgreSQL 17 database and built locally.
- `bash scripts/verify-phase10-learning-browser.sh learning` exited 2
  at its free-space preflight before creating a database. The workspace
  was below the 5,000,000 KiB requirement. The directly verified suites in
  the earlier checkpoint remain separate evidence.
- The checked-in combined class/library wrapper exited 1 on two
  independent runs after 3/6 class checks. Back revalidation passed,
  then Forward displayed “This page couldn’t load” and the current
  record assertion timed out. The library step was unexecuted. The
  earlier direct class/library pass remains separate evidence. The
  cause of the Forward error is still open.

Persisted BFCache remains unverified. D-064 still controls pending
audiences. P10-07, P10-08, Phase 10, Phase 11 and DEL-REQ-001 remain PARTIAL.

## Wilson official verification — 2 December 2026

The clean published source was `beefcc413eaec957338fb7fefd11c63bd17c59c6`.
Wilson used Ubuntu 24.04.5 LTS, Node 22.23.2, npm 11.19.1, Docker Engine
29.10.1, Compose 5.8.1, PostgreSQL 17 with psql 17.12, and headed Chrome
158.0.8127.107 under Xvfb. The checkout retained more than 120 million KiB
available, above the 5,000,000 KiB guard.

`npm run verify:phase9:local` passed after Prisma validation, fresh deployment,
and nonce attestation. The Compose PostgreSQL 17 service was confirmed to
belong to the test project, use tmpfs with no persistent data volume, and
publish only `127.0.0.1:5434`. The official run passed all 90 migration
checksums, clean install, Prisma generation, synthetic seed, formatting, lint,
TypeScript, 221 regression guards, 535 Vitest tests, and the production build.
The installed-tree audit reported zero findings. One Vitest fixture was
intentionally skipped. The official teacher-assignment wrapper separately
ran that nonce-attested fixture and its browser checks. An earlier bootstrap
stopped with Prisma P3005 after the marker was inserted before migration.
The passing run migrated a new, empty container before inserting its marker.

| Official authenticated browser slice | Result on Wilson                                                                                                                 |
| ------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| Class and library                    | 6/6 and 7/7 on both the initial and diagnostic wrapper runs.                                                                     |
| Learning and academic lessons        | 10/10 and 3/3.                                                                                                                   |
| Family and guardian revocation       | 4/4 in each independent run.                                                                                                     |
| Attendance and corrections           | 5/5.                                                                                                                             |
| Teacher assignment                   | 6/6, with the separate fixture and focused source integration passing.                                                           |
| Result sheet                         | 6/6.                                                                                                                             |
| Account security                     | 5/5.                                                                                                                             |
| Notices                              | 12/12. History reauthorization passed. Chrome reported private no-store as a reason for declining persisted BFCache restoration. |

Each official wrapper rebuilt the same source and used fresh synthetic fixtures.
ANSI-colored Vitest totals initially caused some learning-wrapper slices to
stop before the browser even though their fixture assertions passed. Their
plain-output reruns retained the same guards. Account-security first stopped
for missing `pdftotext`. The passing rerun used the Ubuntu Poppler package
in a user-owned directory on Wilson. The first notices process ended after
seven passing checks and the owned disposable database was removed after
verifying its labels. A standalone retry passed nine checks before stopping
at the PDF check because its PATH lacked Poppler.

The class Forward failure previously observed in Codex Cloud did not reproduce
on Wilson. The instrumented repeat recorded 142 browser events, no uncaught
page errors, successful class document and Flight responses with `no-store`,
and recipient API responses that enforced current authorization. Three
aborted requests and three resource 404s were also observed. Both wrappers
passed Forward revalidation. There is no confirmed explanation for the
earlier failure and no code correction was made. The class trace contained
no persisted `pageshow`. Raw logs remain private on Wilson.

P10-07 still requires source-by-source closure of the approved recipient,
revocation, privacy and isolation contracts. P10-08 still requires final
evidence reconciliation, including the same-build criterion and persisted
BFCache disposition. D-064 source-only audiences remain pending an approved
contract. Phase 11 and DEL-REQ-001 still need operational ownership, an
approved scheduler and identity model, durable metrics and alerts, and
restart and recovery exercises. Phase 12 remains independent, with the
published synthetic recovery evidence and open production backup ownership,
retention, RPO/RTO, and restore exercise requirements. Phase 10, Phase 11,
P10-07, P10-08 and DEL-REQ-001 remain **PARTIAL**.

## Wilson shared-build browser verification

The tested source was `3a972402affd0ebe63c34d579a2547cbf4944fbf`.
The Next.js build ID was `zC3UkcYHPDPKnLCeglfKm` and the artifact SHA-256
was `f4bdb55df73d2467167ebeff6e2c4adaf0874ee3106a8a7f3e847458d2e1de4c`.
The guarded class/library wrapper recorded the build. Every following slice
checked the recorded source, checkout, build ID and digest before startup.
Each fixture had its own nonce-attested loopback PostgreSQL database. Tests
ran serially and generated Next.js cache directories were moved to private
reports before the next fixture. Artifact bytes and symlink targets were
fingerprinted. External dependencies remained installed in the same checkout.

The first reuse attempt correctly failed closed because Next.js had written
runtime files in `.next/server/route-cache`. The retest used the corrected
cache isolation. The new Node regression passed and checks source drift,
build ID drift and changed artifact content. The earlier full cumulative
gate applies to `beefcc413eaec957338fb7fefd11c63bd17c59c6`. This checkpoint
changes test harness and documentation only. The full cumulative suite
was not rerun on the harness commit.

| Shared-build authenticated slice              | Wilson result                                                                                                        |
| --------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| Class and library                             | 6/6 and 7/7                                                                                                          |
| Security and result-sheet                     | 5/5 and 6/6                                                                                                          |
| Attendance corrections and teacher assignment | 5/5 and 6/6                                                                                                          |
| Academic lesson and learning                  | 3/3 and 10/10                                                                                                        |
| Family and guardian revocation                | 4/4 each                                                                                                             |
| Notices                                       | 12/12. History reauthorization passed. Chrome cited private `no-store` when declining persisted BFCache restoration. |

To repeat, use a private directory outside the checkout and a clean pinned
integration worktree. Set `PHASE10_BROWSER_BUILD_MANIFEST` to its
`build.json` path. Run the first official wrapper with
`PHASE10_BROWSER_BUILD_MODE=record`, then run the remaining wrappers
serially with `PHASE10_BROWSER_BUILD_MODE=reuse`. The wrappers retain
their existing guards and fixture setup, and fresh builds remain the
default. Use `NO_COLOR=1 FORCE_COLOR=0` for the learning wrapper's fixture
totals. For the standalone notice harness, run
`node scripts/phase10-browser-build.mjs "$(git rev-parse HEAD)" "$report/build-identity.json"`
with the same reuse variables after nonce verification and before
starting the server.

P10-07 and P10-08 remain **PARTIAL**. This closes the technical same-build
browser evidence gap for the targeted slices. Persisted BFCache and the
recipient-specific gaps in the reconciliation below remain open.

## Wilson approved-recipient reconciliation

Each row below points to an authenticated check, or identifies where the
check covers a destination or eligible delivery path without establishing
the entire approved recipient contract. The established contract rows above
remain authoritative. A slice can include several distinct source events.

| Approved source or channel         | Wilson check and scope                                                                                                                                                                                                                           |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| AttendanceEvent                    | ATTENDANCE-BR-01–04 verifies Form Teacher inbox delivery, privacy, support and cross-school denial, read state and deep link. Exact submitting-teacher and pending section-reviewer inbox delivery are not isolated by these browser assertions. |
| AttendanceCorrectionRequest        | ATTENDANCE-BR-05 verifies current reviewer notification during the pending state.                                                                                                                                                                |
| AttendanceCorrectionDecision       | ATTENDANCE-BR-05 verifies delivery to the exact requester.                                                                                                                                                                                       |
| LessonNoteEvent                    | ACADEMIC-BR-01 verifies pending review inbox delivery. The teacher creates and submits the note. An exact teacher review-outcome inbox item is not independently asserted in this slice.                                                         |
| LessonReleaseEvent                 | ACADEMIC-BR-01–03 verifies pupil inbox delivery, private content, authorized deep link, withdrawal and no duplicate redelivery.                                                                                                                  |
| ResultSheetEvidence                | RESULT-BR-01, 02 and 04 verify the reviewer inbox, scope, privacy, read action, deep link and reviewer revocation.                                                                                                                               |
| ResultSheetReview                  | RESULT-BR-03 and 05 verify exact teacher delivery and assignment revocation.                                                                                                                                                                     |
| LearningAssignmentEvent            | TASK-BR-01 verifies exact pupil delivery on release and the teacher/reviewer workflow. Keep pre-release notification evidence scoped to the assertions for each recipient.                                                                       |
| LearningSubmissionRevision         | TASK-BR-10 verifies exact current teacher delivery, privacy and review suppression.                                                                                                                                                              |
| LearningSubmissionReview           | TASK-BR-09 verifies exact pupil delivery, read, deep link, privacy and revocation.                                                                                                                                                               |
| LibraryCatalogRelease              | LIB-BR-01, 02, 05 and 06 verify catalog notice and suppression, distinct from the asset notice.                                                                                                                                                  |
| LearningAssetRelease               | LIB-BR-02, 03 and 05 verify a separate eligible asset notice, byte denial and suppression without removing the catalog notice.                                                                                                                   |
| ReportPublication                  | FAMILY-BR-01 and 02 verify parent-first delivery, student concealment before acknowledgment and withdrawal.                                                                                                                                      |
| ReportGuardianAcknowledgment       | FAMILY-BR-01 and 05 verify exact pupil unlock and inbox delivery, terminal guardian revocation and suppression. Keep the owner-recipient path separately scoped.                                                                                 |
| FeeAccountRelease                  | FAMILY-BR-03 verifies two guardian fee alerts after releasing the account and issuing the receipt. The shared link and aggregate count do not independently identify each source event.                                                          |
| FeeReceipt                         | FAMILY-BR-03 verifies guardian fee alerts and the exact receipt destination, plus ineligible-child and unrelated-account denial. See the aggregate-count limitation above.                                                                       |
| PaymentEvidence                    | FAMILY-BR-03 verifies the pending-evidence notification and independent review workflow.                                                                                                                                                         |
| PaymentVerificationDecision        | FAMILY-BR-04 verifies exact submitter notification, suppression, privacy, history and sign-out. The wrapper also runs its focused recipient integration.                                                                                         |
| TeacherClassSubjectAssignmentEvent | ASSIGNMENT-BR-01–06 verifies source capture, exact target and owner delivery, idempotency, non-target and tenant denial, replacement, read state and deep links.                                                                                 |
| Official school notice             | NOTICE-BR-01–12 verifies publication scope, explicit read state, history reauthorization, revocation, retry and privacy.                                                                                                                         |
| Class announcement                 | CLASS-BR-01–06 verifies class-only delivery and read, scope denial, Back/Forward reauthorization and withdrawal.                                                                                                                                 |
| Account credential/security event  | SECURITY-BR-01–05 verifies subject and platform-scoped access, authenticated delivery, revocation, print privacy, history and sign-out.                                                                                                          |

The existing focused tests remain evidence for their own source predicates.
Prioritize exact submitting-teacher and reviewer attendance delivery, teacher
lesson review outcomes, and event-specific fee attribution when closing the
remaining browser gaps. D-064 source-only audiences remain outside this
recipient reconciliation. No audience approval was made.

## Wilson exact recipient and cumulative acceptance

The pinned source was `af486cae9d3537e180c03bcd184b8b4f18c421b5`.
The official cumulative runner built and recorded Next.js build
`OcLnPDoUvRtOK4-yghduz` with artifact SHA-256
`0afe1c67b2289fd2e6b704207285ef05e50bc1608b2fb363228947f587f3bddf`.
The guarded browser slices independently confirmed the same source, build
ID and digest. Fixtures ran serially against separate nonce-attested
loopback PostgreSQL 17 databases with isolated runtime caches.

| Verification                                  | Result                                                                                                                                                                                                                 |
| --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Official cumulative gate                      | Clean install, Prisma validation and generation, 90/90 migration checksums, synthetic seed, format, ESLint, TypeScript, 222 guards including build identity, production build, and zero installed-tree audit findings. |
| Full Vitest                                   | 536 passed and one skipped. The official teacher-assignment wrapper ran the intentionally skipped nonce-attested browser fixture.                                                                                      |
| Focused delivery and lifecycle                | Attendance 11/11, lesson review 11/11, fees 14/14, and Phase 11 lifecycle 17/17. Lifecycle checks include overlapping retention, exact backlog measurements and process-kill recovery.                                 |
| Class and library                             | 6/6 and 7/7. Class Forward passed.                                                                                                                                                                                     |
| Security and result sheet                     | 5/5 and 6/6.                                                                                                                                                                                                           |
| Attendance corrections and teacher assignment | 5/5 and 6/6.                                                                                                                                                                                                           |
| Academic and learning                         | 3/3 and 10/10.                                                                                                                                                                                                         |
| Family and terminal guardian revocation       | 4/4 in each independent run.                                                                                                                                                                                           |
| Notices                                       | 12/12. History reauthorization passed. Chrome declined persisted restoration under private `no-store`.                                                                                                                 |

Desktop Commander stopped responding during the first browser batch.
The existing log confirmed learning finished 10/10. The resumed batch
reused the same recorded artifact for family, guardian revocation and
notices. Retain browser history reauthorization separately from persisted
BFCache evidence. The earlier Cloud class Forward failure did not reproduce
at this candidate. No navigation change was made.

| Approved source   | New delivery and authorization evidence                                                                                                                                                                                                                                                                                                                                                                                                                               |
| ----------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AttendanceEvent   | The exact SUBMITTED source delivers to the verified reviewer. APPROVED and RETURNED deliver to the exact submitting teacher. The co-Form Teacher is excluded from the submitting-teacher alert. Repeat drains preserve the exact recipient set. The stale reviewer alert is absent and interaction is denied after review. Membership revocation denies the submitter's inbox and interaction access. Foreign, anonymous and unrelated access are checked separately. |
| LessonNoteEvent   | RETURNED at revision 1 and APPROVED at revision 2 are separately matched to actual inbox delivery for the intended teacher. Repeat drains preserve the exact recipient set. Another teacher cannot read or interact with either delivery, and the foreign reviewer is denied. Revision supersession and term closure deny stale interactions.                                                                                                                         |
| FeeAccountRelease | The PUBLISHED release is matched to its own source event and distinct delivery IDs for the eligible student and guardian.                                                                                                                                                                                                                                                                                                                                             |
| FeeReceipt        | The RECORDED receipt event independently resolves to its recipient delivery IDs. Repeat drains preserve both source recipient sets. The student cannot interact with guardian deliveries, and withdrawal prevents the guardian from reading or interacting with either stale fee alert. Unrelated and foreign accounts are denied.                                                                                                                                    |

These authenticated PostgreSQL/API assertions tie each source ID and action
to one source event, its exact delivery membership set, and the matching
opaque inbox ID. The expected generic projection excludes notes, marks,
review reasons and financial details. The family browser uses a shared
fee link, while the exact attribution is established by integration
evidence. Workflow access, suppressed delivery and current authorization
remain separate evidence across the approved rows above. Application
permissions, audience definitions, migrations, and browser assertions
were unchanged.

P10-07 and P10-08 remain **PARTIAL**. Review the remaining approved pathways
individually, including owner acknowledgment delivery and pre-release
learning recipients where existing evidence is scoped. Persisted BFCache
remains open. D-064 source-only audiences require separate approval.
Phase 10, Phase 11 and DEL-REQ-001 remain **PARTIAL**. Phase 11 operational
ownership, cadence, scheduler identity, durable monitoring, alerting and
restart exercises remain open. No production scheduling is authorized.

## Wilson report-owner and pre-release learning delivery

On `30fcd88b9373e91cfeb1a39eebb715f558b614a3`, focused Vitest passed
45/45 against fresh, nonce-attested loopback PostgreSQL 17 with all 90
migration checksums verified. The assessment/report file passed 20/20
and the learning-assignment file passed 25/25. Prisma generation, focused
ESLint, TypeScript and formatting passed. The disposable container was
removed. This run added authenticated inbox and source-attribution
assertions. The separately recorded official cumulative and same-build
browser results remain at their original tested SHA.

| Approved source              | Verified scoped delivery                                                                                                                                                                                                                                                                                                                                                                                                                                                                     |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| ReportGuardianAcknowledgment | Repeated acknowledgment and worker drains leave one source event and distinct delivery IDs for the current school owner and exact pupil. The owner receives a generic alert linking to report publication. A same-school administrator cannot see or interact with the owner's delivery, and the owner cannot read another school's inbox. Terminal guardian revocation suppresses the pupil delivery and denies stale interaction while the current owner's acknowledgment remains visible. |
| LearningAssignmentEvent      | SUBMIT and resubmission go to the exact authorized reviewer. RETURN and APPROVE go to the exact author. Each transition is bound to its source event and authenticated inbox ID, with a generic projection and unchanged recipient set after repeat drains. Other tested same-school actors cannot see or interact with the delivery and a foreign account cannot read the inbox. Review, revision and release suppress the superseded alerts and deny stale interaction.                    |

No recipient predicates or workflow rules changed. Keep browser evidence
scoped to the scenarios exercised at its recorded build. Persisted BFCache
was not exercised in this focused verification. D-064 source-only audiences,
operational ownership, scheduler, alerts and restart approvals remain
pending. Phase 10, Phase 11, P10-07, P10-08 and DEL-REQ-001 remain **PARTIAL**.

## Shared acceptance controls

| Control                              | Implementation/evidence                                                                                                                                 | Acceptance status                                                                                                                                                                                                                                                                                                              |
| ------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Tenant isolation                     | Source event, school outbox, recipient membership and source predicate are all school-bound; cross-school recipients are excluded.                      | Implemented and exercised in focused integration/browser slices; no single cumulative run across all adapters.                                                                                                                                                                                                                 |
| Current authorization and revocation | Source predicates re-evaluate current source/workflow/relationship state; persisted terminal suppressions and inbox filtering prevent stale disclosure. | Implemented and focused-tested. Browser revocation evidence is source-specific (notice, result sheet, learning, and account-security current-role/session revocation), not exhaustive across every adapter.                                                                                                                    |
| Deduplication                        | Unique `(school,event,recipient)` delivery identity; retries use the same event/recipient key.                                                          | Current-source Vitest suite passed 529 tests (1 skipped) at `64eb68ea662b4f096328f3205b2db65000b68e25`; source-specific notification replay/idempotency and browser scenarios remain separately evidenced in their rows.                                                                                                       |
| Retry, replay and bounded paging     | Authenticated current-owner worker, atomic bounded pages, leases/attempt history, bounded retry/dead-letter behavior and reasoned replay.               | Current-source integration suite passed; this verifies software tests, not production worker scheduling, monitoring or operational acceptance.                                                                                                                                                                                 |
| Privacy                              | Generic inbox text and private no-store endpoints; deep links reauthorize at destination. No sensitive source payload is copied into notification text. | Focused and selected browser evidence; persisted BFCache remains unverified because Chromium does not restore the private no-store response.                                                                                                                                                                                   |
| Retention                            | Immutable source/outbox evidence follows its existing retention controls; this matrix establishes no new duration and authorizes no deletion.           | Whole-phase retention reconciliation remains open; D-063 protected academic/audit history is non-purgeable.                                                                                                                                                                                                                    |
| Browser/accessibility                | Selected workflows use authenticated synthetic accounts, local Chrome, axe, and nonce-attested disposable PostgreSQL.                                   | Learning browser 10/10 is current at `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`; the last full local gates are at `64eb68ea662b4f096328f3205b2db65000b68e25`; family/report/finance browser 4/4 is at `86b7acc82dd489e6b0df1bbbe7cf3c5d5e50e534`; other listed browser sources retain their individually cited source commits. |

## Explicitly pending under D-064

Membership and `ScopeGrant` changes, school/subscription operational lifecycle
events, and Phase 11 `TrashEventOutbox` entries remain source/audit evidence
only. They have no enabled recipient resolver and must remain pending, not
delivered or inferred from the source actor, subject, school owner, or a broad
role. Before enabling any such audience, approve and test its source-specific
recipient, authorization, inactive-school visibility, revocation, retention,
privacy, retry/replay, and audit contract. Unsupported captured source types
remain pending under D-P10-005 rather than being treated as broadcasts.

## Conclusion

P10-07 is **PARTIAL**: implemented adapters have explicit current-source
predicates and selected source-specific tests, but coverage is uneven and no
single browser run covers every adapter. Current-source cumulative local tests
passed at `64eb68ea662b4f096328f3205b2db65000b68e25`, and the focused
LearningSubmissionRevision slice passed at `6c8a6e4bfaa486c6382b232e442f431bb5b1e9be`; P10-08 remains **OPEN**
for remaining browser/requirements reconciliation and persisted BFCache
limitations. The evidence above must not be read as approval to expand
recipients or as whole-phase acceptance.


## Wilson final same-build source-recipient reconciliation — 3 December 2026

The final tested runtime candidate is `0803db324866ebda15325384d802258f8da8076d`, build ID `Ze2XI98KYYeAnenyNF1m7`, artifact SHA-256 `530fcc511ea3bf51761e36047ad3ca2439a3df84b848309f1d182883ba5fde6c`. Each of the ten guarded browser runs verified this same source, build ID and artifact digest. The focused source tests below are scoped to their named recipient contracts; they are not claims of whole-phase acceptance.

**Classification key:** Fully verified means the documented source/event, recipient and tested lifecycle path has direct authenticated inbox or focused source/delivery evidence at the cited tested SHA. Partially verified means a named part of the contract remains untested. Missing engineering evidence means no direct evidence exists for an approved contract. Awaiting business approval and awaiting operational approval are not engineering failures. Blocked by an environmental or browser limitation records an unmet criterion without weakening security controls.

| Approved source/event | Classification and exact evidence |
| --- | --- |
| `AttendanceEvent` | Fully verified for submitted, approved and returned transitions. `src/modules/attendance/routes.integration.test.ts` passed 11/11 at `af486cae9d3537e180c03bcd184b8b4f18c421b5`; `ATTENDANCE-BR-01–04` passed within the 5/5 authenticated correction browser at `0803db324866ebda15325384d802258f8da8076d`. Evidence distinguishes current reviewer from exact submitter, excludes the co-Form Teacher, and checks stale-alert suppression, membership revocation and foreign/anonymous access. |
| `AttendanceCorrectionRequest` | Fully verified for current reviewer delivery while pending; same 11/11 focused suite at `af486...` and `ATTENDANCE-BR-05` in the 5/5 authenticated browser at `0803...`. |
| `AttendanceCorrectionDecision` | Fully verified for exact requester delivery and current Form Teacher/session authorization; same 11/11 focused suite and `ATTENDANCE-BR-05` at the SHAs above. |
| `LessonNoteEvent` | Fully verified for exact teacher review-outcome delivery, including RETURNED revision 1 and APPROVED revision 2, repeat-drain deduplication and stale revision/term denial. `src/modules/lesson-notes/review.integration.test.ts` passed 11/11 at `af486...`; authenticated academic browser passed 3/3 at `0803...`. |
| `LessonReleaseEvent` | Fully verified for current enrolled pupil delivery, privacy, authorized link and withdrawal/no-duplicate behavior; same focused lesson suite and 3/3 academic browser at `af486...` and `0803...`, respectively. |
| `ResultSheetEvidence` | Fully verified for current reviewer delivery, scope, privacy, read/deep link and reviewer revocation in `RESULT-BR-01, 02, 04`; result-sheet browser passed 6/6 at `0803...`. |
| `ResultSheetReview` | Fully verified for exact active preparer delivery and assignment revocation in `RESULT-BR-03, 05`; same 6/6 result-sheet browser at `0803...`. |
| `LearningAssignmentEvent` | Fully verified for exact reviewer on SUBMIT/resubmit and exact author on RETURN/APPROVE, including source-event attribution, generic projection, repeat-drain idempotency and stale/superseded suppression. `src/modules/learning-assignments/assignments.integration.test.ts` passed 25/25 at `30fcd88b9373e91cfeb1a39eebb715f558b614a3`; learning browser passed 10/10 at `0803...`. |
| `LearningSubmissionRevision` | Fully verified for the exact current teacher, privacy, latest-submission and review-suppression predicates in the same 25/25 learning integration suite at `30fcd...` and 10/10 learning browser at `0803...`. |
| `LearningSubmissionReview` | Fully verified for exact linked pupil delivery, read/deep link, privacy and revocation in `TASK-BR-09`; same 25/25 focused learning suite and 10/10 browser at `30fcd...` and `0803...`. |
| `LibraryCatalogRelease` | Fully verified for distinct catalog delivery, current scope and withdrawal suppression; `LIB-BR-01, 02, 05, 06` in the 7/7 class/library browser at `0803...`. |
| `LearningAssetRelease` | Fully verified as a separate eligible asset notice with byte denial and asset-only suppression; `LIB-BR-02, 03, 05` in the same 7/7 browser at `0803...`. |
| `ReportPublication` | Fully verified for parent-first delivery, student concealment before acknowledgment and withdrawal in the authenticated family browser (4/4) at `0803...`. |
| `ReportGuardianAcknowledgment` | Fully verified for distinct current-owner and exact-pupil deliveries, generic owner alert, unauthorized same-school and foreign-inbox denial, and terminal guardian-revocation suppression. `src/modules/assessments/questions.integration.test.ts` passed 20/20 at `30fcd...`; family and separate guardian-revocation browsers each passed 4/4 at `0803...`. |
| `FeeAccountRelease` | Fully verified for the PUBLISHED event's own source ID and distinct eligible student/guardian delivery IDs; `src/modules/fees/financial-accounts.integration.test.ts` passed 14/14 at `af486...`; authenticated family browser passed 4/4 at `0803...`. |
| `FeeReceipt` | Fully verified for the independent RECORDED event and recipient delivery IDs, repeat-drain stability, withdrawal and unauthorized/foreign account denial; same 14/14 fee integration and 4/4 family browser at `af486...` and `0803...`. |
| `PaymentEvidence` | Fully verified for pending-only reviewer notification, exclusion of submitter/guardian and privacy; 14/14 fee integration at `af486...` and 4/4 family browser at `0803...`. |
| `PaymentVerificationDecision` | Fully verified for exact active submitting-admin delivery, suppression, generic content, history and sign-out; same 14/14 fee integration and 4/4 family browser at `af486...` and `0803...`. |
| `TeacherClassSubjectAssignmentEvent` | Fully verified for owner/exact active target only, idempotency, replacement isolation, generic history, read/deep link and sign-out. The focused source integration passed 1/1 and `ASSIGNMENT-BR-01–06` passed 6/6 at `0803...`. |
| Official school notice | Fully verified for authorized delivery, read state, withdrawal, retry, history reauthorization and privacy; `NOTICE-BR-01–12` passed 12/12 at `0803...`. Persisted BFCache restoration is separately blocked/unverified below. |
| Class announcement | Fully verified for class-only delivery, read, scope denial, history reauthorization and withdrawal; `CLASS-BR-01–06` passed 6/6 at `0803...`. |
| Account credential/security event | Fully verified for authenticated subject-only delivery, current-role revocation, sign-out, print privacy and history; `SECURITY-BR-01–05` passed 5/5 at `0803...`. |

### Explicit non-delivery and remaining acceptance boundaries

- **Awaiting business approval (D-064):** Membership/`ScopeGrant` permission changes, school/subscription operational lifecycle, and Phase 11 `TrashEventOutbox` events remain captured source evidence only. No resolver or audience is approved. Keep these outboxes pending; do not infer recipients from actor, subject, school owner or role. Unsupported source types under D-P10-005 also remain pending.
- **Blocked by browser/security limitation:** Notice history reauthorization passed; persisted BFCache restoration was not exercised because Chromium declined to restore the private `no-store` response. Keep history reauthorization and persisted BFCache as separate acceptance rows. Do not weaken cache/security headers.
- **Awaiting operational approval:** Production scheduler, named operator identity/ownership, durable backlog/run monitoring, alert routing, retention execution and authorized restart exercises are not established by the authenticated local tests.
- No remaining engineering gap was identified among the enabled, explicitly approved recipient contracts in this audit. This scoped result does not close P10-07/P10-08 or any whole-phase requirement; their documented statuses remain **PARTIAL** pending the remaining phase-level criteria and approvals.


## Final same-build candidate reconciliation — 3 December 2026

This entry supersedes the earlier `0803db3` final snapshot above. The pinned
runtime candidate is `f6955ba168a052b441e3083fbb5abb96fcf5127f`; its verified
Next.js build ID is `TefNVaQuscS4Q2tTckzKZ` and artifact SHA-256 is
`05c19eaf3b7dced2e6b317488dc936c378aebd47ec7e48e531e21d662acdf923`.
The final candidate's same-build evidence and full publication inventory are in
[the final local publication review](PHASE10_12_FINAL_PUBLICATION_REVIEW_20261203.md).

### Approved recipient contracts and exact evidence

| Contract/source | Focused evidence | Classification |
| --- | --- | --- |
| Attendance correction reviewer/submitter | `src/modules/attendance/routes.integration.test.ts`, 11/11 at `6cec40077daff9f0ccab188e555d0670b63c2f2b`; authenticated attendance browser 5/5 at `f6955ba168a052b441e3083fbb5abb96fcf5127f` | Fully verified for the approved transitions. |
| Teacher lesson outcomes | `src/modules/lesson-notes/review.integration.test.ts`, 11/11 at `04f430023550b6fd401c602c37baad2375fe22be`; academic browser 3/3 at `f6955ba168a052b441e3083fbb5abb96fcf5127f` | Fully verified for the approved source events. |
| Fee-account release and receipt | `src/modules/fees/financial-accounts.integration.test.ts`, 14/14 at `8418e3b96001176b0c80012d308121eef4f28881`; family/report/finance browser 4/4 at `f6955ba168a052b441e3083fbb5abb96fcf5127f` | Fully verified with separate source attribution and exact recipient assertions. |
| Report-owner acknowledgment | `src/modules/assessments/questions.integration.test.ts`, 20/20 at `f93db7ab92acdc4716124a69c07395d81ef5d6d1`; family/report/finance browser 4/4 at `f6955ba168a052b441e3083fbb5abb96fcf5127f` | Fully verified for the approved owner acknowledgment. |
| Pre-release learning transitions | `src/modules/learning-assignments/assignments.integration.test.ts`, 25/25 at `30fcd88b9373e91cfeb1a39eebb715f558b614a3`; learning browser 10/10 at `f6955ba168a052b441e3083fbb5abb96fcf5127f` | Fully verified for the approved transitions and current authorization. |
| Enabled `CREDENTIAL_SET` account-security source | `src/modules/audit/auth-security.integration.test.ts`, 10/10 at `f6955ba168a052b441e3083fbb5abb96fcf5127f`; security browser 5/5 at the same candidate | Fully verified only for the currently enabled credential-set path. Exact subject-only inbox delivery, generic private/no-store projection, repeat-drain deduplication and exclusion of other accounts/operators passed. This does not claim coverage of every authentication provider or workflow. |
| Other approved source slices | Class/library 6/6 and 7/7; result sheet 6/6; teacher assignment 6/6; notices 12/12; terminal guardian revocation 4/4; all at the same candidate/build/artifact | Fully verified for the assertions and transitions listed in the cited browser reports; not a claim that every phase-level criterion is satisfied. |

### Classification of remaining acceptance

- **Fully verified:** the enabled, explicitly approved source-recipient contracts in this matrix have direct focused delivery evidence and the applicable authenticated browser coverage above. Workflow authorization is not counted as delivery evidence.
- **Partially verified:** Phase 10, P10-07, P10-08, Phase 11 and DEL-REQ-001 remain partial at whole-phase level; engineering evidence does not establish production or release readiness.
- **Missing engineering evidence:** none currently identified among the approved, enabled recipient contracts in this matrix after the `CREDENTIAL_SET` test. Do not generalize this statement to unapproved or unsupported sources.
- **Awaiting business approval:** D-064 membership/`ScopeGrant`, school/subscription lifecycle and Phase 11 `TrashEventOutbox` audiences remain unresolved; unsupported D-P10-005 sources remain pending. No recipient is inferred or enabled.
- **Awaiting operational approval:** Phase 11 production scheduler, operator/ownership, monitoring, alerts, retention execution and authorized restart/recovery approvals remain open. Phase 12 production backup/recovery approvals are also outstanding.
- **Blocked by an environmental/browser limitation:** history-return reauthorization passed; persisted BFCache restoration did not. Chromium reported `response-cache-control-no-store`; private `no-store` remains unchanged and is not weakened to force restoration.

The full cumulative gate passed at the pinned candidate, and all ten authenticated
browser executions used its verified build identity. Every browser fixture used
a fresh nonce-attested disposable PostgreSQL 17 database, loopback-only binding,
project ownership checks, fail-closed guards and isolated runtime caches. Preserve
the distinction between these verified local contracts and outstanding business,
operational, browser and whole-phase acceptance.

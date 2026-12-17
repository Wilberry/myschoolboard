# Phase 2 protected page entry inventory

Scope: App Router frontend entry points at `872cf2e8cd0d78b789206c936ce8e796a1e45f2f`, for [issue #3](https://github.com/Wilberry/myschoolboard/issues/3). The inventory covers 52 protected page routes and the mixed public/private root. It does not imply coverage of API handlers or permission to access, cache, or render the data behind a page. No authorization behavior changed.

## What the columns mean

- Every protected page starts with Better Auth session resolution against request headers, and returns to sign-in at `/` when no session exists. School-specific entries require the same school in the URL. Unless noted, a referenced school membership **and the school** must be active. Roles are membership roles except where explicitly called platform roles. A page shell can admit broader roles than the data endpoints behind it; the table does not treat those as equivalent.
- The feature column includes page-level entries and conditional panels/links, not a complete inventory of downstream model flags. A dash means no additional page-level flag observed. API and worker rollout flags are out of scope.
- **S**: signed-out frontend browser check on this branch (details below). **P**: earlier local synthetic role/page smoke at the [UI module checkpoint](MVP_UI_MODULES_CHECKPOINT.md); does not cover the complete workflow. **X**: prior signed-in foreign-school denial in the [school-hub check](MVP_UI_SCHOOL_HUB_CHECKPOINT.md). **R**: the six-route session rendering regression at the same checkpoint ran in dev and production-mode with a synthetic allowed role and foreign-school denial; setup, finance, and attendance also checked wrong-role denial. A dash under additional browser evidence means no additional signed-in run asserted here, not that no historical tests exist.
- Inactive memberships/schools, expired sessions, exact-session/role revocation, and transaction-time revocation for every route remain separate unverified cells in this inventory. **S**, **P**, **X**, and **R** do not imply those checks.

| Page route | Signed-in entry gate | Page flags / conditional entry | Additional browser evidence |
| --- | --- | --- | --- |
| `/` | Public sign-in; a valid session unlocks the caller’s current active memberships at active schools. Platform link additionally requires current `SUPER_ADMIN`. | `PHASE10_AUTH_SECURITY_ENABLED` for the security link. | P |
| `/account/security` | Any valid session; account reads are caller-specific. | `PHASE10_AUTH_SECURITY_ENABLED` for entry; `PHASE10_SECURITY_INAPP_ENABLED` for inbox panel. | — |
| `/platform` | Current platform `SUPER_ADMIN`; role and school-list read in one serializable transaction with actor-row lock. | `PHASE10_AUTH_SECURITY_ENABLED` for security link; `MVP_ACCOUNT_PROVISIONING=1` for provisioning panel. | P |
| `/platform/security` | Current platform `SUPER_ADMIN`. | `PHASE10_AUTH_SECURITY_ENABLED` for entry; `PHASE10_SECURITY_INAPP_ENABLED` for inbox panel. | — |
| `/platform/trash` | Current platform `SUPER_ADMIN`; reads/actions are independently checked by the trash service. | — | P |
| `/schools/[schoolId]` | `requireSchoolAccess` checks `academic:read` and rechecks active same-school membership and role at school read. At school-only scope: school admins, Head of Section, Principal and Form Teacher; subject Teacher needs class/subject scope so this entry only admits the specific fallback below. | All three `PHASE10_INAPP_ENABLED`, `PHASE10_MODULE_INAPP_ENABLED`, `PHASE10_PERMISSION_NOTIFICATIONS_ENABLED` enable a notice-only fallback for an active same-school `TEACHER`; provisioning/inbox/audit UI separately flag-gated. | P, X |
| `/schools/[schoolId]/assessment-class-records` | Active same-school `TEACHER` with at least one eligible assignment from `readLessonWritingOptions`; assignment, session, class and subject active. | — | — |
| `/schools/[schoolId]/assessment-drafts` | Active same-school `TEACHER` with at least one eligible assignment from `readLessonWritingOptions`; assignment, session, class and subject active. | — | — |
| `/schools/[schoolId]/assessment-grading-policies` | Active same-school `SCHOOL_SUPER_ADMIN`; editor options are scoped to the school where applicable. | — | — |
| `/schools/[schoolId]/assessment-manual-correction-reviews` | Active same-school Head of Section or Principal with a verified SECTION grant for entry; target data/actions check exact scope separately. | — | — |
| `/schools/[schoolId]/assessment-manual-corrections` | Active same-school `TEACHER` with an active assignment linked to a session. | — | — |
| `/schools/[schoolId]/assessment-manual-marks` | Active same-school `TEACHER` with at least one eligible assignment from `readLessonWritingOptions`; assignment, session, class and subject active. | — | — |
| `/schools/[schoolId]/assessment-manual-reviews` | Active same-school Head of Section or Principal with a verified SECTION grant for entry; target data/actions check exact scope separately. | — | — |
| `/schools/[schoolId]/assessment-marking` | Active same-school `TEACHER` with at least one eligible assignment from `readLessonWritingOptions`; assignment, session, class and subject active. | — | — |
| `/schools/[schoolId]/assessment-publications` | Active same-school `SCHOOL_SUPER_ADMIN`. APIs independently check resource/action authority. | — | — |
| `/schools/[schoolId]/assessment-questions` | Active same-school `TEACHER` with at least one eligible assignment from `readLessonWritingOptions`; assignment, session, class and subject active. | — | — |
| `/schools/[schoolId]/assessment-reviewed-manual-gradebook` | Active same-school `TEACHER` with at least one eligible assignment from `readLessonWritingOptions`; assignment, session, class and subject active. | — | — |
| `/schools/[schoolId]/assessment-reviews` | `hasLessonReviewWorkspace`: active Head of Section or Principal and verified grant for an active same-school section matching role stage. | — | — |
| `/schools/[schoolId]/attendance` | `readFormTeacherAttendanceOptions`: active Teacher/Form Teacher with active PRIMARY responsibility for an active class, section and session. | — | R, P |
| `/schools/[schoolId]/attendance-correction-reviews` | `readAttendanceReviewerOptions`: active Head of Section (PRIMARY) or Principal (SECONDARY), with verified grant for an active matching school section. | — | — |
| `/schools/[schoolId]/attendance-corrections` | `readFormTeacherAttendanceOptions`: active Teacher/Form Teacher with active PRIMARY responsibility for an active class, section and session. | — | — |
| `/schools/[schoolId]/attendance-policy` | `school:configure` via `readAttendancePolicyForAdmin`: School Admin or School Super Admin; active role rechecked at read. | — | — |
| `/schools/[schoolId]/attendance-reviews` | `readAttendanceReviewerOptions`: active Head of Section (PRIMARY) or Principal (SECONDARY), with verified grant for an active matching school section. | — | — |
| `/schools/[schoolId]/audit` | Active same-school `SCHOOL_SUPER_ADMIN`. | `PHASE10_AUDIT_ENABLED` required for entry. | — |
| `/schools/[schoolId]/class-announcements` | Active same-school membership for page shell; assignment/announcement audience checks occur in data routes. Optional release ID is not authorization. | — | — |
| `/schools/[schoolId]/finance` | Active same-school `SCHOOL_SUPER_ADMIN` or `SCHOOL_ADMIN` for shell; payment/account operations independently scoped. | — | R, P |
| `/schools/[schoolId]/inbox` | Active same-school membership; recipient filtering is enforced separately. | `PHASE10_INAPP_ENABLED` for entry; notice, class-announcement (eligible session roles), and module panels separately gated by `PHASE10_NOTICES_ENABLED`, `PHASE10_CLASS_ANNOUNCEMENTS_ENABLED`, and `PHASE10_MODULE_INAPP_ENABLED` respectively. | — |
| `/schools/[schoolId]/learning-assignments` | Active same-school membership for page shell; assignment/announcement audience checks occur in data routes. Optional release ID is not authorization. | — | — |
| `/schools/[schoolId]/lesson-note-reviews` | `readSubmittedLessonNotes`: current active Head of Section/Principal reviewer and exact active section/role-stage filter on returned rows. | — | — |
| `/schools/[schoolId]/lesson-notes` | Active same-school `TEACHER` via `readLessonWritingOptions`; empty assignment list does not deny this shell. | — | — |
| `/schools/[schoolId]/lesson-releases` | `hasLessonReviewWorkspace`: active Head of Section or Principal and verified grant for an active same-school section matching role stage. | — | — |
| `/schools/[schoolId]/library` | Active same-school membership for page shell; service checks library audiences and content independently. | — | — |
| `/schools/[schoolId]/my-fees` | Active same-school `PARENT` or `STUDENT` for shell; accounts/releases additionally scoped by the finance service. | — | R, P |
| `/schools/[schoolId]/my-lessons` | Active same-school `STUDENT`, unrevoked student account link and enrolled pupil with an active same-school enrollment. | — | — |
| `/schools/[schoolId]/notices` | Active same-school membership; service checks notice audience separately. | — | R, P |
| `/schools/[schoolId]/notices/[releaseId]` | Active same-school membership and syntactically valid release UUID for shell; service independently authorizes requested release. | — | — |
| `/schools/[schoolId]/private-report-compositions` | Active same-school `SCHOOL_SUPER_ADMIN`. APIs independently check resource/action authority. | — | — |
| `/schools/[schoolId]/report-aggregation-rules` | Active same-school `SCHOOL_SUPER_ADMIN`. APIs independently check resource/action authority. | — | — |
| `/schools/[schoolId]/report-card-sources` | Active same-school `SCHOOL_SUPER_ADMIN`. APIs independently check resource/action authority. | — | — |
| `/schools/[schoolId]/report-grade-scales` | Active same-school `SCHOOL_SUPER_ADMIN`. APIs independently check resource/action authority. | — | — |
| `/schools/[schoolId]/report-publication` | Active same-school `SCHOOL_SUPER_ADMIN`. APIs independently check resource/action authority. | — | — |
| `/schools/[schoolId]/reports` | Active same-school `PARENT` or `STUDENT` for shell; report service independently checks release and recipient authority. | — | R, P |
| `/schools/[schoolId]/result-final-approvals` | Active same-school `SCHOOL_SUPER_ADMIN`. APIs independently check resource/action authority. | — | — |
| `/schools/[schoolId]/result-grading-adoptions` | Active same-school `SCHOOL_SUPER_ADMIN`. APIs independently check resource/action authority. | — | — |
| `/schools/[schoolId]/result-preparation` | Active same-school `TEACHER` with at least one eligible assignment from `readLessonWritingOptions`; assignment, session, class and subject active. | — | — |
| `/schools/[schoolId]/result-publication-preflight` | Active same-school `SCHOOL_SUPER_ADMIN`. APIs independently check resource/action authority. | — | — |
| `/schools/[schoolId]/result-sheet-evidence` | Active same-school `TEACHER` with at least one eligible assignment from `readLessonWritingOptions`; assignment, session, class and subject active. | — | — |
| `/schools/[schoolId]/result-sheet-reviews` | Active same-school Head of Section or Principal with a verified SECTION grant for entry; target data/actions check exact scope separately. | — | — |
| `/schools/[schoolId]/setup` | `school:configure` via `readSchoolSetup`: School Admin or School Super Admin; repeat active role/tenant checks. | — | R, P |
| `/schools/[schoolId]/student-links` | Active same-school `school:configure` (School Admin or School Super Admin); linked records independently checked. | — | — |
| `/schools/[schoolId]/students` | `school:configure` via `readStudentWorkspace`: School Admin or School Super Admin; active role rechecked at read. | — | — |
| `/schools/[schoolId]/timetable` | `school:configure` via `readTimetableSetup`: School Admin or School Super Admin; repeat active role/tenant checks. | — | — |
| `/schools/[schoolId]/trash` | Active same-school `SCHOOL_SUPER_ADMIN` or `TEACHER`; reads/actions separately enforced by trash service. | — | P |

## Exact evidence and remaining gates

- At the frontend source commit above, a local `next build` and production-mode `next start` on loopback passed. `node scripts/verify-protected-page-signout-browser.mjs` visited **52 of 52** protected page routes in fresh unauthenticated Chromium sessions and reached the sign-in form. The test used only a synthetic school identifier and a synthetic release UUID. It did not provision accounts, require a running database, or access school records. This verifies the missing-session **visible entry behavior**, not status codes, cache headers, payload inspection, or authenticated behavior.
- `node --test scripts/protected-page-inventory.test.mjs` passed both checks: every App Router page appears exactly once and every protected page declares a session check and signed-out redirect. This is a source guard, not proof of runtime authorization.
- To repeat, run from repository root against a local production-mode app. Set `MVP_UI_TEST_URL` to its loopback HTTP URL, `PLAYWRIGHT_MODULE` to the Playwright installation if needed, and `CHROME_EXECUTABLE` to Chromium. Use `CHROME_NO_SANDBOX=1` only if required by an isolated test environment.
- Remaining for #3: inventory separately protected APIs/actions, and complete the expired/deleted-session, inactive membership/school, full signed-in role/tenant and transaction-time revocation matrix. No production identity approval or release decision is implied.

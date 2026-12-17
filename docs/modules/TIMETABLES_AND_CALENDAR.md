# Timetables and Academic Calendar

## Scope

Academic calendar, timetable management, class schedules, teacher availability, and conflict detection.

## Requirements

- HM controls primary timetables within scope.
- Principal controls secondary timetables within scope.
- Class and teacher schedules must remain consistent.
- Conflicts must be validated on subject, teacher, room, class, and time dimensions.

## Implementation checkpoint and remaining section authority (2026-10-12)

The current Phase 5 development candidate provides an **administrator-only** timetable room/slot/cancellation API and a school-administration weekly timetable workspace. It uses same-school `school:configure` authority (School Administrator / School Super Admin), an ACTIVE exact teacher/class/subject/session assignment and academic term, and PostgreSQL `btree_gist` exclusions for teacher, class and room collisions on half-open, school-local weekday/minute intervals. Cancellation preserves the slot and append-only audit history. It does not introduce any pupil timetable API, automatic timetable publication or universal bell schedule.

**HM and Principal section-scoped timetable control remains a required feature in this canonical specification, not an accepted omission.** Because the current foundation has not yet implemented verified school-owned Section/class ownership, the new APIs do not grant an HM or Principal unbounded school-wide scheduling permissions. The next section-aware implementation must scope staff to the exact active primary/secondary section, relevant class, session and timetable resources and add real cross-section negative tests before enabling these roles. The same restriction applies to future class/lesson data routes. Staff teaching allocations and room/teacher conflicts remain independently enforced. The new migration, HTTP/browser tests and cross-section access checks are **not yet verified** on the owner-run disposable local database.

## Explicit section prerequisite (draft, not validated)

The school-owned `SchoolSection` and nullable same-school `SchoolClass.sectionId` relationship now provide an authoritative future primary/secondary map, with **no guessed mapping** for existing classes. Verified SECTION scope grants are filtered against active sections of the requested school. Before HM/Principal school-timetable rights can be opened, each timetable transaction must match the requested class to its verified active section and enforce actor role/stage/scope; neither a standalone sectionId nor school-wide `school:configure` suffices. Unverified migration and tests are not permission evidence.

## Audit expectations

- Timetable changes are auditable.
- Historical schedules remain preserved when changes occur.

## Issue #5: administrator timetable UI verification (2026-12-17)

TCH-REQ-001 / T-TCH-001, Phase 5. On the frontend candidate at
`390d295`, a browser-created room duplicate returned HTTP 409 as
expected but displayed the lesson-overlap message. The timetable page also
produced a Next.js request-data diagnostic for the existing session check.
The follow-up uses action-specific form feedback and a neutral page-level
loading boundary. It leaves the authorized async read, all write handlers,
scope checks, conflict rules, and data model unchanged.

On a new disposable PostgreSQL 17.12 database, the exact applied migration
checksum check passed (90/90). Both timetable integration suites passed
(11/11) on the baseline and with the fix. The Chromium check on the patched
development build verified that:

- An administrator can create a room and see its normalized name. A duplicate
  gets room-specific feedback, retains the name entered, and adds no room.
- Teacher, class and room collisions are each refused; a conflict retains the
  entered time, and an adjacent slot is accepted.
- Dismissing cancellation keeps the booking; confirming allows the time to
  be reused. The integration suites verified that cancellation preserves the
  slot and append-only audit event, and that a closed term remains blocked.
- A signed-out visitor is redirected and teacher and foreign-school users do
  not see the timetable. No timetable request-data diagnostic appeared in
  the patched development run.

To replay the browser check against a fresh local test server, set
`MSB_TIMETABLE_FIXTURE` to a private JSON file and run
`node scripts/verify-mvp-timetable-browser.mjs`. Use only a disposable
PostgreSQL fixture, with no bookings or rooms in the target school. The
fixture contains the synthetic target `schoolA` (`ui-timetable-a-<hex>`),
one target-school administrator email (`admin`), one target-school subject
teacher email (`teacher`), and one administrator email from the other school
(`outsider`), all under `example.test`, with a shared ephemeral fixture
`password`. Provide an active `termId`, a base assignment ID (`base`), and
three distinct IDs from the same session: `sameTeacher` uses the base
teacher and a different class, `sameClass` uses the base class and a different
teacher, and `separate` uses the different class and teacher. For local
Chromium, use the same `MVP_UI_TEST_URL`, `PLAYWRIGHT_MODULE` and
`CHROME_EXECUTABLE` convention as the other MVP browser checks. No fixture
file belongs in version control.

**Gate:** the existing administrator timetable slice passed these checks.
HM/Principal section scheduling, full staffing/co-teacher handover,
shared UAT, and production rollout remain open. This evidence adds no
permissions and does not close issue #5.

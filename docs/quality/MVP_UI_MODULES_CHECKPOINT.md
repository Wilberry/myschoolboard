# MVP frontend: application-wide visual pass

**Phase and milestone:** MVP frontend readiness. This checkpoint covers the visual and interaction pass, not a deployment or release decision. MySchoolBoard remains the working name.

## Implemented

- Every existing user-facing route uses the updated visual system: the entry/chooser, school workspace, and 51 existing module routes. The module routes reuse a consistent heading treatment, responsive forms, readable controls, keyboard focus, opaque working surfaces, and a reduced-motion-aware interaction style. Glass is reserved for entry and school identity surfaces rather than data grids.
- The daily attendance register now separates class selection, date and progress, marks, and submission. Its count reflects explicit marks only; controls are locked during requests to prevent changing the class or marks while a roster or submission is pending. The existing API contract and authorizations remain in place.
- Family notices, report cards, and fee records have clearer status presentation. Their private-load, concealment, reauthorization, and print logic remain unchanged.
- Four wide academic tables have named keyboard-focusable scroll containers. Generic access-denied/not-found and error states match the application without showing protected or diagnostic data.

## Requirement and change boundaries

- **ATT-REQ-001:** preserve explicit per-pupil marks, current assignment checks, UTC date behavior, and separate audited corrections.
- **COM-REQ-001 / RES-REQ-001 / FEE-REQ-001:** preserve exact publication, existing audience checks, current fee/report visibility and private print safeguards.
- **USR-REQ-001 / TEN-REQ-001 / SEC-REQ-001:** preserve session and tenant enforcement; no widening of links, destinations, or fields.
- Presentation-only route wrappers, shared CSS, attendance client presentation/state, status styling, tests and docs. No API handler, policy, data model, schema, migration, feature flag, or deployment was changed. No requirement or UAT case is marked complete on this evidence alone.

## Local checks and limits

| Surface | Evidence |
| --- | --- |
| Sign-in, chooser, school workspace | Existing pass rechecked with synthetic School Super Admin, Form Teacher, and Parent. Foreign-school details stayed concealed. |
| Attendance | Synthetic assigned Form Teacher fetched the real roster. Browser verified no default mark, disabled submission until complete, and live progress after marking. The test did not submit a record or exercise correction. |
| Notices, report cards, family fee records | Browser checked authorized page shells at phone, tablet and desktop widths with a synthetic Parent. Approved release, linked-guardian data, inbox delivery, reauthorization after withdrawal and private-print workflows were not exercised. |
| Academic setup, school finance and school trash | Browser checked with the synthetic school owner; direct parent access to academic setup showed the generic not-found state. Mutations and restore flows were not exercised. |
| Plans/subscriptions and platform trash | Browser checked with a synthetic Platform Super Admin. No changes to subscriptions or deleted records. |
| Remaining module routes | Styled and included in the static route-coverage test; individual authenticated browser scenarios remain unrun. |

- The disposable PostgreSQL 17.12 browser run applied all 90 existing migrations. Module smoke checks passed at 390, 768 and 1280 CSS pixels, plus 320 for attendance. Browser checks looked for horizontal overflow and ran automated axe A/AA rules on the main region at 390px. These scans are not manual WCAG certification.
- The coverage and private-panel source tests passed, as did all 222 existing local guard tests. The production build and lint of edited application/test code passed.
- Reproduce from a disposable local test environment using the [school hub fixture convention](MVP_UI_SCHOOL_HUB_CHECKPOINT.md) plus a Platform Super Admin `ops@ui-demo.example.test` and an exact active PRIMARY Form Teacher assignment for an active session, classified class and synthetic pupil enrolled as `DEMO-001`. Run `node scripts/verify-mvp-modules-browser.mjs` with the same loopback, browser, axe, and ephemeral-password variables. No live credentials or records are used.

## School session-loading follow-up

An isolated development run reproduced the Next.js 16.4.6 uncached-data validation warning on attendance, notices, report cards, academic setup, school finance, and family fees. The shared school layout already protects initial rendering with a neutral fallback, but navigation within that layout needs a boundary in each affected destination segment. These six page entry points now render a school-neutral, accessible status while the unchanged async page verifies the session and role. No private data cache, opt-out of validation, new redirects, headers, feature flags, or data mutations were added. The existing request-bound session and role-check code remains unchanged for **USR-REQ-001 / TEN-REQ-001 / SEC-REQ-001**.

- In a Next.js development server with a disposable PostgreSQL database and synthetic roles, all six signed-out redirects, permitted client navigations, permitted direct visits, and foreign-school denials passed. Three additional wrong-role denials passed. The formerly reproduced uncached-data/instant diagnostics did not recur. The same assertions passed against a local production-mode build; permitted responses for all six returned `Cache-Control: private, no-cache, no-store, max-age=0, must-revalidate`. Direct page responses still use Next.js streaming semantics: the browser renders the existing denied UI even when the transport begins with HTTP 200. Protected API status handling was not changed.
- Production build, type checking, scoped ESLint/Prettier, and all 223 registered local guard tests passed. Run `node scripts/verify-mvp-school-session-rendering.mjs` with the same loopback, Chromium, and ephemeral fixture-password settings described above. The synthetic school and foreign school IDs are `mvp-ui-school` and `mvp-ui-foreign`, respectively. No changes to the database schema or real data were required.
- **Exit gate:** passed for local rendering and role-boundary regression on the six reported routes only. Other routes were not evaluated for equivalent navigation diagnostics. This follow-up does not close shared UAT or deployment.

## Exit gate

The route-level visual pass and representative local checks passed. Full shared UAT, including UAT-04 corrections, UAT-06 publish/withdraw and UAT-08 notices/inbox delivery, is still open; this is not evidence of deployment readiness.

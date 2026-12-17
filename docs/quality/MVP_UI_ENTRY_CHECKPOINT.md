# MVP interface: sign-in and school chooser

**Milestone:** MVP interface development; first slice only. Baseline: `ee71155`.
This checkpoint is not a product launch, shared UAT result, or production readiness decision.

## Scope and design

- Signed-out and loading states on `/` use a responsive entry layout. The form stays first; a companion panel with static feature labels, restrained motion and translucent surfaces appears on wider screens. These labels are not links or live school data.
- The authenticated school chooser presents the existing memberships and eligible destinations in cards with wrapping actions. The layout stacks at narrow widths; the no-membership state remains explicit.
- The evergreen palette is provisional and scoped to these entry surfaces. The product name stays MySchoolBoard. No new runtime dependency is required.
- Changes: `app/page.tsx`, `app/layout.tsx`, `app/mvp-ui.css`, and `scripts/verify-mvp-entry-browser.mjs`. No migrations, API changes, new permissions, feature-flag changes, or live school data.

## Requirement boundaries

- **USR-REQ-001 / SEC-REQ-001:** preserve server-side sign-in and session behavior. The new presentation supports labeled controls, visible keyboard focus, an actionable failure message, and reduced-motion preferences.
- **TEN-REQ-001:** preserve the active-membership / active-school queries and the existing per-role link conditions. Destination routes still authenticate and authorize independently. No authenticated data is added to the anonymous view.
- **PLAT-REQ-001:** preserve the exact Platform Super Admin console-link condition.
- Responsive UX: verify the real entry route at phone, tablet, and desktop widths. This slice does not change completion status for these requirements.

## Local verification

- Production build, TypeScript, and lint of both touched TSX files passed.
- Existing school private-rendering and MVP provisioning guard suites passed (the latter with the `tsx` loader on this Node runtime).
- Chromium passed at 320, 390, 768, 1024, and 1440 CSS pixels: no horizontal scroll, sequential visible keyboard focus, and zero automated axe violations in the main region under the selected WCAG A/AA tags. At desktop width the check also verified reduced motion and recovery after a **mocked** denied sign-in.
- To reproduce, start a local development server with the repo's ordinary dev configuration and run `node scripts/verify-mvp-entry-browser.mjs`. Use `MVP_UI_TEST_URL` for a different loopback port, `PLAYWRIGHT_MODULE` for an external `playwright-core` install, `CHROME_EXECUTABLE` for Chromium, and `AXE_SCRIPT` to enable the accessibility scan. Use `CHROME_NO_SANDBOX=1` only when required by an isolated test runner. The credential form test intercepts the request before it reaches auth.

**Exit gate:** anonymous entry smoke checks passed. Authenticated chooser layout and end-to-end UAT remain unverified; do not use this result to approve release or grant access.

## Next work

1. Apply the owner's visual references to the shared tokens, then verify the signed-in chooser with synthetic, role-specific accounts.
2. Redesign the school workspace navigation around the current role and permitted destinations. Include empty, narrow-width, keyboard and denied-access states.
3. Apply shared controls and feedback patterns to the highest-priority UAT journeys: teacher attendance and lesson work, guardian/student notices and reports, and school administration. Test with the documented synthetic role matrix; keep authorization, publication and financial workflows unchanged unless separately specified.

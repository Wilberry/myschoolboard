# MVP interface: role-aware school hub

**Scope:** frontend development, after the MVP entry refresh. No release or shared UAT.

## Design and behavior

- The school detail route now presents a green-and-white directory with teal depth, small lime accents and one frosted identity panel. Forms and dense link areas stay opaque. Motion is optional when the OS requests reduced motion.
- Existing links are grouped into communication, teaching and learning, assessments and results, and administration. Groups with no eligible links are omitted. Link text and route availability are unchanged.
- On narrow screens the identity and category cards stack. The page title, role, and return link remain easy to find.
- The visual references informed color, spacing and glass treatment only; no screenshot artwork or third-party logos are shipped.

## Requirements and files

- **SCH-REQ-001:** make access to existing role-appropriate school setup discoverable without changing academic setup behavior.
- **USR-REQ-001 / TEN-REQ-001 / SEC-REQ-001:** preserve the access checks, verified reviewer predicates, active membership and tenant boundaries. Existing feature flags and destination checks remain authoritative.
- Changed: `app/schools/[schoolId]/page.tsx`, `app/mvp-ui.css`, `src/components/school-workspace-section.tsx`, navigation docs, and the browser smoke script.
- No migration, database model, production configuration, backend code, external publication, or authorization rule changed.

## Evidence

- Build, type check, and lint of edited TSX and browser files passed. Fifteen existing rendering, provisioning, and result preparation guard checks passed. A TypeScript AST comparison found all 40 school destinations and their guarding expressions unchanged.
- All 90 existing migrations applied in an ephemeral PostgreSQL 17.12 test cluster. Chromium exercised actual Better Auth sign-in with synthetic school owner, Form Teacher, and parent accounts. The owner sees administration and report publication; the Form Teacher sees attendance, not administration or assessment approval; the parent sees the restricted school details state. The unaffiliated school did not disclose its name or workspace.
- The signed-in home chooser passed at 320, 390, 768, and 1440 CSS pixels; the owner hub passed at 320, 390, 768, 1024, and 1440. The Form Teacher hub passed at 390 and 1440. Width checks found no horizontal overflow; automated axe checks in the main region found no violations for the selected A/AA rule tags. Keyboard focus and reduced motion were checked on the owner hub. These checks are not full accessibility certification.

To rerun the signed-in smoke script, use a disposable local database with an active school `mvp-ui-school` named Orchard Demo School and a separate `mvp-ui-foreign` named Foreign Demo School. Create `owner@ui-demo.example.test`, `form@ui-demo.example.test`, and `parent@ui-demo.example.test` with active memberships only in the first school, respectively School Super Admin, Form Teacher, and Parent. Give them an ephemeral fixture password, set it for the runner only via `MVP_UI_SYNTHETIC_PASSWORD`, and run `node scripts/verify-mvp-school-hub-browser.mjs` against a loopback-only server. Optional browser, axe, and loopback settings follow the [entry checkpoint](./MVP_UI_ENTRY_CHECKPOINT.md). Do not use real school accounts or a shared database.

**Exit gate:** the tested local entry and school hub slice passed. Module screens and full role-based UAT remain open. Continue with Form Teacher attendance entry and family-facing notices and reports.

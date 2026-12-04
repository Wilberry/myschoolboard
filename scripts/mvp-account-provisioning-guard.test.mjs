import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

process.env.NODE_ENV = "test";
process.env.DATABASE_URL ??=
  "postgresql://myschoolboard_runtime:test@127.0.0.1:55432/myschoolboard_mvp";
process.env.BETTER_AUTH_SECRET ??=
  "test-secret-that-is-at-least-32-characters-long";
process.env.BETTER_AUTH_URL ??= "http://localhost:3117";

const root = new URL("../", import.meta.url);

test("School Admin cannot grant admin roles", async () => {
  const { canSchoolAdminGrant } =
    await import("../src/modules/provisioning/account-provisioning-service.ts");
  assert.equal(canSchoolAdminGrant("SCHOOL_ADMIN", "SCHOOL_ADMIN"), false);
  assert.equal(
    canSchoolAdminGrant("SCHOOL_ADMIN", "SCHOOL_SUPER_ADMIN"),
    false,
  );
  assert.equal(canSchoolAdminGrant("SCHOOL_ADMIN", "TEACHER"), true);
  assert.equal(
    canSchoolAdminGrant("SCHOOL_SUPER_ADMIN", "SCHOOL_SUPER_ADMIN"),
    true,
  );
});

test("school provisioning is create-only and cannot rotate existing identities", async () => {
  const service = await readFile(
    new URL("src/modules/provisioning/account-provisioning-service.ts", root),
    "utf8",
  );
  assert.match(service, /if \(scope === "school" && user\)/);
  assert.match(service, /throw new AccountProvisioningError\("FORBIDDEN"\)/);
});

test("MVP account provisioning uses synthetic-only inputs and private credential storage", async () => {
  const service = await readFile(
    new URL("src/modules/provisioning/account-provisioning-service.ts", root),
    "utf8",
  );
  assert.match(service, /@example\.test/);
  assert.match(service, /mvp-role-accounts\.json/);
  assert.match(service, /0o600/);
  assert.match(service, /deleteUserSessions/);
  assert.match(service, /restoreMembership/);
  assert.match(service, /myschoolboard_mvp/);
  assert.match(service, /myschoolboard_runtime/);
});

test("platform and school provisioning routes require trusted origin and fail closed", async () => {
  for (const path of [
    "app/api/platform/schools/[schoolId]/memberships/route.ts",
    "app/api/schools/[schoolId]/memberships/route.ts",
  ]) {
    const route = await readFile(new URL(path, root), "utf8");
    assert.match(route, /UNAUTHENTICATED/);
    assert.match(route, /FORBIDDEN/);
    assert.match(route, /Invalid origin/);
    assert.match(route, /private, no-store/);
  }
});

test("feature flag controls both school and platform provisioning UI", async () => {
  const schoolPage = await readFile(
    new URL("app/schools/[schoolId]/page.tsx", root),
    "utf8",
  );
  const platformPage = await readFile(
    new URL("app/platform/page.tsx", root),
    "utf8",
  );
  assert.match(schoolPage, /process\.env\.MVP_ACCOUNT_PROVISIONING === "1"/);
  assert.match(platformPage, /process\.env\.MVP_ACCOUNT_PROVISIONING === "1"/);
});

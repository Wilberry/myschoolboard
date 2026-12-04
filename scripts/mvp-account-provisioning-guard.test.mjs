import test from "node:test";
import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

const root = new URL("../", import.meta.url);

test("MVP account provisioning uses synthetic-only inputs and private credential storage", async () => {
  const service = await readFile(
    new URL("src/modules/provisioning/account-provisioning-service.ts", root),
    "utf8",
  );
  assert.match(service, /@example\.test/);
  assert.match(service, /mvp-role-accounts\.json/);
  assert.match(service, /0o600/);
  assert.match(service, /deleteUserSessions/);
  assert.match(service, /school:configure/);
  assert.match(service, /platform:manage/);
});

test("platform and school provisioning routes are fail-closed", async () => {
  for (const path of [
    "app/api/platform/schools/[schoolId]/memberships/route.ts",
    "app/api/schools/[schoolId]/memberships/route.ts",
  ]) {
    const route = await readFile(new URL(path, root), "utf8");
    assert.match(route, /UNAUTHENTICATED/);
    assert.match(route, /FORBIDDEN/);
    assert.match(route, /private, no-store/);
  }
});

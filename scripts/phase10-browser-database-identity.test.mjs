import assert from "node:assert/strict";
import test from "node:test";
import { assertLocalPhase10BrowserDatabaseMode } from "./phase10-browser-database-identity.mjs";

function environment(overrides = {}) {
  const databaseUrl =
    "postgresql://synthetic:synthetic-password@127.0.0.1:5434/myschoolboard_test?schema=public";
  return {
    PHASE10_BROWSER_LOCAL_ATTESTED: "1",
    NODE_ENV: "test",
    TEST_DATABASE_DISPOSABLE: "1",
    ALLOW_DEMO_SEED: "1",
    DATABASE_URL: databaseUrl,
    TEST_DATABASE_URL: databaseUrl,
    BETTER_AUTH_SECRET: "synthetic-browser-test-secret-at-least-32",
    BETTER_AUTH_URL: "http://localhost:3001",
    DEV_ADMIN_EMAIL: "browser-admin@myschoolboard.test",
    DEV_ADMIN_PASSWORD: "synthetic-browser-admin-password",
    PHASE9_TEST_DATABASE_NONCE: "a".repeat(48),
    ...overrides,
  };
}

test("accepts only the explicitly attested loopback disposable browser target", () => {
  assertLocalPhase10BrowserDatabaseMode(environment());
});

test("rejects mixing local attestation with an external container identity file", () => {
  assert.throws(() =>
    assertLocalPhase10BrowserDatabaseMode(
      environment({ PHASE10_DISPOSABLE_IDENTITY_FILE: "/tmp/identity.json" }),
    ),
  );
});

test("rejects a non-loopback or non-test database target", () => {
  for (const databaseUrl of [
    "postgresql://synthetic:pw@db.example.test:5434/myschoolboard_test?schema=public",
    "postgresql://synthetic:pw@127.0.0.1:5433/myschoolboard?schema=public",
  ]) {
    assert.throws(() =>
      assertLocalPhase10BrowserDatabaseMode(
        environment({
          DATABASE_URL: databaseUrl,
          TEST_DATABASE_URL: databaseUrl,
        }),
      ),
    );
  }
});

test("rejects enabled application capabilities in the browser runner process", () => {
  assert.throws(() =>
    assertLocalPhase10BrowserDatabaseMode(
      environment({ PHASE10_INAPP_ENABLED: "true" }),
    ),
  );
});

test("requires the matching loopback authentication origin", () => {
  assert.throws(() =>
    assertLocalPhase10BrowserDatabaseMode(
      environment({ BETTER_AUTH_URL: "http://127.0.0.1:3001" }),
    ),
  );
});

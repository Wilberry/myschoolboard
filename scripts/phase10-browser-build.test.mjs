import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { test } from "node:test";
import {
  assertBuildIdentity,
  buildIdentity,
} from "./phase10-browser-build.mjs";

test("the shared build attests source, artifact bytes and Next build ID", () => {
  const root = mkdtempSync(join(tmpdir(), "msb-build-test-"));
  try {
    const build = join(root, ".next");
    mkdirSync(join(build, "server"), { recursive: true });
    writeFileSync(join(build, "BUILD_ID"), "original\n");
    const entry = join(build, "server", "entry.js");
    writeFileSync(entry, "original");
    const recorded = buildIdentity(root, "source");
    assertBuildIdentity(recorded, buildIdentity(root, "source"));
    assert.throws(
      () => assertBuildIdentity(recorded, buildIdentity(root, "other")),
      /source/,
    );
    writeFileSync(entry, "changed");
    assert.throws(
      () => assertBuildIdentity(recorded, buildIdentity(root, "source")),
      /sha256/,
    );
    writeFileSync(join(build, "BUILD_ID"), "different\n");
    assert.throws(
      () => assertBuildIdentity(recorded, buildIdentity(root, "source")),
      /buildId/,
    );
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});

import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";

const entry = "app/page.tsx";
const hub = "app/schools/[schoolId]/page.tsx";

test("every existing module route uses the shared frontend shell", () => {
  const modules = globSync("app/**/page.tsx").filter(
    (path) => path !== entry && path !== hub,
  );
  assert.ok(modules.length > 0);
  for (const path of modules) {
    const source = readFileSync(path, "utf8");
    assert.match(source, /className="workspace module-workspace/, path);
    assert.match(
      source,
      /className="(?:module-intro|workspace-heading-row)"/,
      path,
    );
  }
});

test("the two private report and notice panels keep their concealment attributes", () => {
  const reports = readFileSync(
    "src/components/published-reports-workspace.tsx",
    "utf8",
  );
  const notices = readFileSync("src/components/notice-workspace.tsx", "utf8");
  assert.match(
    reports,
    /className="recipient-report-cards"\s+hidden=\{reports\.length === 0\}/,
  );
  assert.match(notices, /ref=\{panel\} hidden=\{!view\}/);
});

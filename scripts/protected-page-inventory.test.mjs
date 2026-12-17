import assert from "node:assert/strict";
import { globSync, readFileSync } from "node:fs";
import { test } from "node:test";

const source = (path) => readFileSync(path, "utf8");
const pages = globSync("app/**/page.tsx").sort();
const routePath = (page) => page.slice(3, -9) || "/";

test("the protected frontend inventory lists each page route once", () => {
  const inventory = source("docs/quality/PROTECTED_PAGE_ENTRY_MATRIX.md");
  const documented = [...inventory.matchAll(/^\| `(\/[^\n`]+|\/)` \|/gm)]
    .map(([, path]) => path)
    .sort();
  assert.deepEqual(documented, pages.map(routePath).sort());
});

test("every protected page declares a session check and signed-out redirect", () => {
  for (const page of pages) {
    const content = source(page);
    assert.match(content, /auth\.api\.getSession\(/, page);
    if (routePath(page) !== "/") {
      assert.match(content, /if \(!session\)\s*\{?\s*redirect\("\/"\)/, page);
    }
  }
});

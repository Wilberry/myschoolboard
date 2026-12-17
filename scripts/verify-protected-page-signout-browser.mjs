import assert from "node:assert/strict";
import { globSync } from "node:fs";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE ?? "playwright-core",
);
const origin = new URL(process.env.MVP_UI_TEST_URL ?? "http://127.0.0.1:3130");
assert.equal(origin.protocol, "http:");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(origin.hostname));
const routeFixture = {
  "[schoolId]": "mvp-ui-signed-out-school",
  "[releaseId]": "00000000-0000-4000-8000-000000000001",
};

const paths = globSync("app/**/page.tsx")
  .filter((path) => path !== "app/page.tsx")
  .sort()
  .map((path) =>
    path
      .slice(3, -9)
      .split("/")
      .map((part) => {
        if (!part.includes("[")) return part;
        assert.ok(
          Object.hasOwn(routeFixture, part),
          `No browser fixture declared for ${path}`,
        );
        return routeFixture[part];
      })
      .join("/"),
  );
assert.ok(paths.length > 0);
const browser = await chromium.launch({
  executablePath: process.env.CHROME_EXECUTABLE ?? "/usr/bin/chromium",
  headless: true,
  args: process.env.CHROME_NO_SANDBOX === "1" ? ["--no-sandbox"] : [],
});
const failures = [];
try {
  await Promise.all(
    Array.from({ length: 4 }, async (_, worker) => {
      const context = await browser.newContext();
      try {
        for (const path of paths.filter((_, i) => i % 4 === worker)) {
          const page = await context.newPage();
          try {
            await page.goto(new URL(path, origin).href, {
              waitUntil: "domcontentloaded",
            });
            await page.waitForURL(new URL("/", origin).href, {
              timeout: 15000,
            });
            await page
              .getByRole("button", { name: "Sign in", exact: true })
              .waitFor({ timeout: 15000 });
            console.log(`PASS signed-out page guard: ${path}`);
          } catch (error) {
            failures.push(path);
            console.error(
              `FAIL signed-out page guard: ${path}: ${error.message}`,
            );
          } finally {
            await page.close();
          }
        }
      } finally {
        await context.close();
      }
    }),
  );
} finally {
  await browser.close();
}

assert.deepEqual(
  failures.sort(),
  [],
  "Protected pages that did not return to sign-in",
);
console.log(
  `PASS: ${paths.length} protected page entry points reached sign-in in a fresh anonymous browser session.`,
);

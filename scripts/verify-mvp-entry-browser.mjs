// Anonymous UI smoke test. The denied sign-in is mocked; no credentials, database,
// running application state, or deployed environment is needed beyond local dev.
import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE ?? "playwright-core",
);
const base = new URL(process.env.MVP_UI_TEST_URL ?? "http://127.0.0.1:3119");
assert.equal(base.protocol, "http:");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(base.hostname));

const browser = await chromium.launch({
  executablePath: process.env.CHROME_EXECUTABLE ?? "/usr/bin/chromium",
  headless: true,
  args: process.env.CHROME_NO_SANDBOX === "1" ? ["--no-sandbox"] : [],
});

try {
  for (const width of [320, 390, 768, 1024, 1440]) {
    const page = await browser.newPage({ viewport: { width, height: 850 } });
    await page.goto(base.href);
    await page.getByRole("heading", { name: "Welcome back." }).waitFor();
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
      `Unexpected horizontal scrolling at ${width}px`,
    );
    assert.equal(
      await page.getByRole("complementary").isVisible(),
      width > 800,
    );

    const email = page.getByLabel("Email address");
    const password = page.getByLabel("Password", { exact: true });
    const submit = page.getByRole("button", { name: "Sign in", exact: true });
    await page.keyboard.press("Tab");
    assert.ok(await email.evaluate((input) => input.matches(":focus-visible")));
    await page.keyboard.press("Tab");
    assert.ok(
      await password.evaluate((input) => input.matches(":focus-visible")),
    );
    await page.keyboard.press("Tab");
    assert.ok(
      await submit.evaluate((button) => button.matches(":focus-visible")),
    );

    if (process.env.AXE_SCRIPT) {
      await page.addScriptTag({ path: process.env.AXE_SCRIPT });
      const violations = await page.evaluate(async () => {
        const result = await globalThis.axe.run(
          document.querySelector("main"),
          {
            runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
          },
        );
        return result.violations.map(({ id, nodes }) => ({
          id,
          targets: nodes.map(({ target }) => target),
        }));
      });
      assert.deepEqual(violations, []);
    }

    if (width === 1440) {
      await page.emulateMedia({ reducedMotion: "reduce" });
      assert.equal(
        await page
          .locator(".entry-preview")
          .evaluate((node) => getComputedStyle(node).animationName),
        "none",
      );
      await page.route("**/api/auth/sign-in/email", (route) =>
        route.fulfill({
          status: 401,
          json: { message: "Invalid credentials" },
        }),
      );
      await email.fill("ui-smoke@example.test");
      await password.fill("not-a-real-password");
      await submit.click();
      const alert = page
        .getByRole("alert")
        .filter({ hasText: "Sign-in failed" });
      await alert.waitFor();
      assert.ok(await submit.isEnabled());
    }
    await page.close();
    console.log(
      `PASS ${width}px: sign-in layout, contrast scan when enabled, and keyboard focus`,
    );
  }
} finally {
  await browser.close();
}

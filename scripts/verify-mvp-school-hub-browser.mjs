import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE ?? "playwright-core",
);
const base = new URL(process.env.MVP_UI_TEST_URL ?? "http://127.0.0.1:3123");
assert.equal(base.protocol, "http:");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(base.hostname));
const password = process.env.MVP_UI_SYNTHETIC_PASSWORD;
assert.ok(
  password,
  "Set the ephemeral password for your disposable UI fixtures.",
);

const browser = await chromium.launch({
  executablePath: process.env.CHROME_EXECUTABLE ?? "/usr/bin/chromium",
  headless: true,
  args: process.env.CHROME_NO_SANDBOX === "1" ? ["--no-sandbox"] : [],
});
const school = "/schools/mvp-ui-school";
const foreign = "/schools/mvp-ui-foreign";

async function signIn(alias) {
  const page = await browser.newPage({
    viewport: { width: 1440, height: 900 },
  });
  await page.goto(base.href);
  await page.getByLabel("Email address").fill(`${alias}@ui-demo.example.test`);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("heading", { name: "Orchard Demo School" }).waitFor();
  return page;
}

async function responsive(page, widths) {
  for (const width of widths) {
    await page.setViewportSize({ width, height: 900 });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
      `Overflow at ${width}px`,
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
  }
}

try {
  const admin = await signIn("owner");
  await responsive(admin, [320, 390, 768, 1440]);
  await admin.getByRole("link", { name: "View details" }).click();
  await admin.waitForURL(new URL(school, base).href);
  await admin.getByRole("heading", { name: "School administration" }).waitFor();
  assert.equal(
    await admin
      .getByRole("link", { name: "Configure academic structure" })
      .count(),
    1,
  );
  assert.equal(
    await admin
      .getByRole("link", { name: "Publish report cards", exact: true })
      .count(),
    1,
  );
  assert.equal(
    await admin
      .getByRole("link", { name: "Take class attendance (Form Teacher)" })
      .count(),
    0,
  );
  await responsive(admin, [320, 390, 768, 1024, 1440]);
  await admin.getByRole("link", { name: "MySchoolBoard home" }).focus();
  await admin.keyboard.press("Tab");
  assert.ok(
    await admin
      .getByRole("link", { name: "Back to workspace" })
      .evaluate((link) => link.matches(":focus-visible")),
  );
  await admin.emulateMedia({ reducedMotion: "reduce" });
  assert.equal(
    await admin
      .locator(".school-hub-glass")
      .evaluate((panel) => getComputedStyle(panel).animationName),
    "none",
  );
  if (process.env.MVP_UI_PREVIEW_DIR) {
    await admin.addStyleTag({
      content: "nextjs-portal{display:none!important}",
    });
    await admin.evaluate(() => document.activeElement?.blur());
    for (const [width, label] of [
      [1440, "desktop"],
      [390, "mobile"],
    ]) {
      await admin.setViewportSize({ width, height: 900 });
      await admin.screenshot({
        path: `${process.env.MVP_UI_PREVIEW_DIR}/MySchoolBoard-school-hub-${label}.png`,
      });
    }
  }
  await admin.goto(new URL(foreign, base).href);
  await admin.getByText(/This page could not be found/).waitFor();
  assert.equal(
    await admin.getByText("Foreign Demo School", { exact: true }).count(),
    0,
  );
  await admin.close();

  const form = await signIn("form");
  await form.getByRole("link", { name: "View details" }).click();
  await form.waitForURL(new URL(school, base).href);
  await form
    .getByRole("link", { name: "Take class attendance (Form Teacher)" })
    .waitFor();
  for (const name of ["Assessments & results", "School administration"]) {
    assert.equal(
      await form.getByRole("heading", { name, exact: true }).count(),
      0,
    );
  }
  await responsive(form, [390, 1440]);
  await form.close();

  const parent = await signIn("parent");
  await parent.getByText("Details restricted", { exact: true }).waitFor();
  assert.equal(
    await parent.getByRole("link", { name: "View details" }).count(),
    0,
  );
  await parent.goto(new URL(school, base).href);
  await parent.getByText(/This page could not be found/).waitFor();
  assert.equal(
    await parent
      .getByRole("heading", { name: "School administration" })
      .count(),
    0,
  );
  await parent.close();

  console.log(
    "PASS: synthetic owner, form teacher and parent sign-in, school chooser, preserved role navigation, tenant denial, viewport layout, and reduced motion.",
  );
} finally {
  await browser.close();
}

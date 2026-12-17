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
const school = "/schools/mvp-ui-school";

const browser = await chromium.launch({
  executablePath: process.env.CHROME_EXECUTABLE ?? "/usr/bin/chromium",
  headless: true,
  args: process.env.CHROME_NO_SANDBOX === "1" ? ["--no-sandbox"] : [],
});
async function signIn(alias) {
  const page = await browser.newPage({
    viewport: { width: 1280, height: 850 },
  });
  await page.goto(base.href);
  await page.getByLabel("Email address").fill(`${alias}@ui-demo.example.test`);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("heading", { name: /Good to see you/ }).waitFor();
  return page;
}

async function inspect(page, path, heading, widths = [390, 768, 1280]) {
  await page.goto(new URL(path, base).href);
  const activeMain = page.locator(
    "main.module-workspace:not(.module-loading):visible",
  );
  const notFound = heading === "This page could not be found.";
  const main = notFound
    ? page.locator("main.module-workspace.module-loading:visible")
    : activeMain;
  await main.getByRole("heading", { name: heading, level: 1 }).waitFor();
  assert.equal(await main.count(), 1);
  for (const width of widths) {
    await page.setViewportSize({ width, height: 850 });
    assert.equal(
      await page.evaluate(() => document.documentElement.scrollWidth),
      width,
      `${path} overflow at ${width}px`,
    );
    if (process.env.AXE_SCRIPT && width === 390) {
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
      assert.deepEqual(violations, [], path);
    }
  }
  console.log("PASS module:", path);
}

try {
  const teacher = await signIn("form");
  await inspect(
    teacher,
    `${school}/attendance`,
    "Class attendance",
    [320, 390, 768, 1280],
  );
  await teacher
    .getByLabel("Assigned class and session")
    .selectOption({ index: 1 });
  await teacher
    .getByRole("button", { name: "Load verified class roster" })
    .click();
  const mark = teacher.getByLabel(/DEMO-001/);
  await mark.waitFor();
  const submit = teacher.getByRole("button", {
    name: "Submit complete register",
  });
  assert.equal(await mark.inputValue(), "");
  assert.ok(await submit.isDisabled());
  await teacher.getByText("0 of 1 marked", { exact: true }).waitFor();
  await mark.selectOption("PRESENT");
  await teacher.getByText("1 of 1 marked", { exact: true }).waitFor();
  assert.ok(await submit.isEnabled());
  await teacher.setViewportSize({ width: 390, height: 850 });
  assert.equal(
    await teacher.evaluate(() => document.documentElement.scrollWidth),
    390,
  );
  if (process.env.MVP_UI_PREVIEW_DIR) {
    await teacher.addStyleTag({
      content: "nextjs-portal{display:none!important}",
    });
    await teacher.screenshot({
      path: `${process.env.MVP_UI_PREVIEW_DIR}/MySchoolBoard-attendance-mobile.png`,
      fullPage: true,
    });
  }
  // No POST to a register is needed for this interaction check.
  await teacher.close();

  const parent = await signIn("parent");
  await inspect(parent, `${school}/notices`, "Official school notices");
  await inspect(parent, `${school}/reports`, "Report cards");
  await inspect(parent, `${school}/my-fees`, "School fee records");
  await inspect(parent, `${school}/setup`, "This page could not be found.");
  await parent.close();

  const owner = await signIn("owner");
  await inspect(owner, `${school}/setup`, "Academic setup");
  await inspect(owner, `${school}/finance`, "Fees and payments");
  await inspect(owner, `${school}/trash`, "Trash and recovery");
  if (process.env.MVP_UI_PREVIEW_DIR) {
    await owner.goto(new URL(`${school}/setup`, base).href);
    await owner.getByRole("heading", { name: "Academic setup" }).waitFor();
    await owner.addStyleTag({
      content: "nextjs-portal{display:none!important}",
    });
    await owner.screenshot({
      path: `${process.env.MVP_UI_PREVIEW_DIR}/MySchoolBoard-academic-setup-desktop.png`,
    });
  }
  await owner.close();

  const ops = await signIn("ops");
  await inspect(ops, "/platform", "Plans and school subscriptions");
  await inspect(ops, "/platform/trash", "Platform trash");
  await ops.close();
} finally {
  await browser.close();
}

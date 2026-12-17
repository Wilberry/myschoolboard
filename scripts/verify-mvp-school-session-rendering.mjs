import assert from "node:assert/strict";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE ?? "playwright-core",
);
const base = new URL(process.env.MVP_UI_TEST_URL ?? "http://127.0.0.1:3127");
assert.equal(base.protocol, "http:");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(base.hostname));
const password = process.env.MVP_UI_SYNTHETIC_PASSWORD;
assert.ok(
  password,
  "Use the ephemeral password for your disposable UI fixtures.",
);
const schoolPath = "/schools/mvp-ui-school";
const foreignPath = "/schools/mvp-ui-foreign";
const routes = [
  {
    alias: "form",
    route: "attendance",
    title: "Class attendance",
    fromSchool: true,
  },
  {
    alias: "parent",
    route: "notices",
    title: "Official school notices",
    noStore: true,
  },
  { alias: "parent", route: "reports", title: "Report cards", noStore: true },
  {
    alias: "parent",
    route: "my-fees",
    title: "School fee records",
    noStore: true,
  },
  { alias: "owner", route: "setup", title: "Academic setup", fromSchool: true },
  {
    alias: "owner",
    route: "finance",
    title: "Fees and payments",
    noStore: true,
  },
];
const browser = await chromium.launch({
  executablePath: process.env.CHROME_EXECUTABLE ?? "/usr/bin/chromium",
  headless: true,
  args: process.env.CHROME_NO_SANDBOX === "1" ? ["--no-sandbox"] : [],
});
const originRelative = (p) => new URL(p, base).href;

async function logIn(alias) {
  const page = await browser.newPage();
  await page.goto(base.href);
  await page.getByLabel("Email address").fill(`${alias}@ui-demo.example.test`);
  await page.getByLabel("Password", { exact: true }).fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page.getByRole("heading", { name: /Good to see you/ }).waitFor();
  return page;
}

try {
  const anonymous = await browser.newPage();
  for (const { route, title } of routes) {
    const response = await anonymous.goto(
      originRelative(`${schoolPath}/${route}`),
    );
    await anonymous.waitForURL(base.href);
    await anonymous
      .getByRole("button", { name: "Sign in", exact: true })
      .waitFor();
    assert.equal(
      await anonymous
        .getByRole("heading", { name: title, exact: true })
        .count(),
      0,
    );
    assert.equal(await anonymous.getByText("Orchard Demo School").count(), 0);
    console.log(
      "PASS signed-out redirect",
      route,
      "final HTTP",
      response?.status(),
    );
  }
  await anonymous.close();

  for (const alias of ["form", "parent", "owner"]) {
    const page = await logIn(alias);
    for (const { route, title, fromSchool, noStore } of routes.filter(
      (r) => r.alias === alias,
    )) {
      await page.goto(fromSchool ? originRelative(schoolPath) : base.href);
      await page.locator(`a[href="${schoolPath}/${route}"]`).click();
      await page.waitForURL(originRelative(`${schoolPath}/${route}`));
      await page
        .getByRole("heading", { name: title, exact: true, level: 1 })
        .waitFor();
      const direct = await page.goto(originRelative(`${schoolPath}/${route}`));
      await page
        .getByRole("heading", { name: title, exact: true, level: 1 })
        .waitFor();
      const header = direct?.headers()["cache-control"];
      if (noStore) {
        assert.match(header ?? "", /no-store/i);
      }
      const denial = await page.goto(originRelative(`${foreignPath}/${route}`));
      await page
        .getByRole("heading", {
          name: "This page could not be found.",
          level: 1,
        })
        .waitFor();
      assert.equal(
        await page.getByRole("heading", { name: title, exact: true }).count(),
        0,
      );
      assert.equal(await page.getByText("Foreign Demo School").count(), 0);
      console.log(
        "PASS client/direct/foreign denial",
        route,
        "HTTP",
        direct?.status(),
        denial?.status(),
        "cache-control",
        header,
      );
    }
    if (alias === "parent") {
      for (const route of ["setup", "finance", "attendance"]) {
        await page.goto(originRelative(`${schoolPath}/${route}`));
        await page
          .getByRole("heading", {
            name: "This page could not be found.",
            level: 1,
          })
          .waitFor();
        console.log("PASS wrong-role denial", route);
      }
    }
    await page.close();
  }
} finally {
  await browser.close();
}

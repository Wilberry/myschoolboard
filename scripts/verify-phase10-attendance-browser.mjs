// Focused real-browser coverage for an existing, nonce-attested synthetic
// attendance correction fixture. Never stages data or accesses arbitrary hosts.
import assert from "node:assert/strict";
import { readFile, writeFile, stat } from "node:fs/promises";
import { createRequire } from "node:module";
import { verifyPhase9DatabaseIdentity } from "./verify-phase9-disposable.mjs";

verifyPhase9DatabaseIdentity(process.env);
assert.equal(process.env.BETTER_AUTH_URL, "http://localhost:3001");
assert.equal(process.env.PHASE10_ATTENDANCE_BROWSER_LOCAL_ATTESTED, "1");
const fixturePath = process.env.PHASE10_ATTENDANCE_BROWSER_FIXTURE_FILE;
assert.match(fixturePath ?? "", /^\/tmp\/phase10-attendance-[\w-]+\.json$/);
assert.equal((await stat(fixturePath)).mode & 0o777, 0o600);
const f = JSON.parse(await readFile(fixturePath, "utf8"));
assert.match(f.tag, /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i);
assert.match(f.school, /^correction-school-a-/);
assert.match(f.foreign, /^correction-school-b-/);
assert.ok(f.school !== f.foreign && f.registerA && f.registerB);
assert.ok(
  f.browserRegister &&
    f.browserCorrectionId &&
    f.reviewerNotificationId &&
    f.requesterNotificationId,
);
assert.ok(
  typeof f.password === "string" &&
    f.password.startsWith("synthetic-correction-auth-password"),
);

const require = createRequire(import.meta.url);
const playwrightPath = process.env.PLAYWRIGHT_MODULE;
assert.ok(
  playwrightPath?.startsWith(
    process.env.HOME + "/.cache/myschoolboard-browser-tools/node_modules/",
  ),
);
const { chromium } = require(playwrightPath);
const chrome = process.env.CHROME_EXECUTABLE;
assert.ok(
  chrome === "/usr/bin/google-chrome" ||
    chrome === "/usr/bin/google-chrome-stable",
);
const axePath = process.env.AXE_SCRIPT;
assert.ok(axePath?.endsWith("/node_modules/axe-core/axe.min.js"));
const axe = await readFile(axePath, "utf8");
const base = "http://localhost:3001";
const schoolRoot = `${base}/schools/${encodeURIComponent(f.school)}`;
const apiRoot = `${base}/api/schools/${encodeURIComponent(f.school)}`;
const results = [];
let browser;
let failure;
const contexts = [];

async function check(name, callback) {
  await callback();
  results.push({ name, outcome: "PASS" });
  console.log(`${name}: PASS`);
}
async function actor(name) {
  const context = await browser.newContext();
  contexts.push(context);
  let response;
  for (let attempt = 0; attempt < 3; attempt++) {
    response = await context.request.post(`${base}/api/auth/sign-in/email`, {
      data: {
        email: `correction-${name}-${f.tag}@example.test`,
        password: f.password,
      },
      headers: { origin: base },
    });
    if (response.status() !== 429) break;
    await new Promise((resolve) => setTimeout(resolve, 11000));
  }
  assert.equal(response?.status(), 200, `Synthetic actor ${name} sign-in`);
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  return { context, page };
}
async function inbox(a) {
  const response = await a.context.request.get(
    `${apiRoot}/module-notifications`,
  );
  return {
    status: response.status(),
    cache: response.headers()["cache-control"],
    body: await response.json(),
  };
}
try {
  browser = await chromium.launch({
    executablePath: chrome,
    headless: true,
    args: ["--no-sandbox"],
  });
  assert.equal(f.browserRecipient, "browserform");
  const form = await actor(f.browserRecipient);
  const oldForm = await actor("form");
  const support = await actor("support");
  const foreign = await actor("foreign");
  const head = await actor("head");
  const principal = await actor("principal");
  let item;
  await check(
    "P10-ATTENDANCE-BR-01 current exact Form Teacher delivery and metadata privacy",
    async () => {
      const accepted = await inbox(form);
      assert.equal(accepted.status, 200);
      assert.match(accepted.cache ?? "", /private.*no-store/);
      const payload = JSON.stringify(accepted.body);
      assert.ok(
        !payload.includes("BR-primary-"),
        "Synthetic primary pupil ID leaked",
      );
      assert.ok(
        !payload.includes("BR-secondary-"),
        "Synthetic secondary pupil ID leaked",
      );
      for (const privateValue of [
        "COR-A-1",
        "COR-B-1",
        "PRESENT",
        "ABSENT",
        "LATE",
      ])
        assert.ok(
          !payload.includes(privateValue),
          `Private value leaked: ${privateValue}`,
        );
      const attendance = accepted.body.items.filter(
        (x) => x.href === `/schools/${f.school}/attendance`,
      );
      assert.equal(attendance.length, 3);
      item = attendance[0];
      assert.ok(item.id && item.read === false);
    },
  );
  await check(
    "P10-ATTENDANCE-BR-02 support and foreign school cannot consume the attendance events",
    async () => {
      const previouslyRevoked = await inbox(oldForm);
      assert.equal(previouslyRevoked.status, 200);
      assert.equal(
        previouslyRevoked.body.items.filter(
          (x) => x.href === `/schools/${f.school}/attendance`,
        ).length,
        0,
        "Terminally suppressed original teacher notifications must remain hidden",
      );
      const other = await inbox(support);
      assert.equal(other.status, 200);
      assert.equal(other.body.items.length, 0);
      assert.equal((await inbox(foreign)).status, 404);
      assert.equal(
        (
          await foreign.context.request.get(`${apiRoot}/attendance/corrections`)
        ).status(),
        404,
      );
    },
  );
  await check(
    "P10-ATTENDANCE-BR-05 exact correction reviewer and requester notification delivery",
    async () => {
      const reviewer = await inbox(head);
      assert.equal(reviewer.status, 200);
      assert.match(reviewer.cache ?? "", /private.*no-store/);
      const reviewItem = reviewer.body.items.find(
        (x) => x.id === f.reviewerNotificationId,
      );
      assert.ok(reviewItem);
      assert.equal(
        reviewItem.href,
        `/schools/${f.school}/attendance-correction-reviews`,
      );
      assert.equal(reviewItem.read, false);
      const reviewPayload = JSON.stringify(reviewItem);
      for (const privateValue of [
        "BR-primary-",
        "PRESENT",
        "ABSENT",
        "Synthetic browser attendance correction request",
      ])
        assert.ok(!reviewPayload.includes(privateValue));

      const requester = await inbox(form);
      assert.equal(requester.status, 200);
      const requesterItem = requester.body.items.find(
        (x) => x.id === f.requesterNotificationId,
      );
      assert.ok(requesterItem);
      assert.equal(
        requesterItem.href,
        `/schools/${f.school}/attendance-corrections`,
      );
      assert.equal(requesterItem.read, false);
      const requesterPayload = JSON.stringify(requesterItem);
      for (const privateValue of [
        "BR-primary-",
        "PRESENT",
        "ABSENT",
        "Synthetic browser attendance correction request",
      ])
        assert.ok(!requesterPayload.includes(privateValue));

      for (const nonReviewer of [support, principal]) {
        const messages = await inbox(nonReviewer);
        assert.equal(messages.status, 200);
        assert.equal(
          messages.body.items.some((x) => x.id === f.reviewerNotificationId),
          false,
        );
      }
      for (const nonRequester of [oldForm, support, head, principal]) {
        const messages = await inbox(nonRequester);
        assert.equal(messages.status, 200);
        assert.equal(
          messages.body.items.some((x) => x.id === f.requesterNotificationId),
          false,
        );
      }
      assert.equal(
        (await inbox(foreign)).status,
        404,
        "Foreign-school account cannot consume correction notifications",
      );

      await head.page.goto(`${schoolRoot}/inbox`);
      const reviewArticle = head.page.getByRole("article", {
        name: `Notification ${f.reviewerNotificationId}`,
        exact: true,
      });
      await reviewArticle.waitFor();
      const read = head.page.waitForResponse(
        (response) =>
          response.request().method() === "POST" &&
          response.url().includes(f.reviewerNotificationId + "/state"),
      );
      const dialogReady = head.page.waitForEvent("dialog");
      const click = reviewArticle
        .getByRole("button", { name: "Mark read", exact: true })
        .click();
      const dialog = await dialogReady;
      assert.equal(dialog.type(), "confirm");
      await dialog.accept();
      await click;
      assert.equal((await read).status(), 201);
      assert.equal(
        (await inbox(head)).body.items.find(
          (x) => x.id === f.reviewerNotificationId,
        ).read,
        true,
      );
      await reviewArticle
        .getByRole("link", {
          name: "Open current school workflow",
          exact: true,
        })
        .click();
      await head.page.waitForURL(`${schoolRoot}/attendance-correction-reviews`);
      await head.page
        .getByRole("heading", {
          name: "Attendance correction reviews",
          exact: true,
        })
        .waitFor();

      await form.page.goto(`${schoolRoot}/inbox`);
      await form.page
        .getByRole("article", {
          name: `Notification ${f.requesterNotificationId}`,
          exact: true,
        })
        .getByRole("link", {
          name: "Open current school workflow",
          exact: true,
        })
        .click();
      await form.page.waitForURL(`${schoolRoot}/attendance-corrections`);
      await form.page
        .getByRole("heading", {
          name: "Request attendance correction",
          exact: true,
        })
        .waitFor();
      for (const authorized of [head, form]) {
        await authorized.page.setViewportSize({ width: 375, height: 850 });
        await authorized.page.addScriptTag({ content: axe });
        const violations = await authorized.page.evaluate(async () =>
          (
            await window.axe.run(document, {
              runOnly: {
                type: "tag",
                values: ["wcag2a", "wcag2aa", "wcag21aa"],
              },
            })
          ).violations.map((violation) => violation.id),
        );
        assert.deepEqual(violations, []);
      }
    },
  );
  await check(
    "P10-ATTENDANCE-BR-03 actual inbox read action and exact authorized deep link",
    async () => {
      await form.page.goto(`${schoolRoot}/inbox`);
      const article = form.page.getByRole("article", {
        name: `Notification ${item.id}`,
        exact: true,
      });
      await article.waitFor();
      const done = form.page.waitForResponse(
        (r) =>
          r.request().method() === "POST" &&
          r.url().includes(item.id + "/state"),
      );
      const confirmation = form.page.waitForEvent("dialog");
      const click = article
        .getByRole("button", { name: "Mark read", exact: true })
        .click();
      const dialog = await confirmation;
      assert.equal(dialog.type(), "confirm");
      assert.equal(dialog.message(), "Confirm: mark read?");
      await dialog.accept();
      await click;
      assert.equal((await done).status(), 201);
      const current = await inbox(form);
      assert.equal(current.body.items.find((x) => x.id === item.id).read, true);
      await article
        .getByRole("link", {
          name: "Open current school workflow",
          exact: true,
        })
        .click();
      await form.page.waitForURL(`${schoolRoot}/attendance`);
      await form.page
        .getByRole("heading", { name: "Class attendance", exact: true })
        .waitFor();
    },
  );
  await check(
    "P10-ATTENDANCE-BR-04 responsive accessibility and signed-out denial",
    async () => {
      await form.page.setViewportSize({ width: 375, height: 850 });
      const mobileLayout = await form.page.evaluate(() => {
        const viewport = window.innerWidth;
        const elements = [...document.querySelectorAll("body *")]
          .map((element) => {
            const rect = element.getBoundingClientRect();
            const classes =
              typeof element.className === "string"
                ? element.className
                    .trim()
                    .split(" ")
                    .filter(Boolean)
                    .slice(0, 3)
                    .join(".")
                : "";
            return {
              tag: element.tagName.toLowerCase(),
              classes,
              left: Math.round(rect.left),
              right: Math.round(rect.right),
              width: Math.round(rect.width),
            };
          })
          .filter(
            (element) => element.right > viewport + 1 || element.left < -1,
          )
          .sort((a, b) => b.right - a.right)
          .slice(0, 10);

        return {
          viewport,
          documentWidth: document.documentElement.scrollWidth,
          bodyWidth: document.body.scrollWidth,
          elements,
        };
      });
      console.error(
        "P10-ATTENDANCE-MOBILE-LAYOUT",
        JSON.stringify(mobileLayout),
      );

      assert.ok(
        await form.page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await form.page.addScriptTag({ content: axe });
      const violations = await form.page.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
          })
        ).violations.map((v) => v.id),
      );
      assert.deepEqual(violations, []);
      await form.page.goto(`${schoolRoot}/inbox`);
      const out = form.page.waitForResponse(
        (r) => r.url() === `${base}/api/auth/sign-out`,
      );
      await form.page
        .getByRole("button", { name: "Sign out", exact: true })
        .click();
      assert.equal((await out).status(), 200);
      assert.equal(
        (
          await form.context.request.get(`${apiRoot}/module-notifications`)
        ).status(),
        401,
      );
    },
  );
} catch (error) {
  failure = error;
  console.error(error instanceof Error ? error.stack : String(error));
} finally {
  const path = process.env.PHASE10_ATTENDANCE_BROWSER_RESULT_FILE;
  if (path) {
    assert.match(
      path,
      /^\/tmp\/msb-phase10-attendance-browser-[\w-]+\/browser-results\.json$/,
    );
    await writeFile(
      path,
      JSON.stringify(
        {
          sourceCommit: require("node:child_process")
            .execFileSync("git", ["rev-parse", "HEAD"], { encoding: "utf8" })
            .trim(),
          outcome: failure ? "FAIL" : "PASS",
          checks: results,
          limitations: [
            "Focused attendance notification coverage only; result-sheet and persisted BFCache remain separate gates.",
          ],
        },
        null,
        2,
      ) + "\n",
      { flag: "wx", mode: 0o600 },
    );
  }
  for (const context of contexts) await context.close().catch(() => {});
  await browser?.close().catch(() => {});
}
if (failure) process.exitCode = 1;

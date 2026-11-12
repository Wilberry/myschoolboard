import assert from "node:assert/strict";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { readFile, writeFile, stat } from "node:fs/promises";
import { verifyPhase9DatabaseIdentity } from "./verify-phase9-disposable.mjs";

verifyPhase9DatabaseIdentity(process.env);
assert.equal(process.env.BETTER_AUTH_URL, "http://localhost:3001");
assert.equal(process.env.PHASE10_RESULT_SHEET_BROWSER_LOCAL_ATTESTED, "1");

const fixturePath = process.env.PHASE10_RESULT_SHEET_BROWSER_FIXTURE_FILE;
assert.match(fixturePath ?? "", /^\/tmp\/phase10-result-sheet-[\w-]+\.json$/);
assert.equal((await stat(fixturePath)).mode & 0o777, 0o600);
const fixture = JSON.parse(await readFile(fixturePath, "utf8"));
assert.match(fixture.tag, /^[0-9a-f-]{36}$/i);
assert.equal(fixture.school, `asm-school-a-${fixture.tag}`);
assert.equal(fixture.foreign, `asm-school-b-${fixture.tag}`);
assert.ok(
  typeof fixture.password === "string" &&
    fixture.password.startsWith("synthetic-asm-question-password"),
);
assert.ok(
  fixture.pending?.evidenceId &&
    fixture.pending?.deliveryId &&
    fixture.pending?.teacherAssignmentId,
);
assert.ok(
  fixture.reviewed?.evidenceId &&
    fixture.reviewed?.teacherDeliveryId &&
    fixture.reviewed?.teacherAssignmentId,
);
assert.ok(fixture.privateMarker && fixture.pupilId);

const sourceSha = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
assert.equal(process.env.PHASE10_RESULT_SHEET_BROWSER_SOURCE_SHA, sourceSha);
assert.equal(
  execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" }).trim(),
  "",
);

const require = createRequire(import.meta.url);
const playwrightPath = process.env.PLAYWRIGHT_MODULE;
assert.ok(
  playwrightPath?.startsWith(
    `${process.env.HOME}/.cache/myschoolboard-browser-tools/node_modules/`,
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
assert.ok((await readFile(axePath, "utf8")).length > 10_000);
const base = "http://localhost:3001";
const schoolRoot = `${base}/schools/${encodeURIComponent(fixture.school)}`;
const apiRoot = `${base}/api/schools/${encodeURIComponent(fixture.school)}`;
const reportPath = process.env.PHASE10_RESULT_SHEET_BROWSER_RESULT_FILE;
assert.match(
  reportPath ?? "",
  /^\/tmp\/msb-phase10-result-sheet-browser-[A-Za-z0-9_-]+\/browser-results\.json$/,
);

const checkNames = [
  "P10-RESULT-BR-01 verified reviewer audience, source isolation, and inbox privacy",
  "P10-RESULT-BR-02 confirmed read state and keyboard deep link",
  "P10-RESULT-BR-03 independent review suppression and exact teacher delivery",
  "P10-RESULT-BR-04 current reviewer-scope revocation across browser history",
  "P10-RESULT-BR-05 teacher-assignment revocation, 375px layout, and accessibility",
  "P10-RESULT-BR-06 sign-out and protected-data denial",
];
const checks = [];
let currentCheck = null;
let browser;
let browserVersion = null;
const contexts = [];
const fail = (name, error) => {
  checks.push({
    name,
    outcome: "FAIL",
    errorType: error instanceof Error ? error.name : "AssertionError",
  });
  for (const remaining of checkNames) {
    if (!checks.some((check) => check.name === remaining))
      checks.push({ name: remaining, outcome: "NOT_RUN" });
  }
};

async function check(name, run) {
  currentCheck = name;
  await run();
  checks.push({ name, outcome: "PASS" });
  console.log(`${name}: PASS`);
  currentCheck = null;
}

async function actor(name) {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 900 },
  });
  contexts.push(context);
  let response;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    response = await context.request.post(`${base}/api/auth/sign-in/email`, {
      data: {
        email: `asm-${name}-${fixture.tag}@example.test`,
        password: fixture.password,
      },
      headers: { origin: base },
    });
    if (response.status() !== 429) break;
    await new Promise((resolve) => setTimeout(resolve, 11_000));
  }
  assert.equal(response?.status(), 200, "Synthetic account sign-in");
  const page = await context.newPage();
  page.setDefaultTimeout(15_000);
  return { context, page };
}

async function inbox(actorContext) {
  const response = await actorContext.context.request.get(
    `${apiRoot}/module-notifications`,
  );
  return {
    status: response.status(),
    cache: response.headers()["cache-control"],
    body: response.status() === 200 ? await response.json() : null,
  };
}

function assertPrivateValuesAbsent(value) {
  const serialized = typeof value === "string" ? value : JSON.stringify(value);
  for (const secret of [
    fixture.privateMarker,
    fixture.pupilId,
    "Synthetic Pupil",
    "7/10",
    "8/10",
  ])
    assert.ok(!serialized.includes(secret), "Private result source leaked");
}

async function runDisposableControl(operation) {
  const output = execFileSync(
    process.execPath,
    [
      "--import",
      "tsx",
      "scripts/phase10-result-sheet-browser-control.mjs",
      fixturePath,
      operation,
    ],
    {
      cwd: process.cwd(),
      env: process.env,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  return JSON.parse(output.trim().split("\n").at(-1));
}

async function axeCheck(page) {
  await page.addScriptTag({ path: axePath });
  const result = await page.evaluate(async () =>
    window.axe.run(document, {
      runOnly: {
        type: "tag",
        values: ["wcag2a", "wcag2aa", "wcag21a", "wcag21aa"],
      },
    }),
  );
  assert.deepEqual(
    result.violations.map((violation) => violation.id),
    [],
    "WCAG accessibility violations",
  );
}

let failure;
let reviewer;
let teacher;
let schoolAdmin;
let pendingDelivery;
let reviewedDeliveryId = "";
let reviewedSourceEventId = "";
try {
  browser = await chromium.launch({
    executablePath: chrome,
    headless: true,
    args: ["--no-sandbox"],
  });
  browserVersion = await browser.version();
  reviewer = await actor("head");
  teacher = await actor("teacher");
  schoolAdmin = await actor("super");
  const principal = await actor("principal");
  const wrongScopeReviewer = await actor("wrongscope");
  const otherTeacher = await actor("other");
  const unverifiedReviewer = await actor("unverified");
  const student = await actor("student");
  const foreignTeacher = await actor("foreign");

  await check(checkNames[0], async () => {
    const [
      headInbox,
      teacherInbox,
      principalInbox,
      otherInbox,
      unverifiedInbox,
      wrongScopeInbox,
      studentInbox,
      foreignInbox,
    ] = await Promise.all([
      inbox(reviewer),
      inbox(teacher),
      inbox(principal),
      inbox(otherTeacher),
      inbox(unverifiedReviewer),
      inbox(wrongScopeReviewer),
      inbox(student),
      inbox(foreignTeacher),
    ]);
    assert.equal(headInbox.status, 200);
    assert.match(headInbox.cache ?? "", /private.*no-store/);
    const item = headInbox.body.items.find(
      (candidate) => candidate.id === fixture.pending.deliveryId,
    );
    assert.ok(item);
    assert.deepEqual(Object.keys(item).sort(), [
      "createdAt",
      "href",
      "id",
      "read",
      "text",
    ]);
    assert.deepEqual(
      {
        href: item.href,
        read: item.read,
        text: item.text,
      },
      {
        href: `/schools/${fixture.school}/result-sheet-reviews`,
        read: false,
        text: "A school workflow update is available",
      },
    );
    pendingDelivery = item;
    assertPrivateValuesAbsent(headInbox.body);
    for (const other of [
      teacherInbox,
      principalInbox,
      otherInbox,
      unverifiedInbox,
      wrongScopeInbox,
      studentInbox,
    ]) {
      assert.equal(other.status, 200);
      assert.ok(
        !other.body.items.some(
          (candidate) => candidate.id === fixture.pending.deliveryId,
        ),
      );
      assertPrivateValuesAbsent(other.body);
    }
    assert.equal(foreignInbox.status, 404);
    for (const target of [
      `${apiRoot}/result-sheet-reviews`,
      `${base}/api/schools/${encodeURIComponent(fixture.foreign)}/result-sheet-reviews`,
    ]) {
      assert.equal((await teacher.context.request.get(target)).status(), 404);
    }
    const teacherPageResponse = await teacher.page.goto(
      `${schoolRoot}/result-sheet-reviews`,
    );
    assert.ok([200, 404].includes(teacherPageResponse?.status() ?? 0));
    const teacherPageBody = await teacher.page.locator("body").innerText();
    assertPrivateValuesAbsent(teacherPageBody);
    assert.ok(!teacherPageBody.includes("Review prepared result evidence"));
    assert.equal(
      (
        await unverifiedReviewer.context.request.get(
          `${apiRoot}/result-sheet-reviews`,
        )
      ).status(),
      404,
    );
    assert.equal(
      (
        await student.context.request.get(`${apiRoot}/result-sheet-reviews`)
      ).status(),
      404,
    );
    const principalQueue = await principal.context.request.get(
      `${apiRoot}/result-sheet-reviews`,
    );
    assert.equal(principalQueue.status(), 200);
    assert.ok(
      !(await principalQueue.json()).candidates.some(
        (candidate) => candidate.id === fixture.pending.evidenceId,
      ),
    );
    const wrongScopeQueue = await wrongScopeReviewer.context.request.get(
      `${apiRoot}/result-sheet-reviews`,
    );
    assert.equal(wrongScopeQueue.status(), 404);
    assertPrivateValuesAbsent(await wrongScopeQueue.text());
  });

  await check(checkNames[1], async () => {
    await reviewer.page.goto(`${schoolRoot}/inbox`);
    const article = reviewer.page.getByRole("article", {
      name: `Notification ${pendingDelivery.id}`,
      exact: true,
    });
    const responseDone = reviewer.page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        response.url().includes(`${pendingDelivery.id}/state`),
    );
    const confirmation = reviewer.page.waitForEvent("dialog");
    const click = article
      .getByRole("button", { name: "Mark read", exact: true })
      .click();
    const dialog = await confirmation;
    assert.equal(dialog.type(), "confirm");
    assert.equal(dialog.message(), "Confirm: mark read?");
    await dialog.accept();
    await click;
    assert.equal((await responseDone).status(), 201);
    const persisted = await inbox(reviewer);
    assert.equal(persisted.status, 200);
    assert.equal(
      persisted.body.items.find(
        (candidate) => candidate.id === pendingDelivery.id,
      )?.read,
      true,
    );
    assertPrivateValuesAbsent(persisted.body);
    const link = article.getByRole("link", {
      name: "Open current school workflow",
      exact: true,
    });
    await link.focus();
    assert.equal(
      await link.evaluate((element) => document.activeElement === element),
      true,
    );
    await reviewer.page.keyboard.press("Enter");
    await reviewer.page.waitForURL(`${schoolRoot}/result-sheet-reviews`);
    await reviewer.page
      .getByRole("heading", {
        name: "Review prepared result evidence",
        exact: true,
      })
      .waitFor();
    await reviewer.page
      .getByText(fixture.privateMarker, { exact: false })
      .first()
      .waitFor();
    assert.match(await reviewer.page.locator("body").innerText(), /7\/10/);
  });

  await check(checkNames[2], async () => {
    const before = await inbox(teacher);
    assert.equal(before.status, 200);
    const oldTeacherItem = before.body.items.find(
      (item) => item.id === fixture.reviewed.teacherDeliveryId,
    );
    assert.ok(oldTeacherItem);
    assert.deepEqual(
      {
        href: oldTeacherItem.href,
        read: oldTeacherItem.read,
        text: oldTeacherItem.text,
      },
      {
        href: `/schools/${fixture.school}/result-sheet-evidence`,
        read: false,
        text: "A school workflow update is available",
      },
    );
    assertPrivateValuesAbsent(before.body);
    await teacher.page.goto(`${schoolRoot}/inbox`);
    const article = teacher.page.getByRole("article", {
      name: `Notification ${fixture.reviewed.teacherDeliveryId}`,
      exact: true,
    });
    await article
      .getByRole("link", {
        name: "Open current school workflow",
        exact: true,
      })
      .click();
    await teacher.page.waitForURL(`${schoolRoot}/result-sheet-evidence`);
    await teacher.page
      .getByRole("heading", {
        name: "Prepare immutable academic evidence",
        exact: true,
      })
      .waitFor();

    await reviewer.page
      .getByLabel("Academic review reason", { exact: false })
      .first()
      .fill("Synthetic independent browser decision");
    const reviewResponse = reviewer.page.waitForResponse(
      (response) =>
        response.request().method() === "POST" &&
        response
          .url()
          .includes(
            `/result-sheet-reviews/${fixture.pending.evidenceId}/decision`,
          ),
    );
    await reviewer.page
      .getByRole("button", {
        name: "Approve source evidence (not publish)",
        exact: true,
      })
      .click();
    assert.equal((await reviewResponse).status(), 201);
    const dispatched = await runDisposableControl("deliver-review");
    assert.equal(dispatched.outcome, "PASS");
    assert.ok(dispatched.deliveryId && dispatched.sourceEventId);
    reviewedDeliveryId = dispatched.deliveryId;
    reviewedSourceEventId = dispatched.sourceEventId;

    const reviewerAfter = await inbox(reviewer);
    assert.equal(reviewerAfter.status, 200);
    assert.ok(
      !reviewerAfter.body.items.some(
        (item) => item.id === fixture.pending.deliveryId,
      ),
    );
    assertPrivateValuesAbsent(reviewerAfter.body);
    const teacherAfter = await inbox(teacher);
    assert.equal(teacherAfter.status, 200);
    const newlyDelivered = teacherAfter.body.items.find(
      (item) => item.id === dispatched.deliveryId,
    );
    assert.ok(newlyDelivered);
    assert.equal(
      newlyDelivered.href,
      `/schools/${fixture.school}/result-sheet-evidence`,
    );
    assert.equal(newlyDelivered.text, "A school workflow update is available");
    assertPrivateValuesAbsent(teacherAfter.body);
    const repeated = await runDisposableControl("deliver-review");
    assert.equal(repeated.outcome, "PASS");
    assert.equal(repeated.deliveryId, reviewedDeliveryId);
    assert.equal(repeated.sourceEventId, reviewedSourceEventId);
  });

  await check(checkNames[3], async () => {
    const revoked = await runDisposableControl("revoke-reviewer-scope");
    assert.equal(revoked.outcome, "PASS");
    assert.equal(
      (
        await reviewer.context.request.get(`${apiRoot}/result-sheet-reviews`)
      ).status(),
      404,
    );
    const revocationPage = await reviewer.page.reload();
    assert.ok([200, 404].includes(revocationPage?.status() ?? 0));
    const revokedPageBody = await reviewer.page.locator("body").innerText();
    assertPrivateValuesAbsent(revokedPageBody);
    assert.ok(!revokedPageBody.includes("Review prepared result evidence"));

    await reviewer.page.goBack();
    await reviewer.page.waitForURL(`${schoolRoot}/inbox`);
    const historyInbox = await inbox(reviewer);
    assert.equal(historyInbox.status, 200);
    assert.ok(
      !historyInbox.body.items.some(
        (item) => item.id === fixture.pending.deliveryId,
      ),
    );
    assertPrivateValuesAbsent(historyInbox.body);
    await reviewer.page.goForward();
    await reviewer.page.waitForURL(`${schoolRoot}/result-sheet-reviews`);
    const historyText = await reviewer.page.locator("body").innerText();
    assertPrivateValuesAbsent(historyText);
    assert.ok(
      !historyText.includes("Review prepared result evidence"),
      "Back/Forward restored protected reviewer data after revocation",
    );
    await reviewer.page.emulateMedia({ media: "print" });
    assertPrivateValuesAbsent(await reviewer.page.locator("body").innerText());
    await reviewer.page.emulateMedia({ media: "screen" });
  });

  await check(checkNames[4], async () => {
    await reviewer.page.goto(`${schoolRoot}/inbox`);
    await reviewer.page.setViewportSize({ width: 375, height: 850 });
    const inboxSize = await reviewer.page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    assert.equal(inboxSize.viewport, 375);
    assert.ok(
      inboxSize.document <= 375 && inboxSize.body <= 375,
      "Inbox has horizontal overflow at 375px",
    );
    await axeCheck(reviewer.page);
    const signOut = reviewer.page.getByRole("button", {
      name: "Sign out",
      exact: true,
    });
    await signOut.focus();
    assert.equal(
      await signOut.evaluate((element) => document.activeElement === element),
      true,
    );

    await teacher.page.goto(`${schoolRoot}/result-sheet-evidence`);
    await teacher.page.setViewportSize({ width: 375, height: 850 });
    const evidenceSize = await teacher.page.evaluate(() => ({
      viewport: window.innerWidth,
      document: document.documentElement.scrollWidth,
      body: document.body.scrollWidth,
    }));
    assert.equal(evidenceSize.viewport, 375);
    assert.ok(
      evidenceSize.document <= 375 && evidenceSize.body <= 375,
      "Result evidence workspace has horizontal overflow at 375px",
    );
    await axeCheck(teacher.page);

    for (const assignmentId of [
      fixture.pending.teacherAssignmentId,
      fixture.reviewed.teacherAssignmentId,
    ]) {
      const revokeAssignment = await schoolAdmin.context.request.post(
        `${base}/api/schools/${encodeURIComponent(fixture.school)}/teacher-assignments/${encodeURIComponent(assignmentId)}/revoke`,
        {
          data: { reason: "Synthetic result browser revocation" },
          headers: { origin: base },
        },
      );
      assert.equal(revokeAssignment.status(), 200);
    }
    const teacherAfterRevocation = await inbox(teacher);
    assert.equal(teacherAfterRevocation.status, 200);
    assert.ok(
      !teacherAfterRevocation.body.items.some((item) =>
        [reviewedDeliveryId, fixture.reviewed.teacherDeliveryId].includes(
          item.id,
        ),
      ),
    );
    const teacherEvidence = await teacher.context.request.get(
      `${apiRoot}/result-sheet-evidence`,
    );
    assert.equal(teacherEvidence.status(), 200);
    assert.ok(
      !(await teacherEvidence.json()).snapshots.some((snapshot) =>
        snapshot.reason.includes(fixture.privateMarker),
      ),
    );
  });

  await check(checkNames[5], async () => {
    await reviewer.page.getByRole("button", { name: "Sign out" }).click();
    await reviewer.page.waitForURL(`${base}/`);
    const oldSession = await reviewer.context.request.get(
      `${apiRoot}/module-notifications`,
    );
    assert.ok([401, 404].includes(oldSession.status()));
    assertPrivateValuesAbsent(await reviewer.page.locator("body").innerText());
    const denied = await reviewer.context.request.get(
      `${schoolRoot}/result-sheet-reviews`,
    );
    assert.ok([200, 302, 307, 404].includes(denied.status()));
    const deniedText = await denied.text();
    assertPrivateValuesAbsent(deniedText);
  });
} catch (error) {
  failure = error;
  fail(currentCheck ?? checkNames[0], error);
} finally {
  for (const context of contexts) await context.close().catch(() => {});
  await browser?.close().catch(() => {});
  const report = {
    outcome: failure ? "FAIL" : "PASS",
    sourceSha,
    platform: process.platform,
    browser: `Google Chrome ${browserVersion ?? "(launch failed)"}`,
    checks,
  };
  await writeFile(reportPath, JSON.stringify(report, null, 2), {
    encoding: "utf8",
    mode: 0o600,
  });
}

if (failure) throw failure;

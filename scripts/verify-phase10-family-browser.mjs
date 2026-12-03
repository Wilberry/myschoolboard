import assert from "node:assert/strict";
import { readFile, mkdtemp, writeFile } from "node:fs/promises";
import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { stopPhase10Browser } from "./phase10-browser-process.mjs";
import { verifyPhase10BrowserDatabaseIdentity } from "./phase10-browser-database-identity.mjs";
import { verifyPhase9DatabaseIdentity } from "./verify-phase9-disposable.mjs";
const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE ??
    "/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core",
);
const docker = (args) =>
  execFileSync(
    "docker",
    [
      "--host=" +
        (process.env.MSB_DOCKER_ENDPOINT ?? "unix:///var/run/docker.sock"),
      ...args,
    ],
    {
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
const localContainerId = process.env.MSB_VERIFY_CONTAINER;
if (localContainerId) {
  verifyPhase9DatabaseIdentity(process.env);
  const identity = JSON.parse(
    await readFile(process.env.PHASE10_DISPOSABLE_IDENTITY_FILE, "utf8"),
  );
  assert.equal(identity.phase, "phase10");
  assert.equal(identity.root, process.cwd());
  assert.equal(identity.port, 3001);
  assert.equal(identity.id, localContainerId);
  const physical = JSON.parse(docker(["inspect", localContainerId]))[0];
  assert.equal(
    physical.Config.Labels["msb.task"],
    "phase10-learning-browser-disposable",
  );
  assert.equal(physical.Config.Image, "postgres:17-alpine");
  assert.deepEqual(physical.Mounts, []);
  assert.ok(physical.HostConfig.Tmpfs["/var/lib/postgresql/data"]);
  assert.ok(physical.State.Running);
  assert.deepEqual(physical.HostConfig.PortBindings["5432/tcp"], [
    { HostIp: "127.0.0.1", HostPort: "5434" },
  ]);
} else {
  const identity = await verifyPhase10BrowserDatabaseIdentity();
  assert.ok(identity);
  assert.equal(identity.phase, "phase10");
  assert.equal(identity.root, process.cwd());
  assert.equal(identity.port, 3001);
}
assert.match(
  process.env.PHASE10_REPORT_FIXTURE_FILE ?? "",
  /^\/tmp\/phase8-[\w-]+\.json$/,
);
assert.match(
  process.env.PHASE10_FINANCIAL_FIXTURE_FILE ?? "",
  /^\/tmp\/phase9-[\w-]+\.json$/,
);
const report = JSON.parse(
    await readFile(process.env.PHASE10_REPORT_FIXTURE_FILE, "utf8"),
  ),
  fee = JSON.parse(
    await readFile(process.env.PHASE10_FINANCIAL_FIXTURE_FILE, "utf8"),
  );
assert.match(report.schoolA, /^asm-school-a-/);
assert.match(fee.schoolA, /^p9-account-a-/);
assert.ok(typeof fee.obligationId === "string" && fee.obligationId.length > 0);
assert.ok(process.env.DISPLAY);
const revokeGuardian =
  process.env.PHASE10_FAMILY_REPORT_END_STATE === "guardian-revocation";
assert.ok(
  [undefined, "guardian-revocation"].includes(
    process.env.PHASE10_FAMILY_REPORT_END_STATE,
  ),
);
const sourceSha = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
assert.equal(process.env.PHASE10_BROWSER_SOURCE_SHA ?? sourceSha, sourceSha);
const base = "http://localhost:3001",
  results = [],
  sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
const profile = await mkdtemp("/tmp/phase10-family-chromium-");
const child = spawn(
  process.env.CHROME_EXECUTABLE ?? "/usr/bin/chromium",
  [
    "--no-sandbox",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { detached: process.platform !== "win32", stdio: "ignore" },
);
let browser, failure;
async function check(name, fn) {
  await fn();
  results.push({ name, outcome: "PASS" });
  console.log(name, "PASS");
}
async function actor(prefix, fixture, name, native = false) {
  const context = native ? browser.contexts()[0] : await browser.newContext();
  let signed;
  for (let i = 0; i < 4; i++) {
    signed = await context.request.post(base + "/api/auth/sign-in/email", {
      data: {
        email: `${prefix}-${name}-${fixture.suffix}@example.test`,
        password: fixture.password,
      },
      headers: { origin: base },
    });
    if (signed.status() !== 429) break;
    await sleep(11000);
  }
  assert.equal(signed.status(), 200);
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on("dialog", (d) => d.accept());
  return { context, page };
}
async function api(a, school, path, body, method = body ? "post" : "get") {
  return a.context.request[method](base + `/api/schools/${school}` + path, {
    ...(body ? { data: body } : {}),
    headers: { origin: base },
  });
}
async function post(a, school, path, body) {
  const response = await api(a, school, path, body);
  assert.ok(
    [200, 201].includes(response.status()),
    `${path}: ${response.status()}`,
  );
  return response.json();
}
function assertPrivateNoStore(response) {
  assert.match(response.headers()["cache-control"] ?? "", /private.*no-store/i);
}
const intent = (values) => ({
  requestKey: randomUUID(),
  reason: "Synthetic authenticated family notification acceptance",
  ...values,
});
async function inbox(a, school) {
  const response = await api(a, school, "/module-notifications");
  assert.equal(response.status(), 200);
  return response.json();
}
async function drain(a, school) {
  for (let i = 0; i < 100; i++) {
    const batch = await post(a, school, "/module-delivery", {});
    assert.equal(batch.failed, false, "Module notification delivery failed");
    if (!batch.processed) return;
  }
  throw Error("Synthetic family queue exceeded bounded drain");
}
async function openInbox(a, school) {
  await a.page.bringToFront();
  await a.page.goto(`${base}/schools/${school}/inbox`, {
    waitUntil: "domcontentloaded",
  });
  await a.page
    .getByRole("heading", { name: "In-app notifications", exact: true })
    .waitFor();
  await a.page
    .getByRole("region", { name: "School workflow updates", exact: true })
    .getByText("Current school communication records loaded.", { exact: true })
    .waitFor();
}
async function axe(a) {
  await a.page.addScriptTag({
    path:
      process.env.AXE_MODULE ??
      "/workspace/phase8-tools/node_modules/axe-core/axe.min.js",
  });
  const result = await a.page.evaluate(async () =>
    window.axe.run(document, {
      runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
    }),
  );
  assert.deepEqual(
    result.violations.map((v) => v.id),
    [],
  );
}
try {
  let port;
  for (let i = 0; i < 100; i++) {
    try {
      port = (await readFile(profile + "/DevToolsActivePort", "utf8")).split(
        "\n",
      )[0];
      break;
    } catch {
      await sleep(100);
    }
  }
  assert.ok(port);
  browser = await chromium.connectOverCDP("http://127.0.0.1:" + port, {
    noDefaults: true,
  });
  const reportOwner = await actor("asm", report, "super"),
    guardian = await actor("asm", report, "browser-parent", true),
    pupil = await actor("asm", report, "report-student");
  let acknowledgmentItemId;
  let publication;
  await check(
    "P10-FAMILY-BR-01 parent-first notification, explicit acknowledgment and pupil-only unlock",
    async () => {
      publication = (
        await post(reportOwner, report.schoolA, "/report-publications", {
          compositionId: report.pendingCompositionId,
          visibility: "PARENT_FIRST",
          reason:
            "Synthetic independently reviewed parent-first browser release",
        })
      ).events[0].id;
      await drain(reportOwner, report.schoolA);
      assert.equal(
        (await inbox(pupil, report.schoolA)).items.filter((item) =>
          item.href.endsWith("/reports"),
        ).length,
        0,
      );
      const alert = (await inbox(guardian, report.schoolA)).items.find((item) =>
        item.href.endsWith("/reports"),
      );
      assert.ok(alert);
      await openInbox(guardian, report.schoolA);
      const article = guardian.page.getByRole("article", {
        name: `Notification ${alert.id}`,
        exact: true,
      });
      const saved = guardian.page.waitForResponse(
        (r) =>
          r.url().endsWith(`/module-notifications/${alert.id}/state`) &&
          r.request().method() === "POST",
      );
      await article
        .getByRole("button", { name: "Mark read", exact: true })
        .click();
      assert.ok([200, 201].includes((await saved).status()));
      assert.equal(
        (await (await api(pupil, report.schoolA, "/published-reports")).json())
          .reports.length,
        0,
      );
      await openInbox(guardian, report.schoolA);
      await guardian.page
        .getByRole("article", { name: `Notification ${alert.id}`, exact: true })
        .getByRole("link", {
          name: "Open current school workflow",
          exact: true,
        })
        .click();
      await guardian.page.waitForURL(
        `${base}/schools/${report.schoolA}/reports`,
        { waitUntil: "domcontentloaded" },
      );
      const ack = guardian.page.waitForResponse(
        (r) =>
          r.url().endsWith("/report-acknowledgments") &&
          r.request().method() === "POST",
      );
      await guardian.page
        .getByRole("button", { name: "Acknowledge this report", exact: true })
        .click();
      assert.equal((await ack).status(), 200);
      await drain(reportOwner, report.schoolA);
      const acknowledgmentItems = (
        await inbox(pupil, report.schoolA)
      ).items.filter((item) => item.href.endsWith("/reports"));
      assert.equal(acknowledgmentItems.length, 1);
      acknowledgmentItemId = acknowledgmentItems[0].id;
      assert.equal(
        (await (await api(pupil, report.schoolA, "/published-reports")).json())
          .reports.length,
        1,
      );
    },
  );
  await check(
    revokeGuardian
      ? "P10-FAMILY-BR-05 native guardian tab/history, responsive accessibility and acknowledgment revocation"
      : "P10-FAMILY-BR-02 native guardian tab/history, responsive accessibility and report withdrawal",
    async () => {
      await openInbox(guardian, report.schoolA);
      const other = await guardian.context.newPage();
      await other.goto("about:blank");
      await other.bringToFront();
      await guardian.page.waitForFunction(
        () => document.visibilityState === "hidden",
      );
      assert.equal(
        await guardian.page
          .getByRole("article", { name: /^Notification / })
          .first()
          .isVisible(),
        false,
      );
      await other.close();
      await guardian.page.bringToFront();
      await guardian.page
        .getByRole("region", { name: "School workflow updates", exact: true })
        .getByText("Current school communication records loaded.", {
          exact: true,
        })
        .waitFor();
      await guardian.page.goto(`${base}/schools/${report.schoolA}/reports`);
      await guardian.page.goBack();
      await guardian.page.waitForURL(
        `${base}/schools/${report.schoolA}/inbox`,
        { waitUntil: "domcontentloaded" },
      );
      for (const width of [375, 768, 1280]) {
        await guardian.page.setViewportSize({ width, height: 900 });
        await openInbox(guardian, report.schoolA);
        await axe(guardian);
        assert.ok(
          await guardian.page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
      if (revokeGuardian) {
        assert.ok(report.browserGuardianLinkId);
        const linkPath = `/guardian-links/${report.browserGuardianLinkId}/revoke`;
        const reason = {
          reason: "Synthetic terminal guardian relationship revocation",
        };
        assert.equal(
          (await api(guardian, report.schoolA, linkPath, reason)).status(),
          404,
        );
        const schoolAdmin = await actor("asm", report, "admin");
        const revoked = await api(
          schoolAdmin,
          report.schoolA,
          linkPath,
          reason,
        );
        assert.equal(revoked.status(), 201);
        assertPrivateNoStore(revoked);
        const formerGuardianReport = await api(
          guardian,
          report.schoolA,
          "/published-reports",
        );
        assert.equal(formerGuardianReport.status(), 200);
        assertPrivateNoStore(formerGuardianReport);
        assert.deepEqual((await formerGuardianReport.json()).reports, []);
        const formerGuardianInbox = await api(
          guardian,
          report.schoolA,
          "/module-notifications",
        );
        assert.equal(formerGuardianInbox.status(), 404);
        assertPrivateNoStore(formerGuardianInbox);
        const staleState = await api(
          pupil,
          report.schoolA,
          `/module-notifications/${acknowledgmentItemId}/state`,
          { action: "READ", requestKey: randomUUID() },
        );
        assert.equal(staleState.status(), 404);
        assertPrivateNoStore(staleState);
        await guardian.page.bringToFront();
        await guardian.page.goto(`${base}/schools/${report.schoolA}/reports`);
        await guardian.page
          .getByText(
            "No reports are currently available under your school’s visibility policy.",
            { exact: true },
          )
          .waitFor();
        assert.equal(await guardian.page.getByRole("article").count(), 0);
      } else {
        const withdrawn = await api(
          reportOwner,
          report.schoolA,
          "/report-publications",
          {
            publicationId: publication,
            reason: "Synthetic notification source withdrawal",
          },
          "delete",
        );
        assert.equal(withdrawn.status(), 201);
      }
      assert.equal(
        (await inbox(pupil, report.schoolA)).items.filter((item) =>
          item.href.endsWith("/reports"),
        ).length,
        0,
      );
      assert.equal(
        (await (await api(pupil, report.schoolA, "/published-reports")).json())
          .reports.length,
        0,
      );
    },
  );
  const owner = await actor("p9", fee, "owner"),
    admin = await actor("p9", fee, "admin"),
    otherAdmin = await actor("p9", fee, "otheradmin"),
    student = await actor("p9", fee, "browserstudent"),
    parent = await actor("p9", fee, "browserparent"),
    unrelated = await actor("p9", fee, "unrelated");
  await check(
    "P10-FAMILY-BR-03 pending evidence, independent review, guardian-only receipt and withdrawal",
    async () => {
      const obligation = (
        await post(
          owner,
          fee.schoolA,
          "/fee-obligations",
          intent({
            enrollmentId: fee.browserEnrollmentId,
            revisionId: fee.revisionId,
          }),
        )
      ).obligation;
      const reference = "P10-FAMILY-" + randomUUID().toUpperCase();
      const evidence = (
        await post(
          admin,
          fee.schoolA,
          "/payment-evidence",
          intent({
            obligationId: obligation.id,
            transferReference: reference,
            claimedAmountMinor: "4000",
          }),
        )
      ).evidence;
      await drain(owner, fee.schoolA);
      assert.equal(
        (await inbox(student, fee.schoolA)).items.filter((item) =>
          item.href.endsWith("/my-fees"),
        ).length,
        0,
      );
      assert.equal(
        (await api(parent, fee.schoolA, "/module-notifications")).status(),
        404,
      );
      const decision = (
        await post(owner, fee.schoolA, "/payment-verifications", {
          evidenceId: evidence.id,
          action: "VERIFIED",
          transferReference: reference,
          fundsConfirmed: true,
          reason: "Synthetic independent bank statement confirmation",
        })
      ).decision;
      const allocation = (
        await post(
          owner,
          fee.schoolA,
          "/manual-payment-allocations",
          intent({ verificationId: decision.id }),
        )
      ).allocation;
      await post(
        owner,
        fee.schoolA,
        "/fee-account-releases",
        intent({
          obligationId: obligation.id,
          action: "PUBLISHED",
          visibility: "GUARDIAN_ONLY",
        }),
      );
      const receipt = (
        await post(
          owner,
          fee.schoolA,
          "/fee-receipts",
          intent({ allocationId: allocation.id }),
        )
      ).receipt;
      await drain(owner, fee.schoolA);
      const alerts = (await inbox(parent, fee.schoolA)).items.filter((item) =>
        item.href.endsWith("/my-fees"),
      );
      assert.equal(alerts.length, 2);
      assert.equal(
        (await inbox(student, fee.schoolA)).items.filter((item) =>
          item.href.endsWith("/my-fees"),
        ).length,
        0,
      );
      assert.equal(
        (await api(unrelated, fee.schoolA, "/module-notifications")).status(),
        404,
      );
      assert.equal(
        (await api(pupil, fee.schoolA, "/module-notifications")).status(),
        404,
      );
      await openInbox(parent, fee.schoolA);
      await axe(parent);
      await parent.page
        .getByRole("article", {
          name: `Notification ${alerts[0].id}`,
          exact: true,
        })
        .getByRole("link", {
          name: "Open current school workflow",
          exact: true,
        })
        .click();
      await parent.page.waitForURL(`${base}/schools/${fee.schoolA}/my-fees`, {
        waitUntil: "domcontentloaded",
      });
      await parent.page
        .getByRole("article", {
          name: `Receipt ${receipt.receiptNumber}`,
          exact: true,
        })
        .waitFor();
      const records = await (
        await api(parent, fee.schoolA, "/my-financial-records")
      ).json();
      assert.equal(
        records.accounts.find((row) => row.obligationId === obligation.id)
          .remainingMinor,
        "6000",
      );
      await post(
        owner,
        fee.schoolA,
        "/fee-account-releases",
        intent({
          obligationId: obligation.id,
          action: "WITHDRAWN",
          visibility: "STAFF_ONLY",
        }),
      );
      assert.equal(
        (await api(parent, fee.schoolA, "/module-notifications")).status(),
        404,
      );
      assert.equal(
        (await (await api(parent, fee.schoolA, "/my-financial-records")).json())
          .receipts.length,
        0,
      );
    },
  );
  await check(
    "P10-FAMILY-BR-04 exact payment-decision submitter, suppression, privacy, history and sign-out",
    async () => {
      await drain(owner, fee.schoolA);
      const adminBefore = await inbox(admin, fee.schoolA);
      const adminBeforeIds = new Set(adminBefore.items.map((item) => item.id));
      const ownerBefore = await inbox(owner, fee.schoolA);
      const ownerBeforeIds = new Set(ownerBefore.items.map((item) => item.id));
      const reference = "P10-REJECTED-" + randomUUID().toUpperCase();
      const evidence = (
        await post(admin, fee.schoolA, "/payment-evidence", {
          ...intent({
            obligationId: fee.obligationId,
            transferReference: reference,
            claimedAmountMinor: "2500",
          }),
        })
      ).evidence;
      await drain(owner, fee.schoolA);
      const pendingResponse = await api(
        owner,
        fee.schoolA,
        "/module-notifications",
      );
      assertPrivateNoStore(pendingResponse);
      const pendingInbox = await pendingResponse.json();
      const pendingAlerts = pendingInbox.items.filter(
        (item) =>
          !ownerBeforeIds.has(item.id) &&
          item.href === `/schools/${fee.schoolA}/finance`,
      );
      assert.equal(
        pendingAlerts.length,
        1,
        JSON.stringify(
          pendingInbox.items.map(({ id, href, text, read }) => ({
            id,
            href,
            text,
            read,
          })),
        ),
      );
      const pendingAlert = pendingAlerts[0];
      assert.equal(pendingAlert.text, "A school workflow update is available");
      assert.equal(pendingAlert.read, false);
      assert.equal(
        (await inbox(admin, fee.schoolA)).items.some(
          (item) => item.id === pendingAlert.id,
        ),
        false,
      );

      const decision = (
        await post(owner, fee.schoolA, "/payment-verifications", {
          evidenceId: evidence.id,
          action: "REJECTED",
          reason: "Synthetic independent rejection; no settlement occurred",
        })
      ).decision;
      assert.ok(decision.id);
      await drain(owner, fee.schoolA);
      const decisionResponse = await api(
        admin,
        fee.schoolA,
        "/module-notifications",
      );
      assertPrivateNoStore(decisionResponse);
      const decisionInbox = await decisionResponse.json();
      const decisionAlerts = decisionInbox.items.filter(
        (item) =>
          !adminBeforeIds.has(item.id) &&
          item.href === `/schools/${fee.schoolA}/finance`,
      );
      assert.equal(decisionAlerts.length, 1);
      const decisionAlert = decisionAlerts[0];
      assert.equal(decisionAlert.text, "A school workflow update is available");
      assert.equal(decisionAlert.read, false);
      assert.ok(!JSON.stringify(decisionAlert).includes(reference));
      assert.ok(!JSON.stringify(decisionAlert).includes(evidence.id));
      assert.ok(!JSON.stringify(decisionAlert).includes(decision.id));
      assert.ok(
        !JSON.stringify(decisionAlert).includes(
          "Synthetic independent rejection",
        ),
      );
      assert.equal(
        (await inbox(owner, fee.schoolA)).items.some(
          (item) => item.id === pendingAlert.id,
        ),
        false,
        "A pending-evidence notification must be suppressed after the decision",
      );
      for (const actor of [otherAdmin, student, parent, unrelated, pupil]) {
        const response = await api(actor, fee.schoolA, "/module-notifications");
        if (response.status() === 200) {
          const rows = (await response.json()).items;
          assert.ok(!rows.some((item) => item.id === decisionAlert.id));
          assert.ok(
            !rows.some(
              (item) =>
                item.href === `${base}/schools/${fee.schoolA}/finance` &&
                item.id !== pendingAlert.id,
            ),
          );
        } else {
          assert.equal(response.status(), 404);
        }
      }
      assert.equal(
        (await api(admin, fee.schoolA, "/module-notifications")).status(),
        200,
      );
      assert.equal(
        (await api(unrelated, fee.schoolA, "/module-notifications")).status(),
        404,
      );
      assert.equal(
        (await api(admin, fee.schoolA, "/finance-workspace")).status(),
        200,
      );
      assert.equal(
        (await api(owner, fee.schoolA, "/module-delivery", {})).status(),
        200,
      );

      await openInbox(admin, fee.schoolA);
      const article = admin.page.getByRole("article", {
        name: `Notification ${decisionAlert.id}`,
        exact: true,
      });
      await article.waitFor();
      const rendered = await article.innerText();
      assert.ok(rendered.includes("A school workflow update is available"));
      assert.ok(!rendered.includes(reference));
      assert.ok(!rendered.includes(evidence.id));
      assert.ok(!rendered.includes("2500"));
      const saved = admin.page.waitForResponse(
        (response) =>
          response
            .url()
            .endsWith(`/module-notifications/${decisionAlert.id}/state`) &&
          response.request().method() === "POST",
      );
      await article
        .getByRole("button", { name: "Mark read", exact: true })
        .click();
      assert.ok([200, 201].includes((await saved).status()));
      const readAgain = await inbox(admin, fee.schoolA);
      assert.equal(
        readAgain.items.find((item) => item.id === decisionAlert.id)?.read,
        true,
      );
      await openInbox(admin, fee.schoolA);
      await admin.page
        .getByRole("article", {
          name: `Notification ${decisionAlert.id}`,
          exact: true,
        })
        .getByText(/^Read · /)
        .waitFor();
      assert.equal(
        (await inbox(admin, fee.schoolA)).items.find(
          (item) => item.id === decisionAlert.id,
        )?.read,
        true,
      );
      const decisionLink = admin.page
        .getByRole("article", {
          name: `Notification ${decisionAlert.id}`,
          exact: true,
        })
        .getByRole("link", {
          name: "Open current school workflow",
          exact: true,
        });
      await decisionLink.focus();
      await decisionLink.press("Enter");
      await admin.page.waitForURL(`${base}/schools/${fee.schoolA}/finance`, {
        waitUntil: "domcontentloaded",
      });
      await admin.page
        .getByRole("heading", { name: "Fees and payments", exact: true })
        .waitFor();
      for (const width of [375, 768, 1280]) {
        await admin.page.setViewportSize({ width, height: 900 });
        await openInbox(admin, fee.schoolA);
        await axe(admin);
        assert.ok(
          await admin.page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
      await openInbox(admin, fee.schoolA);
      await admin.page.goto(`${base}/schools/${fee.schoolA}/finance`);
      await admin.page.goBack();
      await admin.page.waitForURL(`${base}/schools/${fee.schoolA}/inbox`, {
        waitUntil: "domcontentloaded",
      });
      assert.ok(
        !(await admin.page.locator("body").innerText()).includes(reference),
      );
      await admin.page.goForward();
      await admin.page.waitForURL(`${base}/schools/${fee.schoolA}/finance`, {
        waitUntil: "domcontentloaded",
      });
      await admin.page
        .getByRole("button", { name: "Sign out", exact: true })
        .click();
      await admin.page.waitForURL(`${base}/`, {
        waitUntil: "domcontentloaded",
      });
      assert.equal(
        (await api(admin, fee.schoolA, "/module-notifications")).status(),
        401,
      );
      await admin.page.goto(`${base}/schools/${fee.schoolA}/finance`);
      await admin.page.waitForURL(`${base}/`, {
        waitUntil: "domcontentloaded",
      });
      assert.equal(
        await admin.page
          .getByRole("heading", { name: "Fees and payments", exact: true })
          .count(),
        0,
      );
    },
  );
} catch (error) {
  failure = error;
  console.error(error);
} finally {
  try {
    if (process.env.PHASE10_BROWSER_RESULTS_FILE)
      await writeFile(
        process.env.PHASE10_BROWSER_RESULTS_FILE,
        JSON.stringify(
          {
            recordedAt: new Date().toISOString(),
            browser: "Authenticated native Chromium",
            checks: results,
            outcome: failure ? "FAIL" : "PASS",
            sourceSha,
            limitations: [
              "No persisted BFCache assertion",
              "Report/fee source setup uses authenticated browser-context API requests; new inbox/read and report acknowledgment use actual UI",
            ],
          },
          null,
          2,
        ) + "\n",
      );
  } finally {
    try {
      await browser?.close();
    } finally {
      await stopPhase10Browser(child, profile);
    }
  }
}
if (failure) process.exitCode = 1;

import assert from "node:assert/strict";
import { readFile, mkdtemp, writeFile } from "node:fs/promises";
import { spawn, execFileSync } from "node:child_process";
import { createRequire } from "node:module";
import { randomUUID } from "node:crypto";
import { stopPhase10Browser } from "./phase10-browser-process.mjs";
import { verifyPhase9DatabaseIdentity } from "./verify-phase9-disposable.mjs";
verifyPhase9DatabaseIdentity(process.env);
const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE ??
    "/opt/codex/runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright-core",
);
const identity = JSON.parse(
  await readFile(process.env.PHASE10_DISPOSABLE_IDENTITY_FILE, "utf8"),
);
assert.equal(identity.phase, "phase10");
assert.equal(identity.root, process.cwd());
assert.equal(identity.port, 3001);
const docker = (args) =>
  execFileSync("docker", args, {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
  });
const physical = JSON.parse(docker(["inspect", identity.id]))[0];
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
assert.match(
  process.env.PHASE10_BROWSER_FIXTURE_FILE ?? "",
  /^\/tmp\/phase10-learning-[\w-]+\.json$/,
);
const f = JSON.parse(
  await readFile(process.env.PHASE10_BROWSER_FIXTURE_FILE, "utf8"),
);
assert.match(f.school, /^p10-tasks-/);
assert.ok(f.studentAccountLinkId);
assert.ok(f.assetRights?.assignmentReleaseId && f.assetRights.assetReleaseId);
assert.ok(f.assetRights.studentId && f.assetRights.enrollmentId);
assert.ok(
  f.assetRights.otherStudentId &&
    f.assetRights.otherEnrollmentId &&
    f.emails.assetStudent &&
    f.emails.assetOther,
);
const sourceSha = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
assert.equal(process.env.PHASE10_BROWSER_SOURCE_SHA, sourceSha);
assert.equal(
  execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" }).trim(),
  "",
);
assert.ok(process.env.DISPLAY);
const base = "http://localhost:3001",
  root = `/api/schools/${f.school}`,
  url = `${base}/schools/${f.school}/learning-assignments`;
const profile = await mkdtemp("/tmp/phase10-learning-chromium-");
const child = spawn(
  process.env.CHROME_EXECUTABLE ?? "/usr/bin/google-chrome",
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
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const results = [];
let browser, failure;
let browserVersion;
async function check(name, fn) {
  await fn();
  results.push({ name, outcome: "PASS" });
  console.log(name, "PASS");
}
async function actor(name) {
  const context =
    name === "student" ? browser.contexts()[0] : await browser.newContext();
  let signed;
  for (let attempt = 0; attempt < 4; attempt++) {
    signed = await context.request.post(base + "/api/auth/sign-in/email", {
      data: {
        email: f.emails?.[name] ?? `p10-task-${name}-${f.tag}@example.test`,
        password: f.password,
      },
      headers: { origin: base },
    });
    if (signed.status() !== 429) break;
    await sleep(11000);
  }
  assert.ok(signed);
  assert.equal(signed.status(), 200);
  const page = await context.newPage();
  page.setDefaultTimeout(15000);
  page.on("dialog", (d) => d.accept());
  return { context, page };
}
async function current(a) {
  await a.page
    .getByText("Current school communication records loaded.", { exact: true })
    .first()
    .waitFor();
}
async function open(a, path = url) {
  await a.page.bringToFront();
  await a.page.goto(path);
  await current(a);
}
async function refresh(a) {
  await a.page.bringToFront();
  await a.page
    .getByRole("button", { name: "Recheck access", exact: true })
    .click();
  await current(a);
}
async function api(a, path, body) {
  return a.context.request[body ? "post" : "get"](base + root + path, {
    ...(body ? { data: body } : {}),
    headers: { origin: base },
  });
}
function assertPrivateNoStore(response) {
  assert.match(response.headers()["cache-control"] ?? "", /private.*no-store/i);
}
async function form(a, title, values = {}, article) {
  await refresh(a);
  const scope = article
    ? a.page.getByRole("article", { name: article, exact: true })
    : a.page;
  const el = scope.getByRole("form", { name: title, exact: true });
  await el.waitFor();
  for (const [name, value] of Object.entries({
    ...values,
    reason: "Synthetic authenticated learning acceptance",
  })) {
    const input = el.locator(`[name="${name}"]`);
    if (await input.count()) {
      if ((await input.evaluate((e) => e.tagName)) === "SELECT")
        await input.selectOption(value);
      else await input.fill(value);
    }
  }
  let observed;
  const pattern = base + root + "/**";
  await a.page.route(pattern, async (route) => {
    if (route.request().method() !== "POST") return route.continue();
    const response = await route.fetch();
    observed = { status: response.status(), data: await response.json() };
    await route.fulfill({ response });
  });
  assert.deepEqual(
    await el.evaluate((form) =>
      [...form.elements]
        .filter((input) => "checkValidity" in input && !input.checkValidity())
        .map((input) => ({
          name: input.name,
          message: input.validationMessage,
        })),
    ),
    [],
    "Browser form must be valid before submission",
  );
  const done = a.page.waitForResponse(
    (r) => r.request().method() === "POST" && r.url().startsWith(base + root),
  );
  await el.getByRole("button", { name: title, exact: true }).click();
  await done;
  await a.page.unroute(pattern);
  assert.ok(
    observed && [200, 201].includes(observed.status),
    `Mutation failed: ${title} ${observed?.status}`,
  );
  await current(a);
  return observed.data.result;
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
  browserVersion = await browser.version();
  const owner = await actor("owner"),
    teacher = await actor("teacher"),
    reviewer = await actor("reviewer"),
    student = await actor("student"),
    assetStudent = await actor("assetStudent"),
    assetOther = await actor("assetOther"),
    parent = await actor("parent"),
    foreign = await actor("foreign");
  const title = "Synthetic authenticated learning task " + randomUUID();
  let task,
    release,
    firstWork,
    secondWork,
    assetSubmissionId,
    reviewDeliveryId,
    revisionDeliveryId;
  await check(
    "P10-TASK-BR-01 owner opt-in, exact teacher, independent review and release",
    async () => {
      await open(owner);
      await form(owner, "Adopt learning assignment policy", {
        timeZone: "Africa/Lagos",
        allowFormTasks: "false",
        allowTextSubmissions: "true",
        allowImageReferences: "false",
        allowLateSubmissions: "false",
        allowResubmission: "true",
      });
      await open(teacher);
      const name = await teacher.page
        .getByRole("form", { name: /^Create learning assignment:/ })
        .first()
        .getAttribute("aria-label");
      task = (
        await form(teacher, name, {
          title,
          body: "Synthetic pupil instructions",
          dueAt: new Date(Date.now() + 3600000).toISOString().slice(0, -1),
          submissionsEnabled: "true",
        })
      ).id;
      const article = `Managed learning assignment ${task}`;
      await form(teacher, "Submit learning assignment for review", {}, article);
      assert.equal(
        (
          await api(teacher, `/learning-assignments/${task}/decision`, {
            action: "APPROVE",
            expectedRevision: 1,
            reason: "Self review must deny",
            requestKey: randomUUID(),
          })
        ).status(),
        404,
      );
      await open(reviewer);
      await form(reviewer, "Return learning assignment revision", {}, article);
      await form(
        teacher,
        "Revise learning assignment",
        {
          title,
          body: "Revised synthetic pupil instructions",
          dueAt: new Date(Date.now() + 3600000).toISOString().slice(0, -1),
          submissionsEnabled: "true",
        },
        article,
      );
      await form(teacher, "Submit learning assignment for review", {}, article);
      await form(reviewer, "Approve learning assignment revision", {}, article);
      release = (
        await form(teacher, "Release reviewed learning assignment", {}, article)
      ).id;
    },
  );
  if (process.env.PHASE10_MODULE_BROWSER_ENABLED === "true") {
    await check(
      "P10-MODULE-BR-01 actual task delivery, duplicate suppression and read/unread UI",
      async () => {
        async function drain() {
          for (let i = 0; i < 100; i++) {
            const response = await api(owner, "/module-delivery", {});
            assert.equal(response.status(), 200);
            if (!(await response.json()).processed) return;
          }
          throw Error("Synthetic browser module queue exceeded bounded drain");
        }
        await drain();
        const response = await api(student, "/module-notifications");
        assert.equal(response.status(), 200);
        const inbox = await response.json();
        const item = inbox.items.find((entry) => entry.href.endsWith(release));
        assert.ok(item);
        assert.equal(item.read, false);
        await open(student);
        await form(student, "Mark read", {}, `Notification ${item.id}`);
        assert.equal(
          (
            await (await api(student, "/module-notifications")).json()
          ).items.find((entry) => entry.id === item.id).read,
          true,
        );
        await form(student, "Mark unread", {}, `Notification ${item.id}`);
        await drain();
        const repeated = await (
          await api(student, "/module-notifications")
        ).json();
        assert.equal(
          repeated.items.filter((entry) => entry.id === item.id).length,
          1,
        );
        assert.equal(
          repeated.items.find((entry) => entry.id === item.id).read,
          false,
        );
        for (const actor of [parent, foreign])
          assert.equal(
            (await api(actor, "/module-notifications")).status(),
            404,
          );
        await student.page
          .getByRole("article", {
            name: `Notification ${item.id}`,
            exact: true,
          })
          .getByRole("link", {
            name: "Open current school workflow",
            exact: true,
          })
          .click();
        await student.page.waitForURL(url + "?releaseId=" + release);
        await current(student);
      },
    );
  }
  await check(
    "P10-TASK-BR-10 LearningSubmissionRevision exact teacher notification, privacy and review suppression",
    async () => {
      async function drainRevisionEvents() {
        for (let i = 0; i < 100; i++) {
          const response = await api(owner, "/module-delivery", {});
          assert.equal(response.status(), 200);
          const batch = await response.json();
          assert.equal(batch.failed, false);
          if (!batch.processed) return;
        }
        throw Error(
          "Synthetic submission revision queue exceeded bounded drain",
        );
      }
      await drainRevisionEvents();
      const teacherBeforeResponse = await api(teacher, "/module-notifications");
      assert.equal(teacherBeforeResponse.status(), 200);
      assertPrivateNoStore(teacherBeforeResponse);
      const teacherBefore = new Set(
        (await teacherBeforeResponse.json()).items.map((item) => item.id),
      );
      const excluded = [owner, reviewer, assetStudent, assetOther];
      const excludedBefore = new Map();
      for (const account of excluded) {
        const response = await api(account, "/module-notifications");
        assert.equal(response.status(), 200);
        assertPrivateNoStore(response);
        excludedBefore.set(
          account,
          new Set((await response.json()).items.map((item) => item.id)),
        );
      }
      await open(student, url + "?releaseId=" + release);
      firstWork = (
        await form(student, "Submit learning work", {
          text: "Original synthetic pupil work in Chromium",
        })
      ).id;
      assert.ok(firstWork);
      const workers = [
        await api(owner, "/module-delivery", {}),
        await api(owner, "/module-delivery", {}),
      ];
      for (const response of workers) {
        assert.equal(response.status(), 200);
        assert.equal((await response.json()).failed, false);
      }
      await drainRevisionEvents();
      const teacherResponse = await api(teacher, "/module-notifications");
      assert.equal(teacherResponse.status(), 200);
      assertPrivateNoStore(teacherResponse);
      const newNotices = (await teacherResponse.json()).items.filter(
        (item) => !teacherBefore.has(item.id),
      );
      assert.equal(newNotices.length, 1);
      const notice = newNotices[0];
      revisionDeliveryId = notice.id;
      assert.equal(notice.text, "A school workflow update is available");
      assert.equal(
        notice.href,
        `/schools/${f.school}/learning-assignments?releaseId=${release}`,
      );
      assert.equal(notice.read, false);
      assert.ok(!JSON.stringify(notice).includes(firstWork));
      assert.ok(
        !JSON.stringify(notice).includes(
          "Original synthetic pupil work in Chromium",
        ),
      );
      for (const account of excluded) {
        const response = await api(account, "/module-notifications");
        assert.equal(response.status(), 200);
        assertPrivateNoStore(response);
        assert.deepEqual(
          (await response.json()).items.filter(
            (item) => !excludedBefore.get(account).has(item.id),
          ),
          [],
        );
      }
      for (const account of [parent, foreign]) {
        const response = await api(account, "/module-notifications");
        assert.equal(response.status(), 404);
        assertPrivateNoStore(response);
      }
      await open(teacher, `${base}/schools/${f.school}/inbox`);
      const article = teacher.page.getByRole("article", {
        name: `Notification ${notice.id}`,
        exact: true,
      });
      await article.waitFor();
      const markReadResponse = teacher.page.waitForResponse(
        (response) =>
          response.url().endsWith(`/module-notifications/${notice.id}/state`) &&
          response.request().method() === "POST",
      );
      const markRead = article.getByRole("button", {
        name: "Mark read",
        exact: true,
      });
      await markRead.focus();
      await markRead.press("Enter");
      assert.ok([200, 201].includes((await markReadResponse).status()));
      const persisted = await api(teacher, "/module-notifications");
      assert.equal(persisted.status(), 200);
      assertPrivateNoStore(persisted);
      assert.equal(
        (await persisted.json()).items.find((item) => item.id === notice.id)
          ?.read,
        true,
      );
      await open(teacher, `${base}/schools/${f.school}/inbox`);
      const link = teacher.page
        .getByRole("article", {
          name: `Notification ${notice.id}`,
          exact: true,
        })
        .getByRole("link", {
          name: "Open current school workflow",
          exact: true,
        });
      await link.focus();
      await link.press("Enter");
      await teacher.page.waitForURL(url + "?releaseId=" + release);
      await current(teacher);
      await teacher.page
        .getByRole("article", {
          name: `Submitted work ${firstWork}`,
          exact: true,
        })
        .waitFor();
      await drainRevisionEvents();
      const once = await api(teacher, "/module-notifications");
      assert.equal(once.status(), 200);
      assert.equal(
        (await once.json()).items.filter((item) => item.id === notice.id)
          .length,
        1,
      );
      for (const width of [375, 768, 1280]) {
        await teacher.page.setViewportSize({ width, height: 900 });
        await open(teacher, `${base}/schools/${f.school}/inbox`);
        await teacher.page.addScriptTag({
          path:
            process.env.AXE_MODULE ??
            "/workspace/phase8-tools/node_modules/axe-core/axe.min.js",
        });
        const axe = await teacher.page.evaluate(async () =>
          window.axe.run(document, {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21aa"],
            },
          }),
        );
        assert.deepEqual(
          axe.violations.map((violation) => violation.id),
          [],
        );
        assert.ok(
          await teacher.page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
    },
  );
  await check(
    "P10-TASK-BR-02 verified pupil work, return, immutable resubmission and teacher acceptance",
    async () => {
      await open(student, url + "?releaseId=" + release);
      await student.page
        .getByRole("heading", { name: title, exact: true })
        .waitFor();
      assert.ok(firstWork, "The pending submission must exist before review");
      await open(teacher, url + "?releaseId=" + release);
      await form(
        teacher,
        "Return submitted work",
        {},
        `Submitted work ${firstWork}`,
      );
      const afterReview = await api(teacher, "/module-notifications");
      assert.equal(afterReview.status(), 200);
      assertPrivateNoStore(afterReview);
      assert.ok(revisionDeliveryId);
      assert.ok(
        !(await afterReview.json()).items.some(
          (item) => item.id === revisionDeliveryId,
        ),
        "Reviewed submission must suppress its old teacher notification",
      );
      secondWork = (
        await form(student, "Resubmit learning work", {
          text: "Revised synthetic pupil work in Chromium",
        })
      ).id;
      assert.notEqual(secondWork, firstWork);
      await form(
        teacher,
        "Accept submitted work",
        {},
        `Submitted work ${secondWork}`,
      );
      await refresh(student);
      await student.page.getByText("Accepted", { exact: true }).waitFor();
      assert.equal(
        await student.page
          .getByRole("article", { name: /^Submitted work / })
          .count(),
        2,
      );
      assert.equal(
        await student.page
          .getByRole("form", { name: "Resubmit learning work", exact: true })
          .count(),
        0,
      );
    },
  );
  const runLearningReviewCheck = async () =>
    await check(
      "P10-TASK-BR-09 LearningSubmissionReview notification exact recipient, read, deep link, privacy and revocation",
      async () => {
        const { assignmentReleaseId, assetReleaseId } = f.assetRights;
        const assignmentPath = `/my-learning-assignments?releaseId=${assignmentReleaseId}`;
        const submissionsPath = `/learning-assignment-releases/${assignmentReleaseId}/submissions`;
        async function drainLearningModules() {
          for (let i = 0; i < 100; i++) {
            const response = await api(owner, "/module-delivery", {});
            assert.equal(response.status(), 200);
            const batch = await response.json();
            assert.equal(batch.failed, false);
            if (!batch.processed) return;
          }
          throw Error("Synthetic learning review queue exceeded bounded drain");
        }
        await drainLearningModules();
        const assignmentResponse = await api(assetStudent, assignmentPath);
        assert.equal(assignmentResponse.status(), 200);
        assertPrivateNoStore(assignmentResponse);
        assert.ok(
          (await assignmentResponse.json()).tasks.some(
            (entry) => entry.id === assignmentReleaseId,
          ),
          "The linked, currently enrolled pupil must have a positive assignment-access baseline",
        );
        const submissionsResponse = await api(assetStudent, submissionsPath);
        assert.equal(submissionsResponse.status(), 200);
        assertPrivateNoStore(submissionsResponse);
        const existingWork = (
          await submissionsResponse.json()
        ).submissions.find(
          (entry) =>
            entry.text === "Synthetic approved image reference submission" &&
            entry.assetReleaseIds.includes(assetReleaseId),
        );
        assert.ok(
          existingWork,
          "The exact pupil must read the previously authorized image-reference submission before review",
        );
        const otherAssignment = await api(assetOther, assignmentPath);
        assert.equal(otherAssignment.status(), 200);
        assertPrivateNoStore(otherAssignment);

        const studentBefore = await api(assetStudent, "/module-notifications");
        assert.equal(studentBefore.status(), 200);
        assertPrivateNoStore(studentBefore);
        const studentBeforeIds = new Set(
          (await studentBefore.json()).items.map((entry) => entry.id),
        );
        const otherBefore = await api(assetOther, "/module-notifications");
        assert.equal(otherBefore.status(), 200);
        const otherBeforeIds = new Set(
          (await otherBefore.json()).items.map((entry) => entry.id),
        );

        assert.ok(assetSubmissionId);
        const reviewResponse = await api(
          teacher,
          `/learning-submissions/${assetSubmissionId}/review`,
          {
            action: "APPROVE",
            reason: "Synthetic independent teacher feedback",
            requestKey: randomUUID(),
          },
        );
        assert.equal(reviewResponse.status(), 201);
        assertPrivateNoStore(reviewResponse);
        assert.ok((await reviewResponse.json()).result.id);

        const concurrentWorkers = await Promise.all([
          api(owner, "/module-delivery", {}),
          api(owner, "/module-delivery", {}),
        ]);
        for (const response of concurrentWorkers) {
          assert.equal(response.status(), 200);
          assert.equal((await response.json()).failed, false);
        }
        for (let i = 0; i < 100; i++) {
          const response = await api(owner, "/module-delivery", {});
          assert.equal(response.status(), 200);
          const batch = await response.json();
          assert.equal(batch.failed, false);
          if (!batch.processed) break;
          if (i === 99)
            throw Error(
              "Synthetic learning review queue exceeded bounded drain",
            );
        }
        const studentInboxResponse = await api(
          assetStudent,
          "/module-notifications",
        );
        assert.equal(studentInboxResponse.status(), 200);
        assertPrivateNoStore(studentInboxResponse);
        const studentInbox = await studentInboxResponse.json();
        const addedStudentItems = studentInbox.items.filter(
          (entry) => !studentBeforeIds.has(entry.id),
        );
        assert.equal(addedStudentItems.length, 1);
        const notice = addedStudentItems[0];
        reviewDeliveryId = notice.id;
        assert.equal(notice.text, "A school workflow update is available");
        assert.equal(
          notice.href,
          `/schools/${f.school}/learning-assignments?releaseId=${assignmentReleaseId}`,
        );
        assert.equal(notice.read, false);
        assert.ok(!JSON.stringify(notice).includes(assetSubmissionId));
        assert.ok(
          !JSON.stringify(notice).includes(
            "Synthetic approved image reference submission",
          ),
        );
        assert.ok(
          !JSON.stringify(notice).includes(
            "Synthetic independent teacher feedback",
          ),
        );
        const otherInbox = await api(assetOther, "/module-notifications");
        assert.equal(otherInbox.status(), 200);
        const otherAdded = (await otherInbox.json()).items.filter(
          (entry) => !otherBeforeIds.has(entry.id),
        );
        assert.deepEqual(otherAdded, []);
        for (const actor of [parent, foreign]) {
          const response = await api(actor, "/module-notifications");
          assert.equal(response.status(), 404);
          assertPrivateNoStore(response);
        }

        await open(assetStudent, `${base}/schools/${f.school}/inbox`);
        const article = assetStudent.page.getByRole("article", {
          name: `Notification ${notice.id}`,
          exact: true,
        });
        await article.waitFor();
        const readSaved = assetStudent.page.waitForResponse(
          (response) =>
            response
              .url()
              .endsWith(`/module-notifications/${notice.id}/state`) &&
            response.request().method() === "POST",
        );
        const markRead = article.getByRole("button", {
          name: "Mark read",
          exact: true,
        });
        await markRead.focus();
        await markRead.press("Enter");
        assert.ok([200, 201].includes((await readSaved).status()));
        const persisted = await api(assetStudent, "/module-notifications");
        assert.equal(persisted.status(), 200);
        assert.equal(
          (await persisted.json()).items.find((entry) => entry.id === notice.id)
            ?.read,
          true,
        );
        await open(assetStudent, `${base}/schools/${f.school}/inbox`);
        const noticeArticle = assetStudent.page.getByRole("article", {
          name: `Notification ${notice.id}`,
          exact: true,
        });
        await noticeArticle.getByText(/^Read · /).waitFor();
        const link = noticeArticle.getByRole("link", {
          name: "Open current school workflow",
          exact: true,
        });
        await link.focus();
        await link.press("Enter");
        await assetStudent.page.waitForURL(
          `${base}/schools/${f.school}/learning-assignments?releaseId=${assignmentReleaseId}`,
        );
        await current(assetStudent);
        await assetStudent.page.goBack();
        await assetStudent.page.waitForURL(`${base}/schools/${f.school}/inbox`);
        await current(assetStudent);
        const historyInbox = await api(assetStudent, "/module-notifications");
        assert.equal(historyInbox.status(), 200);
        assertPrivateNoStore(historyInbox);
        assert.equal(
          (await historyInbox.json()).items.find(
            (entry) => entry.id === notice.id,
          )?.text,
          "A school workflow update is available",
        );
        assert.ok(
          !(await assetStudent.page.locator("body").innerText()).includes(
            "Synthetic independent teacher feedback",
          ),
        );
        await assetStudent.page.goForward();
        await assetStudent.page.waitForURL(
          `${base}/schools/${f.school}/learning-assignments?releaseId=${assignmentReleaseId}`,
        );
        await current(assetStudent);
        for (const width of [375, 768, 1280]) {
          await assetStudent.page.setViewportSize({ width, height: 900 });
          await open(assetStudent, `${base}/schools/${f.school}/inbox`);
          await assetStudent.page.addScriptTag({
            path:
              process.env.AXE_MODULE ??
              "/workspace/phase8-tools/node_modules/axe-core/axe.min.js",
          });
          const axe = await assetStudent.page.evaluate(async () =>
            window.axe.run(document, {
              runOnly: {
                type: "tag",
                values: ["wcag2a", "wcag2aa", "wcag21aa"],
              },
            }),
          );
          assert.deepEqual(
            axe.violations.map((violation) => violation.id),
            [],
          );
          assert.ok(
            await assetStudent.page.evaluate(
              () => document.documentElement.scrollWidth <= innerWidth,
            ),
          );
        }
      },
    );
  await check(
    "P10-TASK-BR-03 guardian, foreign-school and identity-forgery denial",
    async () => {
      for (const a of [parent, foreign])
        for (const path of [
          `/my-learning-assignments?releaseId=${release}`,
          `/learning-assignment-releases/${release}/submissions`,
        ])
          assert.equal((await api(a, path)).status(), 404);
      assert.equal(
        (
          await api(
            student,
            `/learning-assignment-releases/${release}/submissions`,
            {
              studentId: f.pupil,
              text: "Forged identity",
              expectedSubmissionRevision: 0,
              requestKey: randomUUID(),
            },
          )
        ).status(),
        400,
      );
    },
  );
  await check(
    "P10-TASK-BR-04 native hidden tab, Back/Forward, responsive accessibility",
    async () => {
      await open(student, url + "?releaseId=" + release);
      const other = await student.context.newPage();
      await other.goto("about:blank");
      await other.bringToFront();
      await student.page.waitForFunction(
        () => document.visibilityState === "hidden",
      );
      assert.equal(
        await student.page
          .getByText("Revised synthetic pupil instructions", { exact: true })
          .isVisible(),
        false,
      );
      await other.close();
      await student.page.bringToFront();
      await current(student);
      await student.page.goto(url);
      await current(student);
      await student.page.goBack();
      await student.page.waitForURL(url + "?releaseId=" + release);
      await current(student);
      await student.page.goForward();
      await student.page.waitForURL(url);
      await current(student);
      for (const width of [375, 768, 1280]) {
        await student.page.setViewportSize({ width, height: 900 });
        await refresh(student);
        await student.page.addScriptTag({
          path:
            process.env.AXE_MODULE ??
            "/workspace/phase8-tools/node_modules/axe-core/axe.min.js",
        });
        const audit = await student.page.evaluate(async () =>
          window.axe.run(document, {
            runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
          }),
        );
        assert.deepEqual(
          audit.violations.map((v) => ({ id: v.id, impact: v.impact })),
          [],
        );
        assert.ok(
          await student.page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
        );
      }
    },
  );
  await check(
    "P10-TASK-BR-05 withdrawal revokes task and submitted-work access",
    async () => {
      await open(teacher);
      await form(
        teacher,
        "Withdraw learning assignment",
        {},
        `Managed learning assignment ${task}`,
      );
      for (const path of [
        `/my-learning-assignments?releaseId=${release}`,
        `/learning-assignment-releases/${release}/submissions`,
      ])
        assert.equal((await api(student, path)).status(), 404);
      await student.page.bringToFront();
      await student.page.reload();
      await current(student);
      assert.equal(
        await student.page
          .getByRole("heading", { name: title, exact: true })
          .count(),
        0,
      );
    },
  );
  await check(
    "P10-TASK-BR-06 terminal student identity revocation denies current learning access",
    async () => {
      const revokedTaskTitle =
        "Synthetic revoked identity task " + randomUUID();
      await open(teacher);
      const createFormName = await teacher.page
        .getByRole("form", { name: /^Create learning assignment:/ })
        .first()
        .getAttribute("aria-label");
      assert.ok(createFormName);
      const secondTask = (
        await form(teacher, createFormName, {
          title: revokedTaskTitle,
          body: "Synthetic content for terminal identity revocation",
          dueAt: new Date(Date.now() + 3600000).toISOString().slice(0, -1),
          submissionsEnabled: "true",
        })
      ).id;
      const article = `Managed learning assignment ${secondTask}`;
      await form(teacher, "Submit learning assignment for review", {}, article);
      await form(reviewer, "Approve learning assignment revision", {}, article);
      const secondRelease = (
        await form(teacher, "Release reviewed learning assignment", {}, article)
      ).id;
      await open(student, url + "?releaseId=" + secondRelease);
      await student.page
        .getByRole("heading", { name: revokedTaskTitle, exact: true })
        .waitFor();
      assert.equal(
        (
          await api(
            student,
            `/my-learning-assignments?releaseId=${secondRelease}`,
          )
        ).status(),
        200,
      );

      const revocation = await api(
        owner,
        `/student-links/${encodeURIComponent(f.studentAccountLinkId)}/revoke`,
        { reason: "Synthetic terminal learning identity revocation" },
      );
      assert.equal(
        revocation.status(),
        201,
        `Student link revocation returned HTTP ${revocation.status()}: ${await revocation.text()}`,
      );
      for (const path of [
        `/my-learning-assignments?releaseId=${secondRelease}`,
        `/learning-assignment-releases/${secondRelease}/submissions`,
      ])
        assert.equal((await api(student, path)).status(), 404);
      await student.page.reload();
      assert.equal(
        await student.page
          .getByRole("heading", { name: revokedTaskTitle, exact: true })
          .count(),
        0,
      );
      assert.ok(
        !(await student.page.locator("body").innerText()).includes(
          "Synthetic content for terminal identity revocation",
        ),
      );
    },
  );
  await check(
    "P10-TASK-BR-07 approved asset rights intersection across enrolled pupils",
    async () => {
      const release = f.assetRights.assignmentReleaseId;
      const assetRelease = f.assetRights.assetReleaseId;
      const assetPath = `/library/asset-releases/${assetRelease}/download`;
      const assignmentPath = `/my-learning-assignments?releaseId=${release}`;
      const submissionsPath = `/learning-assignment-releases/${release}/submissions`;

      const authorizedFeed = await api(assetStudent, assignmentPath);
      assert.equal(authorizedFeed.status(), 200);
      assertPrivateNoStore(authorizedFeed);
      assert.deepEqual(
        (await authorizedFeed.json()).tasks.map(
          (entry) => entry.assetReleaseIds,
        ),
        [[assetRelease]],
      );
      const otherFeed = await api(assetOther, assignmentPath);
      assert.equal(otherFeed.status(), 200);
      assertPrivateNoStore(otherFeed);
      assert.deepEqual(
        (await otherFeed.json()).tasks.map((entry) => entry.assetReleaseIds),
        [[]],
      );

      const image = await api(assetStudent, assetPath);
      assert.equal(image.status(), 200);
      assertPrivateNoStore(image);
      assert.equal(image.headers()["content-type"], "image/png");
      const bytes = await image.body();
      assert.ok(bytes.length > 8);
      assert.deepEqual(
        [...bytes.subarray(0, 8)],
        [137, 80, 78, 71, 13, 10, 26, 10],
      );
      const deniedImage = await api(assetOther, assetPath);
      assert.equal(deniedImage.status(), 404);
      assertPrivateNoStore(deniedImage);
      for (const actor of [parent, foreign]) {
        const denied = await api(actor, assetPath);
        assert.equal(denied.status(), 404);
        assertPrivateNoStore(denied);
      }

      const accepted = await api(assetStudent, submissionsPath, {
        expectedSubmissionRevision: 1,
        text: "Synthetic approved image reference submission",
        assetReleaseIds: [assetRelease],
        requestKey: randomUUID(),
      });
      assert.equal(
        accepted.status(),
        201,
        "Authorized pupil image-reference submission must succeed",
      );
      assertPrivateNoStore(accepted);
      const acceptedWork = (await accepted.json()).result;
      assert.ok(acceptedWork.id);
      assetSubmissionId = acceptedWork.id;
      const forged = await api(assetOther, submissionsPath, {
        expectedSubmissionRevision: 1,
        text: "Synthetic attempt to forge another pupil's image reference",
        assetReleaseIds: [assetRelease],
        requestKey: randomUUID(),
      });
      assert.equal(forged.status(), 404);
      assertPrivateNoStore(forged);
      const textOnly = await api(assetOther, submissionsPath, {
        expectedSubmissionRevision: 1,
        text: "Synthetic authorized text-only submission",
        requestKey: randomUUID(),
      });
      assert.equal(
        textOnly.status(),
        201,
        "Other enrolled pupil must retain text-only submission access",
      );
      assertPrivateNoStore(textOnly);

      await open(assetStudent, url + "?releaseId=" + release);
      await assetStudent.page
        .getByRole("heading", {
          name: "Synthetic learning assignment",
          exact: true,
        })
        .waitFor();
      await open(assetOther, url + "?releaseId=" + release);
      await assetOther.page
        .getByRole("heading", {
          name: "Synthetic learning assignment",
          exact: true,
        })
        .waitFor();
    },
  );
  if (process.env.PHASE10_LEARNING_REVIEW_BROWSER_ENABLED === "true")
    await runLearningReviewCheck();
  await check(
    "P10-TASK-BR-08 audited enrollment revocation denies an authenticated pupil while preserving peer access",
    async () => {
      const { studentId, enrollmentId, otherStudentId } = f.assetRights;
      const release = f.assetRights.assignmentReleaseId;
      const assetRelease = f.assetRights.assetReleaseId;
      const assignmentPath = `/my-learning-assignments?releaseId=${release}`;
      const submissionsPath = `/learning-assignment-releases/${release}/submissions`;

      const authorizedAssignment = await api(assetStudent, assignmentPath);
      assert.equal(authorizedAssignment.status(), 200);
      assertPrivateNoStore(authorizedAssignment);
      const authorizedSubmissions = await api(assetStudent, submissionsPath);
      assert.equal(authorizedSubmissions.status(), 200);
      assertPrivateNoStore(authorizedSubmissions);
      assert.ok(
        (await authorizedSubmissions.json()).submissions.some(
          (submission) =>
            submission.text ===
              "Synthetic approved image reference submission" &&
            submission.assetReleaseIds.includes(assetRelease),
        ),
        "Pupil must read their previously authorized image-reference submission before enrollment ends",
      );

      await open(assetStudent, url + "?releaseId=" + release);
      await assetStudent.page.bringToFront();
      const authorizedPage = await assetStudent.page.reload();
      assert.ok(authorizedPage);
      assert.equal(authorizedPage.status(), 200);
      assertPrivateNoStore(authorizedPage);
      await assetStudent.page
        .getByRole("heading", {
          name: "Synthetic learning assignment",
          exact: true,
        })
        .waitFor();
      await assetStudent.page.waitForLoadState("networkidle");
      assert.ok(
        (await assetStudent.page.locator("body").innerText()).includes(
          "Synthetic instructions; no automatic grade",
        ),
      );

      const withdrawal = await api(
        owner,
        `/students/${encodeURIComponent(studentId)}/enrollments/${encodeURIComponent(enrollmentId)}/withdraw`,
        { reason: "Synthetic authenticated learning enrollment withdrawal" },
      );
      assert.equal(withdrawal.status(), 200);
      assertPrivateNoStore(withdrawal);
      assert.equal((await withdrawal.json()).enrollment.status, "ENDED");

      for (const path of [
        assignmentPath,
        submissionsPath,
        `/library/asset-releases/${assetRelease}/download`,
      ]) {
        const denied = await api(assetStudent, path);
        assert.equal(denied.status(), 404);
        assertPrivateNoStore(denied);
      }

      for (const path of [
        `/my-learning-assignments?releaseId=${release}`,
        `/learning-assignment-releases/${release}/submissions`,
      ]) {
        const stillAuthorized = await api(assetOther, path);
        assert.equal(stillAuthorized.status(), 200);
        assertPrivateNoStore(stillAuthorized);
      }
      const peerAsset = await api(
        assetOther,
        `/library/asset-releases/${f.assetRights.assetReleaseId}/download`,
      );
      assert.equal(peerAsset.status(), 404);
      assertPrivateNoStore(peerAsset);
      assert.notEqual(studentId, otherStudentId);

      await assetStudent.page.bringToFront();
      const concealedPage = await assetStudent.page.reload();
      assert.ok(concealedPage);
      assert.ok([200, 404].includes(concealedPage.status()));
      assert.equal(
        await assetStudent.page
          .getByRole("heading", {
            name: "Synthetic learning assignment",
            exact: true,
          })
          .count(),
        0,
      );
      assert.ok(
        !(await assetStudent.page.locator("body").innerText()).includes(
          "Synthetic instructions; no automatic grade",
        ),
      );
      if (reviewDeliveryId) {
        const concealedInbox = await api(assetStudent, "/module-notifications");
        assert.equal(concealedInbox.status(), 200);
        assertPrivateNoStore(concealedInbox);
        assert.ok(
          !(await concealedInbox.json()).items.some(
            (entry) => entry.id === reviewDeliveryId,
          ),
          "Terminal enrollment revocation must suppress the historical review notification",
        );
      }
      await open(assetStudent, `${base}/schools/${f.school}/inbox`);
      const signedOut = assetStudent.page.waitForResponse(
        (response) => response.url() === `${base}/api/auth/sign-out`,
      );
      await assetStudent.page
        .getByRole("button", { name: "Sign out", exact: true })
        .click();
      assert.equal((await signedOut).status(), 200);
      await assetStudent.page
        .getByText(
          "Communication information concealed. Recheck access to continue.",
          { exact: true },
        )
        .waitFor();
      assert.equal(
        (await api(assetStudent, "/module-notifications")).status(),
        401,
      );
      const signedOutAssignmentUrl = `${base}/schools/${f.school}/my-learning-assignments?releaseId=${f.assetRights.assignmentReleaseId}`;
      await assetStudent.page.goto(signedOutAssignmentUrl);
      assert.ok(
        [base + "/", signedOutAssignmentUrl].includes(assetStudent.page.url()),
      );
      const deniedWorkspace = await api(
        assetStudent,
        `/learning-assignment-workspace?releaseId=${f.assetRights.assignmentReleaseId}`,
      );
      assert.equal(deniedWorkspace.status(), 401);
      assertPrivateNoStore(deniedWorkspace);
      assert.equal(
        await assetStudent.page
          .getByRole("heading", {
            name: "Synthetic learning assignment",
            exact: true,
          })
          .count(),
        0,
      );
    },
  );
  if (process.env.PHASE10_AUDIT_BROWSER_ENABLED === "true") {
    await check(
      "P10-AUDIT-BR-01 owner metadata UI, tenant denial, accessibility and cross-tab sign-out",
      async () => {
        const auditUrl = `${base}/schools/${f.school}/audit`;
        for (const a of [teacher, student, parent, foreign])
          assert.equal((await api(a, "/audit")).status(), 404);
        const response = await api(owner, "/audit");
        assert.equal(response.status(), 200);
        assert.match(response.headers()["cache-control"], /private.*no-store/);
        const evidence = await response.json();
        assert.ok(evidence.events.length > 0);
        for (const event of evidence.events)
          assert.deepEqual(Object.keys(event).sort(), [
            "action",
            "actorUserId",
            "at",
            "id",
            "source",
          ]);
        await open(owner, auditUrl);
        await owner.page
          .getByText("Source reference:", { exact: false })
          .first()
          .waitFor();
        await owner.page.addScriptTag({
          path:
            process.env.AXE_MODULE ??
            "/workspace/phase8-tools/node_modules/axe-core/axe.min.js",
        });
        const axe = await owner.page.evaluate(async () =>
          window.axe.run(document, {
            runOnly: { type: "tag", values: ["wcag2a", "wcag2aa", "wcag21aa"] },
          }),
        );
        assert.deepEqual(
          axe.violations.map((v) => v.id),
          [],
        );
        const other = await owner.context.newPage();
        await other.goto(auditUrl);
        await other
          .getByRole("button", { name: "Sign out", exact: true })
          .click();
        await owner.page.bringToFront();
        await owner.page.waitForFunction(() =>
          [...document.querySelectorAll("article")].every(
            (el) => !el.checkVisibility(),
          ),
        );
        assert.equal((await api(owner, "/audit")).status(), 401);
        await other.close();
      },
    );
  }
} catch (e) {
  failure = e;
  console.error(e);
} finally {
  try {
    await browser?.close();
  } catch (error) {
    failure ??= error;
    console.error("Failed to close the learning browser", error);
  }
  try {
    await stopPhase10Browser(child, profile);
  } catch (error) {
    failure ??= error;
    console.error("Failed to stop the learning browser process", error);
  }
  if (process.env.PHASE10_BROWSER_RESULTS_FILE)
    await writeFile(
      process.env.PHASE10_BROWSER_RESULTS_FILE,
      JSON.stringify(
        {
          recordedAt: new Date().toISOString(),
          browser: `Authenticated Google Chrome ${browserVersion ?? "(launch failed)"}`,
          sourceSha,
          checks: results,
          outcome: failure ? "FAIL" : "PASS",
          limitations: [
            "No persisted BFCache assertion",
            "This browser run covers learning enrollment revocation and approved asset scope, not whole-phase acceptance",
          ],
        },
        null,
        2,
      ) + "\n",
    );
}
if (failure) process.exitCode = 1;

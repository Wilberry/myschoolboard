import assert from "node:assert/strict";
import { execFileSync, spawn } from "node:child_process";
import { readFile, mkdtemp, stat, writeFile } from "node:fs/promises";
import { createRequire } from "node:module";
import { stopPhase10Browser } from "./phase10-browser-process.mjs";
import { verifyPhase9DatabaseIdentity } from "./verify-phase9-disposable.mjs";

verifyPhase9DatabaseIdentity(process.env);
const base = "http://localhost:3001";
assert.equal(process.env.BETTER_AUTH_URL, base);
assert.equal(process.env.PHASE10_ASSIGNMENT_BROWSER_LOCAL_ATTESTED, "1");
assert.equal(process.env.PHASE10_PERMISSION_NOTIFICATIONS_ENABLED, undefined);
assert.match(
  process.env.PHASE10_ASSIGNMENT_BROWSER_FIXTURE_FILE ?? "",
  /^\/tmp\/phase10-assignment-[\w-]+\.json$/,
);

const fixturePath = process.env.PHASE10_ASSIGNMENT_BROWSER_FIXTURE_FILE;
assert.equal((await stat(fixturePath)).mode & 0o777, 0o600);
const f = JSON.parse(await readFile(fixturePath, "utf8"));
assert.match(f.tag, /^[0-9a-f]{8}-[0-9a-f-]{27,}$/i);
assert.match(f.school, /^assignment-browser-school-/);
assert.match(f.foreign, /^assignment-browser-foreign-/);
assert.notEqual(f.school, f.foreign);
assert.ok(f.classId && f.subjectId && f.membershipIds.owner);
assert.ok(f.membershipIds.target && f.membershipIds.replacement);
assert.ok(f.emails.owner && f.emails.platformSupport && f.password);

const identityPath = process.env.PHASE10_DISPOSABLE_IDENTITY_FILE;
assert.match(
  identityPath ?? "",
  /^\/tmp\/msb-phase10-assignment-browser-[\w-]+\/identity\.json$/,
);
const identity = JSON.parse(await readFile(identityPath, "utf8"));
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
  "phase10-assignment-notification-browser-disposable",
);
assert.equal(physical.Config.Image, "postgres:17-alpine");
assert.equal(physical.State.Running, true);
assert.ok(physical.HostConfig.Tmpfs["/var/lib/postgresql/data"]);
assert.deepEqual(physical.Mounts, []);
assert.deepEqual(physical.HostConfig.PortBindings["5432/tcp"], [
  { HostIp: "127.0.0.1", HostPort: "5434" },
]);

const sourceCommit = execFileSync("git", ["rev-parse", "HEAD"], {
  encoding: "utf8",
}).trim();
assert.equal(process.env.PHASE10_ASSIGNMENT_BROWSER_SOURCE_SHA, sourceCommit);
assert.equal(
  execFileSync("git", ["status", "--porcelain"], { encoding: "utf8" }).trim(),
  "",
);
assert.ok(process.env.DISPLAY);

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
const axe = await readFile(axePath, "utf8");

const apiRoot = `${base}/api/schools/${encodeURIComponent(f.school)}`;
const schoolRoot = `${base}/schools/${encodeURIComponent(f.school)}`;
const profile = await mkdtemp("/tmp/phase10-assignment-chromium-");
const child = spawn(
  chrome,
  [
    "--no-sandbox",
    "--no-first-run",
    "--no-default-browser-check",
    "--remote-debugging-port=0",
    `--user-data-dir=${profile}`,
    "about:blank",
  ],
  { detached: true, stdio: "ignore" },
);
const results = [];
const contexts = [];
let browser;
let failure;
let browserVersion;
const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function check(name, run) {
  await run();
  results.push({ name, outcome: "PASS" });
  console.log(`${name}: PASS`);
}

async function actor(name) {
  const context = await browser.newContext();
  contexts.push(context);
  let response;
  for (let attempt = 0; attempt < 4; attempt += 1) {
    response = await context.request.post(`${base}/api/auth/sign-in/email`, {
      data: { email: f.emails[name], password: f.password },
      headers: { origin: base },
    });
    if (response.status() !== 429) break;
    await new Promise((resolve) => setTimeout(resolve, 11_000));
  }
  assert.equal(response?.status(), 200, `Synthetic actor ${name} sign-in`);
  const page = await context.newPage();
  page.setDefaultTimeout(15_000);
  return { context, page };
}

async function api(actorSession, path, body) {
  return actorSession.context.request.post(`${apiRoot}${path}`, {
    data: body,
    headers: { origin: base },
  });
}

async function inbox(actorSession) {
  const response = await actorSession.context.request.get(
    `${apiRoot}/module-notifications`,
  );
  return {
    status: response.status(),
    cache: response.headers()["cache-control"],
    body: await response.json(),
  };
}

async function deliverOnce(owner) {
  const response = await api(owner, "/module-delivery", {});
  assert.equal(response.status(), 200);
  return response.json();
}

function assertGenericItem(item, role, assignmentIds) {
  assert.deepEqual(Object.keys(item).sort(), [
    "createdAt",
    "href",
    "id",
    "read",
    "text",
  ]);
  assert.equal(
    item.text,
    role === "owner"
      ? "Teaching assignment security activity is available"
      : "A teaching assignment affecting your account changed",
  );
  assert.equal(
    item.href,
    role === "owner" ? `/schools/${f.school}/audit` : `/schools/${f.school}`,
  );
  const serialized = JSON.stringify(item);
  for (const privateValue of [
    ...(Array.isArray(assignmentIds) ? assignmentIds : [assignmentIds]),
    f.classId,
    f.subjectId,
    f.className,
    f.subjectName,
    "Synthetic assignment revocation reason",
  ]) {
    assert.ok(
      !serialized.includes(privateValue),
      `Notification leaked ${privateValue}`,
    );
  }
}

try {
  let port;
  for (let attempt = 0; attempt < 100; attempt += 1) {
    try {
      port = (await readFile(`${profile}/DevToolsActivePort`, "utf8")).split(
        "\n",
      )[0];
      break;
    } catch {
      await sleep(100);
    }
  }
  assert.ok(port, "Chrome remote debugging endpoint did not become ready");
  browser = await chromium.connectOverCDP(`http://127.0.0.1:${port}`, {
    noDefaults: true,
  });
  browserVersion = await browser.version();
  const owner = await actor("owner");
  const target = await actor("target");
  const replacement = await actor("replacement");
  const unrelated = await actor("unrelated");
  const schoolAdmin = await actor("schoolAdmin");
  const student = await actor("student");
  const parent = await actor("parent");
  const platformSupport = await actor("platformSupport");
  const foreignTeacher = await actor("foreignTeacher");
  let assignmentId;
  let initialOwnerItem;
  let initialTargetItem;
  let replacementNotificationId;

  await check(
    "P10-ASSIGNMENT-BR-01 actual authorized assignment mutation and atomic source capture",
    async () => {
      const response = await api(owner, "/teacher-assignments", {
        teacherMembershipId: f.membershipIds.target,
        classId: f.classId,
        subjectId: f.subjectId,
      });
      assert.equal(response.status(), 201);
      assert.match(
        response.headers()["cache-control"] ?? "",
        /private.*no-store/i,
      );
      const body = await response.json();
      assert.equal(body.assignment.status, "ACTIVE");
      assignmentId = body.assignment.id;
      assert.ok(assignmentId);

      const denied = await api(target, "/teacher-assignments", {
        teacherMembershipId: f.membershipIds.unrelated,
        classId: f.classId,
        subjectId: f.subjectId,
      });
      assert.equal(denied.status(), 404);
      assert.deepEqual(await denied.json(), { error: "Not found" });
    },
  );

  await check(
    "P10-ASSIGNMENT-BR-02 idempotent worker delivery reaches only the owner and exact target teacher",
    async () => {
      const first = await deliverOnce(owner);
      assert.deepEqual(first, { processed: true, delivered: 2, failed: false });
      const replay = await deliverOnce(owner);
      assert.deepEqual(replay, {
        processed: false,
        delivered: 0,
        failed: false,
      });

      const ownerInbox = await inbox(owner);
      const targetInbox = await inbox(target);
      assert.equal(ownerInbox.status, 200);
      assert.equal(targetInbox.status, 200);
      assert.match(ownerInbox.cache ?? "", /private.*no-store/i);
      assert.match(targetInbox.cache ?? "", /private.*no-store/i);
      assert.equal(ownerInbox.body.items.length, 1);
      assert.equal(targetInbox.body.items.length, 1);
      initialOwnerItem = ownerInbox.body.items[0];
      initialTargetItem = targetInbox.body.items[0];
      assert.equal(initialOwnerItem.read, false);
      assert.equal(initialTargetItem.read, false);
      assertGenericItem(initialOwnerItem, "owner", assignmentId);
      assertGenericItem(initialTargetItem, "teacher", assignmentId);
    },
  );

  await check(
    "P10-ASSIGNMENT-BR-03 school, role, support and non-target recipient isolation",
    async () => {
      for (const nonRecipient of [
        unrelated,
        replacement,
        schoolAdmin,
        student,
      ]) {
        const view = await inbox(nonRecipient);
        assert.equal(view.status, 200);
        assert.equal(view.body.items.length, 0);
      }
      assert.equal((await inbox(parent)).status, 404);
      assert.equal((await inbox(platformSupport)).status, 404);
      assert.equal((await inbox(foreignTeacher)).status, 404);
    },
  );

  await check(
    "P10-ASSIGNMENT-BR-04 audited revocation and replacement retain only exact generic recipients",
    async () => {
      const revoke = await api(
        owner,
        `/teacher-assignments/${assignmentId}/revoke`,
        {
          reason: "Synthetic assignment revocation reason",
        },
      );
      assert.equal(revoke.status(), 200);
      assert.equal((await revoke.json()).assignment.status, "REVOKED");

      const afterRevoke = await deliverOnce(owner);
      assert.deepEqual(afterRevoke, {
        processed: true,
        delivered: 2,
        failed: false,
      });
      assert.deepEqual(await deliverOnce(owner), {
        processed: false,
        delivered: 0,
        failed: false,
      });

      const replacementMutation = await api(owner, "/teacher-assignments", {
        teacherMembershipId: f.membershipIds.replacement,
        classId: f.classId,
        subjectId: f.subjectId,
      });
      assert.equal(replacementMutation.status(), 201);
      const replacementAssignmentId = (await replacementMutation.json())
        .assignment.id;
      assert.ok(replacementAssignmentId);
      assert.notEqual(replacementAssignmentId, assignmentId);

      const afterReplacement = await deliverOnce(owner);
      assert.deepEqual(afterReplacement, {
        processed: true,
        delivered: 2,
        failed: false,
      });
      assert.deepEqual(await deliverOnce(owner), {
        processed: false,
        delivered: 0,
        failed: false,
      });

      const ownerItems = (await inbox(owner)).body.items;
      const targetItems = (await inbox(target)).body.items;
      const replacementItems = (await inbox(replacement)).body.items;
      assert.equal(ownerItems.length, 3);
      assert.equal(targetItems.length, 2);
      assert.equal(replacementItems.length, 1);
      assert.ok(
        ownerItems.every((item) => item.href === `/schools/${f.school}/audit`),
      );
      assert.ok(
        targetItems.every((item) => item.href === `/schools/${f.school}`),
      );
      assert.equal(replacementItems[0].href, `/schools/${f.school}`);
      replacementNotificationId = replacementItems[0].id;
      for (const item of [...ownerItems, ...targetItems, ...replacementItems]) {
        assertGenericItem(
          item,
          item.href.endsWith("/audit") ? "owner" : "teacher",
          [assignmentId, replacementAssignmentId],
        );
      }
      assert.equal(
        targetItems.some((item) => item.id === replacementItems[0].id),
        false,
        "The former target must not receive the replacement teacher's event",
      );

      await owner.page.goto(`${schoolRoot}/audit`);
      await owner.page
        .getByRole("heading", {
          name: "TeacherClassSubjectAssignmentEvent: CREATED",
          exact: true,
        })
        .first()
        .waitFor();
      await owner.page
        .getByRole("heading", {
          name: "TeacherClassSubjectAssignmentEvent: REVOKED",
          exact: true,
        })
        .waitFor();
      assert.equal(
        await owner.page
          .getByRole("heading", {
            name: "TeacherClassSubjectAssignmentEvent: CREATED",
            exact: true,
          })
          .count(),
        2,
      );
      assert.equal(
        (
          await target.context.request.get(
            `${apiRoot}/audit?source=TeacherClassSubjectAssignmentEvent`,
          )
        ).status(),
        404,
        "A teacher cannot query the school-owner assignment audit",
      );
      await target.page.goto(`${schoolRoot}/audit`);
      assert.equal(
        await target.page
          .getByRole("heading", {
            name: "School audit evidence",
            exact: true,
          })
          .count(),
        0,
        "A teacher must not render the school-owner audit workspace",
      );
      assert.equal(
        await target.page
          .getByText("TeacherClassSubjectAssignmentEvent: CREATED", {
            exact: true,
          })
          .count(),
        0,
      );
      await owner.page.setViewportSize({ width: 1280, height: 900 });
      await owner.page.addScriptTag({ content: axe });
      const auditViolations = await owner.page.evaluate(async () =>
        (
          await window.axe.run(document, {
            runOnly: {
              type: "tag",
              values: ["wcag2a", "wcag2aa", "wcag21aa"],
            },
          })
        ).violations.map((violation) => violation.id),
      );
      assert.deepEqual(auditViolations, []);
    },
  );

  await check(
    "P10-ASSIGNMENT-BR-05 persisted read state and authorized deep links survive navigation and reload",
    async () => {
      await owner.page.goto(`${schoolRoot}/inbox`);
      const ownerArticle = owner.page.getByRole("article", {
        name: `Notification ${initialOwnerItem.id}`,
        exact: true,
      });
      await ownerArticle.waitFor();
      const stateResponse = owner.page.waitForResponse(
        (response) =>
          response.request().method() === "POST" &&
          response.url().includes(`${initialOwnerItem.id}/state`),
      );
      const confirmation = owner.page.waitForEvent("dialog");
      const click = ownerArticle
        .getByRole("button", { name: "Mark read", exact: true })
        .click();
      const dialog = await confirmation;
      assert.equal(dialog.type(), "confirm");
      await dialog.accept();
      await click;
      assert.equal((await stateResponse).status(), 201);
      assert.equal(
        (await inbox(owner)).body.items.find(
          (item) => item.id === initialOwnerItem.id,
        ).read,
        true,
      );
      await ownerArticle
        .getByRole("link", {
          name: "Open current school workflow",
          exact: true,
        })
        .click();
      await owner.page.waitForURL(`${schoolRoot}/audit`);
      await owner.page
        .getByRole("heading", { name: "School audit evidence", exact: true })
        .waitFor();
      await owner.page.goBack();
      await owner.page.waitForURL(`${schoolRoot}/inbox`);
      await owner.page.reload();
      await owner.page
        .getByRole("article", {
          name: `Notification ${initialOwnerItem.id}`,
          exact: true,
        })
        .waitFor();
      assert.equal(
        (await inbox(owner)).body.items.find(
          (item) => item.id === initialOwnerItem.id,
        ).read,
        true,
      );

      await target.page.bringToFront();
      await target.page.goto(`${schoolRoot}/inbox`);
      const targetArticle = target.page.getByRole("article", {
        name: `Notification ${initialTargetItem.id}`,
        exact: true,
      });
      await targetArticle.waitFor();
      await targetArticle
        .getByRole("link", {
          name: "Open current school workflow",
          exact: true,
        })
        .click();
      await target.page.waitForURL(schoolRoot);
      const schoolHeading = target.page.getByRole("heading", {
        name: `Synthetic Assignment School ${f.tag}`,
        exact: true,
        level: 1,
      });
      await target.page
        .getByRole("main")
        .filter({ has: schoolHeading })
        .waitFor();
      const landing = await target.context.request.get(schoolRoot);
      assert.equal(landing.status(), 200);
      assert.match(
        landing.headers()["cache-control"] ?? "",
        /private.*no-store/i,
      );
      for (const excluded of [
        foreignTeacher,
        student,
        parent,
        platformSupport,
      ]) {
        const denied = await excluded.context.request.get(schoolRoot);
        assert.match(
          denied.headers()["cache-control"] ?? "",
          /private.*no-store/i,
        );
        assert.ok(
          !(await denied.text()).includes(
            `Synthetic Assignment School ${f.tag}`,
          ),
        );
      }
      assert.equal(
        (await target.context.request.get(apiRoot)).status(),
        404,
        "The landing view does not grant permission to read school details through the API",
      );
      await target.page.goBack();
      await target.page.waitForURL(`${schoolRoot}/inbox`);
      await target.page.reload();
      assert.equal((await inbox(target)).body.items.length, 2);
      assert.equal(
        (
          await target.context.request.get(`${apiRoot}/teacher-assignments`)
        ).status(),
        404,
        "The teacher cannot use an administrator assignment reader",
      );
    },
  );

  await check(
    "P10-ASSIGNMENT-BR-06 responsive accessibility and signed-out denial",
    async () => {
      await replacement.page.goto(`${schoolRoot}/inbox`);
      await replacement.page
        .getByRole("article", {
          name: `Notification ${replacementNotificationId}`,
          exact: true,
        })
        .waitFor();
      await replacement.page.addScriptTag({ content: axe });
      for (const width of [375, 768]) {
        await replacement.page.setViewportSize({ width, height: 850 });
        assert.ok(
          await replacement.page.evaluate(
            () => document.documentElement.scrollWidth <= innerWidth,
          ),
          `Inbox overflows at ${width}px`,
        );
        const violations = await replacement.page.evaluate(async () =>
          (
            await window.axe.run(document, {
              runOnly: {
                type: "tag",
                values: ["wcag2a", "wcag2aa", "wcag21aa"],
              },
            })
          ).violations.map((violation) => violation.id),
        );
        assert.deepEqual(violations, [], `axe violations at ${width}px`);
      }
      const signOut = replacement.page.waitForResponse(
        (response) => response.url() === `${base}/api/auth/sign-out`,
      );
      await replacement.page
        .getByRole("button", { name: "Sign out", exact: true })
        .click();
      assert.equal((await signOut).status(), 200);
      assert.equal(
        (
          await replacement.context.request.get(
            `${apiRoot}/module-notifications`,
          )
        ).status(),
        401,
      );
    },
  );
} catch (error) {
  failure = error;
  console.error(error instanceof Error ? error.stack : String(error));
} finally {
  for (const context of contexts) await context.close().catch(() => undefined);
  if (browser) await browser.close().catch(() => undefined);
  try {
    await stopPhase10Browser(child, profile);
  } catch (error) {
    failure ??= error;
    console.error("Failed to stop the owned Chrome process/profile", error);
  }

  const resultPath = process.env.PHASE10_ASSIGNMENT_BROWSER_RESULT_FILE;
  assert.match(
    resultPath ?? "",
    /^\/tmp\/msb-phase10-assignment-browser-[\w-]+\/browser-results\.json$/,
  );
  await writeFile(
    resultPath,
    JSON.stringify({
      outcome: failure ? "FAIL" : "PASS",
      sourceCommit,
      browserVersion,
      checks: results,
    }),
    { encoding: "utf8", mode: 0o600, flag: "wx" },
  );
}

if (failure) throw failure;
assert.equal(results.length, 6);

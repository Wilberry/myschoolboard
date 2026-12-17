import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { createRequire } from "node:module";

const require = createRequire(import.meta.url);
const { chromium } = require(
  process.env.PLAYWRIGHT_MODULE ?? "playwright-core",
);
const base = new URL(process.env.MVP_UI_TEST_URL ?? "http://127.0.0.1:3128");
assert.equal(base.protocol, "http:");
assert.ok(["127.0.0.1", "localhost", "[::1]"].includes(base.hostname));
const fixture = process.env.MSB_TIMETABLE_FIXTURE;
assert.ok(
  fixture,
  "Supply a private JSON path with disposable timetable fixtures.",
);
const {
  schoolA,
  admin,
  teacher,
  outsider,
  password,
  termId,
  base: baseAssignment,
  sameTeacher,
  sameClass,
  separate,
} = JSON.parse(await readFile(fixture, "utf8"));
assert.match(schoolA, /^ui-timetable-a-[0-9a-f]+$/);
for (const email of [admin, teacher, outsider])
  assert.match(email, /@example\.test$/);
const url = (school) => new URL("/schools/" + school + "/timetable", base).href;
const browser = await chromium.launch({
  executablePath: process.env.CHROME_EXECUTABLE ?? "/usr/bin/chromium",
  args: process.env.CHROME_NO_SANDBOX === "1" ? ["--no-sandbox"] : [],
  headless: true,
});
const scope = "/api/schools/" + schoolA + "/timetable/";
async function signIn(email) {
  const context = await browser.newContext();
  const page = await context.newPage();
  await page.goto(base.href, { waitUntil: "domcontentloaded" });
  await page.locator('input[type="email"]').fill(email);
  await page.locator('input[type="password"]').fill(password);
  await page.getByRole("button", { name: "Sign in", exact: true }).click();
  await page
    .getByRole("link", { name: "Sign out", exact: false })
    .or(page.getByRole("button", { name: "Sign out", exact: false }))
    .waitFor({ timeout: 25000 });
  return { context, page };
}
async function submit(page, form, button, endpoint, status) {
  const response = page.waitForResponse(
    (r) =>
      new URL(r.url()).pathname === scope + endpoint &&
      r.request().method() === "POST",
  );
  await form.getByRole("button", { name: button, exact: true }).click();
  assert.equal((await response).status(), status);
}
try {
  const { context, page } = await signIn(admin);
  await page.goto(url(schoolA), { waitUntil: "domcontentloaded" });
  await page.getByRole("heading", { name: "Weekly timetable" }).waitFor();
  const rooms = page.getByRole("region", { name: "Rooms", exact: true });
  const slot = page.getByRole("region", {
    name: "Schedule a lesson",
    exact: true,
  });
  const bookings = page.getByRole("region", {
    name: "Active weekly bookings",
    exact: true,
  });
  const roomLabel = "BROWSER LAB";
  const roomForm = async (name, reason) => {
    await rooms.getByLabel("Room name").fill(name);
    await rooms.getByLabel("Reason").fill(reason);
  };
  await roomForm("browser lab", "Synthetic browser room");
  await submit(page, rooms, "Create room", "rooms", 201);
  await rooms.getByText(roomLabel, { exact: true }).waitFor();
  console.log("Room create via UI and server-normalized booking room visible");
  await roomForm("Browser Lab", "Synthetic duplicate room");
  await submit(page, rooms, "Create room", "rooms", 409);
  await page.locator("main .form-error").waitFor();
  const roomError = (
    await page.locator("main .form-error").textContent()
  )?.trim();
  assert.equal(
    roomError,
    "This room name is already in use, or the room list changed. Check the room list and try again.",
  );
  assert.equal(await rooms.getByLabel("Room name").inputValue(), "Browser Lab");
  assert.equal(await rooms.getByText(roomLabel, { exact: true }).count(), 1);
  console.log(
    "Duplicate room gives room-list feedback, keeps inputs, and does not add a room",
  );
  async function fillSlot({
    id = baseAssignment,
    lab = true,
    start = "09:00",
    end = "10:00",
    reason = "Synthetic browser lesson",
  } = {}) {
    await slot.getByLabel("Active term").selectOption(termId);
    await slot.getByLabel("Class, subject and teacher").selectOption(id);
    await slot
      .getByLabel("Room (optional)")
      .selectOption(lab ? { label: roomLabel } : "");
    await slot.getByLabel("Start time").fill(start);
    await slot.getByLabel("End time").fill(end);
    await slot.getByLabel("Reason").fill(reason);
  }
  await fillSlot();
  await submit(page, slot, "Schedule lesson", "slots", 201);
  const original = bookings
    .getByRole("listitem")
    .filter({ hasText: "Monday · 09:00–10:00" });
  await original.waitFor();
  for (const [id, lab] of [
    [sameTeacher, false],
    [sameClass, false],
    [separate, true],
  ]) {
    await fillSlot({ id, lab, start: "09:15", end: "09:45" });
    await submit(page, slot, "Schedule lesson", "slots", 409);
    await page
      .locator("main .form-error")
      .filter({ hasText: /already booked/ })
      .waitFor();
    assert.equal(await slot.getByLabel("Start time").inputValue(), "09:15");
    assert.equal(await bookings.getByRole("listitem").count(), 1);
  }
  console.log(
    "Teacher, class, and room overlap each rejected in browser without losing form inputs",
  );
  await fillSlot({ id: separate, start: "10:00", end: "11:00" });
  await submit(page, slot, "Schedule lesson", "slots", 201);
  await bookings.getByText("Monday · 10:00–11:00", { exact: true }).waitFor();
  await original
    .getByLabel("Cancellation reason")
    .fill("Synthetic browser cancellation");
  const click = original.getByRole("button", { name: "Cancel slot" });
  page.once("dialog", (dialog) => dialog.dismiss());
  await click.click();
  await original.waitFor();
  page.once("dialog", (dialog) => dialog.accept());
  const cancellation = page.waitForResponse(
    (r) =>
      new URL(r.url()).pathname.startsWith(scope + "slots/") &&
      r.url().endsWith("/cancel") &&
      r.request().method() === "POST",
  );
  await click.click();
  assert.equal((await cancellation).status(), 200);
  await original.waitFor({ state: "detached" });
  await fillSlot({ id: separate, start: "09:10", end: "09:40" });
  await submit(page, slot, "Schedule lesson", "slots", 201);
  await bookings.getByText("Monday · 09:10–09:40", { exact: true }).waitFor();
  console.log(
    "Adjacent slot saved; cancellation confirmation respected; vacated slot rebooked",
  );
  await context.close();
  for (const email of [teacher, outsider]) {
    const denied = await signIn(email);
    await denied.page.goto(url(schoolA), { waitUntil: "domcontentloaded" });
    await denied.page
      .getByText("This page could not be found.", { exact: false })
      .or(denied.page.getByText("404", { exact: true }))
      .first()
      .waitFor();
    assert.equal(
      await denied.page
        .getByRole("heading", { name: "Weekly timetable" })
        .count(),
      0,
    );
    await denied.context.close();
  }
  const anonymous = await browser.newContext();
  const visitor = await anonymous.newPage();
  await visitor.goto(url(schoolA), { waitUntil: "domcontentloaded" });
  await visitor.waitForURL(base.href);
  assert.equal(
    await visitor.getByRole("heading", { name: "Weekly timetable" }).count(),
    0,
  );
  console.log(
    "Signed-out redirect and normal signed-in Teacher/other-school entry denied",
  );
} finally {
  await browser.close();
}

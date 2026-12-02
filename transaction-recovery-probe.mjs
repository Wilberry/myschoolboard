import assert from "node:assert/strict";
import { fork } from "node:child_process";
import { once } from "node:events";
import { setTimeout as delay } from "node:timers/promises";
import { fileURLToPath } from "node:url";
import { PrismaClient } from "@prisma/client";
import { PrismaPg } from "@prisma/adapter-pg";
import { verifyPhase9DatabaseIdentity } from "./scripts/verify-phase9-disposable.mjs";

verifyPhase9DatabaseIdentity(process.env);
const db = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.TEST_DATABASE_URL }),
});

async function writePair(tx) {
  await tx.$executeRaw`INSERT INTO phase12_effect_recovery.state VALUES (1) ON CONFLICT DO NOTHING`;
  await tx.$executeRaw`INSERT INTO phase12_effect_recovery.outbox VALUES (1) ON CONFLICT DO NOTHING`;
}

if (process.argv[2] === "--writer") {
  await db.$transaction(
    async (tx) => {
      const [{ pid }] = await tx.$queryRaw`SELECT pg_backend_pid() AS pid`;
      await writePair(tx);
      process.send(pid);
      await once(process, "message");
    },
    { timeout: 30_000 },
  );
  await db.$disconnect();
} else {
  let child;
  let closed;
  let schemaCreated = false;
  try {
    await db.$executeRaw`CREATE SCHEMA phase12_effect_recovery`;
    schemaCreated = true;
    await db.$executeRaw`CREATE TABLE phase12_effect_recovery.state (id integer PRIMARY KEY)`;
    await db.$executeRaw`CREATE TABLE phase12_effect_recovery.outbox (id integer PRIMARY KEY REFERENCES phase12_effect_recovery.state(id))`;
    child = fork(fileURLToPath(import.meta.url), ["--writer"], {
      stdio: "ignore",
    });
    closed = new Promise((resolve) => child.once("close", resolve));
    const exited = once(child, "exit");
    void exited.catch(() => {});
    const [pid] = await Promise.race([
      once(child, "message", { signal: AbortSignal.timeout(15_000) }),
      exited.then(() => {
        throw new Error("Writer exited before transaction attestation");
      }),
    ]);
    const counts = async () =>
      (
        await db.$queryRaw`
      SELECT (SELECT count(*)::int FROM phase12_effect_recovery.state) AS states,
             (SELECT count(*)::int FROM phase12_effect_recovery.outbox) AS events
    `
      )[0];
    assert.deepEqual(await counts(), { states: 0, events: 0 });
    assert.ok(child.kill("SIGKILL"));
    assert.deepEqual(await exited, [null, "SIGKILL"]);
    for (let attempt = 0; ; attempt++) {
      const [{ active }] =
        await db.$queryRaw`SELECT EXISTS (SELECT FROM pg_stat_activity WHERE pid = ${pid}::integer) AS active`;
      if (!active) break;
      assert.ok(attempt < 100, "Killed writer backend must close");
      await delay(50);
    }
    assert.deepEqual(await counts(), { states: 0, events: 0 });
    await db.$transaction(writePair);
    await db.$transaction(writePair);
    assert.deepEqual(await counts(), { states: 1, events: 1 });
    console.log(
      "Prisma transaction SIGKILL recovery: PASS (rollback, fresh transaction, idempotent replay)",
    );
  } finally {
    if (child && child.exitCode === null && child.signalCode === null)
      child.kill("SIGKILL");
    await closed;
    try {
      if (schemaCreated)
        await db.$executeRaw`DROP SCHEMA phase12_effect_recovery CASCADE`;
    } finally {
      await db.$disconnect();
    }
  }
}

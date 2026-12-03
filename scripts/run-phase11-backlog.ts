import "dotenv/config";
import { verifyPhase9DatabaseIdentity } from "./verify-phase9-disposable.mjs";
import { auth } from "@/src/lib/auth";
import { prisma } from "@/src/lib/db";
import { measureTrashBacklog } from "@/src/modules/trash/service";

async function run() {
  const originalFlag = process.env.PHASE11_TRASH_ENABLED;
  try {
    verifyPhase9DatabaseIdentity(process.env);
    const cookie = process.env.PHASE11_OPERATOR_COOKIE;
    if (!cookie) throw new Error("Current operator required");
    const session = await auth.api.getSession({
      headers: new Headers({ cookie }),
      query: { disableRefresh: true, disableCookieCache: true },
    });
    if (!session?.user.id) throw new Error("Current operator required");
    const threshold = process.env.PHASE11_BACKLOG_OVERDUE_SECONDS ?? "0";
    if (!/^\d{1,8}$/.test(threshold))
      throw new Error("Invalid overdue threshold");
    process.env.PHASE11_TRASH_ENABLED = "true";
    return await measureTrashBacklog(session.user.id, Number(threshold));
  } finally {
    if (originalFlag === undefined) delete process.env.PHASE11_TRASH_ENABLED;
    else process.env.PHASE11_TRASH_ENABLED = originalFlag;
    await prisma.$disconnect();
  }
}

try {
  const snapshot = await run();
  console.info(
    JSON.stringify({
      event: "phase11_retention_backlog",
      schemaVersion: 1,
      ...snapshot,
    }),
  );
} catch {
  // Never expose database errors, operator identifiers or credentials.
  console.error(
    JSON.stringify({
      event: "phase11_retention_backlog",
      schemaVersion: 1,
      outcome: "FAILED",
    }),
  );
  process.exitCode = 1;
}

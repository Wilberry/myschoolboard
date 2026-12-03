import "dotenv/config";
import { verifyPhase9DatabaseIdentity } from "./verify-phase9-disposable.mjs";
import { executePhase11RetentionOnce } from "./phase11-retention-operator.mjs";
import { auth } from "@/src/lib/auth";
import { expireTrashBatch } from "@/src/modules/trash/service";
import { prisma } from "@/src/lib/db";

// Development-only operator invocation; not a scheduler or production adapter.
const { exitCode, record } = await executePhase11RetentionOnce({
  environment: process.env,
  attest: verifyPhase9DatabaseIdentity,
  authenticate: (cookie: string) =>
    auth.api.getSession({ headers: new Headers({ cookie }) }),
  expireBatch: (userId: string) => expireTrashBatch(userId),
  disconnect: () => prisma.$disconnect(),
});

// The report contains no operator identity, school/case/source IDs, cookies,
// SQL, failure messages or protected lesson/history content.
const output = JSON.stringify(record);
if (exitCode === 0) console.info(output);
else console.error(output);
process.exitCode = exitCode;

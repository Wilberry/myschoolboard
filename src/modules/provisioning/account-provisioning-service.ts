import { randomBytes } from "node:crypto";
import { open, readFile, rename, stat, unlink } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/src/lib/auth";
import { prisma } from "@/src/lib/db";
import {
  authorize,
  type MembershipRole,
} from "@/src/modules/authorization/policy";

export type AccountProvisioningErrorCode =
  | "UNAUTHENTICATED"
  | "FORBIDDEN"
  | "INVALID_INPUT"
  | "NOT_FOUND"
  | "CONFLICT"
  | "UNAVAILABLE";

export class AccountProvisioningError extends Error {
  constructor(readonly code: AccountProvisioningErrorCode) {
    super(code);
  }
}

export function canSchoolAdminGrant(
  actorRole: MembershipRole,
  targetRole: MembershipRole,
) {
  if (actorRole === "SCHOOL_SUPER_ADMIN") return true;
  if (actorRole !== "SCHOOL_ADMIN") return false;
  return !["SCHOOL_SUPER_ADMIN", "SCHOOL_ADMIN"].includes(targetRole);
}

const provisionInput = z
  .object({
    name: z.string().trim().min(2).max(120),
    email: z.string().trim().email().max(254),
    role: z.enum([
      "SCHOOL_SUPER_ADMIN",
      "SCHOOL_ADMIN",
      "HEAD_OF_SECTION",
      "PRINCIPAL",
      "TEACHER",
      "FORM_TEACHER",
      "PARENT",
      "STUDENT",
    ]),
    reason: z.string().trim().min(5).max(500),
  })
  .strict();

async function assertProvisioningTarget() {
  if (
    process.env.NODE_ENV !== "production" ||
    process.env.MVP_ACCOUNT_PROVISIONING !== "1"
  ) {
    throw new AccountProvisioningError("UNAVAILABLE");
  }
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new AccountProvisioningError("UNAVAILABLE");
  let target: URL;
  try {
    target = new URL(databaseUrl);
  } catch {
    throw new AccountProvisioningError("UNAVAILABLE");
  }
  if (target.protocol !== "postgresql:" && target.protocol !== "postgres:")
    throw new AccountProvisioningError("UNAVAILABLE");
  if (
    target.hostname !== "127.0.0.1" ||
    target.port !== "55432" ||
    target.pathname !== "/myschoolboard_mvp" ||
    target.username !== "myschoolboard_runtime"
  ) {
    throw new AccountProvisioningError("UNAVAILABLE");
  }
  const output = resolve(
    process.env.MVP_ACCOUNT_CREDENTIAL_FILE ??
      "/home/azureuser/.config/myschoolboard-mvp/mvp-role-accounts.json",
  );
  if (
    output !==
    "/home/azureuser/.config/myschoolboard-mvp/mvp-role-accounts.json"
  )
    throw new AccountProvisioningError("UNAVAILABLE");
  const directory = await stat(dirname(output));
  if (
    typeof process.getuid !== "function" ||
    directory.uid !== process.getuid() ||
    (directory.mode & 0o777) !== 0o700
  ) {
    throw new AccountProvisioningError("UNAVAILABLE");
  }
  const identities =
    (await prisma.$queryRaw`SELECT current_database() AS "databaseName", current_user AS "roleName", current_setting('server_version_num') AS "versionNumber", (SELECT rolsuper FROM pg_roles WHERE rolname=current_user) AS "isSuperuser"`) as Array<{
      databaseName: string;
      roleName: string;
      versionNumber: string;
      isSuperuser: boolean;
    }>;
  const [identity] = identities;
  if (!identity) throw new AccountProvisioningError("UNAVAILABLE");
  if (
    identity.databaseName !== "myschoolboard_mvp" ||
    identity.roleName !== "myschoolboard_runtime" ||
    Number(identity.versionNumber) < 170000 ||
    Number(identity.versionNumber) >= 180000 ||
    identity.isSuperuser !== false
  ) {
    throw new AccountProvisioningError("UNAVAILABLE");
  }
  return output;
}

async function platformActor() {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new AccountProvisioningError("UNAUTHENTICATED");
  const actor = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, platformRole: true },
  });
  if (
    !actor ||
    !authorize(
      { userId: actor.id, platformRole: actor.platformRole, membership: null },
      "platform:manage",
    ).allowed
  ) {
    throw new AccountProvisioningError("FORBIDDEN");
  }
  return actor.id;
}

async function schoolActor(schoolId: string) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) throw new AccountProvisioningError("UNAUTHENTICATED");
  const actor = await prisma.membership.findFirst({
    where: {
      schoolId,
      userId: session.user.id,
      isActive: true,
      school: { isActive: true },
    },
    select: { id: true, role: true, schoolId: true, isActive: true },
  });
  if (
    !actor ||
    !authorize(
      {
        userId: session.user.id,
        platformRole: "NONE",
        membership: {
          schoolId: actor.schoolId,
          role: actor.role,
          isActive: actor.isActive,
          scopes: [],
          teacherAssignments: [],
        },
      },
      "school:configure",
      { schoolId },
    ).allowed
  ) {
    throw new AccountProvisioningError("FORBIDDEN");
  }
  return { userId: session.user.id, role: actor.role as MembershipRole };
}

async function withCredentialFileLock<T>(
  operation: () => Promise<T>,
): Promise<T> {
  const lock =
    "/home/azureuser/.config/myschoolboard-mvp/mvp-role-accounts.json.lock";
  for (let attempt = 0; attempt < 20; attempt++) {
    try {
      const handle = await open(lock, "wx", 0o600);
      await handle.writeFile(`${process.pid}\n`, "utf8");
      await handle.close();
      try {
        return await operation();
      } finally {
        await unlink(lock).catch(() => undefined);
      }
    } catch (error) {
      if (
        error &&
        typeof error === "object" &&
        "code" in error &&
        error.code === "EEXIST"
      ) {
        await new Promise((resolveDelay) => setTimeout(resolveDelay, 100));
        continue;
      }
      throw error;
    }
  }
  throw new AccountProvisioningError("CONFLICT");
}

async function appendCredentialRecord(record: object) {
  const output = await assertProvisioningTarget();
  await withCredentialFileLock(async () => {
    let records: object[] = [];
    try {
      const parsed = JSON.parse(await readFile(output, "utf8"));
      if (Array.isArray(parsed)) records = parsed;
    } catch {}
    const email = (record as { email: string }).email;
    records = records.filter(
      (item) => (item as { email?: string }).email !== email,
    );
    records.push(record);
    const temporary = `${output}.${randomBytes(8).toString("hex")}.tmp`;
    const handle = await open(temporary, "wx", 0o600);
    try {
      await handle.writeFile(JSON.stringify(records, null, 2), "utf8");
      await handle.sync();
    } finally {
      await handle.close();
    }
    await rename(temporary, output);
  });
  const metadata = await stat(output);
  if (
    typeof process.getuid !== "function" ||
    metadata.uid !== process.getuid() ||
    (metadata.mode & 0o777) !== 0o600
  ) {
    throw new AccountProvisioningError("UNAVAILABLE");
  }
}

async function restoreMembership(
  tx: Parameters<Parameters<typeof prisma.$transaction>[0]>[0],
  membershipBefore: {
    id: string;
    role: MembershipRole;
    isActive: boolean;
  } | null,
  schoolId: string,
  userId: string,
) {
  if (!membershipBefore)
    await tx.membership.deleteMany({ where: { schoolId, userId } });
  else
    await tx.membership.update({
      where: { id: membershipBefore.id },
      data: {
        role: membershipBefore.role,
        isActive: membershipBefore.isActive,
      },
    });
}

export async function provisionSchoolMembership(
  schoolId: string,
  payload: unknown,
  scope: "platform" | "school",
) {
  const parsed = provisionInput.safeParse(payload);
  if (!parsed.success) throw new AccountProvisioningError("INVALID_INPUT");
  const email = parsed.data.email.toLowerCase();
  if (!email.endsWith("@example.test"))
    throw new AccountProvisioningError("INVALID_INPUT");
  await assertProvisioningTarget();

  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    select: { id: true, isActive: true },
  });
  if (!school) throw new AccountProvisioningError("NOT_FOUND");

  const actor =
    scope === "platform"
      ? { userId: await platformActor(), role: null as MembershipRole | null }
      : await schoolActor(schoolId);
  if (
    scope === "school" &&
    actor.role &&
    !canSchoolAdminGrant(actor.role, parsed.data.role as MembershipRole)
  ) {
    throw new AccountProvisioningError("FORBIDDEN");
  }

  const password = randomBytes(32).toString("base64url");
  let user = await prisma.user.findUnique({
    where: { email },
    select: { id: true, email: true, platformRole: true },
  });
  if (user?.platformRole !== undefined && user.platformRole !== "NONE")
    throw new AccountProvisioningError("FORBIDDEN");

  if (scope === "school" && user) {
    const targetMembership = await prisma.membership.findFirst({
      where: { schoolId, userId: user.id, isActive: true },
      select: { id: true },
    });
    if (!targetMembership) throw new AccountProvisioningError("FORBIDDEN");
  }

  const authContext = await auth.$context;
  let oldPasswordHash: string | null = null;
  let createdUser = false;
  if (user) {
    const credential = await authContext.internalAdapter.findCredentialAccount(
      user.id,
    );
    oldPasswordHash = credential?.password ?? null;
  } else {
    const created = await auth.api.signUpEmail({
      body: { name: parsed.data.name, email, password },
    });
    if (!created?.user?.id) throw new AccountProvisioningError("CONFLICT");
    user = {
      id: created.user.id,
      email: created.user.email,
      platformRole: "NONE",
    };
    createdUser = true;
  }

  const membershipBefore = await prisma.membership
    .findUnique({
      where: { schoolId_userId: { schoolId, userId: user.id } },
      select: { id: true, role: true, isActive: true },
    })
    .catch(() => null);
  let membership;
  try {
    membership = await prisma.$transaction(async (tx) => {
      await tx.$queryRaw`SELECT "id" FROM "School" WHERE "id"=${schoolId} FOR UPDATE`;
      await tx.$queryRaw`SELECT "id" FROM "User" WHERE "id"=${user.id} FOR UPDATE`;
      return tx.membership.upsert({
        where: { schoolId_userId: { schoolId, userId: user.id } },
        update: { role: parsed.data.role as MembershipRole, isActive: true },
        create: {
          schoolId,
          userId: user.id,
          role: parsed.data.role as MembershipRole,
          isActive: true,
        },
        select: { id: true, role: true, isActive: true, createdAt: true },
      });
    });
  } catch (error) {
    if (createdUser) await authContext.internalAdapter.deleteUser(user.id);
    throw new AccountProvisioningError("CONFLICT");
  }

  try {
    if (!createdUser) {
      const hash = await authContext.password.hash(password);
      await authContext.internalAdapter.updatePassword(user.id, hash);
    }
    await appendCredentialRecord({
      issuedAt: new Date().toISOString(),
      issuedByUserId: actor.userId,
      schoolId,
      userId: user.id,
      email,
      name: parsed.data.name,
      role: parsed.data.role,
      reason: parsed.data.reason,
      credentialMethod: "Better Auth credential created or rotated",
      temporaryPassword: password,
    });
  } catch (error) {
    await prisma.$transaction(async (tx) =>
      restoreMembership(tx, membershipBefore, schoolId, user.id),
    );
    if (createdUser) await authContext.internalAdapter.deleteUser(user.id);
    else if (oldPasswordHash)
      await authContext.internalAdapter.updatePassword(
        user.id,
        oldPasswordHash,
      );
    throw error instanceof AccountProvisioningError
      ? error
      : new AccountProvisioningError("UNAVAILABLE");
  }

  await authContext.internalAdapter.deleteUserSessions(user.id);
  return {
    membership,
    email,
    credentialFile:
      "/home/azureuser/.config/myschoolboard-mvp/mvp-role-accounts.json",
  };
}

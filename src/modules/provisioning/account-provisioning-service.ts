import { randomBytes } from "node:crypto";
import { open, readFile, stat, rename } from "node:fs/promises";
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
  if (process.env.MVP_ACCOUNT_PROVISIONING !== "1")
    throw new AccountProvisioningError("UNAVAILABLE");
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
  )
    throw new AccountProvisioningError("UNAVAILABLE");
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
  )
    throw new AccountProvisioningError("FORBIDDEN");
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
  )
    throw new AccountProvisioningError("FORBIDDEN");
  return { userId: session.user.id, membershipId: actor.id };
}

async function rotateCredential(email: string, name: string) {
  const password = randomBytes(32).toString("base64url");
  let user = await prisma.user.findUnique({
    where: { email: email.toLowerCase() },
    select: { id: true, email: true },
  });
  if (!user) {
    const created = await auth.api.signUpEmail({
      body: { name, email: email.toLowerCase(), password },
    });
    if (!created?.user?.id) throw new AccountProvisioningError("CONFLICT");
    user = { id: created.user.id, email: created.user.email };
  } else {
    const context = await auth.$context;
    const hash = await context.password.hash(password);
    await context.internalAdapter.updatePassword(user.id, hash);
    await context.internalAdapter.deleteUserSessions(user.id);
  }
  return { user, password };
}

async function appendCredentialRecord(record: object) {
  const output = await assertProvisioningTarget();
  let records: object[] = [];
  try {
    const existing = await readFile(output, "utf8");
    const parsed = JSON.parse(existing);
    if (Array.isArray(parsed)) records = parsed;
  } catch {}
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
  const metadata = await stat(output);
  if (
    typeof process.getuid !== "function" ||
    metadata.uid !== process.getuid() ||
    (metadata.mode & 0o777) !== 0o600
  )
    throw new AccountProvisioningError("UNAVAILABLE");
}

export async function provisionSchoolMembership(
  schoolId: string,
  payload: unknown,
  scope: "platform" | "school",
) {
  const parsed = provisionInput.safeParse(payload);
  if (!parsed.success) throw new AccountProvisioningError("INVALID_INPUT");
  if (!parsed.data.email.toLowerCase().endsWith("@example.test"))
    throw new AccountProvisioningError("INVALID_INPUT");
  await assertProvisioningTarget();
  const school = await prisma.school.findUnique({
    where: { id: schoolId },
    select: { id: true },
  });
  if (!school) throw new AccountProvisioningError("NOT_FOUND");
  const actor =
    scope === "platform"
      ? { userId: await platformActor() }
      : await schoolActor(schoolId);
  const { user, password } = await rotateCredential(
    parsed.data.email,
    parsed.data.name,
  );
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
    if (
      error &&
      typeof error === "object" &&
      "code" in error &&
      (error.code === "P2002" || error.code === "P2034")
    )
      throw new AccountProvisioningError("CONFLICT");
    throw error;
  }
  await appendCredentialRecord({
    issuedAt: new Date().toISOString(),
    issuedByUserId: actor.userId,
    schoolId,
    userId: user.id,
    email: parsed.data.email.toLowerCase(),
    name: parsed.data.name,
    role: parsed.data.role,
    reason: parsed.data.reason,
    credentialMethod: "Better Auth credential created or rotated",
    temporaryPassword: password,
  });
  return {
    membership,
    email: parsed.data.email.toLowerCase(),
    credentialFile:
      "/home/azureuser/.config/myschoolboard-mvp/mvp-role-accounts.json",
  };
}

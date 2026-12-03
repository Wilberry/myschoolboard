import "dotenv/config";
import { randomUUID } from "node:crypto";
import { writeFile } from "node:fs/promises";
import { describe, it } from "vitest";
import { verifyPhase9DatabaseIdentity } from "@/scripts/verify-phase9-disposable.mjs";
import { auth } from "@/src/lib/auth";
import { prisma } from "@/src/lib/db";

const enabled = process.env.PHASE10_ASSIGNMENT_BROWSER_LOCAL_ATTESTED === "1";

describe.skipIf(!enabled)(
  "teacher assignment notification browser fixture",
  () => {
    it("stages synthetic owners and assignment recipients in the attested database", async () => {
      verifyPhase9DatabaseIdentity(process.env);
      if (process.env.BETTER_AUTH_URL !== "http://localhost:3001") {
        throw new Error(
          "Assignment browser fixture requires the loopback auth origin",
        );
      }

      const fixturePath =
        process.env.PHASE10_ASSIGNMENT_BROWSER_FIXTURE_FILE ?? "";
      if (!/^\/tmp\/phase10-assignment-[\w-]+\.json$/.test(fixturePath)) {
        throw new Error(
          "Assignment browser fixture path is not private and scoped",
        );
      }

      const tag = randomUUID();
      const school = `assignment-browser-school-${tag}`;
      const foreign = `assignment-browser-foreign-${tag}`;
      const classId = `assignment-browser-class-${tag}`;
      const subjectId = `assignment-browser-subject-${tag}`;
      const membershipIds = {
        owner: `assignment-browser-owner-${tag}`,
        target: `assignment-browser-target-${tag}`,
        replacement: `assignment-browser-replacement-${tag}`,
        unrelated: `assignment-browser-unrelated-${tag}`,
        schoolAdmin: `assignment-browser-admin-${tag}`,
        student: `assignment-browser-student-${tag}`,
        parent: `assignment-browser-parent-${tag}`,
        foreignTeacher: `assignment-browser-foreign-teacher-${tag}`,
      };
      const password = `synthetic-assignment-browser-${tag}`;
      const actorNames = [
        "owner",
        "target",
        "replacement",
        "unrelated",
        "schoolAdmin",
        "student",
        "parent",
        "platformSupport",
        "foreignTeacher",
      ] as const;
      const emails = Object.fromEntries(
        actorNames.map((name) => [
          name,
          `assignment-browser-${name}-${tag}@example.test`,
        ]),
      ) as Record<(typeof actorNames)[number], string>;

      const users = await Promise.all(
        actorNames.map((name) =>
          auth.api.signUpEmail({
            body: {
              name: `Synthetic assignment ${name}`,
              email: emails[name],
              password,
            },
          }),
        ),
      );
      const userIds = Object.fromEntries(
        actorNames.map((name, index) => [name, users[index].user.id]),
      ) as Record<(typeof actorNames)[number], string>;

      await prisma.user.update({
        where: { id: userIds.platformSupport },
        data: { platformRole: "SUPER_ADMIN" },
      });
      await prisma.school.createMany({
        data: [
          {
            id: school,
            name: `Synthetic Assignment School ${tag}`,
            slug: `${school}-slug`,
          },
          {
            id: foreign,
            name: `Synthetic Foreign Assignment School ${tag}`,
            slug: `${foreign}-slug`,
          },
        ],
      });
      await prisma.membership.createMany({
        data: [
          {
            id: membershipIds.owner,
            userId: userIds.owner,
            schoolId: school,
            role: "SCHOOL_SUPER_ADMIN",
          },
          {
            id: membershipIds.target,
            userId: userIds.target,
            schoolId: school,
            role: "TEACHER",
          },
          {
            id: membershipIds.replacement,
            userId: userIds.replacement,
            schoolId: school,
            role: "TEACHER",
          },
          {
            id: membershipIds.unrelated,
            userId: userIds.unrelated,
            schoolId: school,
            role: "TEACHER",
          },
          {
            id: membershipIds.schoolAdmin,
            userId: userIds.schoolAdmin,
            schoolId: school,
            role: "SCHOOL_ADMIN",
          },
          {
            id: membershipIds.student,
            userId: userIds.student,
            schoolId: school,
            role: "STUDENT",
          },
          {
            id: membershipIds.parent,
            userId: userIds.parent,
            schoolId: school,
            role: "PARENT",
          },
          {
            id: membershipIds.foreignTeacher,
            userId: userIds.foreignTeacher,
            schoolId: foreign,
            role: "TEACHER",
          },
        ],
      });
      await prisma.schoolClass.create({
        data: {
          id: classId,
          schoolId: school,
          name: `PRIVATE_ASSIGNMENT_CLASS_${tag}`,
        },
      });
      await prisma.subject.create({
        data: {
          id: subjectId,
          schoolId: school,
          name: `PRIVATE_ASSIGNMENT_SUBJECT_${tag}`,
        },
      });

      await writeFile(
        fixturePath,
        JSON.stringify({
          tag,
          school,
          foreign,
          classId,
          subjectId,
          className: `PRIVATE_ASSIGNMENT_CLASS_${tag}`,
          subjectName: `PRIVATE_ASSIGNMENT_SUBJECT_${tag}`,
          membershipIds,
          emails,
          password,
        }),
        { encoding: "utf8", mode: 0o600, flag: "wx" },
      );
      console.log("PASS: synthetic teacher-assignment browser fixture staged");
    }, 30_000);
  },
);

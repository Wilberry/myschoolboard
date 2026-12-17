import { headers } from "next/headers";
import Link from "next/link";
import { Suspense } from "react";
import { SignInForm } from "@/src/components/sign-in-form";
import { SignOutButton } from "@/src/components/sign-out-button";
import { auth } from "@/src/lib/auth";
import { prisma } from "@/src/lib/db";
import {
  canShowResultPreparationLink,
  canShowSchoolDetailLink,
  canShowStudentLessonsLink,
} from "@/src/modules/tenancy/school-navigation";

export default async function Home() {
  return (
    <Suspense fallback={<HomeFallback />}>
      <HomeContent />
    </Suspense>
  );
}

async function HomeContent() {
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    return (
      <main className="login-page mvp-entry">
        <section className="login-panel" aria-labelledby="welcome-heading">
          <div className="brand">
            <span className="brand-mark" aria-hidden="true">
              M
            </span>
            <span>MySchoolBoard</span>
          </div>
          <p className="eyebrow">SCHOOL WORKSPACE</p>
          <h1 id="welcome-heading">Welcome back.</h1>
          <p className="lede">Sign in to continue to your school workspace.</p>
          <SignInForm />
          <p className="login-footnote">
            Need an account? Contact your school administrator.
          </p>
        </section>
        <aside className="login-aside" aria-label="About MySchoolBoard">
          <div className="entry-editorial">
            <p className="aside-kicker">BUILT FOR SCHOOL LIFE</p>
            <p className="aside-copy">A clearer view of the school day.</p>
          </div>
          <ul className="entry-preview" aria-label="Platform areas">
            <li>
              <span aria-hidden="true">01</span>School operations
            </li>
            <li>
              <span aria-hidden="true">02</span>Teaching and learning
            </li>
            <li>
              <span aria-hidden="true">03</span>Families and students
            </li>
          </ul>
        </aside>
      </main>
    );
  }

  const platformActor = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { platformRole: true },
  });

  const memberships = await prisma.membership.findMany({
    where: {
      userId: session.user.id,
      isActive: true,
      school: { isActive: true },
    },
    select: {
      role: true,
      school: { select: { id: true, name: true, slug: true } },
      studentAccountLink: {
        select: {
          schoolId: true,
          revocation: { select: { id: true } },
          student: {
            select: {
              status: true,
              enrollments: {
                where: {
                  status: "ACTIVE",
                  session: { status: "ACTIVE" },
                  schoolClass: {
                    isActive: true,
                    section: { isActive: true },
                  },
                },
                select: { schoolId: true },
              },
            },
          },
        },
      },
    },
    orderBy: { school: { name: "asc" } },
  });

  return (
    <main className="workspace workspace-home">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="MySchoolBoard home">
          <span className="brand-mark">M</span>
          <span>MySchoolBoard</span>
        </Link>
        <div className="account-menu">
          <span className="account-name">{session.user.name}</span>
          {process.env.PHASE10_AUTH_SECURITY_ENABLED === "true" && (
            <Link href="/account/security">Account security</Link>
          )}
          <SignOutButton />
        </div>
      </header>
      <section
        className="workspace-content"
        aria-labelledby="workspace-heading"
      >
        <div className="workspace-heading-row">
          <div>
            <p className="eyebrow">YOUR WORKSPACE</p>
            <h1 id="workspace-heading">
              Good to see you, {session.user.name.split(" ")[0]}.
            </h1>
            <p className="workspace-intro">
              {memberships.length
                ? "Choose a school to continue."
                : "Your authorized workspaces will appear here."}
            </p>
          </div>
        </div>
        {platformActor?.platformRole === "SUPER_ADMIN" && (
          <p className="setup-navigation">
            <Link className="secondary-link" href="/platform">
              Platform administration — subscription catalog and school periods
            </Link>
          </p>
        )}
        <div className="section-heading">
          <h2>Schools</h2>
          <span>{memberships.length.toString().padStart(2, "0")}</span>
        </div>
        {memberships.length ? (
          <ul className="school-list">
            {memberships.map(({ school, role, studentAccountLink }) => (
              <li key={school.id}>
                <div className="school-monogram" aria-hidden="true">
                  {school.name.slice(0, 1)}
                </div>
                <div className="school-details">
                  <h3>{school.name}</h3>
                  <p>{role.replaceAll("_", " ")}</p>
                </div>
                <div className="school-meta">
                  <span className="school-slug">{school.slug}</span>
                  {role === "TEACHER" && (
                    <Link
                      href={`/schools/${school.id}/lesson-notes`}
                      className="school-link"
                    >
                      My lesson notes
                    </Link>
                  )}
                  {canShowResultPreparationLink(role) && (
                    <Link
                      href={`/schools/${school.id}/result-preparation`}
                      className="school-link"
                    >
                      Result preparation readiness (Phase 8 development)
                    </Link>
                  )}
                  {(role === "PARENT" || role === "STUDENT") && (
                    <Link
                      className="school-link"
                      href={`/schools/${school.id}/reports`}
                    >
                      Published report cards
                    </Link>
                  )}
                  <Link
                    className="school-link"
                    href={`/schools/${school.id}/notices`}
                  >
                    School notices and notifications
                  </Link>
                  {(role === "TEACHER" || role === "SCHOOL_SUPER_ADMIN") && (
                    <Link
                      className="school-link"
                      href={`/schools/${school.id}/trash`}
                    >
                      Trash and recovery
                    </Link>
                  )}
                  {(role === "SCHOOL_ADMIN" ||
                    role === "SCHOOL_SUPER_ADMIN") && (
                    <Link
                      className="school-link"
                      href={`/schools/${school.id}/finance`}
                    >
                      Fees and payments
                    </Link>
                  )}
                  {(role === "STUDENT" || role === "PARENT") && (
                    <Link
                      className="school-link"
                      href={`/schools/${school.id}/my-fees`}
                    >
                      School fee records
                    </Link>
                  )}
                  {canShowStudentLessonsLink(
                    school.id,
                    role,
                    studentAccountLink,
                  ) && (
                    <Link
                      href={`/schools/${school.id}/my-lessons`}
                      className="school-link"
                    >
                      My released lessons and schemes of work
                    </Link>
                  )}
                  {canShowSchoolDetailLink(session.user.id, school.id, role) ? (
                    <Link
                      href={`/schools/${school.id}`}
                      className="school-link"
                    >
                      View details
                    </Link>
                  ) : (
                    <span className="school-detail-unavailable">
                      Details restricted
                    </span>
                  )}
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty-state">
            <span className="empty-mark" aria-hidden="true">
              +
            </span>
            <h3>No school memberships yet</h3>
            <p>Your account is active, but no school has granted you access.</p>
          </div>
        )}
        <p className="workspace-note">
          School records are available only through an active membership.
        </p>
      </section>
    </main>
  );
}

function HomeFallback() {
  return (
    <main className="login-page mvp-entry">
      <section className="login-panel" aria-live="polite">
        <div className="brand-mark" aria-hidden="true">
          M
        </div>
        <p className="eyebrow">MYSCHOOLBOARD</p>
        <h1>Loading your workspace…</h1>
      </section>
    </main>
  );
}

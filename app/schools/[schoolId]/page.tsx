import { headers } from "next/headers";
import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { auth } from "@/src/lib/auth";
import { prisma } from "@/src/lib/db";
import { requireSchoolAccess } from "@/src/modules/tenancy/school-access";
import { authorize } from "@/src/modules/authorization/policy";
import { hasLessonReviewWorkspace } from "@/src/modules/lesson-notes/review-navigation";
import { MvpAccountProvisioning } from "@/src/components/mvp-account-provisioning";
import { SchoolWorkspaceSection } from "@/src/components/school-workspace-section";

export default async function SchoolDetailPage({
  params,
}: {
  params: Promise<{ schoolId: string }>;
}) {
  return (
    <Suspense fallback={<SchoolDetailFallback />}>
      <SchoolDetailContent params={params} />
    </Suspense>
  );
}

async function SchoolDetailContent({
  params,
}: {
  params: Promise<{ schoolId: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) {
    redirect("/");
  }

  const { schoolId } = await params;
  const access = await requireSchoolAccess(session.user.id, schoolId);

  if (!access) {
    if (
      process.env.PHASE10_INAPP_ENABLED !== "true" ||
      process.env.PHASE10_MODULE_INAPP_ENABLED !== "true" ||
      process.env.PHASE10_PERMISSION_NOTIFICATIONS_ENABLED !== "true"
    ) {
      notFound();
    }

    // Assignment alerts remain relevant after revocation. Verify the current
    // school membership without granting class- or subject-level access.
    const school = await prisma.school.findFirst({
      where: {
        id: schoolId,
        isActive: true,
        memberships: {
          some: { userId: session.user.id, isActive: true, role: "TEACHER" },
        },
      },
      select: { name: true },
    });
    if (!school) notFound();

    return (
      <main className="workspace">
        <section className="workspace-content">
          <h1>{school.name}</h1>
          <p>
            <Link href={`/schools/${encodeURIComponent(schoolId)}/inbox`}>
              In-app notifications
            </Link>
          </p>
          <Link href="/">Back to workspace</Link>
        </section>
      </main>
    );
  }
  const canReviewLessonNotes = await hasLessonReviewWorkspace(access.principal);

  return (
    <main className="workspace school-hub">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="MySchoolBoard home">
          <span className="brand-mark">M</span>
          <span>MySchoolBoard</span>
        </Link>
      </header>

      <section
        className="workspace-content"
        aria-labelledby="school-detail-heading"
      >
        <section
          className="school-hub-hero"
          aria-labelledby="school-detail-heading"
        >
          <div className="school-hub-intro">
            <Link href="/" className="school-hub-back">
              <span aria-hidden="true">←</span> Back to workspace
            </Link>
            <p className="eyebrow">YOUR SCHOOL WORKSPACE</p>
            <h1 id="school-detail-heading">{access.school.name}</h1>
            <p>Find the tools and workflows available to your school role.</p>
          </div>
          <div className="school-hub-glass">
            <span className="school-hub-mark" aria-hidden="true">
              {access.school.name.slice(0, 1).toUpperCase()}
            </span>
            <dl>
              <div>
                <dt>School</dt>
                <dd>{access.school.slug}</dd>
              </div>
              <div>
                <dt>Your role</dt>
                <dd>
                  {access.principal.membership?.role.replaceAll("_", " ") ??
                    "Member"}
                </dd>
              </div>
            </dl>
          </div>
        </section>

        {process.env.MVP_ACCOUNT_PROVISIONING === "1" &&
          (access.principal.membership?.role === "SCHOOL_SUPER_ADMIN" ||
            access.principal.membership?.role === "SCHOOL_ADMIN") && (
            <MvpAccountProvisioning
              endpoint={`/api/schools/${encodeURIComponent(schoolId)}/memberships`}
              heading="MVP account provisioning"
              allowedRoles={
                access.principal.membership?.role === "SCHOOL_SUPER_ADMIN"
                  ? [
                      "SCHOOL_SUPER_ADMIN",
                      "SCHOOL_ADMIN",
                      "HEAD_OF_SECTION",
                      "PRINCIPAL",
                      "TEACHER",
                      "FORM_TEACHER",
                      "PARENT",
                      "STUDENT",
                    ]
                  : [
                      "HEAD_OF_SECTION",
                      "PRINCIPAL",
                      "TEACHER",
                      "FORM_TEACHER",
                      "PARENT",
                      "STUDENT",
                    ]
              }
            />
          )}

        <div className="school-hub-directory">
          <SchoolWorkspaceSection
            id="school-hub-communication"
            title="School communication"
            description="Official notices, class updates and notifications."
            index="01"
          >
            <p className="setup-navigation">
              <Link
                href={`/schools/${schoolId}/notices`}
                className="secondary-link"
              >
                Official school notices and in-app alerts
              </Link>
            </p>
            {[
              "TEACHER",
              "FORM_TEACHER",
              "HEAD_OF_SECTION",
              "PRINCIPAL",
              "STUDENT",
              "SCHOOL_SUPER_ADMIN",
            ].includes(access.principal.membership?.role ?? "") && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/class-announcements`}
                  className="secondary-link"
                >
                  Class announcements
                </Link>
              </p>
            )}
            {process.env.PHASE10_INAPP_ENABLED === "true" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/inbox`}
                  className="secondary-link"
                >
                  In-app notifications
                </Link>
              </p>
            )}
          </SchoolWorkspaceSection>
          <SchoolWorkspaceSection
            id="school-hub-learning"
            title="Teaching &amp; learning"
            description="Attendance, lesson materials and learning assignments."
            index="02"
          >
            {access.principal.membership?.role !== "PARENT" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/library`}
                  className="secondary-link"
                >
                  Approved library catalog
                </Link>
              </p>
            )}
            {[
              "TEACHER",
              "FORM_TEACHER",
              "HEAD_OF_SECTION",
              "PRINCIPAL",
              "STUDENT",
              "SCHOOL_SUPER_ADMIN",
            ].includes(access.principal.membership?.role ?? "") && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/learning-assignments`}
                  className="secondary-link"
                >
                  Learning assignments and feedback
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "STUDENT" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/my-lessons`}
                  className="secondary-link"
                >
                  My released lessons and schemes of work
                </Link>
              </p>
            )}
            {(access.principal.membership?.role === "TEACHER" ||
              access.principal.membership?.role === "FORM_TEACHER") && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/attendance`}
                  className="secondary-link"
                >
                  Take class attendance (Form Teacher)
                </Link>
              </p>
            )}
            {(access.principal.membership?.role === "FORM_TEACHER" ||
              access.principal.membership?.role === "TEACHER") && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/attendance-corrections`}
                  className="secondary-link"
                >
                  Request attendance correction
                </Link>
              </p>
            )}
            {canReviewLessonNotes && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/lesson-releases`}
                  className="secondary-link"
                >
                  Manage approved lesson releases
                </Link>
              </p>
            )}
            {canReviewLessonNotes && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/attendance-correction-reviews`}
                  className="secondary-link"
                >
                  Review attendance corrections
                </Link>
              </p>
            )}
            {canReviewLessonNotes && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/attendance-reviews`}
                  className="secondary-link"
                >
                  Review section attendance
                </Link>
              </p>
            )}
            {canReviewLessonNotes && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/lesson-note-reviews`}
                  className="secondary-link"
                >
                  Review submitted lesson notes
                </Link>
              </p>
            )}
          </SchoolWorkspaceSection>
          <SchoolWorkspaceSection
            id="school-hub-assessment"
            title="Assessments &amp; results"
            description="Assessment setup, marking, review and report workflows."
            index="03"
          >
            {access.principal.membership?.role === "SCHOOL_SUPER_ADMIN" && (
              <p className="setup-navigation">
                <Link
                  className="secondary-link"
                  href={`/schools/${schoolId}/report-publication`}
                >
                  Publish report cards
                </Link>
                <Link
                  href={`/schools/${schoolId}/private-report-compositions`}
                  className="secondary-link"
                >
                  Private official report evidence (not released)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "SCHOOL_SUPER_ADMIN" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/report-aggregation-rules`}
                  className="secondary-link"
                >
                  Adopt report aggregation rule (no grade release)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "SCHOOL_SUPER_ADMIN" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/report-grade-scales`}
                  className="secondary-link"
                >
                  Adopt school report grade bands (not published)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "SCHOOL_SUPER_ADMIN" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/report-card-sources`}
                  className="secondary-link"
                >
                  Private report-card source packets (not graded or released)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "SCHOOL_SUPER_ADMIN" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/result-final-approvals`}
                  className="secondary-link"
                >
                  Final school result approval ledger (release disabled)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "SCHOOL_SUPER_ADMIN" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/result-publication-preflight`}
                  className="secondary-link"
                >
                  Inspect independently reviewed result evidence (not published)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "SCHOOL_SUPER_ADMIN" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/result-grading-adoptions`}
                  className="secondary-link"
                >
                  Adopt grading policy revision (Phase 8 development)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "SCHOOL_SUPER_ADMIN" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/assessment-grading-policies`}
                  className="secondary-link"
                >
                  Grading policy drafts (development)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "SCHOOL_SUPER_ADMIN" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/assessment-publications`}
                  className="secondary-link"
                >
                  Assessment publication ledger (development)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "TEACHER" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/result-sheet-evidence`}
                  className="secondary-link"
                >
                  Prepare frozen result evidence (Phase 8 development)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "TEACHER" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/result-preparation`}
                  className="secondary-link"
                >
                  Result preparation readiness (Phase 8 development)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "TEACHER" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/assessment-reviewed-manual-gradebook`}
                  className="secondary-link"
                >
                  Reviewed manual gradebook (private academic preview)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "TEACHER" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/assessment-manual-corrections`}
                  className="secondary-link"
                >
                  Request corrections to approved written marks (development)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "TEACHER" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/assessment-manual-marks`}
                  className="secondary-link"
                >
                  Written assessment mark proposals (development)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "TEACHER" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/assessment-marking`}
                  className="secondary-link"
                >
                  Mark submitted objective assessments (development)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "TEACHER" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/assessment-class-records`}
                  className="secondary-link"
                >
                  Provisional class record sheets (development)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "TEACHER" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/assessment-drafts`}
                  className="secondary-link"
                >
                  Configure assessment drafts (development)
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "TEACHER" && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/assessment-questions`}
                  className="secondary-link"
                >
                  My assessment question bank (development)
                </Link>
              </p>
            )}
            {canReviewLessonNotes && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/result-sheet-reviews`}
                  className="secondary-link"
                >
                  Review prepared result evidence (Phase 8 development)
                </Link>
              </p>
            )}
            {canReviewLessonNotes && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/assessment-manual-correction-reviews`}
                  className="secondary-link"
                >
                  Review written mark corrections (development)
                </Link>
              </p>
            )}
            {canReviewLessonNotes && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/assessment-manual-reviews`}
                  className="secondary-link"
                >
                  Review initial manual assessment marks (development)
                </Link>
              </p>
            )}
            {canReviewLessonNotes && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/assessment-reviews`}
                  className="secondary-link"
                >
                  Review assessment configurations (development)
                </Link>
              </p>
            )}
          </SchoolWorkspaceSection>
          <SchoolWorkspaceSection
            id="school-hub-administration"
            title="School administration"
            description="Academic setup, student records, identity and audit."
            index="04"
          >
            {authorize(access.principal, "school:configure", { schoolId })
              .allowed && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/setup`}
                  className="secondary-link"
                >
                  Configure academic structure
                </Link>
              </p>
            )}
            {authorize(access.principal, "school:configure", { schoolId })
              .allowed && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/students`}
                  className="secondary-link"
                >
                  Manage students and enrollment
                </Link>
              </p>
            )}
            {authorize(access.principal, "school:configure", { schoolId })
              .allowed && (
              <p className="setup-navigation">
                <Link
                  href={`/schools/${schoolId}/student-links`}
                  className="secondary-link"
                >
                  Verify student account identity
                </Link>
              </p>
            )}
            {access.principal.membership?.role === "SCHOOL_SUPER_ADMIN" &&
              process.env.PHASE10_AUDIT_ENABLED === "true" && (
                <p className="setup-navigation">
                  <Link
                    href={`/schools/${schoolId}/audit`}
                    className="secondary-link"
                  >
                    School audit evidence
                  </Link>
                </p>
              )}
          </SchoolWorkspaceSection>
        </div>
      </section>
    </main>
  );
}

function SchoolDetailFallback() {
  return (
    <main className="workspace">
      <header className="topbar">
        <Link className="brand" href="/" aria-label="MySchoolBoard home">
          <span className="brand-mark">M</span>
          <span>MySchoolBoard</span>
        </Link>
      </header>
      <section className="workspace-content" aria-live="polite">
        <p className="eyebrow">SCHOOL ACCESS</p>
        <h1>Loading school details…</h1>
      </section>
    </main>
  );
}

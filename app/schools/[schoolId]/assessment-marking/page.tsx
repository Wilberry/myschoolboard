import { headers } from "next/headers";
import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { auth } from "@/src/lib/auth";
import { readLessonWritingOptions } from "@/src/modules/lesson-notes/read-options";
import { AssessmentObjectiveMarkingWorkspace } from "@/src/components/assessment-objective-marking-workspace";
export default async function AssessmentMarkingPage({
  params,
}: {
  params: Promise<{ schoolId: string }>;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/");
  const { schoolId } = await params;
  const options = await readLessonWritingOptions(session.user.id, schoolId);
  if (!options || !options.assignments.length) notFound();
  return (
    <main className="workspace module-workspace">
      <header className="topbar">
        <Link className="brand" href="/">
          MySchoolBoard
        </Link>
        <Link href={`/schools/${schoolId}`}>Back to school</Link>
      </header>
      <section className="workspace-content">
        <div className="module-intro">
          <p className="eyebrow">PHASE 7 / PRIVATE TEACHER MARKING</p>
          <h1>Objective examination marking</h1>
          <p className="lede">{options.school.name}</p>
        </div>
        <AssessmentObjectiveMarkingWorkspace schoolId={schoolId} />
      </section>
    </main>
  );
}

import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/src/lib/auth";
import { prisma } from "@/src/lib/db";
import { TrashWorkspace } from "@/src/components/trash-workspace";
import { SignOutButton } from "@/src/components/sign-out-button";
type PageProps = { params: Promise<{ schoolId: string }> };

async function Content({ params }: PageProps) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/");
  const { schoolId } = await params;
  if (
    !(await prisma.membership.findFirst({
      where: {
        schoolId,
        userId: session.user.id,
        isActive: true,
        role: { in: ["SCHOOL_SUPER_ADMIN", "TEACHER"] },
        school: { isActive: true },
      },
      select: { id: true },
    }))
  )
    notFound();
  return (
    <main className="workspace module-workspace">
      <header className="topbar">
        <Link href="/">MySchoolBoard</Link>
        <SignOutButton />
      </header>
      <div className="workspace-content">
        <div className="module-intro">
          <h1>Trash and recovery</h1>
        </div>
        <TrashWorkspace schoolId={schoolId} />
      </div>
    </main>
  );
}

export default function Page(props: PageProps) {
  return (
    <Suspense
      fallback={
        <main className="workspace module-workspace module-loading">
          <h1>Trash and recovery</h1>
          <p>Checking access…</p>
        </main>
      }
    >
      <Content {...props} />
    </Suspense>
  );
}

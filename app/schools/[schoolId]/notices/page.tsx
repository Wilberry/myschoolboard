import { Suspense } from "react";
import { headers } from "next/headers";
import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { auth } from "@/src/lib/auth";
import { prisma } from "@/src/lib/db";
import { NoticeWorkspace } from "@/src/components/notice-workspace";
import { SignOutButton } from "@/src/components/sign-out-button";
import { SchoolPageLoading } from "@/src/components/school-page-loading";

type SchoolPageProps = { params: Promise<{ schoolId: string }> };

export default function Page({ params }: SchoolPageProps) {
  return (
    <Suspense fallback={<SchoolPageLoading />}>
      <AuthorizedContent params={params} />
    </Suspense>
  );
}

async function AuthorizedContent({ params }: SchoolPageProps) {
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session) redirect("/");
  const { schoolId } = await params;
  if (
    !(await prisma.membership.findFirst({
      where: {
        schoolId,
        userId: session.user.id,
        isActive: true,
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
          <h1>Official school notices</h1>
        </div>
        <NoticeWorkspace schoolId={schoolId} />
      </div>
    </main>
  );
}

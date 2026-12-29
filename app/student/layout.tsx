export const metadata = { robots: { index: false, follow: false } };

import { Suspense } from "react";
import { connection } from "next/server";
import { redirect } from "next/navigation";
import { checkStudentPermission } from "@/lib/auth/student-permissions";
import StudentSidebar from "./student-sidebar";

async function AuthenticatedStudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  await connection();

  const result = await checkStudentPermission();

  if (!result.authorized) {
    if (result.status === 401) {
      redirect("/auth/student");
    }

    redirect("/unauthorized");
  }

  return (
    <div className="min-h-screen bg-background md:flex">
      <StudentSidebar />
      <main id="student-main" tabIndex={-1} className="hsja-student-content hsja-portal min-w-0 flex-1 overflow-x-auto">{children}</main>
    </div>
  );
}

function StudentLayoutLoading() {
  return (
    <div className="min-h-screen bg-background md:flex">
      <aside className="hidden w-64 shrink-0 border-r bg-white md:block" />
      <main id="student-main" tabIndex={-1} className="min-w-0 flex-1 p-8">
        <div className="h-8 w-48 animate-pulse rounded bg-gray-200" />
        <div className="mt-6 h-40 animate-pulse rounded-xl bg-gray-200" />
      </main>
    </div>
  );
}

export default function StudentLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
      <a href="#student-main" className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[200] focus:rounded-lg focus:bg-white focus:px-4 focus:py-3 focus:font-bold focus:text-primary focus:shadow-xl">Skip to main content</a>
    <Suspense fallback={<StudentLayoutLoading />}>
        <AuthenticatedStudentLayout>{children}</AuthenticatedStudentLayout>
      </Suspense>
    </>
  );
}

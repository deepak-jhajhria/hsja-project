
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { checkStudentPermission } from "@/lib/auth/student-permissions";
import StudentDashboardSummary from "./student-dashboard-summary";

export default function StudentDashboardPage() {
  return (
    <Suspense
      fallback={
        <main className="mx-auto max-w-5xl px-6 py-16">
          <p className="text-gray-500">
            Loading student dashboard...
          </p>
        </main>
      }
    >
      <StudentDashboardContent />
    </Suspense>
  );
}

async function StudentDashboardContent() {
  await connection();

  const result = await checkStudentPermission();

  if (!result.authorized) {
    if (result.status === 401) {
      redirect("/auth/sign-in");
    }

    return (
      <main className="mx-auto max-w-5xl px-6 py-16">
        <h1 className="text-2xl font-bold">
          Access Denied
        </h1>

        <p className="mt-2 text-gray-600">
          {result.message}
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <h1 className="text-3xl font-bold">
        Student Dashboard
      </h1>

      <p className="mt-3 text-gray-600">
        Welcome, {result.user.name}!
      </p>

      <div className="mt-8 rounded-xl border p-6">
        <h2 className="text-lg font-semibold">
          Student Information
        </h2>

        <p className="mt-3">
          Admission Number:{" "}
          {result.user.studentProfile.admissionNo}
        </p>
      </div>

      <StudentDashboardSummary />
    </main>
  );
}

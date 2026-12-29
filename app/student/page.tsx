
import { Suspense } from "react";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { checkStudentPermission } from "@/lib/auth/student-permissions";
import StudentDashboardSummary from "./student-dashboard-summary";
import { PageHeader } from "@/components/shared/page-header";
import { StatCard } from "@/components/shared/stat-card";
import { CreditCard } from "lucide-react";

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
      redirect("/auth/student");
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
    <main className="mx-auto max-w-6xl space-y-6">
      <PageHeader
        eyebrow="Student portal"
        title="Student Dashboard"
        description={`Welcome back, ${result.user.name}. Here is your learning overview.`}
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard
          label="Admission number"
          value={result.user.studentProfile.admissionNo}
          description="Your official HSJA student reference"
          icon={<CreditCard size={19} />}
        />
      </div>

      <StudentDashboardSummary />
    </main>
  );
}

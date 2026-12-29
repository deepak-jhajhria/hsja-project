import { prisma } from "@/lib/prisma";
import { ClipboardList } from "lucide-react";
import { StudentForm } from "@/components/admin/admissions/student-form";
import { AdmissionForm } from "@/components/admin/admissions/admission-form";
import { AdmissionsDataTable, type AdmissionTableRow } from "@/components/admin/admissions/admissions-data-table";
import { requireOrganizationRole } from "@/lib/auth/permissions";

export default async function AdmissionsPage() {
  const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN", "CENTRAL_ADMIN"], "EDUCATION");
  const [admissions, students, batches] = await Promise.all([
    prisma.admission.findMany({
      where: { branch: { organizationId } },
      include: {
        student: { include: { user: true } },
        batch: { include: { course: true } },
        branch: true,
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.studentProfile.findMany({
      where: { organizationId, user: { status: "ACTIVE" } },
      select: {
        id: true,
        admissionNo: true,
        user: { select: { name: true, phone: true } },
      },
      orderBy: { createdAt: "desc" },
    }),
    prisma.batch.findMany({
      where: {
        status: { in: ["UPCOMING", "RUNNING"] },
        course: { status: "ACTIVE" },
        branch: { organizationId, status: "ACTIVE" },
      },
      include: {
        course: { select: { name: true, fees: true } },
        branch: { select: { name: true } },
      },
      orderBy: { startDate: "asc" },
    }),
  ]);

  const admissionBatches = batches.map((batch) => ({
    id: batch.id,
    name: batch.name,
    code: batch.code,
    course: { name: batch.course.name, fees: batch.course.fees.toString() },
    branch: { name: batch.branch.name },
  }));

  const tableRows: AdmissionTableRow[] = admissions.map((admission) => ({
    id: admission.id,
    admissionNumber: admission.admissionNumber,
    student: admission.student.user.name,
    course: admission.batch.course.name,
    batch: admission.batch.name,
    branch: admission.branch.name,
    admissionDate: new Date(admission.admissionDate).toLocaleDateString("en-IN"),
    courseFee: admission.courseFee.toString(),
    status: admission.status,
    remarks: admission.remarks,
  }));

  return (
    <div className="min-w-0 space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-gray-900">Admissions Management</h2>
          <p className="mt-1 text-sm text-gray-500">Manage student admissions across HSJA training centres.</p>
        </div>
        <StudentForm />
      </div>

      <section className="min-w-0 rounded-xl border bg-white p-4 sm:p-5">
        <h3 className="mb-4 text-lg font-semibold text-gray-900">Create New Admission</h3>
        <AdmissionForm students={students} batches={admissionBatches} />
      </section>

      <section className="min-w-0 rounded-xl border bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5">
          <div>
            <h3 className="font-semibold text-gray-900">All Admissions</h3>
            <p className="mt-1 text-xs text-muted-foreground">Search, filter and update admission records.</p>
          </div>
          <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
            {admissions.length} Admissions
          </span>
        </div>

        <div className="min-w-0 p-3 sm:p-5">
          {admissions.length === 0 ? (
            <div className="p-8 text-center sm:p-10">
              <ClipboardList size={40} className="mx-auto text-gray-400" />
              <h3 className="mt-3 font-semibold text-gray-800">No Admissions Found</h3>
              <p className="mt-1 text-sm text-gray-500">Student admissions will appear here.</p>
            </div>
          ) : (
            <AdmissionsDataTable admissions={tableRows} />
          )}
        </div>
      </section>
    </div>
  );
}

import { prisma } from "@/lib/prisma";
import { Users } from "lucide-react";
import { StudentsDataTable, type StudentTableRow } from "@/components/admin/students/students-data-table";
import { requireOrganizationRole } from "@/lib/auth/permissions";

export default async function StudentsPage() {
  const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN", "CENTRAL_ADMIN"], "STUDENTS");
  const students = await prisma.studentProfile.findMany({
    where: { organizationId },
    include: {
      user: true,
      admissions: {
        where: { branch: { organizationId } },
        include: {
          batch: { include: { course: true } },
          branch: true,
        },
        orderBy: { createdAt: "desc" },
      },
    },
    orderBy: { createdAt: "desc" },
  });

  const tableRows: StudentTableRow[] = students.map((student) => ({
    id: student.id,
    admissionNo: student.admissionNo,
    name: student.user.name,
    phone: student.user.phone || "",
    email: student.user.email || "",
    qualification: student.qualification || "",
    admissionCount: student.admissions.length,
    status: student.user.status,
    edit: {
      id: student.id,
      name: student.user.name,
      email: student.user.email || "",
      phone: student.user.phone || "",
      dateOfBirth: student.dateOfBirth ? student.dateOfBirth.toISOString().slice(0, 10) : "",
      gender: student.gender || "",
      fatherName: student.fatherName || "",
      motherName: student.motherName || "",
      address: student.address || "",
      city: student.city || "",
      district: student.district || "",
      state: student.state || "",
      postalCode: student.postalCode || "",
      qualification: student.qualification || "",
      status: student.user.status,
    },
  }));

  return (
    <div className="min-w-0 space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900">Students Management</h2>
        <p className="mt-1 text-sm text-gray-500">Manage all registered HSJA students.</p>
      </div>

      <section className="min-w-0 rounded-xl border bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5">
          <div>
            <h3 className="font-semibold text-gray-900">All Registered Students</h3>
            <p className="mt-1 text-xs text-muted-foreground">Search, sort and manage student records.</p>
          </div>
          <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
            {students.length} Students
          </span>
        </div>

        <div className="min-w-0 p-3 sm:p-5">
          {students.length === 0 ? (
            <div className="p-8 text-center sm:p-10">
              <Users size={40} className="mx-auto text-gray-400" />
              <h3 className="mt-3 font-semibold text-gray-800">No Students Found</h3>
              <p className="mt-1 text-sm text-gray-500">Registered students will appear here.</p>
            </div>
          ) : (
            <StudentsDataTable students={tableRows} />
          )}
        </div>
      </section>

      <section className="min-w-0 space-y-4">
        <h3 className="text-lg font-semibold text-gray-900">Student Admission History</h3>
        {students.map((student) => (
          <article key={student.id} className="min-w-0 rounded-xl border bg-white p-4 sm:p-5">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <div className="min-w-0">
                <h4 className="break-words font-semibold text-gray-900">{student.user.name}</h4>
                <p className="text-xs text-gray-500">{student.admissionNo}</p>
              </div>
              <span className="text-sm text-gray-500">{student.admissions.length} Admissions</span>
            </div>

            {student.admissions.length === 0 ? (
              <p className="text-sm text-gray-500">No course admissions yet.</p>
            ) : (
              <div className="grid min-w-0 gap-3">
                {student.admissions.map((admission) => (
                  <div key={admission.id} className="flex min-w-0 flex-col justify-between gap-3 rounded-lg border p-3 sm:flex-row sm:items-center sm:p-4">
                    <div className="min-w-0">
                      <p className="break-words font-medium text-gray-900">{admission.batch.course.name}</p>
                      <p className="mt-1 text-xs text-gray-500">Batch: {admission.batch.name}</p>
                      <p className="mt-1 text-xs text-gray-500">Centre: {admission.branch.name}</p>
                      <p className="mt-1 text-xs text-gray-500">Admission No: {admission.admissionNumber}</p>
                    </div>
                    <div className="flex shrink-0 flex-row items-center justify-between gap-3 sm:flex-col sm:items-end">
                      <p className="font-semibold text-gray-900">
                        ₹{Number(admission.courseFee).toLocaleString("en-IN")}
                      </p>
                      <span className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                        admission.status === "CONFIRMED" ? "bg-green-100 text-green-700"
                          : admission.status === "PENDING" ? "bg-yellow-100 text-yellow-700"
                          : admission.status === "CANCELLED" ? "bg-red-100 text-red-700"
                          : admission.status === "COMPLETED" ? "bg-emerald-100 text-emerald-700"
                          : "bg-gray-100 text-gray-700"
                      }`}>
                        {admission.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </article>
        ))}
      </section>
    </div>
  );
}

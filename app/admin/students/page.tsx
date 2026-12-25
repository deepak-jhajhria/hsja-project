
import { prisma } from "@/lib/prisma";
import { Users } from "lucide-react";
import { EditStudentForm } from "@/components/admin/students/edit-student-form";
import { requireOrganizationRole } from "@/lib/auth/permissions";

export default async function StudentsPage() {
    const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"STUDENTS");
    const students = await prisma.studentProfile.findMany({
        where: { organizationId },
        include: {
            user: true,
            admissions: {
                where: { branch: { organizationId } },
                include: {
                    batch: {
                        include: {
                            course: true,
                        },
                    },
                    branch: true,
                },
                orderBy: {
                    createdAt: "desc",
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    return (
        <div className="space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">
                    Students Management
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                    Manage all registered HSJA students.
                </p>
            </div>

            <div className="rounded-xl border bg-white">
                <div className="flex items-center justify-between border-b px-5 py-4">
                    <h3 className="font-semibold text-gray-900">
                        All Registered Students
                    </h3>

                    <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                        {students.length} Students
                    </span>
                </div>

                {students.length === 0 ? (
                    <div className="p-10 text-center">
                        <Users size={40} className="mx-auto text-gray-400" />

                        <h3 className="mt-3 font-semibold text-gray-800">
                            No Students Found
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            Registered students will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-3">Admission No.</th>
                                    <th className="px-5 py-3">Student Name</th>
                                    <th className="px-5 py-3">Phone</th>
                                    <th className="px-5 py-3">Email</th>
                                    <th className="px-5 py-3">Qualification</th>
                                    <th className="px-5 py-3">Courses</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {students.map((student) => (
                                    <tr key={student.id}>
                                        <td className="px-5 py-4 font-medium">
                                            {student.admissionNo}
                                        </td>

                                        <td className="px-5 py-4">
                                            {student.user.name}
                                        </td>

                                        <td className="px-5 py-4">
                                            {student.user.phone || "-"}
                                        </td>

                                        <td className="px-5 py-4">
                                            {student.user.email || "-"}
                                        </td>

                                        <td className="px-5 py-4">
                                            {student.qualification || "-"}
                                        </td>

                                        <td className="px-5 py-4">
                                            {student.admissions.length}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${
                                                student.user.status === "ACTIVE"
                                                    ? "bg-green-100 text-green-700"
                                                    : student.user.status === "INACTIVE"
                                                    ? "bg-red-100 text-red-700"
                                                    : "bg-yellow-100 text-yellow-700"
                                            }`}>
                                                {student.user.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <EditStudentForm
                                                student={{
                                                    id: student.id,
                                                    name: student.user.name,
                                                    email: student.user.email || "",
                                                    phone: student.user.phone || "",
                                                    dateOfBirth: student.dateOfBirth
                                                        ? student.dateOfBirth.toISOString().slice(0, 10)
                                                        : "",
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
                                                }}
                                            />
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Student Admission History */}

            <div className="space-y-4">
                <h3 className="text-lg font-semibold text-gray-900">
                    Student Admission History
                </h3>

                {students.map((student) => (
                    <div
                        key={student.id}
                        className="rounded-xl border bg-white p-5"
                    >
                        <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
                            <div>
                                <h4 className="font-semibold text-gray-900">
                                    {student.user.name}
                                </h4>
                                <p className="text-xs text-gray-500">
                                    {student.admissionNo}
                                </p>
                            </div>

                            <span className="text-sm text-gray-500">
                                {student.admissions.length} Admissions
                            </span>
                        </div>

                        {student.admissions.length === 0 ? (
                            <p className="text-sm text-gray-500">
                                No course admissions yet.
                            </p>
                        ) : (
                            <div className="space-y-3">
                                {student.admissions.map((admission) => (
                                    <div
                                        key={admission.id}
                                        className="flex flex-wrap items-center justify-between gap-3 rounded-lg border p-4"
                                    >
                                        <div>
                                            <p className="font-medium text-gray-900">
                                                {admission.batch.course.name}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Batch: {admission.batch.name}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Centre: {admission.branch.name}
                                            </p>

                                            <p className="mt-1 text-xs text-gray-500">
                                                Admission No: {admission.admissionNumber}
                                            </p>
                                        </div>

                                        <div className="text-right">
                                            <p className="font-semibold text-gray-900">
                                                ₹{Number(
                                                    admission.courseFee
                                                ).toLocaleString("en-IN")}
                                            </p>

                                            <span className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                                                admission.status === "CONFIRMED"
                                                    ? "bg-green-100 text-green-700"
                                                    : admission.status === "PENDING"
                                                    ? "bg-yellow-100 text-yellow-700"
                                                    : admission.status === "CANCELLED"
                                                    ? "bg-red-100 text-red-700"
                                                    : admission.status === "COMPLETED"
                                                    ? "bg-emerald-100 text-emerald-700"
                                                    : "bg-gray-100 text-gray-700"
                                            }`}>
                                                {admission.status}
                                            </span>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>
                ))}
            </div>
        </div>
    );
}


import { prisma } from "@/lib/prisma";
import { ClipboardList } from "lucide-react";
import { StudentForm } from "@/components/admin/admissions/student-form";
import { AdmissionForm } from "@/components/admin/admissions/admission-form";
import { EditAdmissionForm } from "@/components/admin/admissions/edit-admission-form";
import { requireOrganizationRole } from "@/lib/auth/permissions";

export default async function AdmissionsPage() {
    const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"EDUCATION");
    const [admissions, students, batches] = await Promise.all([
        prisma.admission.findMany({
            where: { branch: { organizationId } },
            include: {
                student: {
                    include: {
                        user: true,
                    },
                },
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
        }),

        prisma.studentProfile.findMany({
            where: {
                organizationId,
                user: { status: "ACTIVE" },
            },
            select: {
                id: true,
                admissionNo: true,
                user: {
                    select: {
                        name: true,
                        phone: true,
                    },
                },
            },
            orderBy: {
                createdAt: "desc",
            },
        }),

        prisma.batch.findMany({
            where: {
                status: {
                    in: ["UPCOMING", "RUNNING"],
                },
                course: {
                    status: "ACTIVE",
                },
                branch: {
                    organizationId,
                    status: "ACTIVE",
                },
            },
            include: {
                course: {
                    select: {
                        name: true,
                        fees: true,
                    },
                },
                branch: {
                    select: {
                        name: true,
                    },
                },
            },
            orderBy: {
                startDate: "asc",
            },
        }),
    ]);

    const admissionBatches = batches.map((batch) => ({
        id: batch.id,
        name: batch.name,
        code: batch.code,
        course: {
            name: batch.course.name,
            fees: batch.course.fees.toString(),
        },
        branch: {
            name: batch.branch.name,
        },
    }));

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <div>
                    <h2 className="text-2xl font-bold text-gray-900">
                        Admissions Management
                    </h2>
                    <p className="mt-1 text-sm text-gray-500">
                        Manage student admissions across HSJA training centres.
                    </p>
                </div>

                <StudentForm />
            </div>

            <div className="rounded-xl border bg-white p-5">
                <h3 className="mb-4 text-lg font-semibold text-gray-900">
                    Create New Admission
                </h3>

                <AdmissionForm
                    students={students}
                    batches={admissionBatches}
                />
            </div>

            <div className="rounded-xl border bg-white">
                <div className="flex items-center justify-between border-b px-5 py-4">
                    <h3 className="font-semibold text-gray-900">
                        All Admissions
                    </h3>

                    <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                        {admissions.length} Admissions
                    </span>
                </div>

                {admissions.length === 0 ? (
                    <div className="p-10 text-center">
                        <ClipboardList
                            size={40}
                            className="mx-auto text-gray-400"
                        />

                        <h3 className="mt-3 font-semibold text-gray-800">
                            No Admissions Found
                        </h3>

                        <p className="mt-1 text-sm text-gray-500">
                            Student admissions will appear here.
                        </p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-3">Admission No.</th>
                                    <th className="px-5 py-3">Student</th>
                                    <th className="px-5 py-3">Course</th>
                                    <th className="px-5 py-3">Batch</th>
                                    <th className="px-5 py-3">Training Centre</th>
                                    <th className="px-5 py-3">Date</th>
                                    <th className="px-5 py-3">Fee</th>
                                    <th className="px-5 py-3">Status</th>
                                    <th className="px-5 py-3">Action</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {admissions.map((admission) => (
                                    <tr key={admission.id}>
                                        <td className="px-5 py-4 font-medium">
                                            {admission.admissionNumber}
                                        </td>

                                        <td className="px-5 py-4">
                                            {admission.student.user.name}
                                        </td>

                                        <td className="px-5 py-4">
                                            {admission.batch.course.name}
                                        </td>

                                        <td className="px-5 py-4">
                                            {admission.batch.name}
                                        </td>

                                        <td className="px-5 py-4">
                                            {admission.branch.name}
                                        </td>

                                        <td className="px-5 py-4">
                                            {new Date(
                                                admission.admissionDate
                                            ).toLocaleDateString("en-IN")}
                                        </td>

                                        <td className="px-5 py-4">
                                            ₹{Number(
                                                admission.courseFee
                                            ).toLocaleString("en-IN")}
                                        </td>

                                        <td className="px-5 py-4">
                                            <span
                                                className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${admission.status === "PENDING"
                                                        ? "bg-yellow-100 text-yellow-700"
                                                        : admission.status === "CONFIRMED"
                                                            ? "bg-green-100 text-green-700"
                                                            : admission.status === "CANCELLED"
                                                                ? "bg-red-100 text-red-700"
                                                                : admission.status === "COMPLETED"
                                                                    ? "bg-emerald-100 text-emerald-700"
                                                                    : "bg-gray-100 text-gray-700"
                                                    }`}
                                            >
                                                {admission.status}
                                            </span>
                                        </td>

                                        <td className="px-5 py-4">
                                            <EditAdmissionForm
                                                admission={{
                                                    id: admission.id,
                                                    status: admission.status,
                                                    remarks: admission.remarks,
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
        </div>
    );
}


import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArrowRight, ClipboardList } from "lucide-react";

const statusStyles: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-700",
    CONFIRMED: "bg-green-100 text-green-700",
    CANCELLED: "bg-red-100 text-red-700",
    COMPLETED: "bg-emerald-100 text-emerald-700",
    DROPPED: "bg-gray-100 text-gray-700",
};

export async function RecentAdmissions({organizationId}:{organizationId:string}) {
    const admissions = await prisma.admission.findMany({
        where: {branch:{organizationId}},
        take: 5,
        orderBy: {
            createdAt: "desc",
        },
        include: {
            student: {
                include: {
                    user: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
            batch: {
                include: {
                    course: {
                        select: {
                            name: true,
                        },
                    },
                },
            },
            branch: {
                select: {
                    name: true,
                },
            },
        },
    });

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                        Recent Admissions
                    </h3>
                    <p className="text-sm text-gray-500">
                        Latest 5 student admission records.
                    </p>
                </div>

                <Link
                    href="/admin/admissions"
                    className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                    View All
                    <ArrowRight size={16} />
                </Link>
            </div>

            <div className="grid gap-3 xl:hidden">
                {admissions.map((admission) => (
                    <article key={admission.id} className="hsja-card min-w-0 space-y-3 p-4">
                        <div className="flex min-w-0 items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h4 className="truncate font-semibold text-gray-900">{admission.student.user.name}</h4>
                                <p className="mt-1 break-all text-xs text-gray-500">{admission.admissionNumber}</p>
                            </div>
                            <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[admission.status] ?? "bg-gray-100 text-gray-700"}`}>{admission.status}</span>
                        </div>
                        <dl className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-3 text-sm">
                            <div className="min-w-0"><dt className="text-xs text-gray-500">Course</dt><dd className="break-words font-medium text-gray-800">{admission.batch.course.name}</dd></div>
                            <div className="min-w-0"><dt className="text-xs text-gray-500">Training centre</dt><dd className="break-words font-medium text-gray-800">{admission.branch.name}</dd></div>
                            <div className="min-w-0"><dt className="text-xs text-gray-500">Admission date</dt><dd className="font-medium text-gray-800">{new Date(admission.admissionDate).toLocaleDateString("en-IN")}</dd></div>
                        </dl>
                    </article>
                ))}
                {admissions.length === 0 && <p className="hsja-card p-4 text-sm text-gray-500">No admission records found.</p>}
            </div>
            <div className="hidden overflow-x-auto rounded-xl border bg-white xl:block">
                <table className="w-full min-w-[920px] text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                        <tr>
                            <th className="px-5 py-4 font-medium">
                                Student
                            </th>
                            <th className="px-5 py-4 font-medium">
                                Admission No.
                            </th>
                            <th className="px-5 py-4 font-medium">
                                Course
                            </th>
                            <th className="px-5 py-4 font-medium">
                                Training Centre
                            </th>
                            <th className="px-5 py-4 font-medium">
                                Admission Date
                            </th>
                            <th className="px-5 py-4 font-medium">
                                Status
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y">
                        {admissions.map((admission) => (
                            <tr
                                key={admission.id}
                                className="hover:bg-gray-50"
                            >
                                <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-900">
                                    {admission.student.user.name}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                    {admission.admissionNumber}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                    {admission.batch.course.name}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                    {admission.branch.name}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                    {new Date(
                                        admission.admissionDate
                                    ).toLocaleDateString("en-IN")}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4">
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                                            statusStyles[admission.status] ??
                                            "bg-gray-100 text-gray-700"
                                        }`}
                                    >
                                        {admission.status}
                                    </span>
                                </td>
                            </tr>
                        ))}

                        {admissions.length === 0 && (
                            <tr>
                                <td
                                    colSpan={6}
                                    className="px-5 py-10 text-center text-gray-500"
                                >
                                    <ClipboardList
                                        size={28}
                                        className="mx-auto mb-2 text-gray-400"
                                    />
                                    No admission records found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

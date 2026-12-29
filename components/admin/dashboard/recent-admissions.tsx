import { prisma } from "@/lib/prisma";
import { ClipboardList } from "lucide-react";
import { AdminSectionHeading } from "./section-heading";

const statusStyles: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    CONFIRMED: "bg-green-100 text-green-800",
    CANCELLED: "bg-red-100 text-red-800",
    COMPLETED: "bg-emerald-100 text-emerald-800",
    DROPPED: "bg-gray-100 text-gray-700",
};

export async function RecentAdmissions({ organizationId }: { organizationId: string }) {
    const admissions = await prisma.admission.findMany({
        where: { branch: { organizationId } },
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
            student: {
                include: {
                    user: { select: { name: true } },
                },
            },
            batch: {
                include: {
                    course: { select: { name: true } },
                },
            },
            branch: { select: { name: true } },
        },
    });

    return (
        <section className="min-w-0 space-y-4">
            <AdminSectionHeading
                title="Recent admissions"
                description="Latest 5 student admission records."
                icon={ClipboardList}
                href="/admin/admissions"
                linkLabel="View all"
            />

            <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:hidden">
                {admissions.map((admission) => (
                    <article key={admission.id} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex min-w-0 items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h3 className="break-words font-semibold text-slate-900">{admission.student.user.name}</h3>
                                <p className="mt-1 break-all text-xs text-slate-500">{admission.admissionNumber}</p>
                            </div>
                            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[admission.status] ?? "bg-slate-100 text-slate-700"}`}>
                                {admission.status.replaceAll("_", " ")}
                            </span>
                        </div>
                        <dl className="mt-4 grid min-w-0 grid-cols-2 gap-x-3 gap-y-3 border-t border-slate-100 pt-3 text-sm">
                            <div className="min-w-0">
                                <dt className="text-xs text-slate-500">Course</dt>
                                <dd className="mt-1 break-words font-medium text-slate-800">{admission.batch.course.name}</dd>
                            </div>
                            <div className="min-w-0">
                                <dt className="text-xs text-slate-500">Training centre</dt>
                                <dd className="mt-1 break-words font-medium text-slate-800">{admission.branch.name}</dd>
                            </div>
                            <div className="col-span-2 min-w-0">
                                <dt className="text-xs text-slate-500">Admission date</dt>
                                <dd className="mt-1 font-medium text-slate-800">{new Date(admission.admissionDate).toLocaleDateString("en-IN")}</dd>
                            </div>
                        </dl>
                    </article>
                ))}
                {admissions.length === 0 && (
                    <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-9 text-center text-sm text-slate-500">
                        <ClipboardList size={26} className="mx-auto mb-2 text-slate-400" />
                        No admission records found.
                    </div>
                )}
            </div>

            <div className="hidden min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-slate-200 bg-white shadow-sm lg:block" role="region" aria-label="Recent admissions table" tabIndex={0}>
                <table className="w-full min-w-[820px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                        <tr>
                            <th className="px-4 py-3.5 font-semibold">Student</th>
                            <th className="px-4 py-3.5 font-semibold">Admission No.</th>
                            <th className="px-4 py-3.5 font-semibold">Course</th>
                            <th className="px-4 py-3.5 font-semibold">Training Centre</th>
                            <th className="px-4 py-3.5 font-semibold">Admission Date</th>
                            <th className="px-4 py-3.5 font-semibold">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {admissions.map((admission) => (
                            <tr key={admission.id} className="transition-colors hover:bg-slate-50">
                                <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-900">{admission.student.user.name}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{admission.admissionNumber}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{admission.batch.course.name}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{admission.branch.name}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{new Date(admission.admissionDate).toLocaleDateString("en-IN")}</td>
                                <td className="whitespace-nowrap px-4 py-3.5">
                                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[admission.status] ?? "bg-slate-100 text-slate-700"}`}>
                                        {admission.status.replaceAll("_", " ")}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {admissions.length === 0 && (
                            <tr><td colSpan={6} className="px-4 py-10 text-center text-slate-500">No admission records found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

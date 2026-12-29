import { prisma } from "@/lib/prisma";
import { CreditCard } from "lucide-react";
import { AdminSectionHeading } from "./section-heading";

const statusStyles: Record<string, string> = {
    COMPLETED: "bg-green-100 text-green-800",
    PENDING: "bg-yellow-100 text-yellow-800",
    FAILED: "bg-red-100 text-red-800",
    CANCELLED: "bg-gray-100 text-gray-700",
};

export async function RecentPayments({ organizationId }: { organizationId: string }) {
    const payments = await prisma.payment.findMany({
        where: { admission: { branch: { organizationId } } },
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
            admission: {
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
                },
            },
        },
    });

    return (
        <section className="min-w-0 space-y-4">
            <AdminSectionHeading
                title="Recent payments"
                description="Latest 5 payment records."
                icon={CreditCard}
                href="/admin/payments"
                linkLabel="View all"
            />

            <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:hidden">
                {payments.map((payment) => (
                    <article key={payment.id} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex min-w-0 items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h3 className="break-words font-semibold text-slate-900">{payment.admission.student.user.name}</h3>
                                <p className="mt-1 break-all text-xs text-slate-500">{payment.receiptNumber || "No receipt number"}</p>
                            </div>
                            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[payment.status] ?? "bg-slate-100 text-slate-700"}`}>
                                {payment.status.replaceAll("_", " ")}
                            </span>
                        </div>
                        <div className="mt-4 flex flex-wrap items-end justify-between gap-2 border-t border-slate-100 pt-3">
                            <div>
                                <p className="text-xs text-slate-500">Amount received</p>
                                <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">₹{Number(payment.amount).toLocaleString("en-IN")}</p>
                            </div>
                            <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 text-xs font-medium text-slate-700">{payment.method.replaceAll("_", " ")}</span>
                        </div>
                        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                            <div className="min-w-0">
                                <dt className="text-xs text-slate-500">Course</dt>
                                <dd className="mt-1 break-words font-medium text-slate-800">{payment.admission.batch.course.name}</dd>
                            </div>
                            <div>
                                <dt className="text-xs text-slate-500">Payment date</dt>
                                <dd className="mt-1 font-medium text-slate-800">{payment.paidAt ? new Date(payment.paidAt).toLocaleDateString("en-IN") : "—"}</dd>
                            </div>
                        </dl>
                    </article>
                ))}
                {payments.length === 0 && (
                    <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-9 text-center text-sm text-slate-500">
                        <CreditCard size={26} className="mx-auto mb-2 text-slate-400" />
                        No payment records found.
                    </div>
                )}
            </div>

            <div className="hidden min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-slate-200 bg-white shadow-sm lg:block" role="region" aria-label="Recent payments table" tabIndex={0}>
                <table className="w-full min-w-[960px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                        <tr>
                            <th className="px-4 py-3.5 font-semibold">Student</th>
                            <th className="px-4 py-3.5 font-semibold">Receipt No.</th>
                            <th className="px-4 py-3.5 font-semibold">Course</th>
                            <th className="px-4 py-3.5 font-semibold">Amount</th>
                            <th className="px-4 py-3.5 font-semibold">Method</th>
                            <th className="px-4 py-3.5 font-semibold">Payment Date</th>
                            <th className="px-4 py-3.5 font-semibold">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {payments.map((payment) => (
                            <tr key={payment.id} className="transition-colors hover:bg-slate-50">
                                <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-900">{payment.admission.student.user.name}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{payment.receiptNumber || "—"}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{payment.admission.batch.course.name}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 font-semibold tabular-nums text-slate-900">₹{Number(payment.amount).toLocaleString("en-IN")}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{payment.method.replaceAll("_", " ")}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{payment.paidAt ? new Date(payment.paidAt).toLocaleDateString("en-IN") : "—"}</td>
                                <td className="whitespace-nowrap px-4 py-3.5">
                                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[payment.status] ?? "bg-slate-100 text-slate-700"}`}>
                                        {payment.status.replaceAll("_", " ")}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {payments.length === 0 && (
                            <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-500">No payment records found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

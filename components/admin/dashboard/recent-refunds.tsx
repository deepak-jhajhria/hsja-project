import { prisma } from "@/lib/prisma";
import { RefreshCcw } from "lucide-react";
import { AdminSectionHeading } from "./section-heading";

const statusStyles: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-800",
    COMPLETED: "bg-green-100 text-green-800",
    REJECTED: "bg-red-100 text-red-800",
};

export async function RecentRefunds({ organizationId }: { organizationId: string }) {
    const refunds = await prisma.paymentRefund.findMany({
        where: { payment: { admission: { branch: { organizationId } } } },
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
            payment: {
                select: {
                    receiptNumber: true,
                    admission: {
                        select: {
                            student: {
                                select: {
                                    user: { select: { name: true } },
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    return (
        <section className="min-w-0 space-y-4">
            <AdminSectionHeading
                title="Recent refunds"
                description="Latest 5 refund records."
                icon={RefreshCcw}
                href="/admin/payments"
                linkLabel="View all"
            />

            <div className="grid min-w-0 gap-3 sm:grid-cols-2 lg:hidden">
                {refunds.map((refund) => (
                    <article key={refund.id} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                        <div className="flex min-w-0 items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h3 className="break-all font-semibold text-slate-900">{refund.refundNumber}</h3>
                                <p className="mt-1 break-words text-sm text-slate-600">{refund.payment.admission.student.user.name}</p>
                            </div>
                            <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${statusStyles[refund.status] ?? "bg-slate-100 text-slate-700"}`}>
                                {refund.status.replaceAll("_", " ")}
                            </span>
                        </div>
                        <div className="mt-4 flex flex-wrap items-end justify-between gap-2 border-t border-slate-100 pt-3">
                            <div>
                                <p className="text-xs text-slate-500">Refund amount</p>
                                <p className="mt-1 text-lg font-bold tabular-nums text-slate-900">₹{Number(refund.amount).toLocaleString("en-IN")}</p>
                            </div>
                            <span className="text-xs text-slate-500">{new Date(refund.createdAt).toLocaleDateString("en-IN")}</span>
                        </div>
                        <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                            <div className="min-w-0">
                                <dt className="text-xs text-slate-500">Original receipt</dt>
                                <dd className="mt-1 break-all font-medium text-slate-800">{refund.payment.receiptNumber || "—"}</dd>
                            </div>
                            <div className="min-w-0">
                                <dt className="text-xs text-slate-500">Reason</dt>
                                <dd className="mt-1 break-words font-medium text-slate-800">{refund.reason}</dd>
                            </div>
                        </dl>
                    </article>
                ))}
                {refunds.length === 0 && (
                    <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-9 text-center text-sm text-slate-500">
                        <RefreshCcw size={26} className="mx-auto mb-2 text-slate-400" />
                        No refund records found.
                    </div>
                )}
            </div>

            <div className="hidden min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-slate-200 bg-white shadow-sm lg:block" role="region" aria-label="Recent refunds table" tabIndex={0}>
                <table className="w-full min-w-[1020px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                        <tr>
                            <th className="px-4 py-3.5 font-semibold">Refund Number</th>
                            <th className="px-4 py-3.5 font-semibold">Student</th>
                            <th className="px-4 py-3.5 font-semibold">Original Receipt</th>
                            <th className="px-4 py-3.5 font-semibold">Amount</th>
                            <th className="px-4 py-3.5 font-semibold">Reason</th>
                            <th className="px-4 py-3.5 font-semibold">Request Date</th>
                            <th className="px-4 py-3.5 font-semibold">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {refunds.map((refund) => (
                            <tr key={refund.id} className="transition-colors hover:bg-slate-50">
                                <td className="whitespace-nowrap px-4 py-3.5 font-medium text-slate-900">{refund.refundNumber}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{refund.payment.admission.student.user.name}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{refund.payment.receiptNumber || "—"}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 font-semibold tabular-nums text-slate-900">₹{Number(refund.amount).toLocaleString("en-IN")}</td>
                                <td className="max-w-64 px-4 py-3.5 text-slate-600"><span className="block max-w-64 truncate" title={refund.reason}>{refund.reason}</span></td>
                                <td className="whitespace-nowrap px-4 py-3.5 text-slate-600">{new Date(refund.createdAt).toLocaleDateString("en-IN")}</td>
                                <td className="whitespace-nowrap px-4 py-3.5">
                                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusStyles[refund.status] ?? "bg-slate-100 text-slate-700"}`}>
                                        {refund.status.replaceAll("_", " ")}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {refunds.length === 0 && (
                            <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-500">No refund records found.</td></tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

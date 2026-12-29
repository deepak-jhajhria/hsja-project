
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArrowRight, RefreshCcw } from "lucide-react";

const statusStyles: Record<string, string> = {
    PENDING: "bg-yellow-100 text-yellow-700",
    COMPLETED: "bg-green-100 text-green-700",
    REJECTED: "bg-red-100 text-red-700",
};

export async function RecentRefunds({organizationId}:{organizationId:string}) {
    const refunds = await prisma.paymentRefund.findMany({
        where: {payment:{admission:{branch:{organizationId}}}},
        take: 5,
        orderBy: {
            createdAt: "desc",
        },
        include: {
            payment: {
                select: {
                    receiptNumber: true,
                    admission: {
                        select: {
                            student: {
                                select: {
                                    user: {
                                        select: {
                                            name: true,
                                        },
                                    },
                                },
                            },
                        },
                    },
                },
            },
        },
    });

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                        Recent Refunds
                    </h3>
                    <p className="text-sm text-gray-500">
                        Latest 5 refund records.
                    </p>
                </div>

                <Link
                    href="/admin/payments"
                    className="flex items-center gap-1 text-sm font-medium text-blue-600 hover:text-blue-700"
                >
                    View All
                    <ArrowRight size={16} />
                </Link>
            </div>

            <div className="grid gap-3 xl:hidden">
                {refunds.map((refund) => (
                    <article key={refund.id} className="hsja-card min-w-0 space-y-3 p-4">
                        <div className="flex min-w-0 items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h4 className="break-all font-semibold text-gray-900">{refund.refundNumber}</h4>
                                <p className="mt-1 truncate text-xs text-gray-500">{refund.payment.admission.student.user.name}</p>
                            </div>
                            <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[refund.status] ?? "bg-gray-100 text-gray-700"}`}>{refund.status}</span>
                        </div>
                        <dl className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-3 text-sm">
                            <div className="min-w-0"><dt className="text-xs text-gray-500">Amount</dt><dd className="font-semibold tabular-nums text-gray-900">₹{Number(refund.amount).toLocaleString("en-IN")}</dd></div>
                            <div className="min-w-0"><dt className="text-xs text-gray-500">Original receipt</dt><dd className="break-all font-medium text-gray-800">{refund.payment.receiptNumber || "—"}</dd></div>
                            <div className="min-w-0"><dt className="text-xs text-gray-500">Request date</dt><dd className="font-medium text-gray-800">{new Date(refund.createdAt).toLocaleDateString("en-IN")}</dd></div>
                            <div className="col-span-2 min-w-0"><dt className="text-xs text-gray-500">Reason</dt><dd className="break-words font-medium text-gray-800">{refund.reason}</dd></div>
                        </dl>
                    </article>
                ))}
                {refunds.length === 0 && <p className="hsja-card p-4 text-sm text-gray-500">No refund records found.</p>}
            </div>
            <div className="hidden overflow-x-auto rounded-xl border bg-white xl:block">
                <table className="w-full min-w-[920px] text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                        <tr>
                            <th className="px-5 py-4 font-medium">
                                Refund Number
                            </th>
                            <th className="px-5 py-4 font-medium">
                                Student
                            </th>
                            <th className="px-5 py-4 font-medium">
                                Original Receipt
                            </th>
                            <th className="px-5 py-4 font-medium">
                                Amount
                            </th>
                            <th className="px-5 py-4 font-medium">
                                Reason
                            </th>
                            <th className="px-5 py-4 font-medium">
                                Request Date
                            </th>
                            <th className="px-5 py-4 font-medium">
                                Status
                            </th>
                        </tr>
                    </thead>

                    <tbody className="divide-y">
                        {refunds.map((refund) => (
                            <tr key={refund.id} className="hover:bg-gray-50">
                                <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-900">
                                    {refund.refundNumber}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                    {refund.payment.admission.student.user.name}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                    {refund.payment.receiptNumber || "-"}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-900">
                                    ₹{Number(refund.amount).toLocaleString("en-IN")}
                                </td>

                                <td className="max-w-48 truncate px-5 py-4 text-gray-600">
                                    {refund.reason}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                    {new Date(refund.createdAt).toLocaleDateString("en-IN")}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4">
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                                            statusStyles[refund.status] ??
                                            "bg-gray-100 text-gray-700"
                                        }`}
                                    >
                                        {refund.status}
                                    </span>
                                </td>
                            </tr>
                        ))}

                        {refunds.length === 0 && (
                            <tr>
                                <td colSpan={7} className="px-5 py-10 text-center text-gray-500">
                                    <RefreshCcw size={28} className="mx-auto mb-2 text-gray-400" />
                                    No refund records found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

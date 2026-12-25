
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
            <div className="flex items-center justify-between">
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
                    className="flex items-center gap-1 text-sm font-medium text-emerald-600 hover:text-emerald-700"
                >
                    View All
                    <ArrowRight size={16} />
                </Link>
            </div>

            <div className="overflow-x-auto rounded-xl border bg-white">
                <table className="w-full text-left text-sm">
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

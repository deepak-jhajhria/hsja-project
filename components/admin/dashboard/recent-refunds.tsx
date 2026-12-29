
import { prisma } from "@/lib/prisma";
import { RefreshCcw } from "lucide-react";
import { AdminSectionHeading } from "./section-heading";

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
            <AdminSectionHeading
                title="Recent refunds"
                description="Latest 5 refund records."
                icon={RefreshCcw}
                href="/admin/payments"
                linkLabel="View all"
            />

            <div className="max-w-full overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm [&_table]:min-w-[720px]">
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

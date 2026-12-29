
import { prisma } from "@/lib/prisma";
import { CreditCard } from "lucide-react";
import { AdminSectionHeading } from "./section-heading";

const statusStyles: Record<string, string> = {
    COMPLETED: "bg-green-100 text-green-700",
    PENDING: "bg-yellow-100 text-yellow-700",
    FAILED: "bg-red-100 text-red-700",
    CANCELLED: "bg-gray-100 text-gray-700",
};

export async function RecentPayments({organizationId}:{organizationId:string}) {
    const payments = await prisma.payment.findMany({
        where: {admission:{branch:{organizationId}}},
        take: 5,
        orderBy: {
            createdAt: "desc",
        },
        include: {
            admission: {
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
                },
            },
        },
    });

    return (
        <section className="space-y-4">
            <AdminSectionHeading
                title="Recent payments"
                description="Latest 5 payment records."
                icon={CreditCard}
                href="/admin/payments"
                linkLabel="View all"
            />

            <div className="max-w-full overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-sm [&_table]:min-w-[720px]">
                <table className="w-full text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                        <tr>
                            <th className="px-5 py-4 font-medium">Student</th>
                            <th className="px-5 py-4 font-medium">Receipt No.</th>
                            <th className="px-5 py-4 font-medium">Course</th>
                            <th className="px-5 py-4 font-medium">Amount</th>
                            <th className="px-5 py-4 font-medium">Method</th>
                            <th className="px-5 py-4 font-medium">Payment Date</th>
                            <th className="px-5 py-4 font-medium">Status</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y">
                        {payments.map((payment) => (
                            <tr key={payment.id} className="hover:bg-gray-50">
                                <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-900">
                                    {payment.admission.student.user.name}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                    {payment.receiptNumber || "-"}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                    {payment.admission.batch.course.name}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 font-medium text-gray-900">
                                    ₹{Number(payment.amount).toLocaleString("en-IN")}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                    {payment.method.replaceAll("_", " ")}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-gray-600">
                                    {payment.paidAt
                                        ? new Date(payment.paidAt).toLocaleDateString("en-IN")
                                        : "-"}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4">
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                                            statusStyles[payment.status] ??
                                            "bg-gray-100 text-gray-700"
                                        }`}
                                    >
                                        {payment.status}
                                    </span>
                                </td>
                            </tr>
                        ))}

                        {payments.length === 0 && (
                            <tr>
                                <td colSpan={7} className="px-5 py-10 text-center text-gray-500">
                                    <CreditCard size={28} className="mx-auto mb-2 text-gray-400" />
                                    No payment records found.
                                </td>
                            </tr>
                        )}
                    </tbody>
                </table>
            </div>
        </section>
    );
}

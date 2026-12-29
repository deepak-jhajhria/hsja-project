
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArrowRight, CreditCard } from "lucide-react";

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
            <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                        Recent Payments
                    </h3>
                    <p className="text-sm text-gray-500">
                        Latest 5 payment records.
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
                {payments.map((payment) => (
                    <article key={payment.id} className="hsja-card min-w-0 space-y-3 p-4">
                        <div className="flex min-w-0 items-start justify-between gap-3">
                            <div className="min-w-0">
                                <h4 className="truncate font-semibold text-gray-900">{payment.admission.student.user.name}</h4>
                                <p className="mt-1 break-all text-xs text-gray-500">{payment.receiptNumber || "No receipt number"}</p>
                            </div>
                            <span className={`shrink-0 rounded-full px-2.5 py-1 text-xs font-medium ${statusStyles[payment.status] ?? "bg-gray-100 text-gray-700"}`}>{payment.status}</span>
                        </div>
                        <dl className="grid min-w-0 grid-cols-2 gap-x-4 gap-y-3 text-sm">
                            <div className="min-w-0"><dt className="text-xs text-gray-500">Amount</dt><dd className="font-semibold tabular-nums text-gray-900">₹{Number(payment.amount).toLocaleString("en-IN")}</dd></div>
                            <div className="min-w-0"><dt className="text-xs text-gray-500">Course</dt><dd className="break-words font-medium text-gray-800">{payment.admission.batch.course.name}</dd></div>
                            <div className="min-w-0"><dt className="text-xs text-gray-500">Method</dt><dd className="break-words font-medium text-gray-800">{payment.method.replaceAll("_", " ")}</dd></div>
                            <div className="min-w-0"><dt className="text-xs text-gray-500">Payment date</dt><dd className="font-medium text-gray-800">{payment.paidAt ? new Date(payment.paidAt).toLocaleDateString("en-IN") : "—"}</dd></div>
                        </dl>
                    </article>
                ))}
                {payments.length === 0 && <p className="hsja-card p-4 text-sm text-gray-500">No payment records found.</p>}
            </div>
            <div className="hidden overflow-x-auto rounded-xl border bg-white xl:block">
                <table className="w-full min-w-[920px] text-left text-sm">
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


import { prisma } from "@/lib/prisma";
import {
    IndianRupee,
    Wallet,
    RotateCcw,
    TrendingUp,
    Building2,
} from "lucide-react";
import { DateReportPanel } from "@/components/admin/reports/date-report-panel";
import { CentreWiseReport } from "@/components/admin/reports/centre-wise-report";
import { requireOrganizationRole } from "@/lib/auth/permissions";

export default async function ReportsPage() {
    const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"FINANCE");
    const [payments, refunds, admissions] = await Promise.all([
        prisma.payment.findMany({
            where: {
                status: "COMPLETED",
                admission: { branch: { organizationId } },
            },
            include: {
                admission: {
                    include: {
                        branch: true,
                    },
                },
            },
        }),

        prisma.paymentRefund.findMany({
            where: { payment: { admission: { branch: { organizationId } } } },
        }),

        prisma.admission.findMany({
            where: {
                status: { notIn: ["CANCELLED", "DROPPED"] },
                branch: { organizationId },
            },
            include: {
                payments: {
                    include: {
                        refunds: true,
                    },
                },
            },
        }),
    ]);

    const totalReceived = payments.reduce(
        (sum, payment) => sum + Number(payment.amount),
        0
    );

    const completedRefunds = refunds
        .filter((refund) => refund.status === "COMPLETED")
        .reduce((sum, refund) => sum + Number(refund.amount), 0);

    const pendingRefunds = refunds
        .filter((refund) => refund.status === "PENDING")
        .reduce((sum, refund) => sum + Number(refund.amount), 0);

    const rejectedRefunds = refunds
        .filter((refund) => refund.status === "REJECTED")
        .reduce((sum, refund) => sum + Number(refund.amount), 0);

    const netCollection = totalReceived - completedRefunds;

    const totalFees = admissions.reduce(
        (sum, admission) => sum + Number(admission.courseFee),
        0
    );

    const pendingFees = admissions.reduce((sum, admission) => {
        const paid = admission.payments
            .filter((payment) => payment.status === "COMPLETED")
            .reduce((paymentSum, payment) => {
                const refunded = payment.refunds
                    .filter((refund) => refund.status === "COMPLETED")
                    .reduce(
                        (refundSum, refund) =>
                            refundSum + Number(refund.amount),
                        0
                    );

                return (
                    paymentSum +
                    Number(payment.amount) -
                    refunded
                );
            }, 0);

        return sum + Math.max(0, Number(admission.courseFee) - paid);
    }, 0);

    const formatAmount = (amount: number) =>
        `₹${amount.toLocaleString("en-IN", {
            maximumFractionDigits: 2,
        })}`;

    // Centre-wise collection

    const centreMap = new Map<
        string,
        {
            received: number;
            refunded: number;
            netCollection: number;
        }
    >();

    payments.forEach((payment) => {
        const branchName = payment.admission.branch.name;

        const existing = centreMap.get(branchName) || {
            received: 0,
            refunded: 0,
            netCollection: 0,
        };

        existing.received += Number(payment.amount);

        centreMap.set(branchName, existing);
    });

    payments.forEach((payment) => {
        const branchName = payment.admission.branch.name;
        const existing = centreMap.get(branchName);

        if (!existing) return;

        const paymentRefunds = refunds
            .filter(
                (refund) =>
                    refund.paymentId === payment.id &&
                    refund.status === "COMPLETED"
            )
            .reduce(
                (sum, refund) => sum + Number(refund.amount),
                0
            );

        existing.refunded += paymentRefunds;
        existing.netCollection =
            existing.received - existing.refunded;
    });

    const centreReports = Array.from(centreMap.entries()).map(
        ([name, data]) => ({
            name,
            ...data,
        })
    );

    return (
        <div className="space-y-6">
            {/* Date-wise Reports */}

            <DateReportPanel />

            {/* Centre-wise Collection Report */}
            <div className="mt-10">
                <CentreWiseReport />
            </div>

            <div>
                <h2 className="text-2xl font-bold text-gray-900">
                    Payment & Refund Reports
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                    Financial overview of HSJA admissions, collections and refunds.
                </p>
            </div>

            {/* Financial Summary */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                <div className="rounded-xl border bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Total Course Fees
                        </p>
                        <IndianRupee className="text-emerald-600" size={22} />
                    </div>
                    <h3 className="mt-3 text-2xl font-bold text-gray-900">
                        {formatAmount(totalFees)}
                    </h3>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Total Received
                        </p>
                        <Wallet className="text-green-600" size={22} />
                    </div>
                    <h3 className="mt-3 text-2xl font-bold text-green-700">
                        {formatAmount(totalReceived)}
                    </h3>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Net Collection
                        </p>
                        <TrendingUp className="text-green-600" size={22} />
                    </div>
                    <h3 className="mt-3 text-2xl font-bold text-green-700">
                        {formatAmount(netCollection)}
                    </h3>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Pending Fees
                        </p>
                        <Wallet className="text-orange-600" size={22} />
                    </div>
                    <h3 className="mt-3 text-2xl font-bold text-orange-600">
                        {formatAmount(pendingFees)}
                    </h3>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Completed Refunds
                        </p>
                        <RotateCcw className="text-red-600" size={22} />
                    </div>
                    <h3 className="mt-3 text-2xl font-bold text-red-600">
                        {formatAmount(completedRefunds)}
                    </h3>
                </div>

                <div className="rounded-xl border bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Pending Refund Requests
                        </p>
                        <RotateCcw className="text-yellow-600" size={22} />
                    </div>
                    <h3 className="mt-3 text-2xl font-bold text-yellow-600">
                        {formatAmount(pendingRefunds)}
                    </h3>
                </div>
            </div>

            {/* Refund Status Summary */}

            <div className="rounded-xl border bg-white p-5">
                <h3 className="font-semibold text-gray-900">
                    Refund Summary
                </h3>

                <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
                    <div className="rounded-lg bg-green-50 p-4">
                        <p className="text-sm text-green-700">
                            Completed
                        </p>
                        <p className="mt-1 text-xl font-bold text-green-800">
                            {formatAmount(completedRefunds)}
                        </p>
                    </div>

                    <div className="rounded-lg bg-yellow-50 p-4">
                        <p className="text-sm text-yellow-700">
                            Pending
                        </p>
                        <p className="mt-1 text-xl font-bold text-yellow-800">
                            {formatAmount(pendingRefunds)}
                        </p>
                    </div>

                    <div className="rounded-lg bg-red-50 p-4">
                        <p className="text-sm text-red-700">
                            Rejected
                        </p>
                        <p className="mt-1 text-xl font-bold text-red-800">
                            {formatAmount(rejectedRefunds)}
                        </p>
                    </div>
                </div>
            </div>

            {/* Centre-wise Report */}

            <div className="rounded-xl border bg-white">
                <div className="flex items-center gap-2 border-b px-5 py-4">
                    <Building2 size={20} className="text-emerald-600" />
                    <h3 className="font-semibold text-gray-900">
                        Centre-wise Collection
                    </h3>
                </div>

                {centreReports.length === 0 ? (
                    <p className="p-8 text-center text-sm text-gray-500">
                        No collection records found.
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead className="bg-gray-50 text-gray-600">
                                <tr>
                                    <th className="px-5 py-3">Training Centre</th>
                                    <th className="px-5 py-3">Received</th>
                                    <th className="px-5 py-3">Refunded</th>
                                    <th className="px-5 py-3">Net Collection</th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {centreReports.map((centre) => (
                                    <tr key={centre.name}>
                                        <td className="px-5 py-4 font-medium text-gray-900">
                                            {centre.name}
                                        </td>
                                        <td className="px-5 py-4 text-green-700">
                                            {formatAmount(centre.received)}
                                        </td>
                                        <td className="px-5 py-4 text-red-600">
                                            {formatAmount(centre.refunded)}
                                        </td>
                                        <td className="px-5 py-4 font-semibold text-gray-900">
                                            {formatAmount(centre.netCollection)}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </div>

            {/* Record Counts */}

            <div className="rounded-xl border bg-white p-5">
                <h3 className="font-semibold text-gray-900">
                    Report Statistics
                </h3>

                <div className="mt-4 grid grid-cols-2 gap-4 sm:grid-cols-4">
                    <div>
                        <p className="text-sm text-gray-500">
                            Admissions
                        </p>
                        <p className="mt-1 text-xl font-bold">
                            {admissions.length}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">
                            Completed Payments
                        </p>
                        <p className="mt-1 text-xl font-bold">
                            {payments.length}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">
                            Refund Requests
                        </p>
                        <p className="mt-1 text-xl font-bold">
                            {refunds.length}
                        </p>
                    </div>

                    <div>
                        <p className="text-sm text-gray-500">
                            Rejected Refunds
                        </p>
                        <p className="mt-1 text-xl font-bold">
                            {refunds.filter(
                                (refund) => refund.status === "REJECTED"
                            ).length}
                        </p>
                    </div>
                </div>
            </div>
        </div>
    );
}

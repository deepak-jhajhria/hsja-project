
import { prisma } from "@/lib/prisma";
import {
    CreditCard,
    IndianRupee,
    Receipt,
    Wallet,
} from "lucide-react";
import { PaymentForm } from "@/components/admin/payments/payment-form";
import { PaymentRecordsTable, RefundRecordsTable } from "@/components/admin/payments/finance-records-table";
import { RefundForm } from "@/components/admin/payments/refund-form";
import { requireOrganizationRole } from "@/lib/auth/permissions";

export default async function PaymentsPage() {
    const { organizationId } = await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"FINANCE");
    const admissions = await prisma.admission.findMany({
        where: { branch: { organizationId } },
        include: {
            student: {
                include: {
                    user: true,
                },
            },
            batch: {
                include: {
                    course: true,
                },
            },
            branch: true,
            payments: {
                include: {
                    refunds: true,
                },
            },
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    const payments = await prisma.payment.findMany({
        where: { admission: { branch: { organizationId } } },
        include: {
            refunds: true,
            admission: {
                include: {
                    student: {
                        include: {
                            user: true,
                        },
                    },
                    batch: {
                        include: {
                            course: true,
                        },
                    },
                    branch: true,
                    payments: true,
                },
            },
            recordedBy: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    const refunds = await prisma.paymentRefund.findMany({
        where: { payment: { admission: { branch: { organizationId } } } },
        include: {
            payment: {
                include: {
                    admission: {
                        include: {
                            student: {
                                include: {
                                    user: true,
                                },
                            },
                            batch: {
                                include: {
                                    course: true,
                                },
                            },
                            branch: true,
                        },
                    },
                },
            },
            recordedBy: true,
        },
        orderBy: {
            createdAt: "desc",
        },
    });

    const getAdmissionBalance = (
        admission: (typeof admissions)[number]
    ) => {
        const paid = admission.payments
            .filter((payment) => payment.status === "COMPLETED")
            .reduce(
                (sum, payment) => sum + Number(payment.amount),
                0
            );

        const refunded = admission.payments.reduce(
            (sum, payment) =>
                sum +
                payment.refunds
                    .filter((refund) => refund.status === "COMPLETED")
                    .reduce(
                        (refundSum, refund) =>
                            refundSum + Number(refund.amount),
                        0
                    ),
            0
        );

        return {
            paidAmount: paid,
            balance: Math.max(
                0,
                Number(admission.courseFee) - paid + refunded
            ),
        };
    };

    const getRefundableBalance = (
        payment: (typeof payments)[number]
    ) => {
        const reservedRefunds = payment.refunds
            .filter((refund) => refund.status !== "REJECTED")
            .reduce(
                (sum, refund) => sum + Number(refund.amount),
                0
            );

        return Math.max(
            0,
            Number(payment.amount) - reservedRefunds
        );
    };

    const totalFees = admissions.reduce(
        (total, admission) =>
            total + Number(admission.courseFee),
        0
    );

    const totalReceived = admissions.reduce(
        (total, admission) => {
            const { balance } = getAdmissionBalance(admission);
            return (
                total +
                Number(admission.courseFee) -
                balance
            );
        },
        0
    );

    const pendingFees = admissions.reduce(
        (total, admission) =>
            total + getAdmissionBalance(admission).balance,
        0
    );

    const paymentAdmissions = admissions
        .filter(
            (admission) =>
                !["CANCELLED", "DROPPED"].includes(
                    admission.status
                )
        )
        .map((admission) => {
            const { paidAmount, balance } =
                getAdmissionBalance(admission);

            return {
                id: admission.id,
                admissionNumber: admission.admissionNumber,
                student: {
                    user: {
                        name: admission.student.user.name,
                    },
                },
                batch: {
                    course: {
                        name: admission.batch.course.name,
                        fees: String(admission.batch.course.fees),
                    },
                },
                branch: {
                    name: admission.branch.name,
                },
                courseFee: String(admission.courseFee),
                paidAmount,
                balance,
            };
        })
        .filter((admission) => admission.balance > 0);

    const refundPayments = payments
        .filter((payment) => payment.status === "COMPLETED")
        .map((payment) => ({
            id: payment.id,
            receiptNumber:
                payment.receiptNumber || payment.id,
            amount: String(payment.amount),
            studentName:
                payment.admission.student.user.name,
            courseName:
                payment.admission.batch.course.name,
            refundableBalance:
                getRefundableBalance(payment),
        }))
        .filter(
            (payment) => payment.refundableBalance > 0
        );

    const formatAmount = (amount: number) =>
        `₹${amount.toLocaleString("en-IN")}`;

    const paymentRows = payments.map((payment) => {
        const chronologicalPayments = [
            ...payment.admission.payments,
        ]
            .filter(
                (item) =>
                    item.status === "COMPLETED"
            )
            .sort((a, b) => {
                const aTime = (
                    a.paidAt ?? a.createdAt
                ).getTime();

                const bTime = (
                    b.paidAt ?? b.createdAt
                ).getTime();

                return (
                    aTime - bTime ||
                    a.createdAt.getTime() -
                        b.createdAt.getTime() ||
                    a.id.localeCompare(b.id)
                );
            });

        const currentIndex =
            chronologicalPayments.findIndex(
                (item) =>
                    item.id === payment.id
            );

        const previousPaid =
            currentIndex > 0
                ? chronologicalPayments
                      .slice(0, currentIndex)
                      .reduce(
                          (sum, item) =>
                              sum +
                              Number(item.amount),
                          0
                      )
                : 0;

        const remainingBalance = Math.max(
            0,
            Number(
                payment.admission.courseFee
            ) -
                previousPaid -
                Number(payment.amount)
        );

        return {
            id: payment.id, reference: payment.receiptNumber || "—", name: payment.admission.student.user.name,
            course: payment.admission.batch.course.name, amount: Number(payment.amount), method: payment.method.replaceAll("_", " "),
            date: payment.paidAt?.toISOString() ?? "", status: payment.status, recordedBy: payment.recordedBy.name,
            receipt: payment.status === "COMPLETED" && payment.receiptNumber && currentIndex !== -1 ? {
                                                            id: payment.id,
                                                            receiptNumber:
                                                                payment.receiptNumber,
                                                            amount: String(
                                                                payment.amount
                                                            ),
                                                            method: payment.method,
                                                            status: payment.status,
                                                            paidAt:
                                                                payment.paidAt?.toISOString() ??
                                                                null,
                                                            transactionReference:
                                                                payment.transactionReference,
                                                            notes: payment.notes,
                                                            admission: {
                                                                admissionNumber:
                                                                    payment.admission.admissionNumber,
                                                                courseFee: String(
                                                                    payment.admission.courseFee
                                                                ),
                                                                student: {
                                                                    admissionNo:
                                                                        payment.admission.student.admissionNo,
                                                                    user: {
                                                                        name: payment.admission.student.user.name,
                                                                        email: payment.admission.student.user.email,
                                                                        phone: payment.admission.student.user.phone,
                                                                    },
                                                                },
                                                                batch: {
                                                                    course: {
                                                                        name: payment.admission.batch.course.name,
                                                                    },
                                                                },
                                                                branch: {
                                                                    name: payment.admission.branch.name,
                                                                },
                                                            },
                                                            recordedBy: {
                                                                name: payment.recordedBy.name,
                                                            },
                                                            previousPaid: String(
                                                                previousPaid
                                                            ),
                                                            remainingBalance:
                                                                String(
                                                                    remainingBalance
                                                                ),
                                                        } : null,
        };
    });
    const refundRows = refunds.map((refund) => ({
        id: refund.id, reference: refund.refundNumber, name: refund.payment.admission.student.user.name,
        course: refund.payment.admission.batch.course.name, receiptNumber: refund.payment.receiptNumber || "—",
        amount: Number(refund.amount), reason: refund.reason, date: refund.createdAt.toISOString(),
        status: refund.status, transaction: refund.referenceNumber || "—", recordedBy: refund.recordedBy.name,
    }));

    return (
        <div className="min-w-0 space-y-6">
            <div>
                <h2 className="text-2xl font-bold text-gray-900">
                    Fees & Payments
                </h2>
                <p className="mt-1 text-sm text-gray-500">
                    Manage student fees and payment records across HSJA centres.
                </p>
            </div>

            {/* Summary Cards */}

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <div className="rounded-xl border bg-white p-5">
                    <div className="flex items-center justify-between">
                        <p className="text-sm text-gray-500">
                            Total Admissions
                        </p>
                        <CreditCard className="text-emerald-600" size={22} />
                    </div>
                    <h3 className="mt-3 text-2xl font-bold text-gray-900">
                        {admissions.length}
                    </h3>
                </div>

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
                            Received Payments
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
                            Pending Fees
                        </p>
                        <Receipt className="text-orange-600" size={22} />
                    </div>
                    <h3 className="mt-3 text-2xl font-bold text-orange-600">
                        {formatAmount(pendingFees)}
                    </h3>
                </div>
            </div>

            {/* New Payment Form */}

            <PaymentForm admissions={paymentAdmissions} />

            {/* Refund Request Form */}

            <RefundForm payments={refundPayments} />

            {/* Refund Management */}

            <div className="rounded-xl border bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5">
                    <div>
                        <h3 className="font-semibold text-gray-900">
                            Refund Management
                        </h3>
                        <p className="mt-1 text-xs text-gray-500">
                            Review and process student refund requests.
                        </p>
                    </div>

                    <span className="rounded-lg bg-orange-50 px-3 py-2 text-sm font-medium text-orange-700">
                        {refunds.filter(
                            (refund) => refund.status === "PENDING"
                        ).length}{" "}
                        Pending
                    </span>
                </div>

                <div className="min-w-0 p-3 sm:p-5"><RefundRecordsTable rows={refundRows} /></div>
            </div>

            {/* Payment Records */}

            <div className="rounded-xl border bg-white">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b px-4 py-4 sm:px-5">
                    <h3 className="font-semibold text-gray-900">
                        All Payment Records
                    </h3>

                    <span className="rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
                        {payments.length} Payments
                    </span>
                </div>

                <div className="min-w-0 p-3 sm:p-5"><PaymentRecordsTable rows={paymentRows} /></div>
            </div>
        </div>
    );
}

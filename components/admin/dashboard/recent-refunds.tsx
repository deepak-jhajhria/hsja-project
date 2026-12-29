import { prisma } from "@/lib/prisma";
import { RefreshCcw } from "lucide-react";
import { AdminSectionHeading } from "./section-heading";
import { DashboardRecordsTable } from "./dashboard-records-table";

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

            <DashboardRecordsTable kind="refunds" label="Recent refunds" emptyMessage="No refund records found." rows={refunds.map((refund) => ({ id: refund.id, name: refund.payment.admission.student.user.name, reference: refund.refundNumber, receipt: refund.payment.receiptNumber || "—", amount: Number(refund.amount), reason: refund.reason, date: refund.createdAt.toISOString(), status: refund.status }))} />
        </section>
    );
}

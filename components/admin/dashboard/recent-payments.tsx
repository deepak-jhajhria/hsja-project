import { prisma } from "@/lib/prisma";
import { CreditCard } from "lucide-react";
import { AdminSectionHeading } from "./section-heading";
import { DashboardRecordsTable } from "./dashboard-records-table";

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

            <DashboardRecordsTable kind="payments" label="Recent payments" emptyMessage="No payment records found." rows={payments.map((payment) => ({ id: payment.id, name: payment.admission.student.user.name, reference: payment.receiptNumber || "—", course: payment.admission.batch.course.name, amount: Number(payment.amount), method: payment.method.replaceAll("_", " "), date: payment.paidAt?.toISOString() ?? "", status: payment.status }))} />
        </section>
    );
}

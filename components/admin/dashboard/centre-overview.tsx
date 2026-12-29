import { prisma } from "@/lib/prisma";
import { Building2 } from "lucide-react";
import { AdminSectionHeading } from "./section-heading";
import { DashboardRecordsTable } from "./dashboard-records-table";

export async function CentreOverview({ organizationId }: { organizationId: string }) {
    const [branches, admissions, studentAdmissions, payments, refunds] = await Promise.all([
        prisma.branch.findMany({
            where: { organizationId },
            orderBy: { createdAt: "desc" },
            select: { id: true, name: true, code: true, status: true },
        }),
        prisma.admission.groupBy({
            where: { branch: { organizationId } },
            by: ["branchId"],
            _count: { _all: true },
        }),
        prisma.admission.findMany({
            where: { branch: { organizationId } },
            distinct: ["branchId", "studentId"],
            select: { branchId: true, studentId: true },
        }),
        prisma.payment.findMany({
            where: { status: "COMPLETED", admission: { branch: { organizationId } } },
            select: { amount: true, admission: { select: { branchId: true } } },
        }),
        prisma.paymentRefund.findMany({
            where: { status: "COMPLETED", payment: { admission: { branch: { organizationId } } } },
            select: { amount: true, payment: { select: { admission: { select: { branchId: true } } } } },
        }),
    ]);

    const admissionMap = new Map<string, number>();
    const studentMap = new Map<string, Set<string>>();
    const paymentMap = new Map<string, number>();
    const refundMap = new Map<string, number>();

    for (const item of admissions) admissionMap.set(item.branchId, item._count._all);

    for (const item of studentAdmissions) {
        if (!studentMap.has(item.branchId)) studentMap.set(item.branchId, new Set());
        studentMap.get(item.branchId)!.add(item.studentId);
    }

    for (const payment of payments) {
        const branchId = payment.admission.branchId;
        paymentMap.set(branchId, (paymentMap.get(branchId) ?? 0) + Number(payment.amount));
    }

    for (const refund of refunds) {
        const branchId = refund.payment.admission.branchId;
        refundMap.set(branchId, (refundMap.get(branchId) ?? 0) + Number(refund.amount));
    }

    const centreData = branches.map((branch) => {
        const totalReceived = paymentMap.get(branch.id) ?? 0;
        const totalRefunded = refundMap.get(branch.id) ?? 0;
        return {
            ...branch,
            totalStudents: studentMap.get(branch.id)?.size ?? 0,
            totalAdmissions: admissionMap.get(branch.id) ?? 0,
            totalReceived,
            totalRefunded,
            netCollection: totalReceived - totalRefunded,
        };
    });

    const totals = centreData.reduce(
        (result, centre) => ({
            students: result.students + centre.totalStudents,
            admissions: result.admissions + centre.totalAdmissions,
            received: result.received + centre.totalReceived,
            refunded: result.refunded + centre.totalRefunded,
            net: result.net + centre.netCollection,
        }),
        { students: 0, admissions: 0, received: 0, refunded: 0, net: 0 }
    );

    const formatCurrency = (amount: number) => `₹${amount.toLocaleString("en-IN")}`;

    return (
        <section className="min-w-0 space-y-4">
            <AdminSectionHeading
                title="Centre-wise overview"
                description="Training centre performance and collections."
                icon={Building2}
                href="/admin/branches"
                linkLabel="View centres"
            />

            <DashboardRecordsTable kind="centre" label="Centre-wise overview" emptyMessage="No training centres found." rows={centreData.map((centre) => ({ id: centre.id, name: centre.name, code: centre.code, students: centre.totalStudents, admissions: centre.totalAdmissions, received: centre.totalReceived, refunded: centre.totalRefunded, net: centre.netCollection, status: centre.status }))} />
            {centreData.length > 0 && (
                <div className="rounded-xl border bg-card p-4">
                    <h3 className="mb-3 font-semibold">All centres · totals</h3>
                    <dl className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-5">
                        {[
                            ["Student counts", totals.students],
                            ["Admissions", totals.admissions],
                            ["Fees received", formatCurrency(totals.received)],
                            ["Refunds", formatCurrency(totals.refunded)],
                            ["Net collection", formatCurrency(totals.net)],
                        ].map(([label, value]) => (
                            <div key={label} className="min-w-0">
                                <dt className="text-xs leading-relaxed text-muted-foreground">{label}</dt>
                                <dd className="mt-1 break-words font-semibold tabular-nums">{value}</dd>
                            </div>
                        ))}
                    </dl>
                </div>
            )}
        </section>
    );
}

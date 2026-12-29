import { prisma } from "@/lib/prisma";
import { Building2 } from "lucide-react";
import { AdminSectionHeading } from "./section-heading";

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

            <div className="grid min-w-0 gap-3 sm:grid-cols-2 2xl:hidden">
                {centreData.map((centre) => {
                    const metrics = [
                        { label: "Students", value: centre.totalStudents },
                        { label: "Admissions", value: centre.totalAdmissions },
                        { label: "Fees received", value: formatCurrency(centre.totalReceived) },
                        { label: "Refunds", value: formatCurrency(centre.totalRefunded) },
                        { label: "Net collection", value: formatCurrency(centre.netCollection) },
                    ];
                    return (
                        <article key={centre.id} className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm">
                            <div className="flex min-w-0 items-start justify-between gap-3">
                                <div className="min-w-0">
                                    <h3 className="break-words font-semibold text-slate-900">{centre.name}</h3>
                                    <p className="mt-1 break-all text-xs text-slate-500">{centre.code}</p>
                                </div>
                                <span className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-semibold ${centre.status === "ACTIVE" ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-700"}`}>
                                    {centre.status}
                                </span>
                            </div>
                            <dl className="mt-4 grid min-w-0 grid-cols-2 gap-x-3 gap-y-3 border-t border-slate-100 pt-3 text-sm">
                                {metrics.map((metric) => (
                                    <div key={metric.label} className="min-w-0">
                                        <dt className="text-xs text-slate-500">{metric.label}</dt>
                                        <dd className="mt-1 break-words font-semibold tabular-nums text-slate-900">{metric.value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </article>
                    );
                })}

                {centreData.length === 0 && (
                    <div className="col-span-full rounded-2xl border border-dashed border-slate-300 bg-white px-4 py-9 text-center text-sm text-slate-500">
                        <Building2 size={26} className="mx-auto mb-2 text-slate-400" />
                        No training centres found.
                    </div>
                )}

                {centreData.length > 0 && (
                    <article className="col-span-full min-w-0 rounded-2xl border border-blue-200 bg-blue-50/60 p-4">
                        <h3 className="font-semibold text-blue-950">All centres · totals</h3>
                        <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 text-sm sm:grid-cols-3">
                            {[
                                { label: "Student counts", value: totals.students },
                                { label: "Admissions", value: totals.admissions },
                                { label: "Fees received", value: formatCurrency(totals.received) },
                                { label: "Refunds", value: formatCurrency(totals.refunded) },
                                { label: "Net collection", value: formatCurrency(totals.net) },
                            ].map((metric) => (
                                <div key={metric.label} className="min-w-0">
                                    <dt className="text-xs text-slate-600">{metric.label}</dt>
                                    <dd className="mt-1 break-words font-bold tabular-nums text-slate-900">{metric.value}</dd>
                                </div>
                            ))}
                        </dl>
                    </article>
                )}
            </div>

            <div className="hidden min-w-0 max-w-full overflow-x-auto overscroll-x-contain rounded-2xl border border-slate-200 bg-white shadow-sm 2xl:block" role="region" aria-label="Centre-wise overview table" tabIndex={0}>
                <table className="w-full min-w-[1040px] text-left text-sm">
                    <thead className="bg-slate-50 text-slate-600">
                        <tr>
                            <th className="px-4 py-3.5 font-semibold">Centre</th>
                            <th className="px-4 py-3.5 font-semibold">Students</th>
                            <th className="px-4 py-3.5 font-semibold">Admissions</th>
                            <th className="px-4 py-3.5 font-semibold">Fees received</th>
                            <th className="px-4 py-3.5 font-semibold">Refunds</th>
                            <th className="px-4 py-3.5 font-semibold">Net collection</th>
                            <th className="px-4 py-3.5 font-semibold">Status</th>
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                        {centreData.map((centre) => (
                            <tr key={centre.id} className="transition-colors hover:bg-slate-50">
                                <td className="whitespace-nowrap px-4 py-3.5">
                                    <p className="font-semibold text-slate-900">{centre.name}</p>
                                    <p className="mt-0.5 text-xs text-slate-500">{centre.code}</p>
                                </td>
                                <td className="px-4 py-3.5 tabular-nums text-slate-700">{centre.totalStudents}</td>
                                <td className="px-4 py-3.5 tabular-nums text-slate-700">{centre.totalAdmissions}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-slate-700">{formatCurrency(centre.totalReceived)}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-red-700">{formatCurrency(centre.totalRefunded)}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 font-semibold tabular-nums text-slate-900">{formatCurrency(centre.netCollection)}</td>
                                <td className="px-4 py-3.5">
                                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${centre.status === "ACTIVE" ? "bg-green-100 text-green-800" : "bg-slate-100 text-slate-700"}`}>
                                        {centre.status}
                                    </span>
                                </td>
                            </tr>
                        ))}
                        {centreData.length === 0 && (
                            <tr><td colSpan={7} className="px-4 py-10 text-center text-slate-500">No training centres found.</td></tr>
                        )}
                    </tbody>
                    {centreData.length > 0 && (
                        <tfoot className="border-t border-slate-200 bg-slate-50 font-semibold text-slate-900">
                            <tr>
                                <td className="px-4 py-3.5">TOTAL</td>
                                <td className="px-4 py-3.5 tabular-nums">{totals.students}</td>
                                <td className="px-4 py-3.5 tabular-nums">{totals.admissions}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">{formatCurrency(totals.received)}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 tabular-nums text-red-700">{formatCurrency(totals.refunded)}</td>
                                <td className="whitespace-nowrap px-4 py-3.5 tabular-nums">{formatCurrency(totals.net)}</td>
                                <td className="px-4 py-3.5">—</td>
                            </tr>
                        </tfoot>
                    )}
                </table>
            </div>
        </section>
    );
}

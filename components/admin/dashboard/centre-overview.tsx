
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import { ArrowRight, Building2 } from "lucide-react";

export async function CentreOverview({organizationId}:{organizationId:string}) {
    const [branches, admissions, studentAdmissions, payments, refunds] =
        await Promise.all([
            prisma.branch.findMany({
                where:{organizationId},
                orderBy: { createdAt: "desc" },
                select: {
                    id: true,
                    name: true,
                    code: true,
                    status: true,
                },
            }),

            prisma.admission.groupBy({
                where:{branch:{organizationId}},
                by: ["branchId"],
                _count: {
                    _all: true,
                },
            }),

            prisma.admission.findMany({
                where:{branch:{organizationId}},
                distinct: ["branchId", "studentId"],
                select: {
                    branchId: true,
                    studentId: true,
                },
            }),

            prisma.payment.findMany({
                where: { status: "COMPLETED", admission:{branch:{organizationId}} },
                select: {
                    amount: true,
                    admission: {
                        select: {
                            branchId: true,
                        },
                    },
                },
            }),

            prisma.paymentRefund.findMany({
                where: { status: "COMPLETED", payment:{admission:{branch:{organizationId}}} },
                select: {
                    amount: true,
                    payment: {
                        select: {
                            admission: {
                                select: {
                                    branchId: true,
                                },
                            },
                        },
                    },
                },
            }),
        ]);

    const admissionMap = new Map<string, number>();
    const studentMap = new Map<string, Set<string>>();
    const paymentMap = new Map<string, number>();
    const refundMap = new Map<string, number>();

    for (const item of admissions) {
        admissionMap.set(item.branchId, item._count._all);
    }

    for (const item of studentAdmissions) {
        if (!studentMap.has(item.branchId)) {
            studentMap.set(item.branchId, new Set());
        }

        studentMap.get(item.branchId)!.add(item.studentId);
    }

    for (const payment of payments) {
        const branchId = payment.admission.branchId;

        paymentMap.set(
            branchId,
            (paymentMap.get(branchId) ?? 0) + Number(payment.amount)
        );
    }

    for (const refund of refunds) {
        const branchId = refund.payment.admission.branchId;

        refundMap.set(
            branchId,
            (refundMap.get(branchId) ?? 0) + Number(refund.amount)
        );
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
        {
            students: 0,
            admissions: 0,
            received: 0,
            refunded: 0,
            net: 0,
        }
    );

    const formatCurrency = (amount: number) =>
        `₹${amount.toLocaleString("en-IN")}`;

    return (
        <section className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                    <h3 className="text-lg font-semibold text-gray-900">
                        Centre-wise Overview
                    </h3>
                    <p className="text-sm text-gray-500">
                        Training centre performance and collections.
                    </p>
                </div>

                <Link
                    href="/admin/branches"
                    className="flex items-center gap-1 text-sm font-medium text-primary hover:underline"
                >
                    View Centres
                    <ArrowRight size={16} />
                </Link>
            </div>

            <div className="grid gap-3 xl:hidden">
                {centreData.map(centre=><article key={centre.id} className="hsja-card min-w-0 p-4">
                    <div className="flex flex-wrap items-start justify-between gap-2"><div className="min-w-0"><h4 className="font-semibold">{centre.name}</h4><p className="text-xs text-slate-500">{centre.code}</p></div><span className={`rounded-full px-2 py-1 text-xs ${centre.status==="ACTIVE"?"bg-green-100 text-green-800":"bg-slate-100 text-slate-700"}`}>{centre.status}</span></div>
                    <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-3 text-sm">{[["Students",centre.totalStudents],["Admissions",centre.totalAdmissions],["Fees received",formatCurrency(centre.totalReceived)],["Refunds",formatCurrency(centre.totalRefunded)],["Net collection",formatCurrency(centre.netCollection)]].map(([label,value])=><div key={label} className="min-w-0"><dt className="text-xs text-slate-500">{label}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>)}</dl>
                </article>)}
                {centreData.length===0&&<p className="hsja-card p-4 text-sm text-slate-500">No training centres found.</p>}
                {centreData.length>0&&<article className="hsja-card border-blue-200 p-4"><h4 className="font-semibold text-primary">All centres · totals</h4><dl className="mt-3 grid grid-cols-2 gap-3 text-sm">{[["Students (centre counts)",totals.students],["Admissions",totals.admissions],["Fees received",formatCurrency(totals.received)],["Refunds",formatCurrency(totals.refunded)],["Net collection",formatCurrency(totals.net)]].map(([label,value])=><div key={label}><dt className="text-xs text-slate-500">{label}</dt><dd className="font-semibold tabular-nums">{value}</dd></div>)}</dl></article>}
            </div>
            <div className="hidden overflow-x-auto rounded-xl border bg-white xl:block">
                <table className="w-full min-w-[980px] text-left text-sm">
                    <thead className="bg-gray-50 text-gray-600">
                        <tr>
                            <th className="px-5 py-4 font-medium">Centre</th>
                            <th className="px-5 py-4 font-medium">Students</th>
                            <th className="px-5 py-4 font-medium">Admissions</th>
                            <th className="px-5 py-4 font-medium">Fees Received</th>
                            <th className="px-5 py-4 font-medium">Refunds</th>
                            <th className="px-5 py-4 font-medium">Net Collection</th>
                            <th className="px-5 py-4 font-medium">Status</th>
                        </tr>
                    </thead>

                    <tbody className="divide-y">
                        {centreData.map((centre) => (
                            <tr key={centre.id} className="hover:bg-gray-50">
                                <td className="whitespace-nowrap px-5 py-4">
                                    <p className="font-medium text-gray-900">
                                        {centre.name}
                                    </p>
                                    <p className="text-xs text-gray-500">
                                        {centre.code}
                                    </p>
                                </td>

                                <td className="px-5 py-4 text-gray-700">
                                    {centre.totalStudents}
                                </td>

                                <td className="px-5 py-4 text-gray-700">
                                    {centre.totalAdmissions}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-gray-700">
                                    {formatCurrency(centre.totalReceived)}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 text-red-600">
                                    {formatCurrency(centre.totalRefunded)}
                                </td>

                                <td className="whitespace-nowrap px-5 py-4 font-semibold text-gray-900">
                                    {formatCurrency(centre.netCollection)}
                                </td>

                                <td className="px-5 py-4">
                                    <span
                                        className={`rounded-full px-3 py-1 text-xs font-medium ${
                                            centre.status === "ACTIVE"
                                                ? "bg-green-100 text-green-700"
                                                : "bg-gray-100 text-gray-700"
                                        }`}
                                    >
                                        {centre.status}
                                    </span>
                                </td>
                            </tr>
                        ))}

                        {centreData.length === 0 && (
                            <tr>
                                <td
                                    colSpan={7}
                                    className="px-5 py-10 text-center text-gray-500"
                                >
                                    <Building2
                                        size={28}
                                        className="mx-auto mb-2 text-gray-400"
                                    />
                                    No training centres found.
                                </td>
                            </tr>
                        )}
                    </tbody>

                    {centreData.length > 0 && (
                        <tfoot className="border-t bg-gray-50 font-semibold text-gray-900">
                            <tr>
                                <td className="px-5 py-4">TOTAL</td>
                                <td className="px-5 py-4">{totals.students}</td>
                                <td className="px-5 py-4">{totals.admissions}</td>
                                <td className="whitespace-nowrap px-5 py-4">
                                    {formatCurrency(totals.received)}
                                </td>
                                <td className="whitespace-nowrap px-5 py-4 text-red-600">
                                    {formatCurrency(totals.refunded)}
                                </td>
                                <td className="whitespace-nowrap px-5 py-4">
                                    {formatCurrency(totals.net)}
                                </td>
                                <td className="px-5 py-4">-</td>
                            </tr>
                        </tfoot>
                    )}
                </table>
            </div>
        </section>
    );
}

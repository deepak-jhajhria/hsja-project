
import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
    ClipboardList,
    CreditCard,
    RefreshCcw,
    PlayCircle,
    CalendarDays,
    CheckCircle,
    ArrowRight,
} from "lucide-react";

export async function ActivitySummary({organizationId}:{organizationId:string}) {
    const [
        pendingAdmissions,
        pendingPayments,
        pendingRefunds,
        runningBatches,
        upcomingBatches,
        completedAdmissions,
    ] = await Promise.all([
        prisma.admission.count({
            where: { status: "PENDING", branch:{organizationId} },
        }),

        prisma.payment.count({
            where: { status: "PENDING", admission:{branch:{organizationId}} },
        }),

        prisma.paymentRefund.count({
            where: { status: "PENDING", payment:{admission:{branch:{organizationId}}} },
        }),

        prisma.batch.count({
            where: { status: "RUNNING", branch:{organizationId} },
        }),

        prisma.batch.count({
            where: { status: "UPCOMING", branch:{organizationId} },
        }),

        prisma.admission.count({
            where: { status: "COMPLETED", branch:{organizationId} },
        }),
    ]);

    const activities = [
        {
            title: "Pending Admissions",
            value: pendingAdmissions,
            href: "/admin/admissions",
            icon: ClipboardList,
            color: "text-yellow-700 bg-yellow-50",
        },
        {
            title: "Pending Payments",
            value: pendingPayments,
            href: "/admin/payments",
            icon: CreditCard,
            color: "text-orange-700 bg-orange-50",
        },
        {
            title: "Pending Refunds",
            value: pendingRefunds,
            href: "/admin/payments",
            icon: RefreshCcw,
            color: "text-red-700 bg-red-50",
        },
        {
            title: "Running Batches",
            value: runningBatches,
            href: "/admin/batches",
            icon: PlayCircle,
            color: "text-green-700 bg-green-50",
        },
        {
            title: "Upcoming Batches",
            value: upcomingBatches,
            href: "/admin/batches",
            icon: CalendarDays,
            color: "text-emerald-700 bg-emerald-50",
        },
        {
            title: "Completed Admissions",
            value: completedAdmissions,
            href: "/admin/admissions",
            icon: CheckCircle,
            color: "text-purple-700 bg-purple-50",
        },
    ];

    return (
        <section className="space-y-4">
            <div>
                <h3 className="text-lg font-semibold text-gray-900">
                    Activity Summary
                </h3>
                <p className="text-sm text-gray-500">
                    Current operational status of HSJA.
                </p>
            </div>

            <div className="hsja-activity-grid grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {activities.map((activity) => {
                    const Icon = activity.icon;

                    return (
                        <Link
                            key={activity.title}
                            href={activity.href}
                            className="flex min-w-0 items-center justify-between gap-2 rounded-xl border bg-white p-3 sm:p-4 transition hover:border-blue-300 hover:shadow-sm"
                        >
                            <div className="flex min-w-0 items-center gap-2">
                                <div className={`shrink-0 rounded-lg p-2 ${activity.color}`}>
                                    <Icon size={22} />
                                </div>

                                <div>
                                    <p className="text-sm text-gray-500">
                                        {activity.title}
                                    </p>
                                    <p className="mt-1 text-2xl font-bold text-gray-900">
                                        {activity.value.toLocaleString("en-IN")}
                                    </p>
                                </div>
                            </div>

                            <ArrowRight
                                size={18}
                                className="shrink-0 text-gray-400"
                            />
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}

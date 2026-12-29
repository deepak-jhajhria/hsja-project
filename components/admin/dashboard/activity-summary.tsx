import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
    ClipboardList,
    CreditCard,
    RefreshCcw,
    PlayCircle,
    CalendarDays,
    CheckCircle,
} from "lucide-react";
import { AdminSectionHeading } from "./section-heading";

export async function ActivitySummary({ organizationId }: { organizationId: string }) {
    const [
        pendingAdmissions,
        pendingPayments,
        pendingRefunds,
        runningBatches,
        upcomingBatches,
        completedAdmissions,
    ] = await Promise.all([
        prisma.admission.count({ where: { status: "PENDING", branch: { organizationId } } }),
        prisma.payment.count({ where: { status: "PENDING", admission: { branch: { organizationId } } } }),
        prisma.paymentRefund.count({ where: { status: "PENDING", payment: { admission: { branch: { organizationId } } } } }),
        prisma.batch.count({ where: { status: "RUNNING", branch: { organizationId } } }),
        prisma.batch.count({ where: { status: "UPCOMING", branch: { organizationId } } }),
        prisma.admission.count({ where: { status: "COMPLETED", branch: { organizationId } } }),
    ]);

    const activities = [
        { title: "Pending admissions", value: pendingAdmissions, href: "/admin/admissions", icon: ClipboardList, tone: "amber", note: "Need review" },
        { title: "Pending payments", value: pendingPayments, href: "/admin/payments", icon: CreditCard, tone: "orange", note: "Awaiting payment" },
        { title: "Pending refunds", value: pendingRefunds, href: "/admin/payments", icon: RefreshCcw, tone: "rose", note: "Refund requests" },
        { title: "Running batches", value: runningBatches, href: "/admin/batches", icon: PlayCircle, tone: "green", note: "Currently active" },
        { title: "Upcoming batches", value: upcomingBatches, href: "/admin/batches", icon: CalendarDays, tone: "blue", note: "Scheduled next" },
        { title: "Completed admissions", value: completedAdmissions, href: "/admin/admissions", icon: CheckCircle, tone: "violet", note: "Successfully completed" },
    ];

    return (
        <section className="hsja-admin-dashboard-section">
            <AdminSectionHeading
                title="Operational pulse"
                description="A live snapshot of work moving through the organisation."
                icon={CheckCircle}
            />
            <div className="hsja-admin-activity-grid">
                {activities.map(({ title, value, href, icon: Icon, tone, note }) => (
                    <Link key={title} href={href} className="hsja-admin-activity-card">
                        <span className={`hsja-admin-activity-icon is-${tone}`}>
                            <Icon size={19} strokeWidth={1.9} />
                        </span>
                        <span className="hsja-admin-activity-copy">
                            <small>{title}</small>
                            <strong>{value.toLocaleString("en-IN")}</strong>
                            <em>{note}</em>
                        </span>
                        <span className="hsja-admin-activity-arrow" aria-hidden="true">↗</span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

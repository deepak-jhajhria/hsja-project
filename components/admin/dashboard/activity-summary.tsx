import Link from "next/link";
import { prisma } from "@/lib/prisma";
import {
    ArrowUpRight,
    ClipboardList,
    CreditCard,
    RefreshCcw,
    PlayCircle,
    CalendarDays,
    CheckCircle,
} from "lucide-react";
import { AdminSectionHeading } from "./section-heading";

const iconStyles: Record<string, string> = {
    amber: "bg-amber-50 text-amber-700",
    orange: "bg-orange-50 text-orange-700",
    rose: "bg-rose-50 text-rose-700",
    green: "bg-emerald-50 text-emerald-700",
    blue: "bg-blue-50 text-blue-700",
    violet: "bg-violet-50 text-violet-700",
};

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
        <section className="min-w-0">
            <AdminSectionHeading
                title="Operational pulse"
                description="A live snapshot of work moving through the organisation."
                icon={CheckCircle}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {activities.map(({ title, value, href, icon: Icon, tone, note }) => (
                    <Link
                        key={title}
                        href={href}
                        className="group flex min-h-[104px] min-w-0 items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-md motion-reduce:transform-none motion-reduce:transition-none sm:p-5"
                    >
                        <span className={`grid size-10 shrink-0 place-items-center rounded-xl ${iconStyles[tone]}`}>
                            <Icon size={19} strokeWidth={1.9} />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                            <small className="text-sm font-semibold text-muted-foreground">{title}</small>
                            <strong className="text-2xl font-extrabold leading-tight tabular-nums text-foreground">{value.toLocaleString("en-IN")}</strong>
                            <em className="text-xs not-italic text-muted-foreground">{note}</em>
                        </span>
                        <span className="text-muted-foreground transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-primary motion-reduce:transition-none" aria-hidden="true"><ArrowUpRight size={17} /></span>
                    </Link>
                ))}
            </div>
        </section>
    );
}

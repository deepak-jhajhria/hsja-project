import Link from "next/link";
import {
    UserPlus,
    ClipboardPlus,
    BookOpen,
    CalendarPlus,
    CreditCard,
    FileBarChart,
    ArrowUpRight,
    Zap,
} from "lucide-react";
import { AdminSectionHeading } from "./section-heading";

const actions = [
    { title: "Add Student", description: "Register a new student.", href: "/admin/students", icon: UserPlus, tone: "blue" },
    { title: "Create Admission", description: "Start a student admission.", href: "/admin/admissions", icon: ClipboardPlus, tone: "violet" },
    { title: "Create Course", description: "Add a training course.", href: "/admin/courses", icon: BookOpen, tone: "teal" },
    { title: "Create Batch", description: "Schedule a new batch.", href: "/admin/batches", icon: CalendarPlus, tone: "amber" },
    { title: "Record Payment", description: "Record a fee payment.", href: "/admin/payments", icon: CreditCard, tone: "green" },
    { title: "View Reports", description: "Review centre and finance data.", href: "/admin/reports", icon: FileBarChart, tone: "slate" },
];

const iconStyles: Record<string, string> = {
    blue: "bg-primary/10 text-primary",
    violet: "bg-violet-50 text-violet-700",
    teal: "bg-teal-50 text-teal-700",
    amber: "bg-amber-50 text-amber-700",
    green: "bg-emerald-50 text-emerald-700",
    slate: "bg-slate-100 text-slate-600",
};

export function QuickActions() {
    return (
        <section className="min-w-0" aria-labelledby="admin-quick-actions">
            <AdminSectionHeading
                title="Quick actions"
                description="Common tasks, one click away."
                icon={Zap}
            />
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
                {actions.map(({ title, description, href, icon: Icon, tone }) => (
                    <Link
                        key={href}
                        href={href}
                        className="group flex min-w-0 min-h-[88px] items-center gap-3 rounded-2xl border border-slate-200 bg-white p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 hover:border-primary/30 hover:shadow-lg motion-reduce:transform-none motion-reduce:transition-none"
                    >
                        <span className={`grid size-11 shrink-0 place-items-center rounded-xl ${iconStyles[tone]}`}>
                            <Icon size={20} strokeWidth={1.9} />
                        </span>
                        <span className="flex min-w-0 flex-1 flex-col gap-1">
                            <strong className="text-sm font-extrabold text-slate-800">{title}</strong>
                            <small className="text-xs leading-relaxed text-slate-500">{description}</small>
                        </span>
                        <ArrowUpRight size={17} className="shrink-0 text-slate-400 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-primary motion-reduce:transition-none" aria-hidden="true" />
                    </Link>
                ))}
            </div>
        </section>
    );
}

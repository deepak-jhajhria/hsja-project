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

export function QuickActions() {
    return (
        <section className="hsja-admin-dashboard-section" aria-labelledby="admin-quick-actions">
            <AdminSectionHeading
                title="Quick actions"
                description="Common tasks, one click away."
                icon={Zap}
            />
            <div className="hsja-admin-quick-actions">
                {actions.map(({ title, description, href, icon: Icon, tone }) => (
                    <Link key={href} href={href} className="hsja-admin-quick-action">
                        <span className={`hsja-admin-quick-action-icon is-${tone}`}>
                            <Icon size={20} strokeWidth={1.9} />
                        </span>
                        <span className="hsja-admin-quick-action-copy">
                            <strong>{title}</strong>
                            <small>{description}</small>
                        </span>
                        <ArrowUpRight size={17} className="hsja-admin-quick-action-arrow" aria-hidden="true" />
                    </Link>
                ))}
            </div>
        </section>
    );
}

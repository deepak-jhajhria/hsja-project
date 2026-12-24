
import Link from "next/link";
import {
    UserPlus,
    ClipboardPlus,
    BookOpen,
    CalendarPlus,
    CreditCard,
    FileBarChart,
    ArrowRight,
} from "lucide-react";

const actions = [
    {
        title: "Add Student",
        description: "Register a new student.",
        href: "/admin/students",
        icon: UserPlus,
    },
    {
        title: "Create Admission",
        description: "Create a student admission.",
        href: "/admin/admissions",
        icon: ClipboardPlus,
    },
    {
        title: "Create Course",
        description: "Add a new training course.",
        href: "/admin/courses",
        icon: BookOpen,
    },
    {
        title: "Create Batch",
        description: "Schedule a new batch.",
        href: "/admin/batches",
        icon: CalendarPlus,
    },
    {
        title: "Record Payment",
        description: "Record student fee payment.",
        href: "/admin/payments",
        icon: CreditCard,
    },
    {
        title: "View Reports",
        description: "Check collection and reports.",
        href: "/admin/reports",
        icon: FileBarChart,
    },
];

export function QuickActions() {
    return (
        <section className="space-y-4">
            <div>
                <h3 className="text-lg font-semibold text-gray-900">
                    Quick Actions
                </h3>
                <p className="text-sm text-gray-500">
                    Frequently used management shortcuts.
                </p>
            </div>

            <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-3">
                {actions.map((action) => {
                    const Icon = action.icon;

                    return (
                        <Link
                            key={action.href}
                            href={action.href}
                            className="group flex items-center justify-between rounded-xl border bg-white p-4 transition hover:border-emerald-300 hover:shadow-sm"
                        >
                            <div className="flex items-center gap-3">
                                <div className="rounded-lg bg-emerald-50 p-3 text-emerald-700">
                                    <Icon size={21} />
                                </div>

                                <div>
                                    <h4 className="font-semibold text-gray-900">
                                        {action.title}
                                    </h4>
                                    <p className="mt-1 text-xs text-gray-500">
                                        {action.description}
                                    </p>
                                </div>
                            </div>

                            <ArrowRight
                                size={18}
                                className="shrink-0 text-gray-400 transition group-hover:translate-x-1 group-hover:text-emerald-600"
                            />
                        </Link>
                    );
                })}
            </div>
        </section>
    );
}


"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { authClient } from "@/lib/auth/client";

const navigation = [
    { name: "Dashboard", href: "/student", active: true },
    { name: "My Courses", href: "/student/courses", active: true },
    { name: "My Fees", href: "/student/fees", active: true },
    { name: "Bank UPI payment", href: "/student/bank-payment", active: true },
    { name: "My Profile", href: "/student/profile", active: true },
    { name: "Notifications", href: "/student/notifications", active: true },
    { name: "Attendance", href: "/student/attendance", active: true },
    { name: "My timetable", href: "/student/timetable", active: true },
    { name: "My curriculum", href: "/student/curriculum", active: true },
    { name: "Learning & notices", href: "/student/resources", active: true },
    { name: "Assignments & progress", href: "/student/assignments", active: true },
    { name: "Quizzes & results", href: "/student/quizzes", active: true },
    { name: "Written assessments", href: "/student/written-exams", active: true },
    { name: "Student ID & certificates", href: "/student/credentials", active: true },
    { name: "Settings", href: "/student/settings", active: true },
];

export default function StudentSidebar() {
    const pathname = usePathname();
    const router = useRouter();

    async function handleLogout() {
        try {
            const { error } = await authClient.signOut();

            if (error) {
                alert(error.message || "Logout failed");
                return;
            }

            router.replace("/auth/student");
            router.refresh();
        } catch {
            alert("Unable to logout. Please try again.");
        }
    }

    return (
        <aside className="hsja-student-sidebar flex w-full shrink-0 flex-col border-r border-border bg-primary text-white md:sticky md:top-0 md:h-screen md:w-64 md:overflow-y-auto print:hidden">
            <div className="hsja-student-brand border-b p-6">
                <h2 className="text-xl font-bold">HSJA</h2>
                <p className="mt-1 text-sm text-white/75">
                    Student Portal
                </p>
            </div>

            <nav aria-label="Student portal navigation" className="hsja-student-nav grid grid-cols-1 gap-1 min-[375px]:grid-cols-2 p-3 md:flex-1 md:grid-cols-1">
                {navigation.map((item) => (
                    <div key={item.name}>
                        {item.active ? (
                            <Link
                                href={item.href}
                                className={`hsja-student-link block rounded-lg px-4 py-3 text-sm font-medium ${pathname === item.href
                                    ? "bg-secondary text-primary"
                                    : "text-white hover:bg-white/15"
                                    }`}
                            >
                                {item.name}
                            </Link>
                        ) : (
                            <div className="flex items-center justify-between rounded-lg px-4 py-3 text-sm text-gray-400">
                                <span>{item.name}</span>
                                <span className="text-xs">Coming Soon</span>
                            </div>
                        )}
                    </div>
                ))}
            </nav>

            <div className="hsja-student-logout border-t p-4">
                <button
                    onClick={handleLogout}
                    className="w-full rounded-lg px-4 py-3 text-left text-sm font-medium text-white hover:bg-white/15"
                >
                    Logout
                </button>
            </div>
        </aside>
    );
}

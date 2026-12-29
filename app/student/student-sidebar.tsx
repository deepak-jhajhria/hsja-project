"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import {
    BookOpen, CalendarDays, ClipboardCheck, ClipboardList, CreditCard,
    FileBadge, GraduationCap, LayoutDashboard, LogOut, Menu, Settings,
    UserRound, Wallet, X,
} from "lucide-react";
import { authClient } from "@/lib/auth/client";

const navigation = [
    { name: "Dashboard", href: "/student", icon: LayoutDashboard },
    { name: "My Courses", href: "/student/courses", icon: BookOpen },
    { name: "My Fees", href: "/student/fees", icon: Wallet },
    { name: "Bank UPI payment", href: "/student/bank-payment", icon: CreditCard },
    { name: "My Profile", href: "/student/profile", icon: UserRound },
    { name: "Notifications", href: "/student/notifications", icon: ClipboardList },
    { name: "Attendance", href: "/student/attendance", icon: ClipboardCheck },
    { name: "My timetable", href: "/student/timetable", icon: CalendarDays },
    { name: "My curriculum", href: "/student/curriculum", icon: GraduationCap },
    { name: "Learning & notices", href: "/student/resources", icon: BookOpen },
    { name: "Assignments & progress", href: "/student/assignments", icon: ClipboardCheck },
    { name: "Quizzes & results", href: "/student/quizzes", icon: ClipboardList },
    { name: "Written assessments", href: "/student/written-exams", icon: FileBadge },
    { name: "Student ID & certificates", href: "/student/credentials", icon: FileBadge },
    { name: "Settings", href: "/student/settings", icon: Settings },
];

export default function StudentSidebar() {
    const pathname = usePathname();
    const router = useRouter();
    const [mobileOpen, setMobileOpen] = useState(false);
    const menuButtonRef = useRef<HTMLButtonElement>(null);
    useEffect(() => {
        if (!mobileOpen) return;
        function onKeyDown(event: KeyboardEvent) {
            if (event.key !== "Escape") return;
            setMobileOpen(false);
            window.requestAnimationFrame(() => menuButtonRef.current?.focus());
        }
        window.addEventListener("keydown", onKeyDown);
        return () => window.removeEventListener("keydown", onKeyDown);
    }, [mobileOpen]);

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
        <>
            <button
                ref={menuButtonRef}
                type="button"
                className="hsja-student-mobile-trigger print:hidden"
                aria-label="Open student navigation"
                aria-controls="student-navigation"
                aria-expanded={mobileOpen}
                hidden={mobileOpen}
                onClick={() => setMobileOpen(true)}
            >
                <Menu size={20} />
            </button>
            {mobileOpen ? (
                <button
                    type="button"
                    className="hsja-student-backdrop print:hidden"
                    aria-label="Close student navigation"
                    onClick={() => setMobileOpen(false)}
                />
            ) : null}
            <aside className={`hsja-student-sidebar print:hidden ${mobileOpen ? "is-open" : ""}`}>
                <div className="hsja-student-brand">
                    <div className="hsja-student-brand-copy">
                        <span className="hsja-student-brand-mark"><GraduationCap size={22} /></span>
                        <span>
                            <strong>HSJA</strong>
                            <small>Student Portal</small>
                        </span>
                    </div>
                    <button
                        type="button"
                        className="hsja-student-close"
                        aria-label="Close student navigation"
                        onClick={() => setMobileOpen(false)}
                    >
                        <X size={19} />
                    </button>
                </div>

                <div className="hsja-student-nav-label">MY LEARNING</div>
                <nav id="student-navigation" aria-label="Student portal navigation" className="hsja-student-nav">
                    {navigation.map(({ name, href, icon: Icon }) => {
                        const active = pathname === href || (href !== "/student" && pathname.startsWith(`${href}/`));
                        return (
                            <Link
                                key={href}
                                href={href}
                                aria-current={active ? "page" : undefined}
                                onClick={() => setMobileOpen(false)}
                                className={`hsja-student-link ${active ? "is-active" : ""}`}
                            >
                                <Icon size={18} aria-hidden="true" />
                                <span>{name}</span>
                            </Link>
                        );
                    })}
                </nav>

                <div className="hsja-student-logout">
                    <button onClick={handleLogout} type="button">
                        <LogOut size={17} aria-hidden="true" />
                        <span>Logout</span>
                    </button>
                </div>
            </aside>
        </>
    );
}

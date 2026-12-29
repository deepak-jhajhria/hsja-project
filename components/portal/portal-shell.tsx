"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  BookOpen,
  CalendarDays,
  ClipboardList,
  FileCheck2,
  GraduationCap,
  LayoutDashboard,
  ListTodo,
  Menu,
  MessageSquareText,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { LogoutButton } from "@/components/auth/logout-button";
import type { PortalRole } from "@/lib/auth/branch-access";

const navigation = {
  BRANCH_ADMIN: [
    { label: "Dashboard", href: "/branch", icon: LayoutDashboard },
    { label: "Admissions", href: "/branch/admissions", icon: ClipboardList },
    { label: "Register student", href: "/branch/register-student", icon: UserPlus },
    { label: "Batches", href: "/branch/batches", icon: GraduationCap },
    { label: "Operations", href: "/branch/operations", icon: Users },
    { label: "Timetable", href: "/branch/timetable", icon: CalendarDays },
  ],
  TEACHER: [
    { label: "Dashboard", href: "/teacher", icon: LayoutDashboard },
    { label: "Learning & submissions", href: "/teacher/learning", icon: BookOpen },
    { label: "Curriculum", href: "/teacher/curriculum", icon: GraduationCap },
    { label: "Timetable", href: "/teacher/timetable", icon: CalendarDays },
    { label: "Quizzes & results", href: "/teacher/quizzes", icon: ClipboardList },
    { label: "Written assessments", href: "/teacher/written-exams", icon: FileCheck2 },
  ],
  STAFF: [
    { label: "Dashboard", href: "/staff", icon: LayoutDashboard },
    { label: "Enquiries", href: "/staff/enquiries", icon: MessageSquareText },
    { label: "Tasks", href: "/staff/tasks", icon: ListTodo },
  ],
} satisfies Record<PortalRole, { label: string; href: string; icon: typeof LayoutDashboard }[]>;

const roleLabels: Record<PortalRole, string> = {
  BRANCH_ADMIN: "Branch workspace",
  TEACHER: "Teacher workspace",
  STAFF: "Staff workspace",
};

const loginPaths: Record<PortalRole, string> = {
  BRANCH_ADMIN: "/auth/branch",
  TEACHER: "/auth/teacher",
  STAFF: "/auth/staff",
};

export function PortalShell({
  children,
  role,
}: {
  children: ReactNode;
  role: PortalRole;
}) {
  const pathname = usePathname() || "/";
  const [mobileOpen, setMobileOpen] = useState(false);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!mobileOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setMobileOpen(false);
      menuButtonRef.current?.focus();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [mobileOpen]);
  const links = navigation[role];
  const rootPath = `/${role.toLowerCase().replace("_admin", "")}`;
  const activeLink = links.find((item) => pathname === item.href || (item.href !== rootPath && pathname.startsWith(`${item.href}/`)));

  return (
    <div className="hsja-workspace-shell">
      <Link href="#workspace-main" className="fixed left-2.5 top-2.5 z-[200] -translate-y-[160%] rounded-lg bg-slate-900 px-3.5 py-2.5 text-sm font-bold text-white shadow-xl focus:translate-y-0">Skip to main content</Link>
      <aside className={`hsja-workspace-sidebar ${mobileOpen ? "is-open" : ""}`}>
        <Link href="/" className="hsja-workspace-brand" onClick={() => setMobileOpen(false)}>
          <span className="hsja-workspace-brand-mark"><GraduationCap size={22} /></span>
          <span><strong>HSJA</strong><small>{roleLabels[role]}</small></span>
        </Link>
        <div className="hsja-workspace-nav-label">WORKSPACE</div>
        <nav id="workspace-navigation" aria-label={`${roleLabels[role]} navigation`} className="hsja-workspace-nav">
          {links.map(({ label, href, icon: Icon }) => {
            const active = pathname === href || (href !== `/${role.toLowerCase().replace("_admin", "")}` && pathname.startsWith(`${href}/`));
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                onClick={() => setMobileOpen(false)}
                className={`hsja-workspace-link ${active ? "is-active" : ""}`}
              >
                <Icon size={18} aria-hidden="true" />
                <span>{label}</span>
              </Link>
            );
          })}
        </nav>
        <div className="hsja-workspace-sidebar-footer">
          <Link href="/" className="hsja-workspace-public-link">Visit public website</Link>
          <LogoutButton loginPath={loginPaths[role]} />
        </div>
      </aside>

      {mobileOpen ? (
        <button
          type="button"
          className="hsja-workspace-backdrop"
          aria-label="Close navigation"
          onClick={() => setMobileOpen(false)}
        />
      ) : null}

      <div className="hsja-workspace-main">
        <header className="hsja-workspace-topbar">
          <button
            ref={menuButtonRef}
            type="button"
            className="hsja-workspace-menu-button"
            aria-label={mobileOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={mobileOpen}
            aria-controls="workspace-navigation"
            onClick={() => setMobileOpen((open) => !open)}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
          <div className="hsja-workspace-topbar-title">
            <span>{activeLink?.label ?? roleLabels[role]}</span>
            <small>{roleLabels[role]} · Hindwan Seva Jyoti Association</small>
          </div>
          <div className="hsja-workspace-topbar-actions">
            <span className="hsja-workspace-status"><i /> Secure workspace</span>
          </div>
        </header>
        <main id="workspace-main" tabIndex={-1} className="hsja-workspace-content hsja-portal">{children}</main>
      </div>
    </div>
  );
}

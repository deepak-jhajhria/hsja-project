"use client";

import { usePathname } from "next/navigation";
import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import type { AdminGroup } from "@/lib/admin-navigation";
import { AdminSidebar } from "./sidebar";
import { AdminHeader } from "./header";

export function AdminShell({
  children,
  groups,
  userName,
  roleLabel,
}: {
  children: ReactNode;
  groups: AdminGroup[];
  userName: string;
  roleLabel: string;
}) {
  const pathname = usePathname() || "/admin";

  return (
    <div className="hsja-admin-shell">
      <Link
        href="#admin-main"
        className="fixed left-2.5 top-2.5 z-[200] -translate-y-[160%] rounded-lg bg-slate-900 px-3.5 py-2.5 text-sm font-bold text-white shadow-xl focus:translate-y-0"
      >
        Skip to main content
      </Link>
      <aside className="hsja-admin-sidebar !hidden !flex-col print:hidden lg:!flex">
        <Link href="/admin" className="hsja-admin-brand">
          <span><ShieldCheck size={23} /></span>
          <div>
            <strong>HSJA</strong>
            <small>Management workspace</small>
          </div>
        </Link>
        <AdminSidebar key={pathname} groups={groups} pathname={pathname} />
        <div className="mx-3.5 mb-4 flex items-center gap-2.5 rounded-xl border border-slate-200 bg-slate-50 p-3">
          <span className="grid size-8 shrink-0 place-items-center rounded-lg bg-blue-100 text-blue-700">
            <ShieldCheck size={16} />
          </span>
          <div>
            <strong className="block text-xs font-extrabold text-slate-700">Protected workspace</strong>
            <small className="mt-0.5 block text-[.68rem] leading-snug text-slate-500">Access follows your assigned role.</small>
          </div>
        </div>
      </aside>
      <div className="hsja-admin-main">
        <AdminHeader key={pathname} groups={groups} pathname={pathname} userName={userName} roleLabel={roleLabel} />
        <main className="hsja-portal hsja-admin-content" id="admin-main" tabIndex={-1}>
          {children}
        </main>
      </div>
    </div>
  );
}

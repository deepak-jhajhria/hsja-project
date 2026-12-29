"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronDown, ChevronRight, ShieldCheck } from "lucide-react";
import { activeAdminLink, type AdminGroup } from "@/lib/admin-navigation";
import { NavIcon } from "./nav-icon";

export function AdminSidebar({
  groups,
  pathname,
  onNavigate,
  instance = "desktop",
}: {
  groups: AdminGroup[];
  pathname: string;
  onNavigate?: () => void;
  instance?: string;
}) {
  const active = activeAdminLink(pathname, groups);
  const [open, setOpen] = useState<string | null>(active?.group.id ?? null);

  return (
    <nav aria-label="Admin modules" className="hsja-admin-nav flex-1">
      <p className="mb-1.5 px-2 text-[.65rem] font-extrabold tracking-[.14em] text-slate-400">WORKSPACE MODULES</p>
      {groups.map((group) => {
        const selected = active?.group.id === group.id;
        const expanded = open === group.id;
        const id = `admin-nav-${instance}-${group.id}`;

        if (group.direct) {
          const item = group.links[0];
          return (
            <Link key={group.id} href={item.href} onClick={onNavigate}
              aria-current={selected ? "page" : undefined}
              className={`hsja-admin-group ${selected ? "is-active" : ""}`}>
              <NavIcon name={group.icon} />
              <span>Dashboard</span>
            </Link>
          );
        }

        return (
          <section key={group.id} className="min-w-0">
            <button type="button" className={`hsja-admin-group ${selected ? "is-active" : ""}`}
              aria-expanded={expanded} aria-controls={id}
              onClick={() => setOpen(expanded ? null : group.id)}>
              <NavIcon name={group.icon} />
              <span>{group.label}</span>
              {expanded ? <ChevronDown size={16} aria-hidden="true" /> : <ChevronRight size={16} aria-hidden="true" />}
            </button>
            <div id={id} hidden={!expanded} className="hsja-admin-submenu">
              {group.links.map((item) => {
                const current = active?.item.href === item.href;
                return (
                  <Link key={item.href} href={item.href} onClick={onNavigate}
                    aria-current={current ? "page" : undefined}
                    className={`hsja-admin-link ${current ? "is-active" : ""}`}>
                    <NavIcon name={item.icon} size={17} />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </section>
        );
      })}
      <div className="mx-3 mb-4 mt-2 flex items-center gap-2 border-t border-slate-100 px-1 pt-3 text-[.7rem] font-semibold text-slate-500">
        <ShieldCheck size={15} aria-hidden="true" />
        <span>Role-based access enabled</span>
      </div>
    </nav>
  );
}

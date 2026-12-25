"use client";
import {usePathname} from "next/navigation";
import Link from "next/link";
import {ShieldCheck} from "lucide-react";
import type {ReactNode} from "react";
import type {AdminGroup} from "@/lib/admin-navigation";
import {AdminSidebar} from "./sidebar";
import {AdminHeader} from "./header";

export function AdminShell({children,groups,userName,roleLabel}:{children:ReactNode;groups:AdminGroup[];userName:string;roleLabel:string}){
 const pathname=usePathname()||"/admin";
 return <div className="hsja-admin-shell">
  <aside className="hsja-admin-sidebar print:hidden"><Link href="/admin" className="hsja-admin-brand"><span><ShieldCheck size={24}/></span><div><strong>HSJA</strong><small>{roleLabel}</small></div></Link><AdminSidebar key={pathname} groups={groups} pathname={pathname}/></aside>
  <div className="hsja-admin-main"><AdminHeader key={pathname} groups={groups} pathname={pathname} userName={userName} roleLabel={roleLabel}/><main className="hsja-portal hsja-admin-content" id="admin-main">{children}</main></div>
 </div>;
}

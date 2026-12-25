"use client";
import {useState} from "react";
import Link from "next/link";
import {useRouter} from "next/navigation";
import {Bell,Menu,Search,Settings,UserRound,X} from "lucide-react";
import {LogoutButton} from "@/components/auth/logout-button";
import {activeAdminLink,searchAdminLinks,type AdminGroup} from "@/lib/admin-navigation";
import {NavIcon} from "./nav-icon";
import {AdminSidebar} from "./sidebar";

export function AdminHeader({userName,roleLabel,groups,pathname}:{userName:string;roleLabel:string;groups:AdminGroup[];pathname:string}){
 const active=activeAdminLink(pathname,groups);
 const [mobileOpen,setMobileOpen]=useState(false);
 const [query,setQuery]=useState("");
 const [searchOpen,setSearchOpen]=useState(false);
 const router=useRouter();
 const results=searchAdminLinks(query,groups);
 const close=()=>{setQuery("");setSearchOpen(false);setMobileOpen(false);};
 const permitted=(href:string)=>groups.some(g=>g.links.some(l=>l.href===href));
 return <header className="hsja-admin-header print:hidden" onKeyDown={e=>{if(e.key==="Escape"){setMobileOpen(false);setSearchOpen(false);}}}>
  <div className="hsja-admin-topbar">
   <button type="button" className="hsja-admin-icon-button lg:hidden" aria-label={mobileOpen?"Close admin menu":"Open admin menu"} aria-controls="admin-mobile-menu" aria-expanded={mobileOpen} onClick={()=>{setMobileOpen(!mobileOpen);setSearchOpen(false);}}>{mobileOpen?<X size={22}/>:<Menu size={22}/>}</button>
   <div className="hsja-admin-title"><p>{active?.group.label??"Workspace"}</p>{active&&!active.group.direct&&<span>{active.item.label}</span>}</div>
   <div className="hsja-admin-search" onBlur={e=>{if(!e.currentTarget.contains(e.relatedTarget))setSearchOpen(false);}}>
    <form role="search" onSubmit={e=>{e.preventDefault();if(results[0]){router.push(results[0].item.href);close();}}} className="hsja-admin-search-field"><Search size={18} aria-hidden="true"/><input type="search" aria-label="Search authorised admin modules" placeholder="Search modules..." value={query} onFocus={()=>setSearchOpen(true)} onChange={e=>{setQuery(e.target.value);setSearchOpen(true);setMobileOpen(false);}} autoComplete="off" aria-controls="admin-search-results"/><button type="button" aria-label="Clear search" hidden={!query} onClick={()=>{setQuery("");setSearchOpen(false);}}><X size={16}/></button></form>
    <div id="admin-search-results" hidden={!searchOpen||!query.trim()} className="hsja-admin-search-results"><p role="status" className="px-3 py-2 text-xs text-slate-500">{results.length?`${results.length} matching modules` : "No authorised modules match."}</p>{results.map(({group,item})=><Link key={item.href} href={item.href} onClick={close}><NavIcon name={item.icon}/><span>{item.label}<small>{group.label}</small></span></Link>)}</div>
   </div>
   <div className="hsja-admin-tools">
    {permitted("/admin/organisation")&&<Link href="/admin/organisation" aria-label="Organisation settings" className="hsja-admin-icon-button hidden sm:inline-flex"><Settings size={20}/></Link>}
    {permitted("/admin/notifications")&&<Link href="/admin/notifications" aria-label="Notifications" className="hsja-admin-icon-button hidden sm:inline-flex"><Bell size={20}/></Link>}
    <details className="hsja-admin-profile"><summary aria-label="Account menu" className="hsja-admin-avatar"><UserRound size={20}/></summary><div className="hsja-admin-profile-menu"><strong>{userName}</strong><p className="text-xs text-slate-500">{roleLabel}</p>{permitted("/admin/account/email")&&<Link href="/admin/account/email" className="text-sm font-medium text-primary">Account settings</Link>}<LogoutButton loginPath="/auth/admin"/></div></details>
   </div>
  </div>
  <div id="admin-mobile-menu" hidden={!mobileOpen} className="hsja-admin-mobile-menu lg:hidden"><AdminSidebar key={pathname} groups={groups} pathname={pathname} onNavigate={close} instance="mobile"/></div>
 </header>;
}

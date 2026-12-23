"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { ChevronDown, Menu, X, BookOpen, LogIn } from "lucide-react";
import { siteConfig } from "@/src/config/site.config";

export function WebsiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  return <header className="sticky top-0 z-50 border-b border-[#E4E8E5] bg-white/95 text-[#123D32] shadow-[0_2px_12px_rgba(18,61,50,.04)] backdrop-blur-xl">
    <div className="hsja-container flex min-h-[78px] items-center justify-between gap-4">
      <Link href="/" className="flex min-w-0 items-center gap-3" aria-label="HSJA home">
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-[#123D32] text-[#D8A63B]"><BookOpen size={24}/></span>
        <span className="min-w-0"><span className="block text-[23px] font-extrabold leading-none tracking-[-.05em]">HSJA</span><span className="mt-1 block max-w-[220px] text-[10px] font-bold leading-tight tracking-[.035em] text-[#52645B] sm:max-w-none sm:text-[11px]">HINDWAN SEWA JYOTI ASSOCIATION</span></span>
      </Link>
      <nav aria-label="Main navigation" className="hidden items-center gap-1 xl:flex">{siteConfig.navigation.map(item => { const active = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`); return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`relative flex min-h-11 items-center rounded-lg px-2.5 text-[13px] font-semibold transition hover:bg-[#E8F0EC] hover:text-[#123D32] ${active ? "bg-[#E8F0EC] text-[#123D32] after:absolute after:inset-x-2.5 after:bottom-0 after:h-[2px] after:bg-[#D8A63B]" : "text-[#34443D]"}`}>{item.label}</Link>; })}</nav>
      <div className="relative hidden xl:block"><button type="button" onClick={() => setPortalOpen(v => !v)} aria-expanded={portalOpen} className="hsja-button hsja-button-primary"><LogIn size={16}/> Portal <ChevronDown size={15}/></button>{portalOpen && <div className="absolute right-0 mt-2 w-52 rounded-xl border border-[#E4E8E5] bg-white p-2 shadow-xl"><Link href="/auth/sign-in" onClick={() => { setOpen(false); setPortalOpen(false); }} className="block rounded-lg px-3 py-3 text-sm font-semibold hover:bg-[#E8F0EC]">Sign in to portal</Link><Link href="/auth/sign-up" onClick={() => { setOpen(false); setPortalOpen(false); }} className="block rounded-lg px-3 py-3 text-sm font-semibold hover:bg-[#E8F0EC]">Student registration</Link></div>}</div>
      <button type="button" onClick={() => setOpen(v => !v)} aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="hsja-mobile-navigation" className="grid size-11 shrink-0 place-items-center rounded-lg border border-[#E4E8E5] text-[#123D32] xl:hidden">{open ? <X/> : <Menu/>}</button>
    </div>
    {open && <nav id="hsja-mobile-navigation" aria-label="Mobile navigation" className="border-t border-[#E4E8E5] bg-white px-4 py-3 shadow-lg xl:hidden"><div className="hsja-container flex flex-col">{siteConfig.navigation.map(item => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-semibold text-[#263238] hover:bg-[#E8F0EC]">{item.label}</Link>)}<div className="mt-2 grid grid-cols-2 gap-2"><Link href="/auth/sign-in" onClick={() => { setOpen(false); setPortalOpen(false); }} className="hsja-button hsja-button-primary"><LogIn size={15}/> Portal Login</Link><Link href="/admission" onClick={() => setOpen(false)} className="hsja-button hsja-button-gold">Enquiry</Link></div></div></nav>}
  </header>;
}

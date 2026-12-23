"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, Menu, X, Landmark, LogIn } from "lucide-react";

const navigation = [
  { name: "Home", href: "/" },
  { name: "About HSJA", href: "/about" },
  { name: "Our Work", href: "/our-work" },
  { name: "Computer Training", href: "/computer-training" },
  { name: "News & Activities", href: "/news" },
  { name: "Transparency", href: "/transparency" },
  { name: "Contact", href: "/contact" },
];

export function WebsiteHeader() {
  const [open, setOpen] = useState(false);
  const [loginOpen, setLoginOpen] = useState(false);
  return <header className="sticky top-0 z-50 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur">
    <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-8">
      <Link href="/" className="flex min-w-0 items-center gap-3" onClick={() => setOpen(false)}>
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#10294d] text-amber-300"><Landmark size={24}/></span>
        <span className="min-w-0"><span className="block text-lg font-extrabold tracking-wide text-[#10294d]">HSJA</span><span className="block max-w-[210px] truncate text-[9px] font-bold tracking-[.09em] text-slate-500 sm:max-w-none sm:text-[10px]">HINDWAN SEWA JYOTI ASSOCIATION</span></span>
      </Link>
      <nav className="hidden items-center gap-4 xl:flex">{navigation.map(item=><Link key={item.href} href={item.href} className="whitespace-nowrap text-[13px] font-semibold text-slate-700 transition hover:text-amber-700">{item.name}</Link>)}</nav>
      <div className="relative hidden lg:block"><button type="button" onClick={()=>setLoginOpen(!loginOpen)} aria-expanded={loginOpen} className="inline-flex items-center gap-2 rounded-xl bg-[#10294d] px-4 py-2.5 text-sm font-bold text-white hover:bg-blue-900"><LogIn size={16}/> Portal <ChevronDown size={15}/></button>{loginOpen&&<div className="absolute right-0 mt-2 w-48 rounded-xl border bg-white p-2 shadow-xl"><Link href="/auth/sign-in" onClick={()=>setLoginOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-blue-50">Sign in to portal</Link><Link href="/auth/sign-up" onClick={()=>setLoginOpen(false)} className="block rounded-lg px-3 py-2.5 text-sm font-semibold text-slate-700 hover:bg-blue-50">Student registration</Link></div>}</div>
      <button type="button" onClick={()=>setOpen(!open)} aria-label={open?"Close menu":"Open menu"} aria-expanded={open} className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-800 xl:hidden">{open?<X/>:<Menu/>}</button>
    </div>
    {open&&<nav className="border-t border-slate-200 bg-white px-4 py-3 shadow-lg xl:hidden"><div className="mx-auto flex max-w-7xl flex-col">{navigation.map(item=><Link key={item.href} href={item.href} onClick={()=>setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-semibold text-slate-700 hover:bg-blue-50 hover:text-blue-900">{item.name}</Link>)}<div className="mt-2 grid grid-cols-2 gap-2"><Link href="/auth/sign-in" onClick={()=>setOpen(false)} className="rounded-lg bg-[#10294d] px-3 py-3 text-center text-sm font-bold text-white">Portal Login</Link><Link href="/admission" onClick={()=>setOpen(false)} className="rounded-lg bg-amber-400 px-3 py-3 text-center text-sm font-bold text-slate-950">Admission Enquiry</Link></div></div></nav>}
  </header>;
}

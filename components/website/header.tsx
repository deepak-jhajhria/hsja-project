"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ChevronDown, Menu, X, HeartHandshake, LogIn } from "lucide-react";
import { portalRoutes } from "@/lib/auth/portal-routes";
import {hindiPathForEnglishPath,isHindiPage} from "@/lib/hindi-pages";
import { siteConfig } from "@/src/config/site.config";

const subscribeToHydration = () => () => {};
const getHydratedSnapshot = () => true;
const getServerHydrationSnapshot = () => false;

const hindiNavigationLabels: Record<string, string> = {
  "/": "मुख्य पृष्ठ",
  "/about": "संस्था का परिचय",
  "/our-work": "हमारे कार्य",
  "/career": "भर्ती",
  "/education": "शिक्षा",
  "/join": "HSJA से जुड़ें",
  "/news": "समाचार",
  "/contact": "संपर्क",
};

export function WebsiteHeader({navigation=siteConfig.navigation,logoUrl=null}:{navigation?:ReadonlyArray<{label:string;href:string}>;logoUrl?:string|null}) {
  const pathname = usePathname();
  const inHindi=pathname==="/hi"||pathname.startsWith("/hi/");
  const slug=inHindi?pathname.slice(4):pathname.slice(1);
  const counterpart=inHindi?(isHindiPage(slug)?`/${slug}`:"/"):(isHindiPage(slug)?`/hi/${slug}`:"/hi");
  const languageLabel=inHindi?"English":pathname==="/"||isHindiPage(slug)?"हिंदी":"हिंदी परिचय";
  const displayNavigation = inHindi ? navigation.map((item) => ({ ...item, href: hindiPathForEnglishPath(item.href) ?? item.href, label: hindiNavigationLabels[item.href] ?? item.label })) : navigation;
  const [open, setOpen] = useState(false);
  const [portalOpen, setPortalOpen] = useState(false);
  const hydrated = useSyncExternalStore(subscribeToHydration, getHydratedSnapshot, getServerHydrationSnapshot);
  const menuButtonRef = useRef<HTMLButtonElement>(null);
  const portalButtonRef = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (!open && !portalOpen) return;
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      if (open) menuButtonRef.current?.focus();
      else portalButtonRef.current?.focus();
      setOpen(false);
      setPortalOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, portalOpen]);
  return <header className="hsja-site-header sticky top-0 z-50 border-b border-border bg-white/95 text-primary shadow-[0_2px_12px_rgba(18,61,50,.04)] backdrop-blur-xl">
    <div className="hsja-container flex min-h-[78px] items-center justify-between gap-2 sm:gap-3">
      <Link href="/" className="flex min-w-0 items-center gap-3" aria-label={inHindi ? "HSJA मुख्य पृष्ठ" : "HSJA home"}>
        <span className="grid size-11 shrink-0 place-items-center rounded-xl bg-primary text-accent">{logoUrl?<Image unoptimized src={logoUrl} width={44} height={44} alt="" className="rounded-lg object-contain bg-white"/>:<HeartHandshake size={24}/>}</span>
        <span className="min-w-0"><span className="block text-[23px] font-extrabold leading-none tracking-[-.05em]">HSJA</span><span className="mt-1 hidden max-w-[220px] text-[10px] font-bold leading-tight tracking-[.035em] text-[#52645B] sm:block sm:max-w-none sm:text-[11px]">HSJA HINDWAN SEVA JYOTI ASSOCIATION</span></span>
      </Link>
      <nav aria-label={inHindi ? "मुख्य नेविगेशन" : "Main navigation"} className="hidden min-w-0 items-center gap-0.5 overflow-x-auto xl:flex">{displayNavigation.map(item => { const active = item.href === "/" ? pathname === "/" : pathname === item.href || pathname.startsWith(`${item.href}/`); return <Link key={item.href} href={item.href} aria-current={active ? "page" : undefined} className={`relative flex min-h-11 shrink-0 items-center rounded-lg px-1.5 text-xs font-semibold transition hover:bg-secondary hover:text-primary ${active ? "bg-secondary text-primary after:absolute after:inset-x-2.5 after:bottom-0 after:h-[2px] after:bg-accent" : "text-[#34443D]"}`}>{item.label}</Link>; })}</nav>
      <Link href={counterpart} lang={inHindi?"en":"hi"} hrefLang={inHindi?"en":"hi"} onClick={()=>{setOpen(false);setPortalOpen(false);}} className="shrink-0 rounded-lg border border-border px-2 py-2 text-xs font-bold sm:px-3 sm:text-sm">{languageLabel}</Link>
      <Link href="/donate" onClick={()=>{setOpen(false);setPortalOpen(false);}} className="inline-flex shrink-0 items-center rounded-lg bg-amber-500 px-2.5 py-2 text-xs font-extrabold text-[#173d31] shadow-sm transition hover:bg-amber-400 sm:px-3">{inHindi?"दान करें":"Donate"}</Link>
      <div className="relative hidden xl:block"><button ref={portalButtonRef} type="button" onClick={() => setPortalOpen(v => !v)} aria-controls="hsja-portal-navigation" aria-expanded={portalOpen} className="hsja-button hsja-button-primary"><LogIn size={16}/> {inHindi ? "पोर्टल" : "Portal"} <ChevronDown size={15}/></button><div id="hsja-portal-navigation" hidden={!portalOpen} className="absolute right-0 mt-2 w-52 rounded-xl border border-border bg-white p-2 shadow-xl">{portalRoutes.map(p=><Link key={p.role} href={p.login} onClick={()=>{setOpen(false);setPortalOpen(false);}} className="block rounded-lg px-3 py-3 text-sm font-semibold hover:bg-secondary">{inHindi ? `${p.label} लॉगिन` : `${p.label} login`}</Link>)}<Link href="/auth/sign-up" onClick={() => { setOpen(false); setPortalOpen(false); }} className="block rounded-lg px-3 py-3 text-sm font-semibold hover:bg-secondary">{inHindi ? "विद्यार्थी खाता सक्रिय करें" : "Activate student account"}</Link></div></div>
      <button ref={menuButtonRef} type="button" onClick={() => { setPortalOpen(false); setOpen(current => !current); }} aria-label={open ? (inHindi ? "मेन्यू बंद करें" : "Close menu") : (inHindi ? "मेन्यू खोलें" : "Open menu")} aria-expanded={open} aria-controls="hsja-mobile-navigation" data-hydrated={hydrated ? "true" : undefined} className="grid size-11 shrink-0 place-items-center rounded-lg border border-border text-primary xl:hidden">{open ? <X/> : <Menu/>}</button>
    </div>
    {open ? <nav id="hsja-mobile-navigation" aria-label={inHindi ? "मोबाइल नेविगेशन" : "Mobile navigation"} className="max-h-[75vh] overflow-y-auto border-t border-border bg-white px-4 py-3 shadow-lg xl:hidden"><div className="hsja-container flex flex-col"><Link href="/donate" onClick={()=>setOpen(false)} className="my-2 rounded-lg bg-amber-500 px-3 py-3 text-center text-sm font-bold text-[#173d31]">{inHindi?"दान करें":"Donate to HSJA"}</Link>{displayNavigation.map(item => <Link key={item.href} href={item.href} aria-current={pathname === item.href ? "page" : undefined} onClick={() => setOpen(false)} className="rounded-lg px-3 py-3 text-sm font-semibold text-foreground hover:bg-secondary">{item.label}</Link>)}<div className="mt-2 grid grid-cols-2 gap-2">{portalRoutes.map(p=><Link key={p.role} href={p.login} onClick={()=>setOpen(false)} className="rounded-lg border p-3 text-sm font-semibold">{inHindi ? `${p.label} लॉगिन` : `${p.label} login`}</Link>)}<Link href="/auth/sign-in" onClick={() => { setOpen(false); setPortalOpen(false); }} className="hsja-button hsja-button-primary"><LogIn size={15}/> {inHindi ? "पोर्टल लॉगिन" : "Portal Login"}</Link><Link href="/admission" onClick={() => setOpen(false)} className="hsja-button hsja-button-gold">{inHindi ? "पूछताछ" : "Enquiry"}</Link></div></div></nav> : null}
  </header>;
}

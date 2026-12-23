import Link from "next/link";
import { ArrowUpRight, BookOpen, MapPin, Mail, Phone } from "lucide-react";
import { siteConfig } from "@/src/config/site.config";

const groups = [
  { title: "Organisation", links: [{ label: "About HSJA", href: "/about" }, { label: "Our Work", href: "/our-work" }, { label: "Mission & Vision", href: "/mission" }, { label: "Initiatives", href: "/initiatives" }, { label: "Transparency", href: "/transparency" }] },
  { title: "Explore", links: [{ label: "Education & Training", href: "/computer-training" }, { label: "Courses", href: "/courses" }, { label: "Career Awareness", href: "/career" }, { label: "News & Updates", href: "/news" }, { label: "Gallery", href: "/gallery" }] },
  { title: "Connect", links: [{ label: "Join HSJA", href: "/join" }, { label: "FAQs", href: "/faq" }, { label: "Admission Enquiry", href: "/admission" }, { label: "Contact HSJA", href: "/contact" }, { label: "Student Portal", href: "/auth/sign-in" }] },
];
export function WebsiteFooter() {
  return <footer className="mt-auto bg-[#123D32] text-white">
    <div className="hsja-container grid gap-9 py-12 sm:grid-cols-2 lg:grid-cols-[1.35fr_1fr_1fr_1fr] lg:py-16">
      <div><Link href="/" className="inline-flex items-center gap-3"><span className="grid size-12 place-items-center rounded-xl bg-white/10 text-[#D8A63B]"><BookOpen size={25}/></span><span><strong className="block text-xl">HSJA</strong><span className="text-[9px] font-bold tracking-[.08em] text-white/65">{siteConfig.fullName}</span></span></Link><p className="mt-5 max-w-sm text-sm leading-7 text-white/75">{siteConfig.tagline}</p><span className="mt-5 inline-flex rounded-full border border-[#D8A63B]/50 px-3 py-1.5 text-xs font-semibold text-[#F0CD7B]">Section 8 Company</span></div>
      {groups.map(group => <div key={group.title}><h2 className="mb-3 text-sm font-bold tracking-wide text-[#F0CD7B]">{group.title}</h2><ul className="space-y-1">{group.links.map(link => <li key={link.href}><Link href={link.href} className="inline-flex min-h-10 items-center gap-1.5 text-sm text-white/80 transition hover:text-[#F0CD7B]">{link.label}<ArrowUpRight size={13}/></Link></li>)}</ul></div>)}
      <div className="sm:col-span-2 lg:col-span-4"><div className="grid gap-3 border-t border-white/15 pt-5 text-sm text-white/70 md:grid-cols-3"><p className="flex gap-2"><MapPin size={17} className="mt-0.5 shrink-0 text-[#D8A63B]"/>Hisar, Haryana, India</p><p className="flex gap-2"><Mail size={17} className="mt-0.5 shrink-0 text-[#D8A63B]"/>Official email details to be confirmed</p><p className="flex gap-2"><Phone size={17} className="mt-0.5 shrink-0 text-[#D8A63B]"/>Official phone details to be confirmed</p></div></div>
    </div>
    <div className="border-t border-white/15"><div className="hsja-container flex flex-col gap-2 py-4 text-xs text-white/60 sm:flex-row sm:items-center sm:justify-between"><p>© 2026 {siteConfig.fullName}. All rights reserved.</p><p>Education · Awareness · Empowerment</p></div></div>
  </footer>;
}

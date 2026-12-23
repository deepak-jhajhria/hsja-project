import Link from "next/link";
import { Landmark, MapPin, Mail, Phone, ArrowUpRight } from "lucide-react";

const links = [
  { label: "Home", href: "/" }, { label: "About HSJA", href: "/about" },
  { label: "Our Work", href: "/our-work" }, { label: "Computer Training", href: "/computer-training" },
  { label: "News & Activities", href: "/news" }, { label: "Transparency", href: "/transparency" },
  { label: "Contact", href: "/contact" },
];

export function WebsiteFooter() {
  return <footer className="mt-auto bg-[#0b1d35] text-slate-300">
    <div className="mx-auto grid max-w-7xl gap-10 px-5 py-14 sm:px-8 md:grid-cols-2 lg:grid-cols-[1.3fr_.8fr_1fr]">
      <div><Link href="/" className="inline-flex items-center gap-3"><span className="flex h-12 w-12 items-center justify-center rounded-xl bg-white/10 text-amber-300"><Landmark size={25} /></span><span><strong className="block text-xl text-white">HSJA</strong><span className="text-[9px] font-bold tracking-[.1em] text-slate-400">HINDWAN SEWA JYOTI ASSOCIATION</span></span></Link><p className="mt-5 max-w-md text-sm leading-7 text-slate-400">An organisation working towards education, digital literacy, skill development and community-oriented initiatives.</p><span className="mt-5 inline-flex rounded-full border border-amber-400/30 px-3 py-1.5 text-xs font-semibold text-amber-300">Section 8 Company</span></div>
      <div><h2 className="mb-5 font-bold text-white">Explore HSJA</h2><ul className="grid grid-cols-2 gap-x-4 gap-y-3 text-sm">{links.map(item => <li key={item.href}><Link href={item.href} className="inline-flex items-center gap-1.5 hover:text-amber-300">{item.label}<ArrowUpRight size={12} /></Link></li>)}</ul></div>
      <div><h2 className="mb-5 font-bold text-white">Registered Office</h2><div className="flex gap-3 text-sm leading-7 text-slate-400"><MapPin className="mt-1 shrink-0 text-amber-300" size={18} /><p>S/O Partap Singh, Balsamand, Rawalwas Khurd, Hindwan (56), Balsmand B.O., Hisar, Haryana, India - 125004.</p></div><div className="mt-4 flex gap-3 text-sm text-slate-400"><Mail size={17} className="shrink-0 text-amber-300" /><span>Contact details to be updated</span></div><div className="mt-3 flex gap-3 text-sm text-slate-400"><Phone size={17} className="shrink-0 text-amber-300" /><span>Contact details to be updated</span></div></div>
    </div>
    <div className="border-t border-white/10"><div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-5 text-xs text-slate-500 sm:flex-row sm:items-center sm:justify-between sm:px-8"><p>© 2026 HSJA HINDWAN SEWA JYOTI ASSOCIATION. All rights reserved.</p><p>CIN: U88900HR2026NPL154101</p></div></div>
  </footer>;
}

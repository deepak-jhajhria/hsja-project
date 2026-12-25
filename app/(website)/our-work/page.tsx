import {editorialMetadata} from "@/lib/editorial-server";
import {EditorialIntro} from "@/components/website/editorial-intro";
import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import Link from "next/link";
import { ArrowRight, BookOpen, Laptop, Users, HeartHandshake, Sprout, Lightbulb } from "lucide-react";

const areas = [
  { icon: BookOpen, title: "Education & Learning", text: "Supporting access to learning, educational awareness and opportunities for knowledge development." },
  { icon: Laptop, title: "Digital Literacy", text: "Encouraging practical computer knowledge and the confident use of digital tools." },
  { icon: Lightbulb, title: "Skill Development", text: "Promoting useful skills and learning pathways that can support personal development." },
  { icon: HeartHandshake, title: "Community Welfare", text: "Considering community needs and developing initiatives for social benefit." },
  { icon: Users, title: "Youth Development", text: "Encouraging young people to build knowledge, confidence and practical capabilities." },
  { icon: Sprout, title: "Community Awareness", text: "Supporting awareness and participation around relevant community development topics." },
];

function OurWorkPageOriginal(){return <main><section className="bg-primary px-5 py-16 text-white sm:px-8"><div className="mx-auto max-w-7xl"><p className="text-xs font-bold uppercase tracking-[.22em] text-[#F0CD7B]">Our focus areas</p><EditorialIntro page="our-work" titleClass="mt-3 text-4xl font-extrabold sm:text-5xl" bodyClass="mt-5 max-w-3xl leading-8 text-white/80"/></div></section><section className="mx-auto max-w-7xl px-5 py-16 sm:px-8"><div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{areas.map(({icon:Icon,title,text},i)=><article key={title} className="rounded-2xl border border-border bg-white p-7 shadow-sm"><div className={`flex h-12 w-12 items-center justify-center rounded-xl ${i%2?"bg-amber-50 text-[#916514]":"bg-secondary text-primary"}`}><Icon size={25}/></div><h2 className="mt-5 text-xl font-bold text-primary">{title}</h2><p className="mt-3 text-sm leading-7 text-[#65736D]">{text}</p></article>)}</div><div className="mt-12 rounded-3xl bg-background p-8 sm:p-10"><h2 className="text-2xl font-bold text-primary">A programme under HSJA</h2><p className="mt-3 max-w-2xl leading-7 text-[#65736D]">Computer Training is being developed as an education and digital-skills programme of the Association.</p><Link href="/computer-training" className="mt-6 inline-flex items-center gap-2 font-bold text-primary">Explore Computer Training <ArrowRight size={17}/></Link></div></section></main>}

export default function OurWorkPage(){return <><OurWorkPageOriginal/><Suspense fallback={null}><ManagedSections page="our-work"/></Suspense></>}

export async function generateMetadata(){return editorialMetadata("our-work");}

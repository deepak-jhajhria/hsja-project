import Image from "next/image";
import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { ArrowRight, BookOpen, Monitor, Compass, Users, HeartHandshake, Target, Globe2, Laptop, ShieldCheck, GraduationCap, CalendarDays, Newspaper, Sparkles } from "lucide-react";

const objectives = [
  [BookOpen, "Education & Learning", "Encourage accessible, practical learning from the basics."],
  [Monitor, "Digital Awareness", "Help beginners feel more confident using everyday technology."],
  [Compass, "Career Awareness", "Make education and career pathways easier to understand."],
  [Users, "Community Development", "Encourage participation, shared learning and local progress."],
  [HeartHandshake, "Individual Empowerment", "Support confidence and informed personal choices."],
  [Globe2, "Social Awareness", "Promote awareness of issues that affect communities."],
] as const;
const courses = [
  { title: "Basic Computer", desc: "Computer fundamentals, Windows basics, files, typing, internet and email.", topics: "7 learning areas", icon: Monitor },
  { title: "Office Productivity", desc: "Foundational Word, Excel, PowerPoint, document formatting and printing.", topics: "5 learning areas", icon: BookOpen },
  { title: "Digital Literacy", desc: "Internet use, email, online forms, digital awareness and cyber safety basics.", topics: "5 learning areas", icon: ShieldCheck },
] as const;
const initiatives = ["Educational Awareness", "Basic Computer Education", "Digital Literacy", "Career Guidance", "Community Participation"];
const journey = ["The Beginning", "Building the Foundation", "Developing Educational Initiatives", "Future Vision"];

function SectionTitle({ eyebrow, title, text, light = false }: { eyebrow: string; title: string; text?: string; light?: boolean }) {
  return <div className="mb-9 max-w-3xl"><p className={`text-xs font-extrabold uppercase tracking-[.2em] ${light ? "text-[#F0CD7B]" : "text-[#916514]"}`}>{eyebrow}</p><h2 className={`mt-3 text-3xl font-extrabold leading-tight tracking-[-.04em] sm:text-4xl ${light ? "text-white" : "text-[#123D32]"}`}>{title}</h2>{text && <p className={`mt-4 max-w-2xl leading-7 ${light ? "text-white/75" : "text-[#65736D]"}`}>{text}</p>}</div>;
}
function ActionLink({ href, children, outline = false }: { href: string; children: React.ReactNode; outline?: boolean }) {
  return <Link href={href} className={`inline-flex min-h-11 items-center justify-center gap-2 rounded-lg px-5 py-3 text-sm font-bold transition hover:-translate-y-0.5 ${outline ? "border border-[#8FA79A] text-[#123D32] hover:bg-[#E8F0EC]" : "bg-[#123D32] text-white hover:bg-[#205646]"}`}>{children}<ArrowRight size={17}/></Link>;
}
async function getLatestNews() {
  try {
    return await prisma.news.findMany({
      where: { isPublished: true, isArchived: false },
      orderBy: { publishedAt: "desc" },
      take: 3,
      select: {
        id: true,
        title: true,
        slug: true,
        excerpt: true,
        featuredImageUrl: true,
        publishedAt: true,
      },
    });
  } catch (error) {
    console.error("HSJA LatestNews Database Error:", error);
    return null;
  }
}

async function LatestNews() {
  await connection();
  const news = await getLatestNews();

  if (news === null) {
    return (
      <section className="bg-white px-5 py-12 text-center text-sm text-[#65736D]">
        News updates are temporarily unavailable.
      </section>
    );
  }

  return (
    <section className="bg-white px-5 py-16 sm:px-8 lg:py-20">
      <div className="mx-auto max-w-[1200px]">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionTitle eyebrow="Stay connected" title="News & Updates" text="Verified announcements and updates from HSJA." />
          <Link href="/news" className="mb-9 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#123D32]">
            View all updates <ArrowRight size={17} />
          </Link>
        </div>
        {news.length ? (
          <div className="grid gap-5 md:grid-cols-3">
            {news.map((item) => (
              <article key={item.id} className="overflow-hidden rounded-xl border border-[#E4E8E5] bg-white shadow-[0_4px_20px_rgba(0,0,0,.05)]">
                {item.featuredImageUrl ? (
                  <div className="relative h-48">
                    <Image src={item.featuredImageUrl} alt={item.title} fill className="object-cover" unoptimized />
                  </div>
                ) : (
                  <div className="grid h-48 place-items-center bg-[#E8F0EC]"><Newspaper size={42} className="text-[#123D32]/35" /></div>
                )}
                <div className="p-6">
                  {item.publishedAt && (
                    <p className="mb-3 flex items-center gap-2 text-xs text-[#65736D]">
                      <CalendarDays size={14} />
                      {item.publishedAt.toLocaleDateString("en-IN", { day: "numeric", month: "long", year: "numeric" })}
                    </p>
                  )}
                  <h3 className="text-lg font-bold text-[#123D32]">{item.title}</h3>
                  {item.excerpt && <p className="mt-3 line-clamp-3 text-sm leading-6 text-[#65736D]">{item.excerpt}</p>}
                  <Link href={`/news/${item.slug}`} className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-[#123D32]">
                    Read update <ArrowRight size={15} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="rounded-xl border border-dashed border-[#BFCBC3] bg-[#F7F8F5] p-9 text-center text-sm text-[#65736D]">
            HSJA announcements and verified activity updates will appear here.
          </div>
        )}
      </div>
    </section>
  );
}

export default function HomePage() {
  return <main>
    {/* 01 — Hero */}
    <section className="relative isolate overflow-hidden bg-[#F7F8F5]"><div className="pointer-events-none absolute -left-36 bottom-[-190px] -z-10 size-[460px] rounded-full border-[45px] border-[#E8F0EC] opacity-70"/><div className="mx-auto grid max-w-[1200px] items-center gap-9 px-5 py-12 sm:px-8 md:grid-cols-[.95fr_1.05fr] lg:gap-14 lg:py-[68px]"><div><span className="inline-flex items-center gap-2 rounded-full border border-[#DCE7DF] bg-[#E8F0EC] px-3 py-2 text-[11px] font-extrabold uppercase tracking-[.12em] text-[#123D32]"><Sparkles size={14} className="text-[#B7831E]"/> Education · Awareness · Empowerment</span><h1 className="mt-6 text-[clamp(2.45rem,5vw,3.65rem)] font-extrabold leading-[1.06] tracking-[-.055em] text-[#123D32]">A New Journey.<br/>A Bigger Vision.<br/><span className="text-[#916514]">A Shared Future.</span></h1><p className="mt-5 max-w-[490px] text-base leading-8 text-[#52645B]">Hindwan Sewa Jyoti Association is working towards a future where education, awareness and opportunities help individuals and communities move forward.</p><div className="mt-7 flex flex-wrap gap-3"><ActionLink href="/about">Discover HSJA</ActionLink><ActionLink href="/admission" outline>Connect With Us</ActionLink></div><div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 border-t border-[#DDE5DF] pt-5 text-xs font-semibold text-[#52645B]"><span className="inline-flex items-center gap-2"><ShieldCheck size={16} className="text-[#B7831E]"/> Section 8 Company</span><span className="inline-flex items-center gap-2"><Globe2 size={16} className="text-[#B7831E]"/> Hisar, Haryana, India</span></div></div><div className="relative min-w-0"><div className="absolute -inset-3 rotate-2 rounded-2xl bg-[#D8A63B]/20"/><div className="relative overflow-hidden rounded-2xl border-[7px] border-white bg-[#E8F0EC] shadow-[0_14px_40px_rgba(18,61,50,.13)]"><div className="relative aspect-[1.25] sm:aspect-[1.3]"><Image src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1400&q=85" alt="Students learning together in an educational setting" fill priority unoptimized className="object-cover"/><div className="absolute inset-0 bg-gradient-to-t from-[#123D32]/70 via-transparent to-transparent"/><div className="absolute bottom-5 left-5 right-5 text-white"><p className="text-xs font-extrabold uppercase tracking-[.18em] text-[#F0CD7B]">Our purpose</p><p className="mt-2 max-w-sm text-xl font-bold sm:text-2xl">Learning together, growing together.</p></div></div></div></div></div></section>

    {/* 02 — About */}
    <section className="bg-white px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto grid max-w-[1200px] items-center gap-10 lg:grid-cols-[.85fr_1.15fr]"><div><SectionTitle eyebrow="About HSJA" title="Who We Are" text="Hindwan Sewa Jyoti Association is a newly started social and educational organisation with a long-term focus on learning, awareness and community progress."/><p className="-mt-4 leading-7 text-[#65736D]">Our aim is to encourage practical knowledge, help people understand available opportunities and create meaningful ways for communities to participate.</p><div className="mt-6"><ActionLink href="/about">Learn More About HSJA</ActionLink></div></div><div className="grid gap-4 sm:grid-cols-2">{[[BookOpen,"Education & Learning","Encouraging access to learning and educational awareness."],[Laptop,"Digital Literacy","Promoting confidence with everyday digital tools."],[Users,"Community Participation","Creating space for shared learning and contribution."],[HeartHandshake,"Empowerment","Supporting informed choices and personal growth."]].map(([Icon,title,desc])=>{const I=Icon as typeof BookOpen;return <article key={title as string} className="rounded-xl border border-[#E4E8E5] bg-[#F7F8F5] p-5"><span className="grid size-11 place-items-center rounded-lg bg-[#E8F0EC] text-[#123D32]"><I size={23}/></span><h3 className="mt-4 font-bold text-[#123D32]">{title as string}</h3><p className="mt-2 text-sm leading-6 text-[#65736D]">{desc as string}</p></article>})}</div></div></section>

    {/* 03 — Mission & Vision */}
    <section className="bg-[#E8F0EC] px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-[1200px]"><SectionTitle eyebrow="Our purpose" title="Mission & Vision" text="The principles that guide the direction and long-term aspirations of HSJA."/><div className="grid gap-4 md:grid-cols-2"><article className="rounded-xl bg-[#123D32] p-7 text-white sm:p-9"><Target size={30} className="text-[#D8A63B]"/><h3 className="my-4 text-2xl font-bold">Our Vision</h3><p className="leading-7 text-white/85">To contribute towards an aware, educated, empowered and progressive society.</p></article><article className="rounded-xl border border-[#D8E2DA] bg-white p-7 text-[#123D32] sm:p-9"><Compass size={30} className="text-[#B7831E]"/><h3 className="my-4 text-2xl font-bold">Our Mission</h3><p className="leading-7 text-[#52645B]">To encourage learning, share useful knowledge, promote awareness and create opportunities for individuals and communities.</p></article></div><div className="mt-5"><Link href="/about" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#123D32]">Explore our purpose <ArrowRight size={16}/></Link></div></div></section>

    {/* 04 — Journey */}
    <section className="bg-white px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-[1200px]"><SectionTitle eyebrow="Our journey" title="A Beginning With a Bigger Vision" text="Where HSJA is starting and where it hopes to go. These are stages of development, not a record of completed milestones."/><ol className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">{journey.map((step,i)=><li key={step} className="border-l-2 border-[#D8A63B] pl-5 lg:border-l-0 lg:border-t-2 lg:pl-0 lg:pt-5"><span className="text-sm font-extrabold text-[#916514]">0{i+1}</span><h3 className="mt-2 text-lg font-bold text-[#123D32]">{step}</h3><p className="mt-2 text-sm leading-6 text-[#65736D]">{["Starting with a focus on education, awareness and social progress.","Defining priorities and exploring how people can participate.","Shaping beginner-friendly learning and digital awareness initiatives.","Building participation and learning from community needs."][i]}</p></li>)}</ol></div></section>

    {/* 05 — Objectives */}
    <section className="bg-[#F7F8F5] px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-[1200px]"><SectionTitle eyebrow="What guides us" title="Our Core Objectives" text="Our objectives centre on knowledge, awareness, inclusion and meaningful community participation."/><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{objectives.map(([Icon,title,desc])=><article key={title} className="rounded-xl border border-[#E4E8E5] bg-white p-6 shadow-[0_4px_20px_rgba(0,0,0,.04)]"><span className="grid size-11 place-items-center rounded-lg bg-[#E8F0EC] text-[#123D32]"><Icon size={23}/></span><h3 className="mt-4 text-lg font-bold text-[#123D32]">{title}</h3><p className="mt-2 text-sm leading-6 text-[#65736D]">{desc}</p></article>)}</div></div></section>

    {/* 06 — Initiatives */}
    <section className="bg-white px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-[1200px]"><SectionTitle eyebrow="In development" title="Our Initiatives" text="These are proposed areas HSJA is exploring. They should not be understood as currently active programmes."/><div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{initiatives.map((name,i)=><div key={name} className="flex items-center gap-4 rounded-xl border border-[#E4E8E5] bg-white p-5"><span className="grid size-10 shrink-0 place-items-center rounded-lg bg-[#E8F0EC] text-sm font-extrabold text-[#123D32]">0{i+1}</span><div><h3 className="font-bold text-[#123D32]">{name}</h3><span className="mt-1 inline-flex rounded-full bg-[#F5E9C9] px-2.5 py-1 text-[10px] font-bold text-[#76520D]">Proposed</span></div></div>)}</div><div className="mt-6"><ActionLink href="/our-work" outline>Explore Our Work</ActionLink></div></div></section>

    {/* 07 — Impact */}
    <section className="bg-[#123D32] px-5 py-16 text-white sm:px-8 lg:py-20"><div className="mx-auto grid max-w-[1200px] items-center gap-9 md:grid-cols-2"><div><SectionTitle light eyebrow="Our intended impact" title="Creating a Positive Difference" text="Confidence can begin with a small step: learning to use email, exploring a study option or sharing useful knowledge with someone else."/><p className="text-sm leading-7 text-white/70">HSJA aims to contribute to these kinds of positive changes over time. We do not publish impact figures until verified outcomes are available.</p><div className="mt-6"><ActionLink href="/join">Be Part of the Journey</ActionLink></div></div><div className="relative aspect-[1.45] overflow-hidden rounded-xl border border-white/15"><Image src="https://images.unsplash.com/photo-1524171422432-4d6b8c2a8b4c?auto=format&fit=crop&w=1200&q=85" alt="People learning together" fill unoptimized className="object-cover"/></div></div></section>

    {/* 08 — Why HSJA */}
    <section className="bg-white px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-[1200px]"><SectionTitle eyebrow="Our approach" title="Why HSJA?" text="A learning-first approach built around practical foundations, clear information and community participation."/><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{[[BookOpen,"Start With the Basics","Learning designed to be approachable for beginners."],[Monitor,"Practical Knowledge","Focus on useful skills for everyday tasks."],[Compass,"Awareness & Guidance","Understand options before deciding what comes next."],[Users,"Community Participation","Make room for different voices and contributions."],[Target,"Long-Term Vision","Build steadily with clear and responsible priorities."],[HeartHandshake,"Ways to Connect","Explore opportunities to learn, volunteer or contribute."]].map(([Icon,title,desc])=>{const I=Icon as typeof BookOpen;return <article key={title as string} className="rounded-xl border border-[#E4E8E5] p-6"><I size={25} className="text-[#916514]"/><h3 className="mt-4 font-bold text-[#123D32]">{title as string}</h3><p className="mt-2 text-sm leading-6 text-[#65736D]">{desc as string}</p></article>})}</div></div></section>

    {/* 09 — Education */}
    <section className="bg-[#E8F0EC] px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-[1200px]"><SectionTitle eyebrow="Education & training" title="Learn the Basics. Build Your Confidence." text="Three beginner-level course outlines proposed as initial learning pathways. Availability, fees, duration and certification are subject to confirmation."/><div className="grid gap-4 md:grid-cols-3">{courses.map(({title,desc,topics,icon:Icon})=><article key={title} className="flex flex-col rounded-xl border border-[#DCE5DE] bg-white p-6"><span className="grid size-12 place-items-center rounded-xl bg-[#E8F0EC] text-[#123D32]"><Icon size={25}/></span><span className="mt-5 text-[10px] font-extrabold uppercase tracking-wider text-[#916514]">Proposed course</span><h3 className="mt-2 text-xl font-bold text-[#123D32]">{title}</h3><p className="mt-3 grow text-sm leading-6 text-[#65736D]">{desc}</p><p className="mt-4 text-xs font-semibold text-[#52645B]">{topics}</p><Link href="/courses" className="mt-5 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#123D32]">Course details <ArrowRight size={16}/></Link></article>)}</div><div className="mt-6"><ActionLink href="/computer-training">Explore Education & Training</ActionLink></div></div></section>

    {/* 10 — Career */}
    <section className="bg-white px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto grid max-w-[1200px] items-center gap-8 md:grid-cols-[1.1fr_.9fr]"><div><SectionTitle eyebrow="Career awareness" title="Understand Your Options. Explore Your Future." text="Explore education and work pathways, build foundational skills and learn how to prepare for opportunities."/><ul className="grid gap-3 text-sm text-[#52645B] sm:grid-cols-2">{["Options after 10th and 12th","ITI and diploma pathways","Resume basics","Interview preparation","Job search awareness","Communication and computer skills"].map(x=><li key={x} className="flex items-center gap-2"><span className="size-2 rounded-full bg-[#D8A63B]"/>{x}</li>)}</ul><div className="mt-6"><ActionLink href="/career">Explore Career Guidance</ActionLink></div></div><div className="relative aspect-[1.35] overflow-hidden rounded-xl bg-[#E8F0EC]"><Image src="https://images.unsplash.com/photo-1521737711867-e3b97375f902?auto=format&fit=crop&w=1200&q=85" alt="People discussing professional development" fill unoptimized className="object-cover"/></div></div></section>

    {/* 11 — Team */}
    <section className="bg-[#F7F8F5] px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-[1200px]"><SectionTitle eyebrow="The people behind HSJA" title="Our Team" text="Verified team profiles will be shared here when details are approved for publication."/><div className="rounded-xl border border-dashed border-[#BFCBC3] bg-white p-8 text-center"><Users size={34} className="mx-auto text-[#123D32]/45"/><h3 className="mt-3 font-bold text-[#123D32]">Team information coming soon</h3><p className="mt-2 text-sm text-[#65736D]">Names, roles and biographies will be added after confirmation.</p></div></div></section>

    {/* 12 — Events & Gallery */}
    <section className="bg-white px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-[1200px]"><div className="flex flex-wrap items-end justify-between gap-4"><SectionTitle eyebrow="Events & gallery" title="A Space for Shared Moments" text="Official event photographs and gallery updates will be published when available."/><Link href="/gallery" className="mb-9 inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#123D32]">Open gallery <ArrowRight size={16}/></Link></div><div className="grid gap-4 md:grid-cols-2"><div className="relative aspect-[1.8] overflow-hidden rounded-xl"><Image src="https://images.unsplash.com/photo-1509062522246-3755977927d7?auto=format&fit=crop&w=1000&q=80" alt="Illustrative classroom learning" fill unoptimized className="object-cover"/><span className="absolute bottom-3 left-3 rounded-md bg-white/90 px-3 py-2 text-xs font-bold text-[#123D32]">Illustrative image</span></div><div className="relative aspect-[1.8] overflow-hidden rounded-xl"><Image src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=1000&q=80" alt="Illustrative digital learning" fill unoptimized className="object-cover"/><span className="absolute bottom-3 left-3 rounded-md bg-white/90 px-3 py-2 text-xs font-bold text-[#123D32]">Illustrative image</span></div></div></div></section>

    {/* 13 — News */}
    <Suspense fallback={<div className="bg-white p-10 text-center text-sm text-[#65736D]">Loading updates…</div>}><LatestNews/></Suspense>

    {/* 14 — Join */}
    <section className="bg-[#E8F0EC] px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-[1200px]"><SectionTitle eyebrow="Get involved" title="Be a Part of the HSJA Journey" text="Students, volunteers, professionals and community members can express interest in connecting with HSJA."/><div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">{[[GraduationCap,"Students"],[HeartHandshake,"Volunteers"],[Compass,"Professionals"],[Users,"Community Members"]].map(([Icon,label])=>{const I=Icon as typeof Users;return <div key={label as string} className="flex items-center gap-3 rounded-xl bg-white p-5"><I className="text-[#916514]" size={24}/><span className="font-bold text-[#123D32]">{label as string}</span></div>})}</div><div className="mt-6"><ActionLink href="/contact">Connect With HSJA</ActionLink></div></div></section>

    {/* 15 — FAQs */}
    <section className="bg-white px-5 py-16 sm:px-8 lg:py-20"><div className="mx-auto max-w-[1200px]"><SectionTitle eyebrow="Helpful information" title="Frequently Asked Questions"/><div className="grid max-w-4xl gap-3">{[["What is HSJA?","Hindwan Sewa Jyoti Association is a newly started social and educational organisation."],["Which courses are proposed?","Basic Computer, Office Productivity and Digital Literacy are the three initial beginner-level course outlines."],["Are admissions open?","Course availability and admission details should be confirmed directly with HSJA."],["Does HSJA offer jobs or placements?","The career section provides awareness and guidance. It does not represent confirmed vacancies or placement guarantees."],["How can I contact HSJA?","Use the contact form to send an enquiry to the Association."]].map(([q,a])=><details key={q} className="group rounded-xl border border-[#E4E8E5] bg-white"><summary className="flex min-h-12 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 font-bold text-[#123D32]">{q}<span className="text-xl text-[#916514] transition group-open:rotate-45">+</span></summary><p className="px-5 pb-5 text-sm leading-7 text-[#65736D]">{a}</p></details>)}</div><div className="mt-4"><Link href="/contact" className="inline-flex min-h-11 items-center gap-2 text-sm font-bold text-[#123D32]">Have another question? Contact HSJA <ArrowRight size={16}/></Link></div></div></section>

    {/* 16 — Contact CTA */}
    <section className="bg-[#123D32] px-5 py-14 text-white sm:px-8"><div className="mx-auto flex max-w-[1200px] flex-col items-start justify-between gap-6 md:flex-row md:items-center"><div><p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#F0CD7B]">Connect with HSJA</p><h2 className="mt-3 text-3xl font-extrabold">Would You Like to Know More?</h2><p className="mt-3 max-w-2xl text-sm leading-7 text-white/75">Send an enquiry about the Association, education initiatives or ways to participate.</p></div><Link href="/contact" className="inline-flex min-h-12 shrink-0 items-center gap-2 rounded-lg bg-[#D8A63B] px-6 py-3 font-bold text-[#123D32] hover:bg-[#E8B959]">Contact HSJA <ArrowRight size={17}/></Link></div></section>
  </main>;
}

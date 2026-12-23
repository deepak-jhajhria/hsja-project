import Link from "next/link";
import Image from "next/image";
import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import {
  ArrowRight, BookOpen, HeartHandshake, Laptop, Users, ShieldCheck,
  GraduationCap, Newspaper, CalendarDays, MapPin, Sparkles, Target,
} from "lucide-react";

const focusAreas = [
  { icon: BookOpen, title: "Education", text: "Encouraging access to learning and educational opportunities for communities." },
  { icon: Laptop, title: "Digital Literacy", text: "Promoting practical computer knowledge and confidence in using digital tools." },
  { icon: Users, title: "Skill Development", text: "Supporting useful skills that can help people pursue further learning and work." },
  { icon: HeartHandshake, title: "Community Welfare", text: "Working towards inclusive and community-oriented social development." },
];

async function LatestNews() {
  await connection();

  try {
    const news = await prisma.news.findMany({
      where: {
        isPublished: true,
        isArchived: false,
      },
      orderBy: {
        publishedAt: "desc",
      },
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

    return (
      <section className="bg-slate-50 px-5 py-20 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="mb-9 flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="text-xs font-bold uppercase tracking-[.22em] text-amber-700">
                Stay connected
              </p>
              <h2 className="mt-2 text-3xl font-bold text-slate-950 sm:text-4xl">
                News & Updates
              </h2>
            </div>

            <Link
              href="/news"
              className="inline-flex items-center gap-2 font-semibold text-blue-900 hover:text-amber-700"
            >
              View all updates <ArrowRight size={17} />
            </Link>
          </div>

          {news.length ? (
            <div className="grid gap-6 md:grid-cols-3">
              {news.map((item) => (
                <article
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm transition hover:-translate-y-1 hover:shadow-lg"
                >
                  {item.featuredImageUrl ? (
                    <div className="relative h-48">
                      <Image
                        src={item.featuredImageUrl}
                        alt={item.title}
                        fill
                        className="object-cover"
                        unoptimized
                      />
                    </div>
                  ) : (
                    <div className="flex h-48 items-center justify-center bg-blue-50">
                      <Newspaper className="h-12 w-12 text-blue-200" />
                    </div>
                  )}

                  <div className="p-6">
                    {item.publishedAt && (
                      <p className="mb-3 flex items-center gap-2 text-xs text-slate-500">
                        <CalendarDays size={14} />
                        {item.publishedAt.toLocaleDateString("en-IN", {
                          day: "numeric",
                          month: "long",
                          year: "numeric",
                        })}
                      </p>
                    )}

                    <h3 className="text-lg font-bold text-slate-900">
                      {item.title}
                    </h3>

                    {item.excerpt && (
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                        {item.excerpt}
                      </p>
                    )}

                    <Link
                      href={`/news/${item.slug}`}
                      className="mt-5 inline-flex items-center gap-2 text-sm font-bold text-blue-900"
                    >
                      Read update <ArrowRight size={15} />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-500">
              HSJA news and activity updates will be published here.
            </div>
          )}
        </div>
      </section>
    );
  } catch (error) {
    console.error("HSJA LatestNews Database Error:", error);

    return (
      <section className="bg-slate-50 px-5 py-16 text-center">
        <p className="text-slate-600">
          News updates are temporarily unavailable.
        </p>
      </section>
    );
  }
}

export default function HomePage() {
  return <main>
    <section className="relative isolate overflow-hidden bg-[#10294d] text-white">
      <div className="absolute inset-0 -z-10 opacity-20" style={{ backgroundImage: "radial-gradient(circle at 80% 20%, #f4b942 0, transparent 28%), radial-gradient(circle at 10% 90%, #4b91c8 0, transparent 30%)" }} />
      <div className="mx-auto grid max-w-7xl items-center gap-12 px-5 py-20 sm:px-8 lg:grid-cols-[1.1fr_.9fr] lg:py-28">
        <div>
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold tracking-wide text-blue-100"><Sparkles size={14} className="text-amber-300" /> HINDWAN SEWA JYOTI ASSOCIATION</div>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-[1.12] tracking-tight sm:text-5xl lg:text-6xl">Building opportunity through <span className="text-amber-300">education and service.</span></h1>
          <p className="mt-6 max-w-2xl text-base leading-8 text-blue-100 sm:text-lg">HSJA works towards educational opportunity, digital literacy, skill development and community welfare. Explore our organisation and its programmes.</p>
          <div className="mt-9 flex flex-wrap gap-3"><Link href="/about" className="inline-flex items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 font-bold text-slate-950 shadow-lg shadow-black/10 transition hover:bg-amber-300">Discover HSJA <ArrowRight size={18} /></Link><Link href="/computer-training" className="rounded-xl border border-white/35 px-6 py-3.5 font-semibold text-white transition hover:bg-white/10">Computer Training</Link></div>
          <div className="mt-12 flex flex-wrap gap-x-8 gap-y-3 border-t border-white/15 pt-6 text-sm text-blue-100"><span className="inline-flex items-center gap-2"><ShieldCheck size={17} className="text-amber-300" /> Section 8 Company</span><span className="inline-flex items-center gap-2"><MapPin size={17} className="text-amber-300" /> Hisar, Haryana, India</span></div>
        </div>
        <div className="relative mx-auto w-full max-w-xl">
          <div className="absolute -inset-4 rotate-3 rounded-[2rem] bg-amber-300/20" />
          <div className="relative overflow-hidden rounded-[1.7rem] border border-white/15 bg-white/10 p-3 shadow-2xl backdrop-blur">
            <div className="relative h-[300px] overflow-hidden rounded-2xl bg-gradient-to-br from-blue-100 via-sky-50 to-amber-100 sm:h-[390px]">
              <Image src="https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=1200&q=85" alt="Students learning together" fill className="object-cover" unoptimized priority />
              <div className="absolute inset-0 bg-gradient-to-t from-[#10294d]/75 via-transparent to-transparent" />
              <div className="absolute bottom-0 p-6 text-white"><p className="text-xs font-bold uppercase tracking-[.2em] text-amber-300">Our purpose</p><p className="mt-2 max-w-sm text-2xl font-bold">Learning, skills and stronger communities.</p></div>
            </div>
            <div className="grid grid-cols-2 gap-3 p-3"><div className="rounded-xl bg-white/10 p-4"><GraduationCap className="mb-2 text-amber-300" /><p className="text-sm font-semibold">Education</p><p className="mt-1 text-xs text-blue-100">Opportunity to learn</p></div><div className="rounded-xl bg-white/10 p-4"><Laptop className="mb-2 text-amber-300" /><p className="text-sm font-semibold">Digital skills</p><p className="mt-1 text-xs text-blue-100">Practical computer learning</p></div></div>
          </div>
        </div>
      </div>
    </section>

    <section className="px-5 py-20 sm:px-8"><div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[.85fr_1.15fr] lg:items-center"><div><p className="text-xs font-bold uppercase tracking-[.22em] text-amber-700">Who we are</p><h2 className="mt-3 text-3xl font-bold leading-tight text-slate-950 sm:text-4xl">About Hindwan Sewa Jyoti Association</h2><p className="mt-5 leading-8 text-slate-600">HSJA HINDWAN SEWA JYOTI ASSOCIATION is a Section 8 Company based in Haryana. The organisation’s purpose is to contribute to society through education, skill development and community-oriented initiatives.</p><p className="mt-3 leading-8 text-slate-600">This website shares information about the Association, its work, programmes and public updates.</p><Link href="/about" className="mt-7 inline-flex items-center gap-2 font-bold text-blue-900">Learn about HSJA <ArrowRight size={17} /></Link></div><div className="grid gap-4 sm:grid-cols-2">{focusAreas.map(({ icon: Icon, title, text }, i) => <div key={title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm"><div className={`mb-5 flex h-12 w-12 items-center justify-center rounded-xl ${i % 2 === 0 ? "bg-blue-50 text-blue-900" : "bg-amber-50 text-amber-700"}`}><Icon size={24} /></div><h3 className="text-lg font-bold text-slate-900">{title}</h3><p className="mt-2 text-sm leading-6 text-slate-600">{text}</p></div>)}</div></div></section>

    <section className="bg-[#f4f6f9] px-5 py-20 sm:px-8"><div className="mx-auto grid max-w-7xl items-center gap-10 lg:grid-cols-2"><div className="relative min-h-[320px] overflow-hidden rounded-3xl bg-blue-100"><Image src="https://images.unsplash.com/photo-1584697964358-3e14ca57658b?auto=format&fit=crop&w=1200&q=85" alt="Computer learning and digital education" fill className="object-cover" unoptimized /><div className="absolute inset-0 bg-gradient-to-t from-slate-950/65 to-transparent" /><div className="absolute bottom-6 left-6 rounded-xl bg-white/95 px-4 py-3 text-sm font-bold text-slate-900">A programme of HSJA</div></div><div><p className="text-xs font-bold uppercase tracking-[.22em] text-amber-700">Learning for today</p><h2 className="mt-3 text-3xl font-bold text-slate-950 sm:text-4xl">Computer Training Programme</h2><p className="mt-5 leading-8 text-slate-600">The computer training initiative is intended to help learners build foundational computer knowledge and practical digital skills. Programme details, course availability and admission information will be shared as they are finalised.</p><ul className="mt-6 grid gap-3 text-sm font-medium text-slate-700 sm:grid-cols-2"><li className="flex items-center gap-2"><BookOpen size={17} className="text-amber-700" /> Basic computer knowledge</li><li className="flex items-center gap-2"><Laptop size={17} className="text-amber-700" /> Office applications</li><li className="flex items-center gap-2"><GraduationCap size={17} className="text-amber-700" /> Digital literacy</li><li className="flex items-center gap-2"><Target size={17} className="text-amber-700" /> Typing practice</li></ul><Link href="/computer-training" className="mt-8 inline-flex items-center gap-2 rounded-xl bg-[#10294d] px-6 py-3.5 font-bold text-white transition hover:bg-blue-900">Explore the programme <ArrowRight size={17} /></Link></div></div></section>

    <section className="px-5 py-20 sm:px-8"><div className="mx-auto max-w-7xl"><div className="mb-10 max-w-2xl"><p className="text-xs font-bold uppercase tracking-[.22em] text-amber-700">Our approach</p><h2 className="mt-3 text-3xl font-bold text-slate-950 sm:text-4xl">How we work towards our purpose</h2><p className="mt-4 leading-7 text-slate-600">Our initiatives are guided by learning, inclusion, practical skills and responsible community engagement.</p></div><div className="grid gap-5 md:grid-cols-3"><div className="rounded-2xl border p-6"><span className="text-sm font-extrabold text-amber-700">01</span><h3 className="mt-4 text-xl font-bold">Understand needs</h3><p className="mt-2 text-sm leading-6 text-slate-600">Identify learning interests and community priorities before planning an initiative.</p></div><div className="rounded-2xl border p-6"><span className="text-sm font-extrabold text-amber-700">02</span><h3 className="mt-4 text-xl font-bold">Plan programmes</h3><p className="mt-2 text-sm leading-6 text-slate-600">Define programme objectives, resources, participation and delivery arrangements.</p></div><div className="rounded-2xl border p-6"><span className="text-sm font-extrabold text-amber-700">03</span><h3 className="mt-4 text-xl font-bold">Share updates</h3><p className="mt-2 text-sm leading-6 text-slate-600">Publish verified updates and information about the Association’s work.</p></div></div></div></section>

    <section className="bg-[#10294d] px-5 py-16 text-white sm:px-8"><div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 md:flex-row md:items-center"><div><p className="text-xs font-bold uppercase tracking-[.22em] text-amber-300">Connect with HSJA</p><h2 className="mt-2 text-3xl font-bold">Would you like to know more?</h2><p className="mt-3 max-w-2xl text-blue-100">Contact the Association for information about its objectives and programmes.</p></div><Link href="/contact" className="inline-flex shrink-0 items-center gap-2 rounded-xl bg-amber-400 px-6 py-3.5 font-bold text-slate-950 hover:bg-amber-300">Contact HSJA <ArrowRight size={17} /></Link></div></section>
    <Suspense fallback={<div className="p-10 text-center text-slate-500">Loading updates…</div>}><LatestNews /></Suspense>
  </main>;
}

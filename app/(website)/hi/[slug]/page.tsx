import {Suspense} from "react";
import {connection} from "next/server";
import {loadHindiOverrides} from "@/lib/load-hindi-content";
import {hindiCopy} from "@/lib/hindi-content-policy";
import Link from "next/link";
import {notFound} from "next/navigation";
import {hindiPages,isHindiPage} from "@/lib/hindi-pages";
import {ManagedSections} from "@/components/website/managed-sections";
export function generateStaticParams(){return Object.keys(hindiPages).map(slug=>({slug}));}
export async function generateMetadata({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!isHindiPage(slug))return {title:"Page not found"};return {title:hindiPages[slug].title,description:hindiPages[slug].body,alternates:{languages:{en:hindiPages[slug].english,hi:`/hi/${slug}`}}};}
async function Content({params}:{params:Promise<{slug:string}>}){const {slug}=await params;if(!isHindiPage(slug))notFound();await connection();const page=hindiPages[slug];const copy=hindiCopy(slug,await loadHindiOverrides())!;return <main lang="hi"><section className="bg-primary text-white"><div className="hsja-container py-12 sm:py-16"><p className="text-accent">हिंदवान सेवा ज्योति एसोसिएशन</p><h1 className="mt-3 text-4xl font-bold sm:text-5xl">{copy.title}</h1><p className="mt-4 max-w-3xl leading-8 text-white/90">{copy.body}</p></div></section><section className="hsja-container hsja-section space-y-5"><nav className="flex flex-wrap gap-2" aria-label="हिंदी पृष्ठ"><Link href="/hi" className="hsja-button hsja-button-outline">हिंदी मुख्य पृष्ठ</Link>{Object.entries(hindiPages).map(([key,p])=><Link key={key} href={`/hi/${key}`} className="hsja-button hsja-button-outline">{p.title}</Link>)}</nav><div className="grid gap-4 sm:grid-cols-2">{page.sections.map(([title,body])=><article key={title} className="hsja-card p-5"><h2 className="text-xl font-bold text-primary">{title}</h2><p className="mt-3 leading-7">{body}</p></article>)}</div><Link href={page.english} className="hsja-button hsja-button-primary" lang="en">Full English page</Link><Link href="/contact" className="ml-2 hsja-button hsja-button-outline">संपर्क फ़ॉर्म</Link></section><Suspense fallback={null}><ManagedSections page={`hi-${slug}`}/></Suspense></main>}
export default function Page({params}:{params:Promise<{slug:string}>}){return <Suspense fallback={<p>पृष्ठ लोड हो रहा है…</p>}><Content params={params}/></Suspense>}

import {Suspense} from "react";
import {ManagedSections} from "@/components/website/managed-sections";
import {editorialMetadata} from "@/lib/editorial-server";
import {EditorialIntro} from "@/components/website/editorial-intro";
import {ContactForm} from "@/components/website/contact-form";
import Link from "next/link";

export default function Page(){return <main className="hsja-container hsja-section space-y-6"><div className="max-w-3xl space-y-3"><p className="text-sm font-semibold uppercase tracking-wider text-primary">Support charitable work</p><EditorialIntro page="donate" titleClass="hsja-heading" bodyClass="leading-7"/><p className="hsja-card p-4">Online donation collection is not available. Do not send funds or bank details using this form. Foreign-source contributions are not accepted through this page. Any tax deduction depends on applicable law and verified approval; submitting an enquiry confers no tax benefit.</p><Link className="font-semibold text-primary underline" href="/transparency">View approved organisation disclosures</Link></div><div className="hsja-card max-w-2xl p-5"><ContactForm initialSubject="Domestic donation enquiry"/></div><Suspense fallback={null}><ManagedSections page="donate"/></Suspense></main>}

export async function generateMetadata(){return editorialMetadata("donate");}

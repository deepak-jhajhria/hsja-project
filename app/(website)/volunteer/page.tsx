import {editorialMetadata} from "@/lib/editorial-server";
import {EditorialIntro} from "@/components/website/editorial-intro";
import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import {connection} from "next/server";
import {ApplicationForm} from "@/components/website/application-form";
import {volunteeringOpen} from "@/lib/application-workflow";
import {ContactForm} from "@/components/website/contact-form";

function PageOriginal(){return <main className="hsja-container hsja-section space-y-6"><EditorialIntro page="volunteer" titleClass="hsja-heading" bodyClass="max-w-3xl leading-7"/><p className="text-sm text-muted-foreground">Opportunities remain subject to organisational approval and availability.</p><div className="hsja-card max-w-2xl p-5"><ContactForm initialSubject="Volunteer with HSJA"/></div></main>}

async function VolunteerApplication(){await connection();return volunteeringOpen()?<section className="hsja-container py-8"><h2 className="hsja-heading mb-4">Apply to volunteer</h2><div className="max-w-2xl"><ApplicationForm kind="VOLUNTEER" targets={[]}/></div></section>:null;}
export default function Page(){return <><PageOriginal/><Suspense fallback={null}><VolunteerApplication/></Suspense><Suspense fallback={null}><ManagedSections page="volunteer"/></Suspense></>}

export async function generateMetadata(){return editorialMetadata("volunteer");}

import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import {connection} from "next/server";
import {ApplicationForm} from "@/components/website/application-form";
import {volunteeringOpen} from "@/lib/application-workflow";
import {ContactForm} from "@/components/website/contact-form";
export const metadata={title:"Volunteer with HSJA"};
function PageOriginal(){return <main className="hsja-container hsja-section space-y-6"><h1 className="hsja-heading">Volunteer with HSJA</h1><p className="max-w-3xl leading-7">Express your interest in volunteering. Opportunities are subject to organisational approval and availability.</p><div className="hsja-card max-w-2xl p-5"><ContactForm initialSubject="Volunteer with HSJA"/></div></main>}

async function VolunteerApplication(){await connection();return volunteeringOpen()?<section className="hsja-container py-8"><h2 className="hsja-heading mb-4">Apply to volunteer</h2><div className="max-w-2xl"><ApplicationForm kind="VOLUNTEER" targets={[]}/></div></section>:null;}
export default function Page(){return <><PageOriginal/><Suspense fallback={null}><VolunteerApplication/></Suspense><Suspense fallback={null}><ManagedSections page="volunteer"/></Suspense></>}

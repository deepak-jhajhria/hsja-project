import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import {ContactForm} from "@/components/website/contact-form";
export const metadata={title:"Volunteer with HSJA"};
function PageOriginal(){return <main className="hsja-container hsja-section space-y-6"><h1 className="hsja-heading">Volunteer with HSJA</h1><p className="max-w-3xl leading-7">Express your interest in volunteering. Opportunities are subject to organisational approval and availability.</p><div className="hsja-card max-w-2xl p-5"><ContactForm initialSubject="Volunteer with HSJA"/></div></main>}

export default function Page(){return <><PageOriginal/><Suspense fallback={null}><ManagedSections page="volunteer"/></Suspense></>}

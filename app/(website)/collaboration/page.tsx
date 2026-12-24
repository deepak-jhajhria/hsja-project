import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import {ContactForm} from "@/components/website/contact-form";
export const metadata={title:"Collaboration & partnership"};
function PageOriginal(){return <main className="hsja-container hsja-section space-y-6"><h1 className="hsja-heading">Collaboration & partnership</h1><p className="max-w-3xl leading-7">Share your interest in collaboration. This page does not imply any existing partnership or endorsement.</p><div className="hsja-card max-w-2xl p-5"><ContactForm initialSubject="Collaboration & partnership"/></div></main>}

export default function Page(){return <><PageOriginal/><Suspense fallback={null}><ManagedSections page="collaboration"/></Suspense></>}

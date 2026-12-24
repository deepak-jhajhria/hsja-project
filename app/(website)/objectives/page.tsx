import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import {ContactForm} from "@/components/website/contact-form";
export const metadata={title:"Our objectives"};
function PageOriginal(){return <main className="hsja-container hsja-section space-y-6"><h1 className="hsja-heading">Our objectives</h1><p className="max-w-3xl leading-7">Education, skill development, social awareness, rural development and community participation are the focus areas of HSJA.</p><div className="hsja-card max-w-2xl p-5"><ContactForm initialSubject="Our objectives"/></div></main>}

export default function Page(){return <><PageOriginal/><Suspense fallback={null}><ManagedSections page="objectives"/></Suspense></>}

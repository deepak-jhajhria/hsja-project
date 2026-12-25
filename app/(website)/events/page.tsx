import {staticPageMetadata} from "@/lib/brand-metadata";
import { ManagedSections } from "@/components/website/managed-sections";
import {Suspense} from "react";
import {PublishedWorkspace} from "@/components/website/workspace-public";
export const metadata=staticPageMetadata("/events");
function PageOriginal(){return <main><section className="bg-primary text-primary-foreground"><div className="hsja-container py-14"><h1 className="text-4xl font-bold">Events & activities</h1><p className="mt-3">Approved upcoming and past organisational activities.</p></div></section><section className="hsja-container hsja-section"><Suspense fallback={<p>Loading events…</p>}><PublishedWorkspace kind="EVENT"/></Suspense></section></main>}

export default function Page(){return <><PageOriginal/><Suspense fallback={null}><ManagedSections page="events"/></Suspense></>}

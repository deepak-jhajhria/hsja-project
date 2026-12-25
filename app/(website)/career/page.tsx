import {editorialMetadata} from "@/lib/editorial-server";
import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import { PublishedWorkspace } from "@/components/website/workspace-public";
import { InfoPage } from "@/components/website/info-page";
function CareerPageOriginal() { return <InfoPage type="career"/>; }

export default function CareerPage(){return <><CareerPageOriginal/><section className="hsja-container py-8 space-y-6"><h2 className="hsja-heading">Career resources</h2><Suspense fallback={<p>Loading resources…</p>}><PublishedWorkspace kind="RESOURCE"/></Suspense><h2 className="hsja-heading">Verified opportunities</h2><Suspense fallback={<p>Loading opportunities…</p>}><PublishedWorkspace kind="JOB"/></Suspense></section><Suspense fallback={null}><ManagedSections page="career"/></Suspense></>}

export async function generateMetadata(){return editorialMetadata("career");}

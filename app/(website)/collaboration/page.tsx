import {editorialMetadata} from "@/lib/editorial-server";
import {EditorialIntro} from "@/components/website/editorial-intro";
import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import {ContactForm} from "@/components/website/contact-form";

function PageOriginal(){return <main className="hsja-container hsja-section space-y-6"><EditorialIntro page="collaboration" titleClass="hsja-heading" bodyClass="max-w-3xl leading-7"/><p className="text-sm text-muted-foreground">This page does not imply an existing partnership or endorsement.</p><div className="hsja-card max-w-2xl p-5"><ContactForm initialSubject="Collaboration & partnership"/></div></main>}

export default function Page(){return <><PageOriginal/><Suspense fallback={null}><ManagedSections page="collaboration"/></Suspense></>}

export async function generateMetadata(){return editorialMetadata("collaboration");}

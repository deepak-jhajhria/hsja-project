import {editorialMetadata} from "@/lib/editorial-server";
import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import { ContactForm } from "@/components/website/contact-form";
import { InfoPage } from "@/components/website/info-page";
function JoinPageOriginal() { return <InfoPage type="join"/>; }

export default function JoinPage(){return <><JoinPageOriginal/><section className="hsja-container py-8"><div className="hsja-card max-w-2xl p-5"><ContactForm initialSubject="Join HSJA"/></div></section><Suspense fallback={null}><ManagedSections page="join"/></Suspense></>}

export async function generateMetadata(){return editorialMetadata("join");}

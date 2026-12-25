import {editorialMetadata} from "@/lib/editorial-server";
import {ManagedFaq} from "@/components/website/managed-faq";
import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import { InfoPage } from "@/components/website/info-page";
function FAQPageOriginal() { return <InfoPage type="faq"/>; }

export default function FAQPage(){return <><FAQPageOriginal/><Suspense fallback={null}><ManagedSections page="faq"/><ManagedFaq/></Suspense></>}

export async function generateMetadata(){return editorialMetadata("faq");}

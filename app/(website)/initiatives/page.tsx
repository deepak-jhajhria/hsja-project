import {editorialMetadata} from "@/lib/editorial-server";
import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import { InfoPage } from "@/components/website/info-page";
function InitiativesPageOriginal() { return <InfoPage type="initiatives"/>; }

export default function InitiativesPage(){return <><InitiativesPageOriginal/><Suspense fallback={null}><ManagedSections page="initiatives"/></Suspense></>}

export async function generateMetadata(){return editorialMetadata("initiatives");}

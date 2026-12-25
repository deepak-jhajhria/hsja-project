import {editorialMetadata} from "@/lib/editorial-server";
import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import { InfoPage } from "@/components/website/info-page";
function EducationPageOriginal() { return <InfoPage type="education"/>; }

export default function EducationPage(){return <><EducationPageOriginal/><Suspense fallback={null}><ManagedSections page="education"/></Suspense></>}

export async function generateMetadata(){return editorialMetadata("education");}

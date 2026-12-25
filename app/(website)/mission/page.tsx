import {editorialMetadata} from "@/lib/editorial-server";
import { ManagedSections } from "@/components/website/managed-sections";
import { Suspense } from "react";
import { InfoPage } from "@/components/website/info-page";
function MissionPageOriginal() { return <InfoPage type="mission"/>; }

export default function MissionPage(){return <><MissionPageOriginal/><Suspense fallback={null}><ManagedSections page="mission"/></Suspense></>}

export async function generateMetadata(){return editorialMetadata("mission");}

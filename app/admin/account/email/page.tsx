import {Suspense} from "react";
import {connection} from "next/server";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import PageContent from "./page-content";
async function Guarded(){await connection();await requireOrganizationRole(["SUPER_ADMIN"]);return <PageContent/>;}
export default function Page(){return <Suspense fallback={<p>Loading…</p>}><Guarded/></Suspense>}

import {Suspense} from "react";
import {MobileWorkspace,type WorkspaceParams} from "@/components/admin/mobile-workspace";
export default function Page({searchParams}:{searchParams:WorkspaceParams}){return <Suspense fallback={<p>Loading NGO workspace…</p>}><MobileWorkspace view="ngo" searchParams={searchParams}/></Suspense>;}

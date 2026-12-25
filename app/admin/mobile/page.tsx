import {Suspense} from "react";
import {MobileWorkspace,type WorkspaceParams} from "@/components/admin/mobile-workspace";
export default function Page({searchParams}:{searchParams:WorkspaceParams}){return <Suspense fallback={<p>Loading Super Admin workspace…</p>}><MobileWorkspace view="admin" searchParams={searchParams}/></Suspense>;}

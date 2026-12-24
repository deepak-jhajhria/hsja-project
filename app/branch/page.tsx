import {Suspense} from "react";
import type {Metadata} from "next";
import {BranchPortal} from "@/components/portal/branch-portal";
export const metadata:Metadata={title:"Branch portal",robots:{index:false,follow:false}};
export default function Page(){return <Suspense fallback={<p className="p-6">Loading portal…</p>}><BranchPortal role="BRANCH_ADMIN"/></Suspense>}

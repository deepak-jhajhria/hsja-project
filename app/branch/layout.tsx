import type {Metadata} from "next";
import {Suspense} from "react";
import {connection} from "next/server";
import {requireBranchAccess} from "@/lib/auth/branch-access";
export const metadata:Metadata={robots:{index:false,follow:false}};
async function Protected({children}:{children:React.ReactNode}){await connection();await requireBranchAccess("BRANCH_ADMIN");return children;}
export default function Layout({children}:{children:React.ReactNode}){return <Suspense fallback={<p className="p-6">Loading portal…</p>}><Protected>{children}</Protected></Suspense>;}

import {Suspense} from "react";
import {connection} from "next/server";
import Link from "next/link";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {checkBranchAccess} from "@/lib/auth/branch-access";
import {IdentityCheck} from "@/components/portal/identity-check";
export const metadata={title:"Internal student identity verification",robots:{index:false,follow:false}};
async function Content(){await connection();const central=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"STUDENTS");const branch=central.authorized?null:await checkBranchAccess("BRANCH_ADMIN");return <main className="hsja-container space-y-4 py-8"><h1 className="hsja-heading">Internal student identity verification</h1>{central.authorized||branch?<><Link className="underline" href={central.authorized?"/admin":"/branch"}>Back to dashboard</Link><IdentityCheck/></>:<div className="hsja-card space-y-3 p-4"><p>Sign in with an authorised admin account and scan the card again. Student identities are not public.</p><div className="flex flex-wrap gap-2"><Link className="hsja-button hsja-button-primary" href="/auth/admin">Central admin login</Link><Link className="hsja-button hsja-button-outline" href="/auth/branch">Branch admin login</Link></div></div>}</main>}
export default function Page(){return <Suspense fallback={<p>Loading identity verifier…</p>}><Content/></Suspense>}

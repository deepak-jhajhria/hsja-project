import {Suspense} from "react";
import {connection} from "next/server";
import Link from "next/link";
import {prisma} from "@/lib/prisma";
import {requireBranchAccess} from "@/lib/auth/branch-access";
import {ActionForm} from "@/components/portal/action-form";
import {enquiryStatuses} from "@/lib/enquiry-categories";
async function Content(){await connection();const p=await requireBranchAccess("STAFF");const records=await prisma.contactMessage.findMany({where:{organizationId:p.organizationId,assignedToId:p.user.id},orderBy:[{followUpAt:"asc"},{createdAt:"desc"}],take:100});return <main className="hsja-container hsja-section space-y-4"><Link href="/staff" className="font-semibold text-primary underline">Back to staff portal</Link><h1 className="hsja-heading">My assigned enquiries</h1><p>Follow up only on records assigned to you.</p>{records.map(r=><article key={r.id} className="hsja-card space-y-3 p-5"><h2 className="text-xl font-bold text-primary">{r.name} · {r.category}</h2><p className="break-words">{r.phone||"No phone"} · {r.email||"No email"}</p><p className="whitespace-pre-wrap break-words">{r.message}</p><ActionForm endpoint="/api/staff/enquiries" label="Save follow-up"><input name="id" type="hidden" value={r.id}/><label>Status<select name="status" defaultValue={r.status}>{enquiryStatuses.map(s=><option key={s}>{s}</option>)}</select></label><label>Follow-up date<input type="date" name="followUpAt" defaultValue={r.followUpAt?.toISOString().slice(0,10)}/></label><label>Contact note<textarea name="note" required maxLength={1000}/></label></ActionForm></article>)}{!records.length&&<p>No assigned enquiries.</p>}</main>}
export default function Page(){return <Suspense fallback={<p>Loading assigned enquiries…</p>}><Content/></Suspense>}

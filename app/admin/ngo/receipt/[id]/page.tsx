import {Suspense} from "react";
import {connection} from "next/server";
import {notFound} from "next/navigation";
import {prisma} from "@/lib/prisma";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {z} from "zod";
import {PrintAcknowledgement} from "@/components/admin/print-acknowledgement";
async function Content({params}:{params:Promise<{id:string}>}){await connection();const p=await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"NGO");const {id}=await params;if(!z.string().uuid().safeParse(id).success)notFound();const entry=await prisma.ngoLedgerEntry.findFirst({where:{id,organizationId:p.organizationId,kind:"DONATION",status:"POSTED"},include:{organization:{select:{registeredName:true}},participant:{select:{name:true}},project:{select:{title:true}}}});if(!entry)notFound();return <PrintAcknowledgement organization={entry.organization.registeredName} reference={entry.reference} donor={entry.participant?.name||"Not specified"} amount={entry.amount.toFixed(2)} date={entry.day.toISOString().slice(0,10)} purpose={entry.category} project={entry.project?.title||"General"}/>}
export default function Page({params}:{params:Promise<{id:string}>}){return <Suspense fallback={<p>Loading acknowledgement…</p>}><Content params={params}/></Suspense>}

import {connection} from "next/server";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {prisma} from "@/lib/prisma";
export async function ManagedSections({page}:{page:string}){await connection();const organizationId=await getPublicOrganizationId();if(!organizationId)return null;const records=await prisma.workspaceRecord.findMany({where:{organizationId,targetPage:page,kind:"WEBSITE_SECTION",status:"PUBLISHED",branchId:null,batchId:null},orderBy:{createdAt:"asc"},take:30});if(!records.length)return null;return <section className="hsja-container py-8 space-y-4">{records.map(r=><article key={r.id} className="hsja-card p-5"><h2 className="text-xl font-bold text-primary">{r.title}</h2><p className="mt-3 whitespace-pre-wrap">{r.body}</p></article>)}</section>}

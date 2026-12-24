import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/prisma";
import { requireOrganizationRole } from "@/lib/auth/permissions";
import { WorkspaceEditor } from "@/components/admin/workspace-editor";
async function Content(){await connection();const {organizationId}=await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"]);const [records,branches,batches]=await Promise.all([prisma.workspaceRecord.findMany({where:{organizationId},orderBy:{updatedAt:"desc"},take:500}),prisma.branch.findMany({where:{organizationId},select:{id:true,name:true}}),prisma.batch.findMany({where:{branch:{organizationId}},select:{id:true,name:true,branchId:true}})]);return <div className="space-y-5"><h1 className="text-2xl font-bold text-primary">Content & operations workspace</h1><p>Manage content, notices and basic organisational registers. Financial transactions and student records remain in their dedicated modules. Latest 500 records.</p><WorkspaceEditor records={records.map(r=>({id:r.id,kind:r.kind,title:r.title,body:r.body,status:r.status,branchId:r.branchId,batchId:r.batchId,eventDate:r.eventDate?.toISOString()||null,imageUrl:r.imageUrl,targetPage:r.targetPage}))} branches={branches} batches={batches}/></div>}
export default function Page(){return <Suspense fallback={<p>Loading workspace…</p>}><Content/></Suspense>}

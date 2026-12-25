import {Suspense} from "react";
import {connection} from "next/server";
import {prisma} from "@/lib/prisma";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {AssignmentForm} from "@/components/admin/assignment-form";
async function Content(){await connection();const {organizationId}=await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"EDUCATION");const [batches,teachers,assignments]=await Promise.all([prisma.batch.findMany({where:{branch:{organizationId}},select:{id:true,name:true,branchId:true}}),prisma.branchMembership.findMany({where:{role:"TEACHER",status:"ACTIVE",branch:{organizationId,status:"ACTIVE"},user:{status:"ACTIVE"}},select:{branchId:true,user:{select:{id:true,name:true}}}}),prisma.batchTeacher.findMany({where:{batch:{branch:{organizationId}}},select:{batchId:true,teacherId:true,batch:{select:{name:true}},teacher:{select:{name:true}}}})]);return <section className="space-y-4"><h1 className="text-2xl font-bold text-primary">Teacher assignments</h1><AssignmentForm batches={batches} teachers={teachers.map(t=>({...t.user,branchId:t.branchId}))} assignments={assignments.map(a=>({batchId:a.batchId,teacherId:a.teacherId,batch:a.batch.name,teacher:a.teacher.name}))}/></section>}
export default function Page(){return <Suspense fallback={<p>Loading assignments…</p>}><Content/></Suspense>}

import {Suspense} from "react";
import {connection} from "next/server";
import {prisma} from "@/lib/prisma";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {RoleEditor} from "@/components/admin/role-editor";
async function Content(){await connection();const {organizationId,user}=await requireOrganizationRole(["SUPER_ADMIN"]);const users=await prisma.user.findMany({where:{id:{not:user.id},status:"ACTIVE",OR:[{branchMemberships:{some:{branch:{organizationId},role:{in:["TEACHER","STAFF","BRANCH_ADMIN"]},status:"ACTIVE"}}},{organizationRoles:{some:{organizationId}}}],NOT:{organizationRoles:{some:{organizationId:{not:organizationId}}}}},select:{id:true,name:true,email:true,organizationRoles:{where:{organizationId},select:{role:true}}},take:200});return <section className="space-y-4"><h1 className="text-2xl font-bold text-primary">Central admin roles</h1><p>Super Admin only. Grants central management access. Use Admin action delegation to restrict grouped operations; revoking the role removes central access.</p><RoleEditor users={users.map(u=>({id:u.id,name:u.name,email:u.email,central:u.organizationRoles.some(r=>r.role==="CENTRAL_ADMIN")}))}/></section>}
export default function Page(){return <Suspense fallback={<p>Loading role management…</p>}><Content/></Suspense>}

import { auth } from "@/lib/auth/server";
import { prisma } from "@/lib/prisma";
import { portalForRole } from "@/lib/auth/portal-routes";
import { redirect } from "next/navigation";
export type PortalRole = "BRANCH_ADMIN" | "TEACHER" | "STAFF";
export async function checkBranchAccess(role:PortalRole){
 const {data:session}=await auth.getSession();if(!session?.user)return null;
 const user=await prisma.user.findUnique({where:{authUserId:session.user.id},select:{id:true,name:true,email:true,status:true,branchMemberships:{where:{role,status:"ACTIVE",branch:{status:"ACTIVE"}},select:{branchId:true,branch:{select:{name:true,organizationId:true}}}}}});
 if(!user||user.status!=="ACTIVE"||!user.branchMemberships.length)return null;
 const orgs=[...new Set(user.branchMemberships.map(m=>m.branch.organizationId))];if(orgs.length!==1)return null;
 return {user,organizationId:orgs[0],branchIds:user.branchMemberships.map(m=>m.branchId)};
}
export async function requireBranchAccess(role:PortalRole){const {data:session}=await auth.getSession();if(!session?.user)redirect(portalForRole(role)?.login||"/auth/sign-in");const result=await checkBranchAccess(role);if(!result)redirect("/unauthorized");return result;}

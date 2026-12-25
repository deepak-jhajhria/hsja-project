export const metadata = { robots: { index: false, follow: false } };
import {Suspense} from "react";
import {connection} from "next/server";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {visibleAdminGroups} from "@/lib/admin-navigation";
import {centralAccessKind,centralAccessLabels} from "@/lib/auth/admin-role-label";
import {AdminShell} from "@/components/admin/admin-shell";
async function AdminContent({children}:{children:React.ReactNode}){
 await connection();
 const {user,roles,grants,organizationId}=await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"]);
 const isSuper=roles.includes("SUPER_ADMIN");
 const central=user.organizationRoles.find(r=>r.organizationId===organizationId&&r.role==="CENTRAL_ADMIN");
 const roleLabel=isSuper?"Super Admin":centralAccessLabels[centralAccessKind(central?.actionGrants)];
 return <AdminShell groups={visibleAdminGroups(isSuper,grants)} userName={user.name} roleLabel={roleLabel}>{children}</AdminShell>;
}
export default function AdminLayout({children}:{children:React.ReactNode}){return <Suspense fallback={<div className="flex min-h-screen items-center justify-center bg-gray-50"><p className="text-sm text-gray-500">Loading admin panel...</p></div>}><AdminContent>{children}</AdminContent></Suspense>}

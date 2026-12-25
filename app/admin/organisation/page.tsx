import {Suspense} from "react";
import {connection} from "next/server";
import {prisma} from "@/lib/prisma";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {OrganisationForm} from "@/components/admin/organisation-form";
async function Content(){await connection();const {organizationId}=await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"ORGANISATION");const org=await prisma.organization.findUniqueOrThrow({where:{id:organizationId},select:{name:true,registeredName:true,email:true,phone:true,address:true,city:true,state:true,postalCode:true,publicContactApproved:true}});return <div className="space-y-4"><h1 className="text-2xl font-bold text-primary">Organisation settings</h1><OrganisationForm values={{name:org.name,registeredName:org.registeredName,email:org.email,phone:org.phone,address:org.address,city:org.city,state:org.state,postalCode:org.postalCode}} publicContactApproved={org.publicContactApproved}/></div>}
export default function Page(){return <Suspense fallback={<p>Loading settings…</p>}><Content/></Suspense>}

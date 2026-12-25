import {Suspense} from "react";
import {connection} from "next/server";
import Link from "next/link";
import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {admissionsOpen} from "@/lib/application-workflow";
import {ApplicationForm} from "@/components/website/application-form";
export const metadata={title:"Admission application",robots:{index:false,follow:false}};
async function Content(){await connection();const organizationId=await getPublicOrganizationId();const batches=organizationId&&admissionsOpen()?await prisma.batch.findMany({where:{branch:{organizationId,status:"ACTIVE"},course:{status:"ACTIVE"},status:{in:["UPCOMING","RUNNING"]}},select:{id:true,name:true,branch:{select:{name:true}},course:{select:{name:true}}},orderBy:{startDate:"asc"},take:100}):[];return <main className="hsja-container hsja-section max-w-3xl space-y-5"><Link href="/admission" className="underline">Back to admission information</Link><h1 className="hsja-heading">Apply for training</h1><p>Applications are reviewed by HSJA. Availability and fees will be confirmed before enrolment.</p>{admissionsOpen()?<ApplicationForm kind="ADMISSION" targets={batches.map(b=>({id:b.id,label:`${b.course.name} · ${b.branch.name} · ${b.name}`}))}/>:<p>Online applications are not currently open. Please use the admission enquiry form.</p>}<Link href="/application-status" className="underline">Track an application</Link></main>}
export default function Page(){return <Suspense fallback={<p>Loading application…</p>}><Content/></Suspense>}

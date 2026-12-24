import {Suspense} from "react";
import {connection} from "next/server";
import {notFound} from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {ApplicationForm} from "@/components/website/application-form";
import {recruitmentOpen} from "@/lib/application-workflow";
import {ContactForm} from "@/components/website/contact-form";
export const metadata={title:"Opportunity details"};
async function Content({params}:{params:Promise<{id:string}>}){await connection();const {id}=await params;const organizationId=await getPublicOrganizationId();if(!organizationId||!z.string().uuid().safeParse(id).success)notFound();const record=await prisma.workspaceRecord.findFirst({where:{id,organizationId,kind:"JOB",status:"PUBLISHED",branchId:null,batchId:null}});if(!record)notFound();return <main className="hsja-container hsja-section space-y-5"><Link href="/career" className="underline">Back to career awareness</Link><h1 className="hsja-heading">{record.title}</h1>{record.eventDate&&<p>{record.eventDate.toLocaleDateString("en-IN",{timeZone:"UTC"})}</p>}{record.imageUrl&&<div className="relative aspect-video max-w-3xl overflow-hidden rounded-xl"><Image src={record.imageUrl} alt={record.title} fill unoptimized className="object-cover"/></div>}<article className="hsja-card whitespace-pre-wrap break-words p-6">{record.body}</article><div className="hsja-card max-w-2xl p-5"><h2 className="mb-3 text-xl font-bold">Express interest</h2>{recruitmentOpen()&&<ApplicationForm kind="JOB" targets={[{id:record.id,label:record.title}]}/>}<ContactForm initialSubject={`Job opportunity: ${record.title}`.slice(0,160)}/></div></main>}
export default function Page({params}:{params:Promise<{id:string}>}){return <Suspense fallback={<p>Loading details…</p>}><Content params={params}/></Suspense>}

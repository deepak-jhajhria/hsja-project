import {Suspense} from "react";
import {connection} from "next/server";
import Link from "next/link";
import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {todayIndia} from "@/lib/timetable-policy";
import {recruitmentOpen} from "@/lib/application-workflow";
import {getRecruitmentSettings} from "@/lib/recruitment-settings-server";
import {JobApplicationForm} from "@/components/website/job-application-form";
import {brandOrigin,legalBrandName,safeJsonLd} from "@/lib/brand-seo";
import {indexingEnabled} from "@/lib/deployment-policy";
export const metadata={title:"Apply Online for HSJA Jobs in Hisar | 500 Vacancies",description:"Apply for HSJA recruitment in Hisar, Haryana through one official form. Age eligibility 18–50 years, five post preferences, original education certificate details and mandatory masked Aadhaar upload up to 100 KB.",keywords:["apply online jobs Hisar","HSJA recruitment form","HSJA vacancy application","Hisar job application","online recruitment Haryana"],alternates:{canonical:`${brandOrigin}/career/apply`},openGraph:{title:"Apply Online for HSJA Jobs in Hisar",description:"One HSJA recruitment application with five post preferences, 18–50 age eligibility, a unique registration number and downloadable PDF.",url:`${brandOrigin}/career/apply`,siteName:"HSJA",type:"website",locale:"en_IN"},twitter:{card:"summary",title:"Apply Online for HSJA Jobs in Hisar",description:"Official HSJA recruitment application for Hisar, Haryana."},robots:{index:indexingEnabled(process.env),follow:indexingEnabled(process.env)}};
async function Content({searchParams}:{searchParams:Promise<{job?:string}>}){
 await connection();const organizationId=await getPublicOrganizationId();const q=await searchParams;
 const settings=organizationId?await getRecruitmentSettings(organizationId):null;
 const open=Boolean(organizationId&&settings&&recruitmentOpen(settings));
 const jobs=organizationId&&open?await prisma.workspaceRecord.findMany({where:{organizationId,kind:"JOB",status:"PUBLISHED",branchId:null,batchId:null},select:{id:true,title:true},orderBy:{updatedAt:"desc"},take:100}):[];
 const targets=jobs.map(j=>({id:j.id,label:j.title}));
 const structured=indexingEnabled(process.env)?{"@context":"https://schema.org","@type":"WebPage",name:"Apply Online for HSJA Jobs in Hisar",url:`${brandOrigin}/career/apply`,description:"Official HSJA recruitment application in Hisar, Haryana. Age eligibility 18–50 years.",publisher:{"@type":"Organization",name:legalBrandName,url:brandOrigin},isPartOf:{"@type":"WebPage",url:`${brandOrigin}/career`}}:null;
 return <main className="hsja-container hsja-section max-w-4xl space-y-5">
  {structured&&<script type="application/ld+json" dangerouslySetInnerHTML={{__html:safeJsonLd(structured)}}/>}
  <div className="flex flex-wrap gap-4 text-sm"><Link className="underline" href="/career">Back to vacancies</Link><Link className="underline" href="/application-status">Track application / download PDF</Link></div>
  <div className="rounded-2xl bg-primary p-5 text-primary-foreground sm:p-8"><p className="text-sm font-semibold">HSJA · RECRUITMENT · HISAR, HARYANA</p><h1 className="mt-2 text-2xl font-bold sm:text-4xl">Apply Online for HSJA Recruitment</h1><p className="mt-2">Interview-based selection only; no written examination. Submit one application with all five different post preferences. Age eligibility is 18–50 years on the application closing date. Upload only a masked Aadhaar copy (first eight digits hidden), up to 100 KB. Photo and education document scans are optional; bring your original Aadhaar card and original certificates to interview.</p></div>
  {open&&settings?<JobApplicationForm targets={targets} initialTarget={targets.some(t=>t.id===q.job)?q.job!:targets.length===1?targets[0].id:""} resumeEnabled={process.env.HSJA_RESUME_UPLOADS_ENABLED==="true"} today={todayIndia()} applicationStartDate={settings.applicationStartDate} applicationEndDate={settings.applicationEndDate} ageCutoffDate={settings.ageCutoffDate} minimumAge={settings.minimumAge} maximumAge={settings.maximumAge} salaryNote={settings.salaryNote}/>:<section className="hsja-card space-y-2 p-5"><h2 className="text-lg font-bold">Online applications are not currently open.</h2>{settings&&<p>Current application window: {settings.applicationStartDate} to {settings.applicationEndDate} (India dates). Age eligibility: {settings.minimumAge}–{settings.maximumAge} years on {settings.ageCutoffDate}.</p>}<p>Please check the official HSJA Career page for approved updates. Do not send Aadhaar details by email or WhatsApp.</p></section>}
 </main>;
}
export default function Page({searchParams}:{searchParams:Promise<{job?:string}>}){return <Suspense fallback={<p>Loading application form…</p>}><Content searchParams={searchParams}/></Suspense>}

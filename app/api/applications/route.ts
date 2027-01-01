import {NextResponse} from "next/server";
import {createHash,randomBytes,randomUUID,timingSafeEqual} from "node:crypto";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {consumeRateLimit} from "@/lib/security/rate-limit";
import {admissionsOpen,recruitmentOpen,volunteeringOpen} from "@/lib/application-workflow";
import {englishText,normalizedPhone,aadhaarSubmissionKey,validateJobDetails,interviewForDisplay,jobDetailsForDisplay} from "@/lib/recruitment-policy";
import {todayIndia} from "@/lib/timetable-policy";
import {recruitmentSettingsFromRecord} from "@/lib/recruitment-settings";
const schema=z.discriminatedUnion("action",[
 z.object({action:z.literal("submit"),kind:z.enum(["ADMISSION","JOB","VOLUNTEER"]),targetId:z.string().uuid().optional(),name:z.string().trim().min(2).max(100),phone:z.string().trim().regex(/^(?:\+91[- ]?)?[6-9]\d{9}$/),email:z.union([z.string().trim().email().max(254),z.literal("")]),qualification:z.string().trim().max(150),statement:z.string().trim().min(10).max(3000),consent:z.literal("yes"),aadhaarNumber:z.string().regex(/^[0-9]{12}$/).optional(),aadhaarMaskedConfirmation:z.literal("yes").optional(),website:z.string().max(200).optional(),jobDetails:z.unknown().optional(),submissionSecret:z.string().regex(/^[a-f0-9]{64}$/).optional(),emailOtpId:z.string().uuid().optional()}),
 z.object({action:z.literal("track"),reference:z.string().regex(/^HSJA-(ADM|JOB|VOL)-[A-F0-9]{16}$/),secret:z.string().regex(/^[a-f0-9]{64}$/)})]);
const digest=(s:string)=>createHash("sha256").update(s).digest("hex");
export async function POST(req:Request){try{
 const ip=req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";
 const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({message:"Check the application details."},{status:400});const d=parsed.data;
 const rate=await consumeRateLimit({key:`applications:${d.action}:${ip}`,limit:d.action==="track"?30:5,windowMs:3600000});if(!rate.allowed)return NextResponse.json({message:"Please try again later."},{status:429});
 const organizationId=await getPublicOrganizationId();if(!organizationId)return NextResponse.json({message:"Applications are not configured."},{status:503});
 if(d.action==="track"){
  const r=await prisma.publicApplication.findFirst({where:{organizationId,reference:d.reference},select:{trackingHash:true,status:true,kind:true,jobInterview:true,jobDetails:true,documents:{select:{documentKey:true}}}});
  if(!r||!timingSafeEqual(Buffer.from(r.trackingHash,"hex"),Buffer.from(digest(d.secret),"hex")))return NextResponse.json({message:"Invalid reference or tracking code."},{status:404});
  const existing=new Set(r.documents.map(x=>x.documentKey));const uploadAllowed=["PENDING","UNDER_REVIEW","SHORTLISTED","INTERVIEW_SCHEDULED"].includes(r.status);const missingDocuments=uploadAllowed&&r.kind==="JOB"?[{key:"aadhaar-card",category:"IDENTITY",label:"Masked Aadhaar card"},{key:"candidate-signature",category:"SIGNATURE",label:"Candidate signature"}].filter(x=>!existing.has(x.key)):[];
  return NextResponse.json({status:r.status,kind:r.kind,interview:r.kind==="JOB"&&r.status==="INTERVIEW_SCHEDULED"?interviewForDisplay(r.jobInterview):null,missingDocuments},{headers:{"Cache-Control":"private, no-store"}});
 }
 if(d.website)return NextResponse.json({message:"Unable to accept application."},{status:400});
 const recruitmentSettings=d.kind==="JOB"?recruitmentSettingsFromRecord(await prisma.recruitmentSettings.findUnique({where:{organizationId}})):null;
 if(d.kind==="ADMISSION"?!admissionsOpen():d.kind==="JOB"?!recruitmentOpen(recruitmentSettings!):!volunteeringOpen())return NextResponse.json({message:"Applications are not open. Check the published HSJA application dates."},{status:403});
 if(d.kind==="JOB"&&(!d.targetId||!d.submissionSecret||!d.emailOtpId||!d.aadhaarNumber||d.aadhaarMaskedConfirmation!=="yes"||!d.email||!englishText(d.name,2,100)||!englishText(d.email,3,254)||!englishText(d.qualification,0,150)||!englishText(d.statement,10,3000,true)))return NextResponse.json({message:"Enter the 12-digit Aadhaar number, confirm that the masked copy matches it, and complete all required job application details."},{status:400});
 if(d.kind==="JOB"&&process.env.NODE_ENV==="production"&&!process.env.HSJA_RECRUITMENT_DEDUP_SECRET)return NextResponse.json({message:"Recruitment duplicate-protection is not configured. Contact HSJA."},{status:503});
 const secret=d.kind==="JOB"?d.submissionSecret!:randomBytes(32).toString("hex"),reference=`HSJA-${d.kind==="ADMISSION"?"ADM":d.kind==="JOB"?"JOB":"VOL"}-${randomUUID().replaceAll("-","").slice(0,16).toUpperCase()}`;
 const trackingHash=digest(secret);
 const saved=await prisma.$transaction(async tx=>{
  if(d.kind!=="VOLUNTEER"&&!d.targetId)throw new Error("CLOSED");
  if(d.kind==="ADMISSION"&&!await tx.batch.findFirst({where:{id:d.targetId!,status:{in:["UPCOMING","RUNNING"]},branch:{organizationId,status:"ACTIVE"},course:{status:"ACTIVE"}}}))throw new Error("CLOSED");
  if(d.kind==="JOB"){
   const latestRecruitmentSettings=recruitmentSettingsFromRecord(await tx.recruitmentSettings.findUnique({where:{organizationId}}));if(!recruitmentOpen(latestRecruitmentSettings))throw new Error("CLOSED");
   const raw=d.jobDetails as Record<string,unknown>|undefined;const ids=Array.isArray(raw?.preferenceIds)?raw.preferenceIds:[];
   if(ids.length!==5||new Set(ids).size!==5||ids.some(x=>typeof x!=="string")||ids[0]!==d.targetId)throw new Error("PREFERENCES");
   const jobs=await tx.workspaceRecord.findMany({where:{id:{in:ids as string[]},organizationId,kind:"JOB",status:"PUBLISHED",branchId:null,batchId:null},select:{id:true,title:true}});
   if(jobs.length!==5)throw new Error("CLOSED");const byId=new Map(jobs.map(j=>[j.id,j]));const ordered=ids.map(id=>byId.get(String(id))!);const details=validateJobDetails({...raw,preferenceTitles:ordered.map(j=>j.title)},ordered[0].title,todayIndia(),{minimumAge:latestRecruitmentSettings.minimumAge,maximumAge:latestRecruitmentSettings.maximumAge,ageCutoffDate:latestRecruitmentSettings.ageCutoffDate});if(!details||details.version!==2)throw new Error("DETAILS");
   const key=aadhaarSubmissionKey(organizationId,d.aadhaarNumber!);
   const previous=await tx.publicApplication.findUnique({where:{jobSubmissionKey:key},select:{reference:true,trackingHash:true}});
   if(previous){if(previous.trackingHash===trackingHash)return previous.reference;throw new Error("DUPLICATE");}
   const emailOtp=await tx.recruitmentEmailOtp.findFirst({where:{id:d.emailOtpId!,organizationId,email:d.email!.toLowerCase(),verifiedAt:{not:null},consumedAt:null,expiresAt:{gt:new Date()}},select:{id:true}});if(!emailOtp)throw new Error("EMAIL_UNVERIFIED");
   const phone=normalizedPhone(d.phone);const phoneVariants=[phone,`+91${phone}`,`+91 ${phone}`,`+91-${phone}`];
   const old=await tx.publicApplication.findMany({where:{organizationId,kind:"JOB",phone:{in:phoneVariants},name:{equals:d.name,mode:"insensitive"}},select:{jobDetails:true}});
   if(old.some(a=>{const existing=jobDetailsForDisplay(a.jobDetails);return !existing||existing.dob===details.dob;}))throw new Error("DUPLICATE");
   await tx.publicApplication.create({data:{organizationId,kind:"JOB",jobId:d.targetId,name:d.name,email:d.email,phone,qualification:details.education.map(e=>e.level).join(", ").slice(0,150),statement:d.statement,consentAt:new Date(),reference,trackingHash,jobDetails:details,jobSubmissionKey:key}});const consumedOtp=await tx.recruitmentEmailOtp.updateMany({where:{id:emailOtp.id,consumedAt:null},data:{consumedAt:new Date()}});if(consumedOtp.count!==1)throw new Error("EMAIL_UNVERIFIED");
  }else{
   await tx.publicApplication.create({data:{organizationId,kind:d.kind,batchId:d.kind==="ADMISSION"?d.targetId:null,name:d.name,email:d.email||null,phone:d.phone,qualification:d.qualification||null,statement:d.statement,consentAt:new Date(),reference,trackingHash}});
  }
  return reference;
 },{isolationLevel:"Serializable"});
 return NextResponse.json({reference:saved,secret},{status:201,headers:{"Cache-Control":"private, no-store"}});
 }catch(e){const m=e instanceof Error?e.message:"";return NextResponse.json({message:m==="CLOSED"?"One or more selected posts are no longer accepting applications.":m==="PREFERENCES"?"Select five different published post preferences.":m==="EMAIL_UNVERIFIED"?"Verify your email address again before submitting the application.":m==="DETAILS"?"Check the 18–50 age rule, all education certificate details, dates, address, experience and declaration.":m==="DUPLICATE"?"An application already exists for this candidate. Contact HSJA if you believe this is an error.":"Unable to process application. If the connection failed, retry from the same form."},{status:409});}}

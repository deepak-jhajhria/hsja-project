import {NextResponse} from "next/server";
import {createHash} from "node:crypto";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {consumeRateLimit} from "@/lib/security/rate-limit";
import {recruitmentOpen} from "@/lib/application-workflow";
import {jobDetailsForDisplay} from "@/lib/recruitment-policy";
const credentials=z.object({reference:z.string().regex(/^HSJA-JOB-[A-F0-9]{16}$/),secret:z.string().regex(/^[a-f0-9]{64}$/)});
function validPdf(b:Uint8Array){return b.length>=5&&b[0]===37&&b[1]===80&&b[2]===68&&b[3]===70&&b[4]===45;}
function validJpeg(b:Uint8Array){if(b.length<16||b[0]!==0xff||b[1]!==0xd8||b[b.length-2]!==0xff||b[b.length-1]!==0xd9)return false;let i=2;while(i+9<b.length){if(b[i]!==0xff){i++;continue;}const marker=b[i+1];i+=2;if(marker===0xd8||marker===0xd9||marker===0x01||(marker>=0xd0&&marker<=0xd7))continue;const len=(b[i]<<8)|b[i+1];if(len<2||i+len>b.length)return false;if([0xc0,0xc1,0xc2,0xc3,0xc5,0xc6,0xc7,0xc9,0xca,0xcb,0xcd,0xce,0xcf].includes(marker)){const h=(b[i+3]<<8)|b[i+4],w=(b[i+5]<<8)|b[i+6];return w>0&&h>0;}i+=len;}return false;}
function validPng(b:Uint8Array){return b.length>=8&&[137,80,78,71,13,10,26,10].every((x,i)=>b[i]===x);}
export async function POST(req:Request){
 if(!recruitmentOpen())return NextResponse.json({message:"Recruitment uploads are closed."},{status:403});
 try{
  const ip=req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";const rate=await consumeRateLimit({key:`application-documents:${ip}`,limit:30,windowMs:3600000});if(!rate.allowed)return NextResponse.json({message:"Upload limit reached. Please contact HSJA."},{status:429});
  const form=await req.formData();const parsed=credentials.safeParse({reference:form.get("reference"),secret:form.get("secret")});const file=form.get("file");const documentKey=String(form.get("documentKey")||"");const category=String(form.get("category")||"");const label=String(form.get("label")||"");
  if(!parsed.success||!(file instanceof File)||!file.size)return NextResponse.json({message:"Enter your private tracking details and select one document."},{status:400});
  const isIdentity=category==="IDENTITY"&&documentKey==="aadhaar-card";const isPhoto=category==="PHOTO"&&documentKey==="profile-photo";const isEducation=category==="EDUCATION"&&/^education-[0-7]$/.test(documentKey);const isOther=category==="OTHER"&&/^other-[0-3]$/.test(documentKey);
  if(!isIdentity&&!isPhoto&&!isEducation&&!isOther)return NextResponse.json({message:"Invalid document category."},{status:400});
  if(file.size>100*1024)return NextResponse.json({message:"Every recruitment upload must be no larger than 100 KB."},{status:413});
  const bytes=new Uint8Array(await file.arrayBuffer());let valid=false;
  if(isPhoto)valid=file.type==="image/jpeg"&&validJpeg(bytes);
  else if(file.type==="application/pdf")valid=validPdf(bytes);
  else if(file.type==="image/jpeg")valid=validJpeg(bytes);
  else if(file.type==="image/png")valid=validPng(bytes);
  if(!valid)return NextResponse.json({message:"The file content does not match the allowed PDF/JPG/PNG type. Applicant photo must be JPG."},{status:415});
  const org=await getPublicOrganizationId();if(!org)return NextResponse.json({message:"Recruitment unavailable."},{status:503});const {reference,secret}=parsed.data;const trackingHash=createHash("sha256").update(secret).digest("hex");
  await prisma.$transaction(async tx=>{
   const app=await tx.publicApplication.findFirst({where:{organizationId:org,reference,trackingHash,kind:"JOB",status:{in:["PENDING","UNDER_REVIEW","SHORTLISTED","INTERVIEW_SCHEDULED"]}},select:{id:true,jobDetails:true}});if(!app)throw new Error("DENIED");const details=jobDetailsForDisplay(app.jobDetails);
   if(isIdentity){if(label!=="Masked Aadhaar card")throw new Error("MISMATCH");}
   else {if(!details)throw new Error("MISMATCH");if(isEducation){const index=Number(documentKey.slice("education-".length));if(index>=details.education.length||details.education[index]?.level!==label)throw new Error("MISMATCH");}if(isPhoto&&label!=="Passport-size photograph")throw new Error("MISMATCH");if(isOther&&label!=="Additional supporting document")throw new Error("MISMATCH");}
   const total=await tx.applicationDocument.aggregate({where:{application:{organizationId:org}},_sum:{sizeBytes:true},_count:{_all:true}});const applicationTotal=await tx.applicationDocument.aggregate({where:{applicationId:app.id},_sum:{sizeBytes:true}});const existing=await tx.applicationDocument.findUnique({where:{applicationId_documentKey:{applicationId:app.id,documentKey}},select:{sizeBytes:true}});if(!existing&&(total._count._all||0)>=2500)throw new Error("QUOTA");if((total._sum.sizeBytes||0)+file.size-(existing?.sizeBytes||0)>250*1024*1024||(applicationTotal._sum.sizeBytes||0)+file.size-(existing?.sizeBytes||0)>25*1024*1024)throw new Error("QUOTA");
   const extension=file.type==="application/pdf"?"pdf":file.type==="image/png"?"png":"jpg";const safeName=isIdentity?`masked-aadhaar-copy.${extension}`:isPhoto?"applicant-photo.jpg":file.name.replace(/[\\/\x00-\x1f\x7f]/g,"_").slice(0,150)||"document";
   await tx.applicationDocument.upsert({where:{applicationId_documentKey:{applicationId:app.id,documentKey}},create:{applicationId:app.id,documentKey,category,label,fileName:safeName,mimeType:file.type,sizeBytes:file.size,fileData:bytes},update:{category,label,fileName:safeName,mimeType:file.type,sizeBytes:file.size,fileData:bytes}});
  },{isolationLevel:"Serializable"});
  return NextResponse.json({success:true,message:`${label} uploaded successfully.`},{headers:{"Cache-Control":"private, no-store"}});
 }catch(e){const m=e instanceof Error?e.message:"";return NextResponse.json({message:m==="QUOTA"?"Secure document storage is full. Contact HSJA.":m==="MISMATCH"?"This document does not match the qualification details in your application.":"Unable to save document. Check your registration number and private tracking code."},{status:409});}
}

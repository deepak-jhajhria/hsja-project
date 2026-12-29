import {NextResponse} from "next/server";
import {createHash} from "node:crypto";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {consumeRateLimit} from "@/lib/security/rate-limit";
import {jobDetailsForDisplay} from "@/lib/recruitment-policy";
import {getSingleUploadFile,hasJpegSignature,hasPdfSignature,hasPngSignature,isUploadRequestWithinLimit,matchesUploadFileExtension,safeUploadFileName} from "@/lib/upload-validation";
import { assertFileIsClean, MalwareScannerUnavailableError } from "@/lib/security/malware-scanner";
const credentials=z.object({reference:z.string().regex(/^HSJA-JOB-[A-F0-9]{16}$/),secret:z.string().regex(/^[a-f0-9]{64}$/)});
export async function POST(req:Request){
 try{
  const ip=req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";
  const rate=await consumeRateLimit({key:`application-documents:${ip}`,limit:30,windowMs:3600000});
  if(!rate.allowed)return NextResponse.json({message:"Upload limit reached. Please contact HSJA."},{status:429});
  if(!isUploadRequestWithinLimit(req,100*1024))return NextResponse.json({message:"Upload request exceeds the 100 KB per-file limit."},{status:413});
  const form=await req.formData(),parsed=credentials.safeParse({reference:form.get("reference"),secret:form.get("secret")}),file=getSingleUploadFile(form);
  const documentKey=String(form.get("documentKey")||""),category=String(form.get("category")||""),label=String(form.get("label")||"");
  if(!parsed.success||!file||!file.size)return NextResponse.json({message:"Enter your private tracking details and select exactly one document."},{status:400});
  const isIdentity=category==="IDENTITY"&&documentKey==="aadhaar-card",isPhoto=category==="PHOTO"&&documentKey==="profile-photo",isEducation=category==="EDUCATION"&&/^education-[0-7]$/.test(documentKey),isOther=category==="OTHER"&&/^other-[0-3]$/.test(documentKey);
  if(!isIdentity&&!isPhoto&&!isEducation&&!isOther)return NextResponse.json({message:"Invalid document category."},{status:400});
  if(file.size>100*1024)return NextResponse.json({message:"Every recruitment upload must be no larger than 100 KB."},{status:413});
  if(!matchesUploadFileExtension(file.name,file.type))return NextResponse.json({message:"The file extension does not match its declared type."},{status:415});
  const bytes=new Uint8Array(await file.arrayBuffer());let valid=false;
  if(isPhoto)valid=file.type==="image/jpeg"&&hasJpegSignature(bytes);
  else if(file.type==="application/pdf")valid=hasPdfSignature(bytes);
  else if(file.type==="image/jpeg")valid=hasJpegSignature(bytes);
  else if(file.type==="image/png")valid=hasPngSignature(bytes);
  if(!valid)return NextResponse.json({message:"The file content does not match the allowed PDF/JPG/PNG type. Applicant photo must be JPG."},{status:415});
  try { await assertFileIsClean(bytes,file.type); }
  catch(error) {
   if(error instanceof MalwareScannerUnavailableError)return NextResponse.json({message:"Secure file scanning is temporarily unavailable. Please try again later."},{status:503});
   return NextResponse.json({message:"The uploaded file was rejected by malware scanning."},{status:422});
  }
  const org=await getPublicOrganizationId();if(!org)return NextResponse.json({message:"Recruitment unavailable."},{status:503});
  const {reference,secret}=parsed.data,trackingHash=createHash("sha256").update(secret).digest("hex");
  await prisma.$transaction(async tx=>{
   const app=await tx.publicApplication.findFirst({where:{organizationId:org,reference,trackingHash,kind:"JOB",status:{in:["PENDING","UNDER_REVIEW","SHORTLISTED","INTERVIEW_SCHEDULED"]}},select:{id:true,jobDetails:true}});
   if(!app)throw new Error("DENIED");
   const details=jobDetailsForDisplay(app.jobDetails);
   if(isIdentity){if(label!=="Masked Aadhaar card")throw new Error("MISMATCH");}
   else{if(!details)throw new Error("MISMATCH");if(isEducation){const index=Number(documentKey.slice("education-".length));if(index>=details.education.length||details.education[index]?.level!==label)throw new Error("MISMATCH");}if(isPhoto&&label!=="Passport-size photograph")throw new Error("MISMATCH");if(isOther&&label!=="Additional supporting document")throw new Error("MISMATCH");}
   const total=await tx.applicationDocument.aggregate({where:{application:{organizationId:org}},_sum:{sizeBytes:true},_count:{_all:true}});
   const applicationTotal=await tx.applicationDocument.aggregate({where:{applicationId:app.id},_sum:{sizeBytes:true}});
   const existing=await tx.applicationDocument.findUnique({where:{applicationId_documentKey:{applicationId:app.id,documentKey}},select:{sizeBytes:true}});
   if(!existing&&(total._count._all||0)>=2500)throw new Error("QUOTA");
   if((total._sum.sizeBytes||0)+file.size-(existing?.sizeBytes||0)>250*1024*1024||(applicationTotal._sum.sizeBytes||0)+file.size-(existing?.sizeBytes||0)>25*1024*1024)throw new Error("QUOTA");
   const extension=file.type==="application/pdf"?"pdf":file.type==="image/png"?"png":"jpg";
   const fileName=isIdentity?`masked-aadhaar-copy.${extension}`:isPhoto?"applicant-photo.jpg":safeUploadFileName(file.name,"document",150);
   await tx.applicationDocument.upsert({where:{applicationId_documentKey:{applicationId:app.id,documentKey}},create:{applicationId:app.id,documentKey,category,label,fileName,mimeType:file.type,sizeBytes:file.size,fileData:bytes,scanStatus:"CLEAN"},update:{category,label,fileName,mimeType:file.type,sizeBytes:file.size,fileData:bytes,scanStatus:"CLEAN"});
  },{isolationLevel:"Serializable"});
  return NextResponse.json({success:true,message:`${label} uploaded successfully.`},{headers:{"Cache-Control":"private, no-store"}});
 }catch(e){const m=e instanceof Error?e.message:"";return NextResponse.json({message:m==="QUOTA"?"Secure document storage is full. Contact HSJA.":m==="MISMATCH"?"This document does not match the qualification details in your application.":"Unable to save document. Check your registration number and private tracking code."},{status:409});}
}

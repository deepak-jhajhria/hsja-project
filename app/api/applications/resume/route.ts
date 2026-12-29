import {NextResponse} from "next/server";
import {createHash} from "node:crypto";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {consumeRateLimit} from "@/lib/security/rate-limit";
import {recruitmentOpen} from "@/lib/application-workflow";
import {getSingleUploadFile,hasPdfSignature,isUploadRequestWithinLimit,matchesUploadFileExtension,safeUploadFileName} from "@/lib/upload-validation";
import { assertFileIsClean, MalwareScannerUnavailableError } from "@/lib/security/malware-scanner";
const schema=z.object({reference:z.string().regex(/^HSJA-JOB-[A-F0-9]{16}$/),secret:z.string().regex(/^[a-f0-9]{64}$/),consent:z.literal("yes")});
export async function POST(req:Request){
 if(!recruitmentOpen()||process.env.HSJA_RESUME_UPLOADS_ENABLED!=="true")return NextResponse.json({message:"Resume uploads are not enabled."},{status:403});
 try{
  const rate=await consumeRateLimit({key:`resume-ip:${req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown"}`,limit:10,windowMs:3600000});
  if(!rate.allowed)return NextResponse.json({message:"Upload limit reached."},{status:429});
  if(!isUploadRequestWithinLimit(req,100*1024))return NextResponse.json({message:"Upload request exceeds the 100 KB limit."},{status:413});
  const form=await req.formData(),file=getSingleUploadFile(form),parsed=schema.safeParse({reference:form.get("reference"),secret:form.get("secret"),consent:form.get("consent")});
  if(!parsed.success||!file)return NextResponse.json({message:"Enter the private job application reference, tracking code and exactly one PDF."},{status:400});
  if(!file.size||file.size>100*1024||file.type!=="application/pdf"||!matchesUploadFileExtension(file.name,file.type))return NextResponse.json({message:"Only matching PDF resumes up to 100 KB are accepted."},{status:415});
  const bytes=new Uint8Array(await file.arrayBuffer());if(!hasPdfSignature(bytes))return NextResponse.json({message:"Invalid PDF signature."},{status:415});
  try { await assertFileIsClean(bytes,file.type); }
  catch(error) {
   if(error instanceof MalwareScannerUnavailableError)return NextResponse.json({message:"Secure file scanning is temporarily unavailable. Please try again later."},{status:503});
   return NextResponse.json({message:"The uploaded file was rejected by malware scanning."},{status:422});
  }
  const org=await getPublicOrganizationId();if(!org)return NextResponse.json({message:"Recruitment unavailable."},{status:503});
  const d=parsed.data,digest=createHash("sha256").update(d.secret).digest("hex"),fileName=safeUploadFileName(file.name,"resume.pdf",150);
  await prisma.$transaction(async tx=>{
   const a=await tx.publicApplication.findFirst({where:{organizationId:org,reference:d.reference,trackingHash:digest,kind:"JOB",status:"PENDING"},select:{id:true}});
   if(!a)throw new Error("DENIED");
   const previous=await tx.applicationResume.findUnique({where:{applicationId:a.id},select:{sizeBytes:true}});
   const total=await tx.applicationResume.aggregate({where:{application:{organizationId:org}},_sum:{sizeBytes:true},_count:{_all:true}});
   if((!previous&&total._count._all>=500)||(total._sum.sizeBytes||0)-(previous?.sizeBytes||0)+bytes.length>100*1024*1024)throw new Error("QUOTA");
   await tx.applicationResume.upsert({where:{applicationId:a.id},create:{applicationId:a.id,fileName,sizeBytes:bytes.length,fileData:bytes,scanStatus:"CLEAN"},update:{fileName,sizeBytes:bytes.length,fileData:bytes,scanStatus:"CLEAN"});
  },{isolationLevel:"Serializable"});
  return NextResponse.json({success:true,message:"Resume saved privately for review."},{headers:{"Cache-Control":"private, no-store"}});
 }catch(e){return NextResponse.json({message:e instanceof Error&&e.message==="QUOTA"?"Upload storage unavailable. Contact HSJA.":"Unable to save resume. Check tracking details and pending application status."},{status:409});}
}

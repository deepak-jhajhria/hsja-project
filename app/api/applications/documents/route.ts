import {NextResponse} from "next/server";
import {createHash} from "node:crypto";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {getPublicOrganizationId} from "@/lib/public-organization";
import {consumeRateLimit} from "@/lib/security/rate-limit";
import {getSingleUploadFile,hasJpegSignature,hasPdfSignature,hasPngSignature,isUploadRequestWithinLimit,matchesUploadFileExtension} from "@/lib/upload-validation";
const credentials=z.object({reference:z.string().regex(/^HSJA-JOB-[A-F0-9]{16}$/),secret:z.string().regex(/^[a-f0-9]{64}$/)});
export async function POST(req:Request){
 try{
  const ip=req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()||"unknown";
  const rate=await consumeRateLimit({key:`application-documents:${ip}`,limit:30,windowMs:3600000});
  if(!rate.allowed)return NextResponse.json({message:"Upload limit reached. Please contact HSJA."},{status:429});
  if(!isUploadRequestWithinLimit(req,100*1024))return NextResponse.json({message:"Upload request exceeds the 100 KB per-file limit."},{status:413});
  const form=await req.formData(),parsed=credentials.safeParse({reference:form.get("reference"),secret:form.get("secret")}),file=getSingleUploadFile(form);
  const documentKey=String(form.get("documentKey")||""),category=String(form.get("category")||""),label=String(form.get("label")||"");
  if(!parsed.success||!file||!file.size||documentKey!=="aadhaar-card"||category!=="IDENTITY"||label!=="Masked Aadhaar card")return NextResponse.json({message:"Select a valid masked Aadhaar copy and enter your private tracking details."},{status:400});
  if(file.size>100*1024)return NextResponse.json({message:"The masked Aadhaar copy must be no larger than 100 KB."},{status:413});
  if(!matchesUploadFileExtension(file.name,file.type))return NextResponse.json({message:"The file extension does not match its declared type."},{status:415});
  const bytes=new Uint8Array(await file.arrayBuffer());
  const valid=file.type==="application/pdf"?hasPdfSignature(bytes):file.type==="image/jpeg"?hasJpegSignature(bytes):file.type==="image/png"?hasPngSignature(bytes):false;
  if(!valid)return NextResponse.json({message:"The file content must be a valid PDF, JPG or PNG masked Aadhaar copy."},{status:415});
  const org=await getPublicOrganizationId();if(!org)return NextResponse.json({message:"Recruitment unavailable."},{status:503});
  const {reference,secret}=parsed.data,trackingHash=createHash("sha256").update(secret).digest("hex");
  await prisma.$transaction(async tx=>{
   const app=await tx.publicApplication.findFirst({where:{organizationId:org,reference,trackingHash,kind:"JOB",status:{in:["PENDING","UNDER_REVIEW","SHORTLISTED","INTERVIEW_SCHEDULED"]}},select:{id:true}});
   if(!app)throw new Error("DENIED");
   const total=await tx.applicationDocument.aggregate({where:{application:{organizationId:org}},_sum:{sizeBytes:true},_count:{_all:true}});
   const existing=await tx.applicationDocument.findUnique({where:{applicationId_documentKey:{applicationId:app.id,documentKey}},select:{sizeBytes:true}});
   if(!existing&&(total._count._all||0)>=2500)throw new Error("QUOTA");
   if((total._sum.sizeBytes||0)+file.size-(existing?.sizeBytes||0)>250*1024*1024)throw new Error("QUOTA");
   const extension=file.type==="application/pdf"?"pdf":file.type==="image/png"?"png":"jpg";
   await tx.applicationDocument.upsert({where:{applicationId_documentKey:{applicationId:app.id,documentKey}},create:{applicationId:app.id,documentKey,category,label,fileName:`masked-aadhaar-copy.${extension}`,mimeType:file.type,sizeBytes:file.size,fileData:bytes},update:{category,label,fileName:`masked-aadhaar-copy.${extension}`,mimeType:file.type,sizeBytes:file.size,fileData:bytes}});
  },{isolationLevel:"Serializable"});
  return NextResponse.json({success:true,message:"Masked Aadhaar copy uploaded successfully."},{headers:{"Cache-Control":"private, no-store"}});
 }catch(e){const m=e instanceof Error?e.message:"";return NextResponse.json({message:m==="QUOTA"?"Secure document storage is full. Contact HSJA.":"Unable to save the masked Aadhaar copy. Check your registration number and private tracking code."},{status:409});}
}

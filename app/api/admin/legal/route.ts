import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {consumeRateLimit} from "@/lib/security/rate-limit";
import {legalKinds,isPublicLegalKind,requiresValidity,legalIsCurrent,validLegalDate,legalName} from "@/lib/legal-bank-policy";
import {todayIndia} from "@/lib/timetable-policy";
import {uuid,text} from "@/lib/operations-validation";
import {getOptionalSingleUploadFile,hasPdfSignature,isUploadRequestWithinLimit,matchesUploadFileExtension} from "@/lib/upload-validation";
import { assertFileIsClean, MalwareScannerUnavailableError } from "@/lib/security/malware-scanner";
const draft=z.object({kind:z.enum(legalKinds),reference:text(100).min(2),authority:text(150).min(2),issuedOn:z.string().refine(validLegalDate),validUntil:z.string().refine(v=>v===""||validLegalDate(v))});
export async function POST(req:Request){
 const p=await checkApiPermission(["SUPER_ADMIN"]);if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});
 try{
  const limit=await consumeRateLimit({key:`legal-upload:${p.user.id}`,limit:15,windowMs:3600000});
  if(!limit.allowed)return NextResponse.json({message:"Upload limit reached."},{status:429});
  if(!isUploadRequestWithinLimit(req,1048576))return NextResponse.json({message:"Upload request exceeds the 1 MB PDF limit."},{status:413});
  const f=await req.formData(),d=draft.safeParse(Object.fromEntries(f));
  if(!d.success)return NextResponse.json({message:"Invalid registration metadata."},{status:400});
  const v=d.data;if(v.issuedOn>todayIndia()||(v.validUntil&&v.validUntil<v.issuedOn))return NextResponse.json({message:"Invalid issue or expiry dates."},{status:400});
  const file=getOptionalSingleUploadFile(f);if(file===undefined)return NextResponse.json({message:"Select no more than one PDF file."},{status:400});
  let fileData:Uint8Array<ArrayBuffer>|undefined;
  if(file){
   if(!file.size||file.size>1048576||file.type!=="application/pdf"||!matchesUploadFileExtension(file.name,file.type))return NextResponse.json({message:"Only matching PDF files up to 1 MB are accepted."},{status:415});
   const bytes=new Uint8Array(await file.arrayBuffer());if(!hasPdfSignature(bytes))return NextResponse.json({message:"Invalid PDF signature."},{status:415});
   try { await assertFileIsClean(bytes,file.type); }
   catch(error) {
    if(error instanceof MalwareScannerUnavailableError)return NextResponse.json({message:"Secure file scanning is temporarily unavailable. Please try again later."},{status:503});
    return NextResponse.json({message:"The uploaded PDF was rejected by malware scanning."},{status:422});
   }
   fileData=bytes as Uint8Array<ArrayBuffer>;
  }
  await prisma.$transaction(async tx=>{
   const count=await tx.legalRecord.count({where:{organizationId:p.organizationId}});if(count>=100)throw new Error("QUOTA");
   const r=await tx.legalRecord.create({data:{organizationId:p.organizationId,recordedById:p.user.id,kind:v.kind,reference:v.reference,authority:v.authority,issuedOn:new Date(v.issuedOn+"T00:00:00Z"),validUntil:v.validUntil?new Date(v.validUntil+"T00:00:00Z"):null,sizeBytes:fileData?.length||0,...(fileData?{fileData,scanStatus:"CLEAN"}:{})},select:{id:true}});
   await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:"CREATE_LEGAL_DRAFT",entity:"LegalRecord",entityId:r.id}});
  },{isolationLevel:"Serializable"});
  return NextResponse.json({success:true});
 }catch{return NextResponse.json({message:"Unable to save draft or storage limit reached."},{status:409});}
}
const change=z.discriminatedUnion("action",[z.object({action:z.literal("identity"),confirm:z.literal("yes")}),z.object({action:z.enum(["verify","publish","unpublish","archive"]),id:uuid,confirm:z.literal("yes")})]);
export async function PATCH(req:Request){const p=await checkApiPermission(["SUPER_ADMIN"]);if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});const d=change.safeParse(await req.json().catch(()=>null));if(!d.success)return NextResponse.json({message:"Explicit confirmation required."},{status:400});const v=d.data;try{await prisma.$transaction(async tx=>{
 if(v.action==="identity"){await tx.organization.update({where:{id:p.organizationId},data:{registeredName:legalName}});await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:"CONFIRM_REGISTERED_NAME",entity:"Organization",entityId:p.organizationId}});return;}
 const r=await tx.legalRecord.findFirst({where:{id:v.id,organizationId:p.organizationId},select:{id:true,kind:true,reference:true,authority:true,issuedOn:true,validUntil:true,status:true,sizeBytes:true,scanStatus:true}});if(!r||r.status==="ARCHIVED")throw new Error("STATE");
 if(v.action==="verify"){if(r.status!=="DRAFT"||!r.sizeBytes||r.scanStatus!=="CLEAN"||/lorem ipsum|\b0000\b/i.test(r.reference+" "+r.authority)||(requiresValidity(r.kind)&&!r.validUntil))throw new Error("STATE");await tx.legalRecord.update({where:{id:r.id},data:{status:"VERIFIED",reviewedAt:new Date(),reviewedById:p.user.id}});}
 else if(v.action==="publish"){if(r.status!=="VERIFIED"||r.scanStatus!=="CLEAN"||!isPublicLegalKind(r.kind)||!legalIsCurrent(r.issuedOn.toISOString().slice(0,10),r.validUntil?.toISOString().slice(0,10)??null,todayIndia()))throw new Error("STATE");await tx.legalRecord.updateMany({where:{organizationId:p.organizationId,kind:r.kind,publicApproved:true},data:{publicApproved:false}});await tx.legalRecord.update({where:{id:r.id},data:{publicApproved:true}});}
 else if(v.action==="unpublish"){await tx.legalRecord.update({where:{id:r.id},data:{publicApproved:false}});}
 else {await tx.legalRecord.update({where:{id:r.id},data:{status:"ARCHIVED",publicApproved:false}});}
 await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:`LEGAL_${v.action.toUpperCase()}`,entity:"LegalRecord",entityId:r.id}});
 },{isolationLevel:"Serializable"});return NextResponse.json({success:true});}catch{return NextResponse.json({message:"Unable to change status. Verification requires the actual issued PDF; tax orders also require an expiry date. Check state and dates."},{status:409});}}

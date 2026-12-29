import {NextResponse} from "next/server";
import {z} from "zod";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {prisma} from "@/lib/prisma";
import {consumeRateLimit} from "@/lib/security/rate-limit";
import {imageMime,MAX_PUBLIC_IMAGE_BYTES} from "@/lib/media-validation";
import {getSingleUploadFile,isUploadRequestWithinLimit,matchesUploadFileExtension,safeUploadFileName} from "@/lib/upload-validation";
import { assertFileIsClean, MalwareScannerUnavailableError } from "@/lib/security/malware-scanner";
const altSchema=z.string().trim().min(3).max(200).refine(v=>!(/lorem ipsum|\b0000\b/i.test(v)));
export async function POST(req:Request){
 const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"WEBSITE");
 if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});
 try{
  const rate=await consumeRateLimit({key:`public-media:${p.user.id}`,limit:20,windowMs:3600000});
  if(!rate.allowed)return NextResponse.json({message:"Upload limit reached."},{status:429});
  if(!isUploadRequestWithinLimit(req,MAX_PUBLIC_IMAGE_BYTES))return NextResponse.json({message:"Upload request exceeds the 1 MB image limit."},{status:413});
  const form=await req.formData(),file=getSingleUploadFile(form),alt=altSchema.safeParse(form.get("altText"));
  if(!file||!alt.success||form.get("approved")!=="yes")return NextResponse.json({message:"Select exactly one approved public image and descriptive alt text."},{status:400});
  if(!file.size||file.size>MAX_PUBLIC_IMAGE_BYTES)return NextResponse.json({message:"Image must be 1 MB or smaller."},{status:413});
  if(!matchesUploadFileExtension(file.name,file.type))return NextResponse.json({message:"Image extension does not match its declared type."},{status:415});
  const bytes=new Uint8Array(await file.arrayBuffer()),mime=imageMime(bytes);
  if(!mime||mime!==file.type)return NextResponse.json({message:"Only structurally valid matching JPG or PNG images are accepted."},{status:415});
  try { await assertFileIsClean(bytes,mime); }
  catch(error) {
   if(error instanceof MalwareScannerUnavailableError)return NextResponse.json({message:"Secure file scanning is temporarily unavailable. Please try again later."},{status:503});
   return NextResponse.json({message:"The uploaded image was rejected by malware scanning."},{status:422});
  }
  const fileName=safeUploadFileName(file.name,"image",160);
  const record=await prisma.$transaction(async tx=>{
   const total=await tx.mediaAsset.aggregate({where:{organizationId:p.organizationId},_sum:{sizeBytes:true},_count:{_all:true}});
   if(total._count._all>=500||(total._sum.sizeBytes||0)+bytes.length>100*1024*1024)throw new Error("QUOTA");
   const r=await tx.mediaAsset.create({data:{organizationId:p.organizationId,uploadedById:p.user.id,fileName,mimeType:mime,sizeBytes:bytes.length,fileData:bytes,altText:alt.data,scanStatus:"CLEAN"},select:{id:true}});
   await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:"UPLOAD_PUBLIC_MEDIA_DRAFT",entity:"MediaAsset",entityId:r.id}});
   return r;
  },{isolationLevel:"Serializable"});
  return NextResponse.json({success:true,id:record.id},{status:201});
 }catch(e){return NextResponse.json({message:e instanceof Error&&e.message==="QUOTA"?"Media storage limit reached; contact an administrator.":"Unable to upload image."},{status:409});}
}
const statusSchema=z.object({id:z.string().uuid(),status:z.enum(["DRAFT","PUBLISHED","ARCHIVED"]),altText:altSchema});
export async function PATCH(req:Request){const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"WEBSITE");if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});const parsed=statusSchema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({message:"Invalid media status or alt text."},{status:400});try{await prisma.$transaction(async tx=>{const d=parsed.data;const changed=await tx.mediaAsset.updateMany({where:{id:d.id,organizationId:p.organizationId,...(d.status==="PUBLISHED"?{scanStatus:"CLEAN" as const}:{})},data:{status:d.status,altText:d.altText}});if(changed.count!==1)throw new Error("NOT_FOUND");await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:`MEDIA_${d.status}`,entity:"MediaAsset",entityId:d.id}});},{isolationLevel:"Serializable"});return NextResponse.json({success:true});}catch{return NextResponse.json({message:"Unable to update media."},{status:409});}}

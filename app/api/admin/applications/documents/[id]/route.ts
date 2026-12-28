import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){
 const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"APPLICATIONS");if(!p.authorized)return new NextResponse(null,{status:p.status});
 const {id}=await params;if(!z.string().uuid().safeParse(id).success)return new NextResponse(null,{status:404});
 const r=await prisma.applicationDocument.findFirst({where:{id,application:{organizationId:p.organizationId,kind:"JOB"}},select:{fileData:true,fileName:true,mimeType:true,sizeBytes:true}});if(!r)return new NextResponse(null,{status:404});
 const safeName=r.fileName.replace(/[\r\n"\\]/g,"_").slice(0,120)||"document";
 return new NextResponse(new Uint8Array(r.fileData),{headers:{"Content-Type":r.mimeType,"Content-Length":String(r.sizeBytes),"Content-Disposition":`attachment; filename="${safeName}"`,"X-Content-Type-Options":"nosniff","Cache-Control":"private, no-store","Content-Security-Policy":"default-src 'none'; sandbox","X-Robots-Tag":"noindex, nofollow"}});
}
export async function PATCH(req:Request,{params}:{params:Promise<{id:string}>}){
 const p=await checkApiPermission(["SUPER_ADMIN"],"APPLICATIONS");if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});const {id}=await params;const parsed=z.object({confirm:z.literal("DELETE")}).safeParse(await req.json().catch(()=>null));if(!z.string().uuid().safeParse(id).success||!parsed.success)return NextResponse.json({message:"Explicit deletion confirmation required."},{status:400});
 try{const d=await prisma.applicationDocument.findFirst({where:{id,application:{organizationId:p.organizationId,kind:"JOB"}},select:{id:true,applicationId:true,category:true}});if(!d)throw new Error("NOT_FOUND");await prisma.$transaction(async tx=>{await tx.applicationDocument.delete({where:{id:d.id}});await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:"DELETE_RECRUITMENT_DOCUMENT",entity:"PublicApplication",entityId:d.applicationId}});});return NextResponse.json({success:true});}catch{return NextResponse.json({message:"Unable to remove document."},{status:409});}
}

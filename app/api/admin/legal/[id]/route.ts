import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {consumeRateLimit} from "@/lib/security/rate-limit";
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){
 const p=await checkApiPermission(["SUPER_ADMIN"]);
 if(!p.authorized)return new NextResponse(null,{status:p.status});
 const {id}=await params;
 if(!z.string().uuid().safeParse(id).success)return new NextResponse(null,{status:404});
 const rate=await consumeRateLimit({key:`legal-document-download:${p.user.id}`,limit:60,windowMs:3600000});
 if(!rate.allowed)return NextResponse.json({message:"Download limit reached."},{status:429,headers:{"Retry-After":String(Math.max(1,Math.ceil((rate.resetAt.getTime()-Date.now())/1000)))}});
 const record=await prisma.legalRecord.findFirst({where:{id,organizationId:p.organizationId,scanStatus:"CLEAN"},select:{fileData:true}});
 if(!record?.fileData)return new NextResponse(null,{status:404});
 await prisma.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:"DOWNLOAD_LEGAL_DOCUMENT",entity:"LegalRecord",entityId:id}});
 return new NextResponse(Buffer.from(record.fileData),{headers:{"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="legal-document.pdf"',"Cache-Control":"private, no-store, max-age=0","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; sandbox","X-Robots-Tag":"noindex, nofollow"}});
}

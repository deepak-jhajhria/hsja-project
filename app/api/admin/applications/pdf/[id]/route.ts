import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {applicationPdf} from "@/lib/recruitment-pdf";
import {jobDetailsForDisplay} from "@/lib/recruitment-policy";
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){
 const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"APPLICATIONS");if(!p.authorized)return new NextResponse(null,{status:p.status});
 const {id}=await params;if(!z.string().uuid().safeParse(id).success)return new NextResponse(null,{status:404});
 const r=await prisma.publicApplication.findFirst({where:{id,organizationId:p.organizationId,kind:"JOB"},select:{reference:true,name:true,email:true,phone:true,qualification:true,statement:true,createdAt:true,jobId:true,job:{select:{title:true}},jobDetails:true,documents:{where:{documentKey:"profile-photo"},select:{fileData:true},take:1}}});if(!r)return new NextResponse(null,{status:404});
 return new NextResponse(new Uint8Array(applicationPdf({...r,jobDetails:jobDetailsForDisplay(r.jobDetails),photoBytes:r.documents[0]?.fileData??null})),{headers:{"Content-Type":"application/pdf","Content-Disposition":`attachment; filename="${r.reference}.pdf"`,"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","X-Robots-Tag":"noindex, nofollow"}});
}

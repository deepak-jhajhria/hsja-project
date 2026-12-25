import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
export async function GET(_req:Request,{params}:{params:Promise<{id:string}>}){const p=await checkApiPermission(["SUPER_ADMIN"]);if(!p.authorized)return new NextResponse(null,{status:p.status});const {id}=await params;if(!z.string().uuid().safeParse(id).success)return new NextResponse(null,{status:404});const record=await prisma.legalRecord.findFirst({where:{id,organizationId:p.organizationId},select:{fileData:true}});if(!record?.fileData)return new NextResponse(null,{status:404});return new NextResponse(Buffer.from(record.fileData),{headers:{"Content-Type":"application/pdf","Content-Disposition":'attachment; filename="legal-document.pdf"',"Cache-Control":"private, no-store","X-Content-Type-Options":"nosniff","Content-Security-Policy":"default-src 'none'; sandbox"}});}

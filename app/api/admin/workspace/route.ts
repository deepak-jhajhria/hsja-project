import { NextResponse } from "next/server";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkApiPermission } from "@/lib/auth/api-permissions";
import { isWorkspaceKind, publicKinds, managedPages } from "@/lib/workspace-kinds";
const schema=z.object({id:z.string().uuid().optional(),kind:z.string().refine(isWorkspaceKind),title:z.string().trim().min(2).max(200),body:z.string().trim().min(1).max(20000),status:z.enum(["DRAFT","PUBLISHED","ARCHIVED"]),branchId:z.string().uuid().nullable(),batchId:z.string().uuid().nullable(),eventDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/).nullable(),targetPage:z.enum(managedPages).nullable(),imageUrl:z.string().max(1000).refine(v=>{if(/^\/(?!\/)[a-zA-Z0-9_./-]+$/.test(v))return true;try{const u=new URL(v);return u.protocol==="https:"&&!!u.hostname&&!u.username&&!u.password;}catch{return false;}}).nullable()});
export async function POST(request:Request){
 const permission=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],["WEBSITE","EDUCATION","STAFF","COMMUNICATION"]);if(!permission.authorized)return NextResponse.json({message:permission.message},{status:permission.status});
 try {const parsed=schema.safeParse(await request.json());if(!parsed.success)return NextResponse.json({message:"Invalid record details."},{status:400});const {id,kind,eventDate,...fields}=parsed.data;if(!isWorkspaceKind(kind))return NextResponse.json({message:"Invalid category"},{status:400});
 if(publicKinds.includes(kind)&&fields.status==="PUBLISHED"&&/lorem ipsum|\b0000\b/i.test(fields.title+" "+fields.body))return NextResponse.json({message:"Replace placeholder content before publishing."},{status:400});
 if(kind==="WEBSITE_SECTION"&&!fields.targetPage)return NextResponse.json({message:"Choose a website page."},{status:400});
 if(kind==="GALLERY"&&fields.status==="PUBLISHED"&&!fields.imageUrl)return NextResponse.json({message:"An authorised image URL is required."},{status:400});
 if(kind==="EVENT"&&fields.status==="PUBLISHED"&&!eventDate)return NextResponse.json({message:"Event date is required."},{status:400});
 if(fields.branchId&&!await prisma.branch.findFirst({where:{id:fields.branchId,organizationId:permission.organizationId},select:{id:true}}))return NextResponse.json({message:"Invalid branch."},{status:400});
 if(fields.batchId&&(!fields.branchId||!await prisma.batch.findFirst({where:{id:fields.batchId,branchId:fields.branchId,branch:{organizationId:permission.organizationId}},select:{id:true}})))return NextResponse.json({message:"Invalid batch."},{status:400});
 if(publicKinds.includes(kind)&&(fields.branchId||fields.batchId))return NextResponse.json({message:"Public content must use organisation scope."},{status:400});
 const date=eventDate?new Date(eventDate+"T00:00:00.000Z"):null;if(date&&(Number.isNaN(date.getTime())||date.toISOString().slice(0,10)!==eventDate))return NextResponse.json({message:"Invalid date."},{status:400});
 const record=await prisma.$transaction(async tx=>{const data={...fields,targetPage:kind==="WEBSITE_SECTION"?fields.targetPage:null,kind,eventDate:date};let record;if(id){const existing=await tx.workspaceRecord.findFirst({where:{id,organizationId:permission.organizationId,kind}});if(!existing)throw new Error("NOT_FOUND");record=await tx.workspaceRecord.update({where:{id},data});}else{record=await tx.workspaceRecord.create({data:{...data,organizationId:permission.organizationId,createdById:permission.user.id}});}await tx.auditLog.create({data:{organizationId:permission.organizationId,actorId:permission.user.id,action:id?"UPDATE":"CREATE",entity:kind,entityId:record.id}});return record;});return NextResponse.json({success:true,id:record.id});
 }catch(e){return NextResponse.json({message:e instanceof Error&&e.message==="NOT_FOUND"?"Record not found.":"Unable to save record."},{status:e instanceof Error&&e.message==="NOT_FOUND"?404:500});}
}

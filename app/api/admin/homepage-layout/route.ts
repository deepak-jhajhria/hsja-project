import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {homeBlocks,parseHomeLayout} from "@/lib/homepage-layout";
const input=z.object({action:z.enum(["save","reset"]),order:z.string().max(1000).optional()});
export async function POST(req:Request){const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"WEBSITE");if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});const parsed=input.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({message:"Invalid homepage layout."},{status:400});const d=parsed.data;const order=d.action==="reset"?[...homeBlocks]:parseHomeLayout((d.order||"").split(/\r?\n/).map(x=>x.trim()).filter(Boolean));if(!order)return NextResponse.json({message:"Use unique supported section keys, one per line."},{status:400});try{await prisma.$transaction(async tx=>{await tx.organization.update({where:{id:p.organizationId},data:{homepageLayout:order}});await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,entity:"Organization",entityId:p.organizationId,action:"UPDATE_HOMEPAGE_LAYOUT"}});});return NextResponse.json({success:true});}catch{return NextResponse.json({message:"Unable to save homepage layout."},{status:409});}}

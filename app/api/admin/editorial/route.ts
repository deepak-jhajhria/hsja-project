import {NextResponse} from "next/server";
import {z} from "zod";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {prisma} from "@/lib/prisma";
import {changeEditorial,isEditorialKey,readEditorial,validateEditorialCopy} from "@/lib/editorial-policy";

const input=z.object({
 key:z.string().refine(isEditorialKey),
 revision:z.string().regex(/^(0|[1-9]\d{0,15})$/).transform(Number).refine(Number.isSafeInteger),
 action:z.enum(["save","publish","discard","restore"]),
 title:z.string().max(150).optional(),body:z.string().max(2000).optional(),
 seoTitle:z.string().max(100).optional(),seoDescription:z.string().max(320).optional(),
 confirm:z.literal("yes").optional(),
});
export async function GET(){
 const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"WEBSITE");
 if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});
 const org=await prisma.organization.findUniqueOrThrow({where:{id:p.organizationId},select:{websiteEditorial:true}});
 return NextResponse.json({entries:readEditorial(org.websiteEditorial)},{headers:{"Cache-Control":"no-store"}});
}
export async function POST(req:Request){
 const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"WEBSITE");
 if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});
 const parsed=input.safeParse(await req.json().catch(()=>null));
 if(!parsed.success)return NextResponse.json({message:"Invalid page, revision or text."},{status:400});
 const d=parsed.data;
 if(d.action!=="save"&&d.confirm!=="yes")return NextResponse.json({message:"Explicit confirmation is required."},{status:400});
 if(d.action==="save"&&!validateEditorialCopy(d))return NextResponse.json({message:"Enter plain text within the displayed limits."},{status:400});
 try{
  const saved=await prisma.$transaction(async tx=>{
   const org=await tx.organization.findUniqueOrThrow({where:{id:p.organizationId},select:{websiteEditorial:true}});
   const next=changeEditorial(org.websiteEditorial,d.key,d.revision,d.action,d);
   if(!next)return false;
   await tx.organization.update({where:{id:p.organizationId},data:{websiteEditorial:next}});
   await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,entity:"WebsiteEditorial",entityId:d.key,action:`EDITORIAL_${d.action.toUpperCase()}`}});
   return true;
  },{isolationLevel:"Serializable"});
  if(!saved)return NextResponse.json({message:"This revision changed or the action is unavailable. Refresh before trying again."},{status:409});
  return NextResponse.json({success:true});
 }catch{return NextResponse.json({message:"Could not save. Refresh before retrying."},{status:409});}
}

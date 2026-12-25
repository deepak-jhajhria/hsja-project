import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {previewAutomation,executeAutomation} from "@/lib/automation-server";
const schema=z.discriminatedUnion("action",[
 z.object({action:z.literal("configure"),fee:z.enum(["on","off"]),compliance:z.enum(["on","off"]),confirm:z.literal("yes")}),
 z.object({action:z.literal("run"),confirm:z.literal("yes")})
]);
const headers={"Cache-Control":"no-store"};
export async function GET(){const p=await checkApiPermission(["SUPER_ADMIN"]);if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status,headers});try{return NextResponse.json(await previewAutomation(p.organizationId),{headers});}catch{return NextResponse.json({message:"Preview unavailable. Check capacity and database."},{status:409,headers});}}
export async function POST(req:Request){
 const p=await checkApiPermission(["SUPER_ADMIN"]);if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status,headers});
 const input=schema.safeParse(await req.json().catch(()=>null));if(!input.success)return NextResponse.json({message:"Invalid automation request."},{status:400,headers});
 const d=input.data;
 try{
 if(d.action==="configure"){
 await prisma.$transaction(async tx=>{
 const actor=await tx.user.findFirst({where:{id:p.user.id,status:"ACTIVE",authUserId:{not:null},organizationRoles:{some:{organizationId:p.organizationId,role:"SUPER_ADMIN"},every:{organizationId:p.organizationId}}},select:{id:true,email:true}});
 if(!actor||(d.compliance==="on"&&(!actor.email||!z.string().email().safeParse(actor.email).success)))throw new Error("DENIED");
 await tx.organization.update({where:{id:p.organizationId},data:{automationSettings:{fee:d.fee==="on",compliance:d.compliance==="on",ownerId:actor.id}}});
 await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:actor.id,entity:"Organization",entityId:p.organizationId,action:"CONFIGURE_AUTOMATION"}});
 },{isolationLevel:"Serializable"});return NextResponse.json({success:true},{headers});
 }
 const run=await executeAutomation(p.organizationId,p.user.id);return NextResponse.json({success:true,run},{headers});
 }catch{return NextResponse.json({message:"Automation not confirmed. Check environment, configured owner, capacity and execution history before retrying."},{status:409,headers});}
}

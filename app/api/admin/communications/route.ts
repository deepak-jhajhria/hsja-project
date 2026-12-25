import {NextResponse} from "next/server";
import {z} from "zod";
import {Resend} from "resend";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {consumeRateLimit} from "@/lib/security/rate-limit";
import {readCommunication,complianceSummary} from "@/lib/communication-policy";
import {todayIndia} from "@/lib/timetable-policy";
const input=z.discriminatedUnion("action",[
 z.object({action:z.literal("template"),subject:z.string().trim().min(3).max(120).refine(v=>!/[\r\n]/.test(v)),note:z.string().trim().min(3).max(1000)}),
 z.object({action:z.literal("send"),requestId:z.string().uuid(),kind:z.enum(["TEST","COMPLIANCE"]),confirm:z.literal("yes")})
]);
export async function POST(req:Request){const p=await checkApiPermission(["SUPER_ADMIN"]);if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});const parsed=input.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({message:"Invalid communication request."},{status:400});const d=parsed.data;try{
 if(d.action==="template"){await prisma.$transaction(async tx=>{await tx.organization.update({where:{id:p.organizationId},data:{communicationTemplate:{subject:d.subject,note:d.note}}});await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,entity:"Organization",entityId:p.organizationId,action:"UPDATE_COMPLIANCE_EMAIL_TEMPLATE"}});});return NextResponse.json({success:true});}
 const key=process.env.RESEND_API_KEY,from=process.env.EMAIL_FROM;if(process.env.HSJA_MANUAL_EMAIL_ENABLED!=="true"||!key||!from)return NextResponse.json({message:"Manual email disabled or not configured."},{status:503});
 const rate=await consumeRateLimit({key:`manual-email:${p.organizationId}`,limit:5,windowMs:3600000});if(!rate.allowed)return NextResponse.json({message:"Email request limit reached."},{status:429});
 const info=await prisma.$transaction(async tx=>{const user=await tx.user.findFirst({where:{id:p.user.id,status:"ACTIVE",organizationRoles:{some:{organizationId:p.organizationId,role:"SUPER_ADMIN"}}},select:{email:true}});if(!user?.email||!z.string().email().safeParse(user.email).success)throw new Error("EMAIL");const org=await tx.organization.findUniqueOrThrow({where:{id:p.organizationId},select:{communicationTemplate:true}});const records=await tx.legalRecord.findMany({where:{organizationId:p.organizationId,status:"VERIFIED",validUntil:{not:null}},select:{status:true,validUntil:true}});await tx.communicationDelivery.create({data:{id:d.requestId,organizationId:p.organizationId,actorId:p.user.id,kind:d.kind}});await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,entity:"CommunicationDelivery",entityId:d.requestId,action:"REQUEST_MANUAL_EMAIL"}});return {email:user.email,template:readCommunication(org.communicationTemplate),summary:complianceSummary(records,todayIndia())};},{isolationLevel:"Serializable"});
 let status="UNKNOWN",providerId:string|null=null;
 try{const result=await new Resend(key).emails.send({from,to:info.email,subject:d.kind==="TEST"?"HSJA email configuration test":info.template.subject,text:d.kind==="TEST"?"This test was requested by your HSJA Super Admin account. No password, OTP or payment information is included.":`${info.template.note}\n\nVerified records past validity: ${info.summary.expired}\nVerified records expiring within 30 days: ${info.summary.due}\n\nReview the private HSJA Legal & Compliance Centre. This is a manual reminder, not a statutory compliance opinion.`});if(result.data?.id&&!result.error){status="ACCEPTED";providerId=result.data.id;}else if(result.error)status="FAILED";}catch{/* No automatic retry of ambiguous send. */}
 await prisma.communicationDelivery.update({where:{id:d.requestId},data:{status,providerId,processedAt:new Date()}});
 return status==="ACCEPTED"?NextResponse.json({success:true}):NextResponse.json({message:"Provider acceptance not confirmed. Review history and Resend dashboard before trying again."},{status:502});
 }catch{return NextResponse.json({message:"Email request not confirmed. Check history and your account email before retrying."},{status:409});}}

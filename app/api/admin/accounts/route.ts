import {NextResponse} from "next/server";
import {z} from "zod";
import {Resend} from "resend";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {consumeRateLimit} from "@/lib/security/rate-limit";
import {inviteTemplate,inviteUrl} from "@/lib/account-invite-policy";
import {uuid,text} from "@/lib/operations-validation";
const input=z.discriminatedUnion("action",[z.object({action:z.literal("template"),subject:text(120).min(3).refine(v=>!/[\r\n]/.test(v)),note:text(1000).min(3)}),z.object({action:z.literal("invite"),userId:uuid,requestId:uuid,confirm:z.literal("yes")})]);
export async function POST(req:Request){
 const p=await checkApiPermission(["SUPER_ADMIN"]);if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});const parsed=input.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({message:"Invalid account request."},{status:400});const d=parsed.data;
 try{if(d.action==="template"){await prisma.$transaction(async tx=>{await tx.organization.update({where:{id:p.organizationId},data:{accountInviteTemplate:{subject:d.subject,note:d.note}}});await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:"UPDATE_INVITE_TEMPLATE",entity:"Organization",entityId:p.organizationId}});});return NextResponse.json({success:true});}
 const url=inviteUrl(process.env.HSJA_ACCOUNT_INVITE_SITE_URL);const key=process.env.RESEND_API_KEY,from=process.env.EMAIL_FROM;if(process.env.HSJA_ACCOUNT_INVITES_ENABLED!=="true"||!url||!key||!from)return NextResponse.json({message:"Account invitations are disabled or not configured. Use the existing signup/verification page."},{status:503});
 const rate=await consumeRateLimit({key:`account-invites:${p.organizationId}`,limit:20,windowMs:3600000});if(!rate.allowed)return NextResponse.json({message:"Invitation limit reached."},{status:429});
 const recipient=await prisma.$transaction(async tx=>{
 const user=await tx.user.findFirst({where:{id:d.userId,status:"ACTIVE",authUserId:null,email:{not:null},OR:[{organizationRoles:{some:{organizationId:p.organizationId}}},{branchMemberships:{some:{status:"ACTIVE",branch:{organizationId:p.organizationId,status:"ACTIVE"}}}}]},select:{id:true,name:true,email:true}});if(!user||!user.email||!z.string().email().safeParse(user.email).success)throw new Error("DENIED");
 const recent=await tx.accountInviteDelivery.findFirst({where:{userId:user.id,createdAt:{gte:new Date(Date.now()-24*3600000)}},select:{id:true}});if(recent)throw new Error("RECENT");
 const org=await tx.organization.findUniqueOrThrow({where:{id:p.organizationId},select:{accountInviteTemplate:true}});
 await tx.accountInviteDelivery.create({data:{id:d.requestId,organizationId:p.organizationId,userId:user.id,actorId:p.user.id}});await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:"REQUEST_ACCOUNT_INVITE",entity:"AccountInviteDelivery",entityId:d.requestId}});return {name:user.name,email:user.email,template:inviteTemplate(org.accountInviteTemplate)};
 },{isolationLevel:"Serializable"});
 let status="UNKNOWN",providerId:string|null=null;
 try{const resend=new Resend(key);const result=await resend.emails.send({from,to:recipient.email,subject:recipient.template.subject,text:`Hello ${recipient.name},\n\n${recipient.template.note}\n\nActivate or verify your account: ${url}\n\nNever share your password or verification code. If you did not expect this invitation, contact your training centre.`});if(result.data?.id&&!result.error){status="ACCEPTED";providerId=result.data.id;}else if(result.error){status="FAILED";}}catch{/* Do not retry ambiguous provider outcomes. */}
 await prisma.accountInviteDelivery.update({where:{id:d.requestId},data:{status,providerId,processedAt:new Date()}});
 if(status!=="ACCEPTED")return NextResponse.json({message:"Invitation not confirmed by provider. Check the private delivery history and Resend dashboard before retrying."},{status:502});
 return NextResponse.json({success:true});
 }catch(error){return NextResponse.json({message:error instanceof Error&&error.message==="RECENT"?"An invitation was already attempted in the last 24 hours.":"Unable to save or send invitation. Check account status and delivery history before retrying."},{status:409});}
}

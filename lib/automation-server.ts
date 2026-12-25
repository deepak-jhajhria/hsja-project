import {Resend} from "resend";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import type {Prisma} from "../generated/prisma/client";
import {automationEnabled,readAutomation,indiaPeriod,remainingFee,feeNotice,deliveryStatus} from "@/lib/automation-policy";
import {complianceSummary,readCommunication} from "@/lib/communication-policy";
export function automationGate(org:string){return automationEnabled(process.env.HSJA_AUTOMATION_ENABLED,process.env.HSJA_AUTOMATION_ORGANIZATION_ID,org);}
export function emailGate(){return process.env.HSJA_AUTOMATION_EMAIL_ENABLED==="true"&&!!process.env.RESEND_API_KEY&&!!process.env.EMAIL_FROM;}
async function activeOwner(tx:Prisma.TransactionClient,org:string,id:string){return tx.user.findFirst({where:{id,status:"ACTIVE",authUserId:{not:null},organizationRoles:{some:{organizationId:org,role:"SUPER_ADMIN"},every:{organizationId:org}}},select:{id:true,email:true}});}
async function snapshot(tx:Prisma.TransactionClient,org:string,now:Date){
 const organization=await tx.organization.findUniqueOrThrow({where:{id:org},select:{automationSettings:true,communicationTemplate:true}});
 const settings=readAutomation(organization.automationSettings),period=indiaPeriod(now);
 const owner=settings.ownerId?await activeOwner(tx,org,settings.ownerId):null;
 const records=await tx.legalRecord.findMany({where:{organizationId:org,status:"VERIFIED",validUntil:{not:null}},select:{status:true,validUntil:true}});
 const summary=complianceSummary(records,period.day);
 const admissions=settings.fee&&owner?await tx.admission.findMany({
  where:{status:"CONFIRMED",branch:{organizationId:org,status:"ACTIVE"},
   batch:{status:"RUNNING",branch:{organizationId:org,status:"ACTIVE"}},
   student:{organizationId:org,user:{status:"ACTIVE",authUserId:{not:null},allowOptionalReminders:true,
    branchMemberships:{some:{role:"STUDENT",status:"ACTIVE",branch:{organizationId:org,status:"ACTIVE"}}}}}},
  select:{branchId:true,courseFee:true,
   student:{select:{userId:true,user:{select:{branchMemberships:{
    where:{role:"STUDENT",status:"ACTIVE",branch:{organizationId:org,status:"ACTIVE"}},select:{branchId:true}}}}}},
   payments:{where:{status:"COMPLETED",paidAt:{not:null}},select:{amount:true,
    refunds:{where:{status:"COMPLETED",processedAt:{not:null}},select:{amount:true}}}}},
  orderBy:{id:"asc"},take:501
 }):[];
 if(admissions.length>500)throw new Error("CAPACITY");
 const users=new Set<string>();
 for(const a of admissions){if(!a.student.user.branchMemberships.some(m=>m.branchId===a.branchId))continue;
 if(remainingFee(a.courseFee.toFixed(2),a.payments.map(p=>({amount:p.amount.toFixed(2),refunds:p.refunds.map(r=>r.amount.toFixed(2))})))>BigInt(0))users.add(a.student.userId);}
 const previous=await tx.automationDelivery.findMany({where:{organizationId:org,period:period.week,kind:"FEE_IN_APP"},select:{userId:true}});
 const sent=new Set(previous.map(x=>x.userId));
 const candidates=[...users].filter(id=>!sent.has(id)).sort();
 // At most one compliance attempt per organisation per week, even after owner changes.
 const compliancePrevious=await tx.automationDelivery.findFirst({where:{organizationId:org,period:period.week,kind:"COMPLIANCE_EMAIL"},select:{id:true}});
 const complianceReady=!!(settings.compliance&&owner?.email&&z.string().email().safeParse(owner.email).success&&emailGate()&&!compliancePrevious&&(summary.due+summary.expired>0));
 return {settings,period,owner,summary,candidates,complianceReady,template:readCommunication(organization.communicationTemplate)};
}
export async function previewAutomation(org:string,now=new Date()){
 return prisma.$transaction(async tx=>{const s=await snapshot(tx,org,now);return {period:s.period,ownerActive:!!s.owner,eligibleCount:s.candidates.length,willNotify:Math.min(100,s.candidates.length),complianceReady:s.complianceReady,summary:s.summary};},{isolationLevel:"RepeatableRead"});
}
export async function executeAutomation(org:string,actorId:string|null,now=new Date()){
 if(!automationGate(org))throw new Error("DISABLED");
 const plan=await prisma.$transaction(async tx=>{
 const s=await snapshot(tx,org,now);
 if(!s.owner||(!s.settings.fee&&!s.settings.compliance)|| (actorId&&actorId!==s.owner.id))throw new Error("DENIED");
 const existing=await tx.automationRun.findUnique({where:{organizationId_day:{organizationId:org,day:s.period.day}}});
 if(existing)return {run:existing,email:null};
 const run=await tx.automationRun.create({data:{organizationId:org,ownerId:s.owner.id,day:s.period.day,trigger:actorId?"MANUAL":"SCHEDULER",eligibleCount:s.candidates.length,feeCount:Math.min(100,s.candidates.length),complianceStatus:s.complianceReady?"RESERVED":"SKIPPED"}});
 for(const userId of s.candidates.slice(0,100)){
 const d=await tx.automationDelivery.create({data:{organizationId:org,runId:run.id,userId,kind:"FEE_IN_APP",period:s.period.week,status:"SENT",processedAt:now}});
 await tx.notification.create({data:{id:d.id,organizationId:org,userId,...feeNotice}});
 }
 const email=s.complianceReady?await tx.automationDelivery.create({data:{organizationId:org,runId:run.id,userId:s.owner.id,kind:"COMPLIANCE_EMAIL",period:s.period.week}}):null;
 await tx.auditLog.create({data:{organizationId:org,actorId:s.owner.id,entity:"AutomationRun",entityId:run.id,action:actorId?"AUTOMATION_MANUAL":"AUTOMATION_SCHEDULER_ON_BEHALF"}});
 if(!email){const complete=await tx.automationRun.update({where:{id:run.id},data:{status:"COMPLETED",finishedAt:now}});return {run:complete,email:null};}
 return {run,email:{id:email.id,ownerId:s.owner.id,address:s.owner.email,template:s.template,summary:s.summary}};
 },{isolationLevel:"Serializable",timeout:20000});
 if(!plan.email)return plan.run;
 const email=plan.email;
 let status="UNKNOWN",providerId:string|null=null;
 try{
 const key=process.env.RESEND_API_KEY,from=process.env.EMAIL_FROM;
 const current=await prisma.$transaction(async tx=>{const orgData=await tx.organization.findUniqueOrThrow({where:{id:org},select:{automationSettings:true}});const settings=readAutomation(orgData.automationSettings);return settings.compliance&&settings.ownerId===email.ownerId?activeOwner(tx,org,email.ownerId):null;});
 if(!automationGate(org)||!emailGate()||!key||!from||!email.address||current?.email!==email.address){status="FAILED";}
 else{const result=await new Resend(key).emails.send({from,to:email.address,subject:email.template.subject,text:`${email.template.note}\n\nVerified records past validity: ${email.summary.expired}\nVerified records expiring within 30 days: ${email.summary.due}\n\nReview the private HSJA Legal & Compliance Centre. This is an automated summary, not a statutory compliance opinion.`});providerId=result.error?null:result.data?.id??null;status=deliveryStatus(providerId,!!result.error);}
 }catch{/* Reservation remains unique; never auto-retry an ambiguous provider outcome. */}
 return prisma.$transaction(async tx=>{await tx.automationDelivery.update({where:{id:email.id},data:{status,providerId,processedAt:new Date()}});return tx.automationRun.update({where:{id:plan.run.id},data:{complianceStatus:status,status:status==="ACCEPTED"?"COMPLETED":"ATTENTION",finishedAt:new Date()}});});
}

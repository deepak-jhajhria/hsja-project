import {Resend} from "resend";
import {prisma} from "@/lib/prisma";
import {interviewForDisplay} from "@/lib/recruitment-policy";
import {indiaMonthStart} from "@/lib/recruitment-quota-policy.js";

const FREE_RESEND_DAILY_LIMIT=100;
const FREE_RESEND_MONTHLY_LIMIT=3000;
function configuredFreeMonthlyLimit(){const value=Number(process.env.HSJA_RESEND_FREE_MONTHLY_LIMIT||FREE_RESEND_MONTHLY_LIMIT);return Number.isInteger(value)?Math.max(1,Math.min(FREE_RESEND_MONTHLY_LIMIT,value)):FREE_RESEND_MONTHLY_LIMIT;}
function configuredFreeDailyLimit(){const value=Number(process.env.HSJA_RESEND_FREE_DAILY_LIMIT||FREE_RESEND_DAILY_LIMIT);return Number.isInteger(value)?Math.max(1,Math.min(FREE_RESEND_DAILY_LIMIT,value)):FREE_RESEND_DAILY_LIMIT;}
function dateLabel(at:string){return new Date(at).toLocaleString("en-IN",{timeZone:"Asia/Kolkata",dateStyle:"full",timeStyle:"short"})+" IST";}

async function sendInterviewEmail(to:string,name:string,reference:string,at:string,venue:string){
 const key=process.env.RESEND_API_KEY,from=process.env.EMAIL_FROM;
 if(!key||!from)return {status:"NOT_CONFIGURED" as const,error:"Resend free email is not configured."};
 try{
  const result=await new Resend(key).emails.send({from,to,subject:`HSJA interview call – ${reference}`,text:`Dear ${name},\n\nYour HSJA recruitment interview has been scheduled.\n\nRegistration number: ${reference}\nInterview date and time: ${dateLabel(at)}\nVenue: ${venue}\n\nPlease bring a printed copy of your complete application PDF, your original Aadhaar card and all original educational certificates whose details you entered in the application. HSJA will verify the originals in person. Arrive 15 minutes early. This interview call is not an appointment or guarantee of selection.\n\nTrack your application at https://hsjahisar.org.in/application-status.\n\nHSJA Hindwan Seva Jyoti Association, Hisar, Haryana`});
  if(result.error||!result.data?.id)return {status:"FAILED" as const,error:"Email provider did not confirm acceptance."};
  return {status:"ACCEPTED" as const,providerId:result.data.id};
 }catch{return {status:"FAILED" as const,error:"Email provider request failed."};}
}

/** Dispatch only queued candidate emails. The shared DB quota guard caps recruitment mail at 100 attempts in any rolling 24 hours and 3,000 attempts in each India calendar month. */
export async function dispatchPendingRecruitmentEmails(organizationId:string,maxToSend=FREE_RESEND_DAILY_LIMIT){
 const pendingCount=await prisma.recruitmentNotification.count({where:{channel:"EMAIL",status:{in:["PENDING","NOT_CONFIGURED"]},application:{organizationId}}});
 if(!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM)return {accepted:0,failed:0,pending:pendingCount,notConfigured:true,limitReached:false};
 const freeDailyLimit=configuredFreeDailyLimit();
 const take=Math.max(0,Math.min(freeDailyLimit,Math.floor(maxToSend)));
 const queue=await prisma.recruitmentNotification.findMany({where:{channel:"EMAIL",status:{in:["PENDING","NOT_CONFIGURED"]},application:{organizationId}},select:{id:true,recipient:true,application:{select:{name:true,reference:true,jobInterview:true}}},orderBy:{createdAt:"asc"},take});
 let accepted=0,failed=0,limitReached=false;
 for(const item of queue){
  const claim=await prisma.$transaction(async tx=>{
   await tx.$queryRaw`SELECT pg_advisory_xact_lock(hashtext(${`hsja-resend-free:${organizationId}`}))`;
   const now=new Date();
   const dailyCount=await tx.recruitmentNotification.count({where:{channel:"EMAIL",attemptedAt:{gte:new Date(now.getTime()-24*60*60*1000)},application:{organizationId}}});
   const monthlyCount=await tx.recruitmentNotification.count({where:{channel:"EMAIL",attemptedAt:{gte:indiaMonthStart(now)},application:{organizationId}}});
   if(dailyCount>=freeDailyLimit)return {claimed:false,reason:"daily" as const};
   if(monthlyCount>=configuredFreeMonthlyLimit())return {claimed:false,reason:"monthly" as const};
   const updated=await tx.recruitmentNotification.updateMany({where:{id:item.id,status:{in:["PENDING","NOT_CONFIGURED"]}},data:{status:"SENDING",attemptedAt:now,error:null}});
   return {claimed:updated.count===1,reason:updated.count===1?null:"already-claimed" as const};
  },{isolationLevel:"Serializable"});
  if(!claim.claimed){if(claim.reason==="daily"||claim.reason==="monthly"){limitReached=true;break;}continue;}
  const interview=interviewForDisplay(item.application.jobInterview);
  if(!interview){await prisma.recruitmentNotification.update({where:{id:item.id},data:{status:"FAILED",error:"Interview schedule details are missing."}});failed++;continue;}
  const outcome=await sendInterviewEmail(item.recipient,item.application.name,item.application.reference,interview.at,interview.venue);
  await prisma.recruitmentNotification.update({where:{id:item.id},data:{status:outcome.status,providerId:"providerId" in outcome?outcome.providerId:null,error:"error" in outcome?outcome.error:null,sentAt:outcome.status==="ACCEPTED"?new Date():null}});
  if(outcome.status==="ACCEPTED")accepted++;else if(outcome.status==="FAILED")failed++;
 }
 const remaining=await prisma.recruitmentNotification.count({where:{channel:"EMAIL",status:{in:["PENDING","NOT_CONFIGURED"]},application:{organizationId}}});
 return {accepted,failed,pending:remaining,notConfigured:false,limitReached};
}

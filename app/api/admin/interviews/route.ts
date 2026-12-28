import {NextResponse} from "next/server";
import {randomUUID} from "node:crypto";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {consumeRateLimit} from "@/lib/security/rate-limit";
import {canBulkScheduleJob,parseInterview} from "@/lib/recruitment-policy";
import {recruitmentSettingsFromRecord} from "@/lib/recruitment-settings";
import {dispatchPendingRecruitmentEmails} from "@/lib/recruitment-notifications";

const schema=z.object({references:z.array(z.string().regex(/^HSJA-JOB-[A-F0-9]{16}$/)).min(1).max(100),interviewAt:z.string().max(30),venue:z.string().trim().min(3).max(300),channels:z.array(z.literal("EMAIL")).max(1).default(["EMAIL"])}).refine(d=>new Set(d.references).size===d.references.length,{message:"Duplicate registration numbers."});

export async function POST(req:Request){
 const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"APPLICATIONS");if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});
 const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({message:"Enter valid registration numbers, a future interview date, venue and notification settings."},{status:400});const d=parsed.data;
 const rate=await consumeRateLimit({key:`recruitment-interviews:${p.organizationId}`,limit:10,windowMs:3600000});if(!rate.allowed)return NextResponse.json({message:"Interview scheduling limit reached. Try later."},{status:429});
 const interview=parseInterview(d.interviewAt,d.venue);if(!interview)return NextResponse.json({message:"Enter a valid future interview date/time (IST) and venue."},{status:400});
 const settings=recruitmentSettingsFromRecord(await prisma.recruitmentSettings.findUnique({where:{organizationId:p.organizationId}}));
 const interviewDay=d.interviewAt.slice(0,10);
 if(interviewDay<settings.interviewStartDate||interviewDay>settings.interviewEndDate)return NextResponse.json({message:`Choose an interview date between ${settings.interviewStartDate} and ${settings.interviewEndDate}, or update the tentative interview window in Recruitment settings.`},{status:400});
 try{
  const batchId=randomUUID();
  const scheduled=await prisma.$transaction(async tx=>{
   const latestSettings=recruitmentSettingsFromRecord(await tx.recruitmentSettings.findUnique({where:{organizationId:p.organizationId}}));
   if(interviewDay<latestSettings.interviewStartDate||interviewDay>latestSettings.interviewEndDate)throw new Error("INTERVIEW_WINDOW");
   const apps=await tx.publicApplication.findMany({where:{organizationId:p.organizationId,kind:"JOB",reference:{in:d.references}},select:{id:true,reference:true,name:true,email:true,phone:true,status:true,documents:{where:{documentKey:"aadhaar-card"},select:{id:true}}}});
   if(apps.length!==d.references.length||apps.some(a=>!canBulkScheduleJob(a.status)||a.documents.length===0))throw new Error("CANDIDATE_STATE");
   const result=[] as {id:string;reference:string;name:string;email:string|null;phone:string;notifications:{id:string;channel:string;recipient:string;status:string}[]}[];
   for(const a of apps){
    await tx.publicApplication.update({where:{id:a.id},data:{status:"INTERVIEW_SCHEDULED",jobInterview:{...interview,batchId,instructions:"Bring a printed copy of your complete application PDF, your original Aadhaar card and all original educational certificates entered in your application. Arrive 15 minutes early."}}});
    const notifications:{id:string;channel:string;recipient:string;status:string}[]=[];
    const portal=await tx.recruitmentNotification.create({data:{applicationId:a.id,channel:"PORTAL",recipient:a.reference,status:"ACCEPTED",sentAt:new Date()},select:{id:true}});
    notifications.push({id:portal.id,channel:"PORTAL",recipient:a.reference,status:"ACCEPTED"});
    if(d.channels.includes("EMAIL")){const recipient=a.email||"";const email=await tx.recruitmentNotification.create({data:{applicationId:a.id,channel:"EMAIL",recipient:recipient||"missing",status:recipient?"PENDING":"SKIPPED"},select:{id:true}});notifications.push({id:email.id,channel:"EMAIL",recipient,status:recipient?"PENDING":"SKIPPED"});}
    result.push({...a,notifications});
   }
   await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:"BULK_SCHEDULE_RECRUITMENT_INTERVIEWS",entity:"PublicApplication",entityId:batchId}});return result;
  },{isolationLevel:"Serializable"});
  const delivery=d.channels.includes("EMAIL")?await dispatchPendingRecruitmentEmails(p.organizationId,100):{accepted:0,failed:0,pending:await prisma.recruitmentNotification.count({where:{channel:"EMAIL",status:{in:["PENDING","NOT_CONFIGURED"]},application:{organizationId:p.organizationId}}}),notConfigured:!process.env.RESEND_API_KEY||!process.env.EMAIL_FROM,limitReached:false};
  const portalCount=scheduled.length;
  const summary={candidates:scheduled.length,scheduled:scheduled.map(a=>a.reference),notifications:{portal:portalCount,accepted:delivery.accepted,notConfigured:delivery.notConfigured?delivery.pending:0,pending:delivery.pending,failed:delivery.failed,limitReached:delivery.limitReached}};
  return NextResponse.json({success:true,batchId,...summary,message:`${scheduled.length} interview(s) scheduled. ${portalCount} candidate tracking page(s) updated. ${delivery.accepted} email(s) accepted; ${delivery.pending} email(s) remain queued.${delivery.notConfigured?" Configure the free Resend email settings to send them.":delivery.limitReached?" The free daily email limit has been reached.":""}`},{headers:{"Cache-Control":"private, no-store"}});
 }catch(e){return NextResponse.json({message:e instanceof Error&&e.message==="CANDIDATE_STATE"?"One or more registration numbers are missing, outside this organisation, missing the mandatory masked Aadhaar upload, or not in a schedulable recruitment stage.":e instanceof Error&&e.message==="INTERVIEW_WINDOW"?"The interview window changed while scheduling. Refresh the page and choose a date inside the current window.":"Unable to schedule the interview batch. Check the selected candidates and try again."},{status:409});}
}

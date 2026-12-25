import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {uuid,day,text} from "@/lib/operations-validation";
import {minutes,todayIndia} from "@/lib/timetable-policy";
const input=z.discriminatedUnion("action",[z.object({action:z.literal("create"),requestId:uuid,batchId:uuid,teacherId:uuid,day,start:z.string(),end:z.string(),title:text(150).min(2),room:text(100)}),z.object({action:z.literal("cancel"),id:uuid})]);
export async function POST(req:Request){
 const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"EDUCATION");if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});
 const parsed=input.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({message:"Invalid class details."},{status:400});const d=parsed.data;
 try{await prisma.$transaction(async tx=>{
 if(d.action==="cancel"){const changed=await tx.classSession.updateMany({where:{id:d.id,batch:{branch:{organizationId:p.organizationId}},cancelledAt:null,day:{gte:new Date(todayIndia()+"T00:00:00Z")}},data:{cancelledAt:new Date()}});if(changed.count!==1)throw new Error("DENIED");await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:"CANCEL_CLASS",entity:"ClassSession",entityId:d.id}});return;}
 const start=minutes(d.start),end=minutes(d.end);const date=d.day.toISOString().slice(0,10);if(start===null||end===null||start>=end||date<todayIndia()||d.day.getTime()>Date.now()+366*86400000)throw new Error("INVALID");
 const batch=await tx.batch.findFirst({where:{id:d.batchId,status:{in:["UPCOMING","RUNNING"]},branch:{organizationId:p.organizationId,status:"ACTIVE"},teachers:{some:{teacherId:d.teacherId,teacher:{status:"ACTIVE"}}}},select:{id:true,branchId:true,startDate:true,endDate:true}});
 if(!batch||date<batch.startDate.toISOString().slice(0,10)||(batch.endDate&&date>batch.endDate.toISOString().slice(0,10)))throw new Error("INVALID");
 const membership=await tx.branchMembership.findFirst({where:{branchId:batch.branchId,userId:d.teacherId,role:"TEACHER",status:"ACTIVE",user:{status:"ACTIVE"}},select:{id:true}});if(!membership)throw new Error("INVALID");
 const existing=await tx.classSession.findFirst({where:{id:d.requestId,batchId:batch.id,teacherId:d.teacherId,day:d.day,startMinute:start,endMinute:end,title:d.title,room:d.room||null,createdById:p.user.id},select:{id:true}});if(existing)return;
 const clash=await tx.classSession.findFirst({where:{day:d.day,cancelledAt:null,startMinute:{lt:end},endMinute:{gt:start},OR:[{batchId:batch.id},{teacherId:d.teacherId}]},select:{id:true}});if(clash)throw new Error("CLASH");
 await tx.classSession.create({data:{id:d.requestId,batchId:batch.id,teacherId:d.teacherId,createdById:p.user.id,day:d.day,startMinute:start,endMinute:end,title:d.title,room:d.room||null}});await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:"SCHEDULE_CLASS",entity:"ClassSession",entityId:d.requestId}});
 },{isolationLevel:"Serializable"});return NextResponse.json({success:true});}catch(error){return NextResponse.json({message:error instanceof Error&&error.message==="CLASH"?"Batch or teacher already has a class at that time.":"Unable to save. Check assignment, batch dates and time; retry if another admin is scheduling."},{status:409});}
}

import {createHash} from "node:crypto";
import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {uuid,day,text} from "@/lib/operations-validation";
import {minutes,todayIndia,weeklyDates} from "@/lib/timetable-policy";
const instanceId=(requestId:string,i:number)=>{if(i===0)return requestId;const h=createHash("sha256").update(`${requestId}:${i}`).digest("hex");return `${h.slice(0,8)}-${h.slice(8,12)}-4${h.slice(13,16)}-8${h.slice(17,20)}-${h.slice(20,32)}`;};
const input=z.discriminatedUnion("action",[z.object({action:z.literal("create"),requestId:uuid,batchId:uuid,teacherId:uuid,day,start:z.string(),end:z.string(),title:text(150).min(2),room:text(100),weeks:z.string().regex(/^(?:[1-9]|1[0-2])$/).transform(Number).optional()}),z.object({action:z.literal("cancel"),id:uuid})]);
export async function POST(req:Request){
 const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"EDUCATION");if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});
 const parsed=input.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({message:"Invalid class details."},{status:400});const d=parsed.data;
 try{await prisma.$transaction(async tx=>{
 if(d.action==="cancel"){const changed=await tx.classSession.updateMany({where:{id:d.id,batch:{branch:{organizationId:p.organizationId}},cancelledAt:null,day:{gte:new Date(todayIndia()+"T00:00:00Z")}},data:{cancelledAt:new Date()}});if(changed.count!==1)throw new Error("DENIED");await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:"CANCEL_CLASS",entity:"ClassSession",entityId:d.id}});return;}
 const start=minutes(d.start),end=minutes(d.end);const date=d.day.toISOString().slice(0,10);if(start===null||end===null||start>=end||date<todayIndia()||d.day.getTime()>Date.now()+366*86400000)throw new Error("INVALID");
 const batch=await tx.batch.findFirst({where:{id:d.batchId,status:{in:["UPCOMING","RUNNING"]},branch:{organizationId:p.organizationId,status:"ACTIVE"},teachers:{some:{teacherId:d.teacherId,teacher:{status:"ACTIVE"}}}},select:{id:true,branchId:true,startDate:true,endDate:true}});
 if(!batch||date<batch.startDate.toISOString().slice(0,10)||(batch.endDate&&date>batch.endDate.toISOString().slice(0,10)))throw new Error("INVALID");
 const membership=await tx.branchMembership.findFirst({where:{branchId:batch.branchId,userId:d.teacherId,role:"TEACHER",status:"ACTIVE",user:{status:"ACTIVE"}},select:{id:true}});if(!membership)throw new Error("INVALID");
 const dates=weeklyDates(d.day,d.weeks??1);if(!dates)throw new Error("INVALID");const last=dates[dates.length-1];if(last.getTime()>Date.now()+366*86400000||(batch.endDate&&last.toISOString().slice(0,10)>batch.endDate.toISOString().slice(0,10)))throw new Error("INVALID");
 const ids=dates.map((_,i)=>instanceId(d.requestId,i));const existing=await tx.classSession.findMany({where:{id:{in:ids}},select:{id:true,batchId:true,teacherId:true,day:true,startMinute:true,endMinute:true,title:true,room:true,createdById:true}});if(existing.length){if(existing.length!==ids.length||!existing.every(r=>r.batchId===batch.id&&r.teacherId===d.teacherId&&r.day.getTime()===dates[ids.indexOf(r.id)].getTime()&&r.startMinute===start&&r.endMinute===end&&r.title===d.title&&r.room===(d.room||null)&&r.createdById===p.user.id))throw new Error("INVALID");return;}
 const clash=await tx.classSession.findFirst({where:{day:{in:dates},cancelledAt:null,startMinute:{lt:end},endMinute:{gt:start},OR:[{batchId:batch.id},{teacherId:d.teacherId},...(d.room?[{batch:{branchId:batch.branchId},room:{equals:d.room,mode:"insensitive" as const}}]:[])]},select:{id:true}});if(clash)throw new Error("CLASH");
 await tx.classSession.createMany({data:dates.map((date,i)=>({id:ids[i],batchId:batch.id,teacherId:d.teacherId,createdById:p.user.id,day:date,startMinute:start,endMinute:end,title:d.title,room:d.room||null}))});await tx.auditLog.createMany({data:ids.map(id=>({organizationId:p.organizationId,actorId:p.user.id,action:"SCHEDULE_CLASS",entity:"ClassSession",entityId:id}))});
 },{isolationLevel:"Serializable"});return NextResponse.json({success:true});}catch(error){return NextResponse.json({message:error instanceof Error&&error.message==="CLASH"?"Batch, teacher or same-named room in this centre already has a class during the requested series. Nothing was scheduled.":"Unable to save. Check assignment, batch dates and time; retry if another admin is scheduling."},{status:409});}
}

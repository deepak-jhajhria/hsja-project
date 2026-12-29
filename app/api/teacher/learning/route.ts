import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkBranchAccess} from "@/lib/auth/branch-access";
import {uuid,text,optionalDay} from "@/lib/operations-validation";
const schema=z.discriminatedUnion("action",[
 z.object({action:z.literal("publish"),batchId:uuid,kind:z.enum(["MATERIAL","ASSIGNMENT","TIMETABLE"]),title:text(200).min(3),body:text(20000).min(3),eventDate:optionalDay}),
 z.object({action:z.literal("grade"),submissionId:uuid,score:z.string().regex(/^\d{1,3}$/).transform(Number).refine(v=>v<=100),feedback:text(5000)})
]);
export async function POST(req:Request){const p=await checkBranchAccess("TEACHER");if(!p)return NextResponse.json({message:"Access denied."},{status:403});const result=schema.safeParse(await req.json().catch(()=>null));if(!result.success)return NextResponse.json({message:"Invalid learning record."},{status:400});const d=result.data;
 try{await prisma.$transaction(async tx=>{const batchScope={branchId:{in:p.branchIds},branch:{organizationId:p.organizationId,status:"ACTIVE" as const,memberships:{some:{userId:p.user.id,role:"TEACHER" as const,status:"ACTIVE" as const,user:{status:"ACTIVE" as const}}}},teachers:{some:{teacherId:p.user.id}},status:{in:["RUNNING","UPCOMING"] as ("RUNNING"|"UPCOMING")[]}};let id:string;let entity:string;
 if(d.action==="publish"){const batch=await tx.batch.findFirst({where:{id:d.batchId,...batchScope}});if(!batch)throw new Error("DENIED");const record=await tx.workspaceRecord.create({data:{organizationId:p.organizationId,branchId:batch.branchId,batchId:batch.id,kind:d.kind,title:d.title,body:d.body,eventDate:d.eventDate,status:"PUBLISHED",createdById:p.user.id}});id=record.id;entity="WorkspaceRecord";
 }else{const record=await tx.learningSubmission.findFirst({where:{id:d.submissionId,assignment:{organizationId:p.organizationId,kind:"ASSIGNMENT",status:"PUBLISHED"},admission:{batch:batchScope,status:{in:["CONFIRMED","COMPLETED"]}}},include:{assignment:{select:{batchId:true,branchId:true}},admission:{select:{batchId:true,branchId:true}}}});if(!record||record.assignment.batchId!==record.admission.batchId||record.assignment.branchId!==record.admission.branchId)throw new Error("DENIED");await tx.learningSubmission.update({where:{id:record.id},data:{score:d.score,feedback:d.feedback||null,reviewedById:p.user.id,reviewedAt:new Date()}});id=record.id;entity="LearningSubmission";}
 await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:d.action.toUpperCase(),entity,entityId:id}});
 },{isolationLevel:"Serializable"});return NextResponse.json({success:true});}catch{return NextResponse.json({message:"Unable to save. Check active teacher and batch assignment."},{status:409});}}

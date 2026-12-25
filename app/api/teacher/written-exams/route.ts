import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkBranchAccess} from "@/lib/auth/branch-access";
import {integerMarks,examDeadlineIndia} from "@/lib/written-exam-policy";
import {consumeRateLimit} from "@/lib/security/rate-limit";
const input=z.discriminatedUnion("action",[
 z.object({action:z.literal("publish"),requestId:z.string().uuid(),batchId:z.string().uuid(),title:z.string().trim().min(3).max(150),prompt:z.string().trim().min(5).max(5000),maxMarks:z.string(),day:z.string(),confirm:z.literal("yes")}),
 z.object({action:z.literal("archive"),id:z.string().uuid(),confirm:z.literal("yes")}),
 z.object({action:z.literal("grade"),id:z.string().uuid(),marks:z.string(),feedback:z.string().trim().max(2000),confirm:z.literal("yes")})
]);
export async function POST(req:Request){const p=await checkBranchAccess("TEACHER");if(!p)return NextResponse.json({message:"Access denied."},{status:403});const parsed=input.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({message:"Invalid written assessment request."},{status:400});const d=parsed.data;try{
 const rate=await consumeRateLimit({key:`written-teacher:${p.user.id}`,limit:100,windowMs:3600000});if(!rate.allowed)return NextResponse.json({message:"Request limit reached."},{status:429});
 await prisma.$transaction(async tx=>{const scope={branchId:{in:p.branchIds},branch:{organizationId:p.organizationId,status:"ACTIVE" as const,memberships:{some:{userId:p.user.id,role:"TEACHER" as const,status:"ACTIVE" as const,user:{status:"ACTIVE" as const}}}},teachers:{some:{teacherId:p.user.id}}};let entity="WrittenExam",id:string;
 if(d.action==="publish"){
  const maxMarks=integerMarks(d.maxMarks),closesAt=examDeadlineIndia(d.day);if(!maxMarks||!closesAt||closesAt<=new Date())throw new Error("INVALID");
  const batch=await tx.batch.findFirst({where:{id:d.batchId,...scope,status:{in:["RUNNING","UPCOMING"]}},select:{id:true}});if(!batch)throw new Error("SCOPE");
  await tx.writtenExam.create({data:{id:d.requestId,batchId:batch.id,authorId:p.user.id,title:d.title,prompt:d.prompt,maxMarks,closesAt}});id=d.requestId;
 }else if(d.action==="archive"){
  const exam=await tx.writtenExam.findFirst({where:{id:d.id,batch:scope,status:"PUBLISHED"},select:{id:true}});if(!exam)throw new Error("SCOPE");await tx.writtenExam.update({where:{id:exam.id},data:{status:"ARCHIVED"}});id=exam.id;
 }else{
  const a=await tx.writtenAttempt.findFirst({where:{id:d.id,marks:null,exam:{batch:scope}},select:{id:true,exam:{select:{maxMarks:true,batchId:true,batch:{select:{branchId:true}}}},admission:{select:{batchId:true,branchId:true}}}});if(!a||a.admission.batchId!==a.exam.batchId||a.admission.branchId!==a.exam.batch.branchId)throw new Error("SCOPE");
  const marks=integerMarks(d.marks,a.exam.maxMarks);if(marks===null)throw new Error("MARKS");const count=await tx.writtenAttempt.updateMany({where:{id:a.id,marks:null},data:{marks,feedback:d.feedback,gradedById:p.user.id,gradedAt:new Date()}});if(count.count!==1)throw new Error("GRADED");id=a.id;entity="WrittenAttempt";
 }
 await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:`WRITTEN_${d.action.toUpperCase()}`,entity,entityId:id}});
 },{isolationLevel:"Serializable"});return NextResponse.json({success:true});}catch{return NextResponse.json({message:"Unable to save. Check assignment, deadline, marks and existing grade."},{status:409});}}

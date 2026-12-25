import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkStudentPermission} from "@/lib/auth/student-permissions";
import {consumeRateLimit} from "@/lib/security/rate-limit";
import {canSubmitWrittenExam} from "@/lib/written-exam-policy";
const input=z.object({examId:z.string().uuid(),admissionId:z.string().uuid(),answer:z.string().trim().min(1).max(10000),confirm:z.literal("yes")});
export async function POST(req:Request){const p=await checkStudentPermission();if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});const parsed=input.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({message:"Write your answer and confirm submission."},{status:400});const d=parsed.data;try{const rate=await consumeRateLimit({key:`written-student:${p.user.id}`,limit:20,windowMs:3600000});if(!rate.allowed)return NextResponse.json({message:"Request limit reached."},{status:429});await prisma.$transaction(async tx=>{
 const a=await tx.admission.findFirst({where:{id:d.admissionId,studentId:p.user.studentProfile.id,student:{userId:p.user.id,user:{status:"ACTIVE"}},branchId:{in:p.user.branchIds},status:"CONFIRMED",branch:{status:"ACTIVE",memberships:{some:{userId:p.user.id,role:"STUDENT",status:"ACTIVE"}}}},select:{id:true,batchId:true,branchId:true,status:true,student:{select:{organizationId:true}},branch:{select:{organizationId:true}}}});if(!a||a.student.organizationId!==a.branch.organizationId)throw new Error("SCOPE");
 const exam=await tx.writtenExam.findFirst({where:{id:d.examId,batchId:a.batchId,batch:{branchId:a.branchId}},select:{id:true,status:true,closesAt:true,attempts:{where:{admissionId:a.id},select:{id:true},take:1}}});if(!exam||!canSubmitWrittenExam({examStatus:exam.status,admissionStatus:a.status,closesAt:exam.closesAt,now:new Date(),attemptExists:exam.attempts.length>0}))throw new Error("CLOSED");
 await tx.writtenAttempt.create({data:{examId:exam.id,admissionId:a.id,answer:d.answer}});
 },{isolationLevel:"Serializable"});return NextResponse.json({success:true});}catch{return NextResponse.json({message:"Assessment unavailable, closed or already submitted. Refresh to check your submission."},{status:409});}}

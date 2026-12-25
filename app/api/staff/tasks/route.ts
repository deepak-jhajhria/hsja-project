import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkBranchAccess} from "@/lib/auth/branch-access";
import {uuid,text} from "@/lib/operations-validation";
import {staffTaskTransition} from "@/lib/staff-task-policy";
const schema=z.object({id:uuid,status:z.enum(["IN_PROGRESS","SUBMITTED"]),note:text(2000).min(3)});
export async function POST(req:Request){const p=await checkBranchAccess("STAFF");if(!p)return NextResponse.json({message:"Access denied."},{status:403});const parsed=schema.safeParse(await req.json().catch(()=>null));if(!parsed.success)return NextResponse.json({message:"Invalid task update."},{status:400});const d=parsed.data;try{await prisma.$transaction(async tx=>{const t=await tx.staffTask.findFirst({where:{id:d.id,organizationId:p.organizationId,assigneeId:p.user.id,branch:{id:{in:p.branchIds},organizationId:p.organizationId,status:"ACTIVE",memberships:{some:{userId:p.user.id,role:"STAFF",status:"ACTIVE",user:{status:"ACTIVE"}}}}}});if(!t||!staffTaskTransition("STAFF",t.status,d.status))throw new Error("DENIED");await tx.staffTask.update({where:{id:t.id},data:{status:d.status,progressNote:d.note}});await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,entity:"StaffTask",entityId:t.id,action:`TASK_${d.status}`}});},{isolationLevel:"Serializable"});return NextResponse.json({success:true});}catch{return NextResponse.json({message:"Task update denied or state changed."},{status:409});}}

import {actionAllowed} from "@/lib/auth/action-grants";
import {prisma} from "@/lib/prisma";
export async function dispatchReminders(organizationId:string,actorId:string|null,now=new Date()){
 const eligible={status:"ACTIVE" as const,studentProfile:{is:{organizationId}},branchMemberships:{some:{role:"STUDENT" as const,status:"ACTIVE" as const,branch:{organizationId,status:"ACTIVE" as const}}}};
 return prisma.$transaction(async tx=>{
 const activeActor=async(id:string)=>{const user=await tx.user.findFirst({where:{id,status:"ACTIVE"},select:{id:true,organizationRoles:{where:{organizationId},select:{role:true,actionGrants:true}}}});return user&&user.organizationRoles.some(x=>actionAllowed(x.role,x.actionGrants,"COMMUNICATION"))?{id:user.id}:null;};
 if(actorId&&!await activeActor(actorId))throw new Error("DENIED");
 const due=await tx.scheduledNotice.findMany({where:{organizationId,status:"PENDING",dueAt:{lte:now}},orderBy:[{dueAt:"asc"},{id:"asc"}],take:50});let sent=0;let skipped=0;
 for(const n of due){
 const author=actorId?{id:actorId}:await activeActor(n.authorId);
 const user=author?await tx.user.findFirst({where:{id:n.userId,...eligible,allowOptionalReminders:true},select:{id:true}}):null;
 if(user){await tx.notification.create({data:{id:n.id,organizationId,userId:n.userId,title:n.title,body:n.body}});sent++;}else skipped++;
 await tx.scheduledNotice.update({where:{id:n.id},data:{status:user?"SENT":"SKIPPED",processedAt:now}});
 await tx.auditLog.create({data:{organizationId,actorId:actorId??n.authorId,action:actorId?(user?"DISPATCH":"SKIP"):(user?"SCHEDULED_DISPATCH_ON_BEHALF":"SCHEDULED_SKIP"),entity:"ScheduledNotice",entityId:n.id}});
 }
 return {count:due.length,sent,skipped};
 },{isolationLevel:"Serializable"});
}

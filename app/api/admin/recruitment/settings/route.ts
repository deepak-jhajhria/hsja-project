import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {isValidRecruitmentSettings, type RecruitmentSettings} from "@/lib/recruitment-settings";

const schema=z.object({
 applicationStartDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
 applicationEndDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
 interviewStartDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
 interviewEndDate:z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
 salaryNote:z.string().trim().min(10).max(600),
 enabled:z.boolean(),
});
const asDate=(value:string)=>new Date(`${value}T00:00:00.000Z`);

export async function PATCH(req:Request){
 const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"APPLICATIONS");
 if(!p.authorized)return NextResponse.json({message:p.message},{status:p.status});
 const parsed=schema.safeParse(await req.json().catch(()=>null));
 if(!parsed.success)return NextResponse.json({message:"Enter valid application dates, interview dates and salary details."},{status:400});
 const d=parsed.data;
 const settings:RecruitmentSettings={...d,ageCutoffDate:d.applicationEndDate,minimumAge:18,maximumAge:50};
 if(!isValidRecruitmentSettings(settings))return NextResponse.json({message:"Application start must not be after closing date, interview dates must be in order, and the salary note must be valid."},{status:400});
 try{
  await prisma.$transaction(async tx=>{
   await tx.recruitmentSettings.upsert({
    where:{organizationId:p.organizationId},
    create:{organizationId:p.organizationId,applicationStartDate:asDate(d.applicationStartDate),applicationEndDate:asDate(d.applicationEndDate),interviewStartDate:asDate(d.interviewStartDate),interviewEndDate:asDate(d.interviewEndDate),ageCutoffDate:asDate(d.applicationEndDate),minimumAge:18,maximumAge:50,salaryNote:d.salaryNote,enabled:d.enabled},
    update:{applicationStartDate:asDate(d.applicationStartDate),applicationEndDate:asDate(d.applicationEndDate),interviewStartDate:asDate(d.interviewStartDate),interviewEndDate:asDate(d.interviewEndDate),ageCutoffDate:asDate(d.applicationEndDate),minimumAge:18,maximumAge:50,salaryNote:d.salaryNote,enabled:d.enabled},
   });
   await tx.auditLog.create({data:{organizationId:p.organizationId,actorId:p.user.id,action:"UPDATE_RECRUITMENT_SETTINGS",entity:"RecruitmentSettings",entityId:p.organizationId}});
  },{isolationLevel:"Serializable"});
  return NextResponse.json({success:true,message:"Recruitment settings saved. Public application availability follows the updated India dates."},{headers:{"Cache-Control":"no-store"}});
 }catch{return NextResponse.json({message:"Unable to save recruitment settings. Check the database and try again."},{status:409});}
}

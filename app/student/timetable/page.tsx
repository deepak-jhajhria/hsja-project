import {Suspense} from "react";
import {connection} from "next/server";
import {redirect} from "next/navigation";
import {prisma} from "@/lib/prisma";
import {checkStudentPermission} from "@/lib/auth/student-permissions";
import {todayIndia} from "@/lib/timetable-policy";
import {TimetableList} from "@/components/portal/timetable-list";
async function Content(){await connection();const p=await checkStudentPermission();if(!p.authorized)redirect("/unauthorized");const student=await prisma.studentProfile.findUnique({where:{id:p.user.studentProfile.id},select:{organizationId:true}});if(!student?.organizationId)redirect("/unauthorized");const admissions=await prisma.admission.findMany({where:{studentId:p.user.studentProfile.id,status:"CONFIRMED",branchId:{in:p.user.branchIds},branch:{organizationId:student.organizationId,status:"ACTIVE"}},select:{branchId:true,batchId:true,batch:{select:{branchId:true}}}});const rows=await prisma.classSession.findMany({where:{day:{gte:new Date(todayIndia()+"T00:00:00Z")},batchId:{in:admissions.filter(a=>a.branchId===a.batch.branchId).map(a=>a.batchId)},batch:{branchId:{in:p.user.branchIds},branch:{organizationId:student.organizationId,status:"ACTIVE"},status:{in:["UPCOMING","RUNNING"]}}},include:{batch:{select:{name:true,branch:{select:{name:true}}}},teacher:{select:{name:true}}},orderBy:[{day:"asc"},{startMinute:"asc"}],take:200});return <section className="space-y-4 p-4 sm:p-6"><h1 className="hsja-heading">My timetable</h1><TimetableList rows={rows}/></section>}
export default function Page(){return <Suspense fallback={<p>Loading timetable…</p>}><Content/></Suspense>}

import {Suspense} from "react";
import {connection} from "next/server";
import Link from "next/link";
import {prisma} from "@/lib/prisma";
import {requireBranchAccess} from "@/lib/auth/branch-access";
import {todayIndia} from "@/lib/timetable-policy";
import {TimetableList} from "@/components/portal/timetable-list";
async function Content(){await connection();const p=await requireBranchAccess("TEACHER");const rows=await prisma.classSession.findMany({where:{day:{gte:new Date(todayIndia()+"T00:00:00Z")},teacherId:p.user.id,batch:{branchId:{in:p.branchIds},branch:{organizationId:p.organizationId,status:"ACTIVE"},status:{in:["UPCOMING","RUNNING"]},teachers:{some:{teacherId:p.user.id}}}},include:{batch:{select:{name:true,branch:{select:{name:true}}}},teacher:{select:{name:true}}},orderBy:[{day:"asc"},{startMinute:"asc"}],take:200});return <main className="hsja-container space-y-4 py-8"><Link href="/teacher" className="underline">Back to dashboard</Link><h1 className="hsja-heading">Class timetable</h1><TimetableList rows={rows}/></main>}
export default function Page(){return <Suspense fallback={<p>Loading timetable…</p>}><Content/></Suspense>}

import Link from "next/link";
import {Suspense} from "react";
import {connection} from "next/server";
import {redirect} from "next/navigation";
import {prisma} from "@/lib/prisma";
import {checkStudentPermission} from "@/lib/auth/student-permissions";
async function Content(){await connection();const p=await checkStudentPermission();if(!p.authorized)redirect("/unauthorized");const records=await prisma.attendanceRecord.findMany({where:{admission:{studentId:p.user.studentProfile.id,branchId:{in:p.user.branchIds}}},include:{batch:{select:{name:true}}},orderBy:{day:"desc"},take:200});return <section className="space-y-4 p-4 sm:p-6"><h1 className="text-2xl font-bold text-primary">My attendance</h1><Link href="/student/check-in" className="hsja-button hsja-button-primary">QR check-in</Link><div className="hsja-card divide-y">{records.map(r=><div key={r.id} className="flex flex-wrap justify-between gap-2 p-4"><span>{r.day.toISOString().slice(0,10)} · {r.batch.name}</span><strong>{r.status}</strong></div>)}{!records.length&&<p className="p-4">No attendance recorded.</p>}</div></section>}
export default function Page(){return <Suspense fallback={<p>Loading attendance…</p>}><Content/></Suspense>}

import {Suspense} from "react";
import {connection} from "next/server";
import {notFound} from "next/navigation";
import Link from "next/link";
import {prisma} from "@/lib/prisma";
import {requireBranchAccess} from "@/lib/auth/branch-access";
import {AttendanceSession} from "@/components/portal/attendance-session";
import {AttendanceForm} from "@/components/portal/attendance-form";
export const metadata={title:"Attendance",robots:{index:false,follow:false}};
async function Content({params}:{params:Promise<{id:string}>}){await connection();const p=await requireBranchAccess("TEACHER");const {id}=await params;if(!/^[0-9a-f-]{36}$/i.test(id))notFound();const b=await prisma.batch.findFirst({where:{id,branchId:{in:p.branchIds},status:"RUNNING",teachers:{some:{teacherId:p.user.id}}},select:{id:true,name:true,admissions:{where:{status:"CONFIRMED"},select:{id:true,student:{select:{user:{select:{name:true}}}}}}}});if(!b)notFound();const today=new Intl.DateTimeFormat("en-CA",{timeZone:"Asia/Kolkata",year:"numeric",month:"2-digit",day:"2-digit"}).format(new Date());return <main className="hsja-container space-y-4 py-8"><Link href="/teacher" className="underline">Back to teacher portal</Link><h1 className="text-2xl font-bold text-primary">Attendance · {b.name}</h1><AttendanceSession batchId={b.id}/><AttendanceForm batchId={b.id} today={today} students={b.admissions.map(a=>({id:a.id,name:a.student.user.name}))}/></main>}
export default function Page({params}:{params:Promise<{id:string}>}){return <Suspense fallback={<p>Loading attendance…</p>}><Content params={params}/></Suspense>}

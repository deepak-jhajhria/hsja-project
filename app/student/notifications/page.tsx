import {Suspense} from "react";
import {connection} from "next/server";
import {redirect} from "next/navigation";
import {prisma} from "@/lib/prisma";
import {checkStudentPermission} from "@/lib/auth/student-permissions";
import {ActionForm} from "@/components/portal/action-form";
import {NotificationList} from "@/components/portal/notification-list";
async function Content(){await connection();const p=await checkStudentPermission();if(!p.authorized)redirect("/unauthorized");const student=await prisma.studentProfile.findUnique({where:{id:p.user.studentProfile.id},select:{organizationId:true}});const preference=await prisma.user.findUnique({where:{id:p.user.id},select:{allowOptionalReminders:true}});const records=student?.organizationId?await prisma.notification.findMany({where:{organizationId:student.organizationId,userId:p.user.id},orderBy:{createdAt:"desc"},take:100}):[];return <section className="space-y-4 p-4 sm:p-6"><h1 className="text-2xl font-bold text-primary">Notifications</h1><ActionForm endpoint="/api/student/reminder-preferences" label="Save preference"><label>Optional scheduled reminders<select name="allow" defaultValue={preference?.allowOptionalReminders?"yes":"no"}><option value="yes">Receive</option><option value="no">Do not receive</option></select></label><p className="text-sm">Admission, payment and other essential notices are not affected.</p></ActionForm><NotificationList records={records.map(r=>({id:r.id,title:r.title,body:r.body,read:!!r.readAt,date:r.createdAt.toLocaleDateString("en-IN")}))}/></section>}
export default function Page(){return <Suspense fallback={<p>Loading notifications…</p>}><Content/></Suspense>}

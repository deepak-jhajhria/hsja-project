import {Suspense} from "react";
import {connection} from "next/server";
import Link from "next/link";
import {prisma} from "@/lib/prisma";
import {requireBranchAccess} from "@/lib/auth/branch-access";
import {QuizAuthor} from "@/components/portal/quiz-forms";
import {ActionForm} from "@/components/portal/action-form";
export const metadata={title:"Teacher quizzes",robots:{index:false,follow:false}};
async function Content(){await connection();const p=await requireBranchAccess("TEACHER");const scope={branchId:{in:p.branchIds},teachers:{some:{teacherId:p.user.id}},branch:{organizationId:p.organizationId,status:"ACTIVE" as const}};const [batches,quizzes]=await Promise.all([prisma.batch.findMany({where:{...scope,status:{in:["RUNNING","UPCOMING"]}},select:{id:true,name:true}}),prisma.academicQuiz.findMany({where:{batch:scope},select:{id:true,title:true,status:true,batch:{select:{name:true}},attempts:{select:{correct:true,total:true,admission:{select:{student:{select:{user:{select:{name:true}}}}}}},take:100}},orderBy:{createdAt:"desc"},take:50})]);return <main className="hsja-container space-y-5 py-8"><Link href="/teacher" className="underline">Teacher portal</Link><h1 className="hsja-heading">Quizzes & results</h1><p>Single-attempt assessments. Correct answers stay on the server; published quizzes are immutable.</p><QuizAuthor batches={batches}/>{quizzes.map(q=><article className="hsja-card space-y-3 p-4" key={q.id}><h2 className="font-bold">{q.title} · {q.batch.name} · {q.status}</h2><ul>{q.attempts.map((a,i)=><li key={i}>{a.admission.student.user.name}: {a.correct}/{a.total}</li>)}</ul>{!q.attempts.length&&<p>No attempts.</p>}{q.status==="PUBLISHED"&&<ActionForm endpoint="/api/teacher/quizzes" label="Archive quiz"><input type="hidden" name="action" value="archive"/><input type="hidden" name="id" value={q.id}/></ActionForm>}</article>)}</main>}
export default function Page(){return <Suspense fallback={<p>Loading quizzes…</p>}><Content/></Suspense>}

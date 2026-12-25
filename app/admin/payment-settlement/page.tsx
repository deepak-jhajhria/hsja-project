import {Suspense} from "react";
import {connection} from "next/server";
import {prisma} from "@/lib/prisma";
import {requireOrganizationRole} from "@/lib/auth/permissions";
import {Settlement} from "@/components/admin/payment-settlement";
async function Content(){await connection();const {organizationId}=await requireOrganizationRole(["SUPER_ADMIN","CENTRAL_ADMIN"],"FINANCE");const payments=await prisma.payment.findMany({where:{status:"PENDING",admission:{branch:{organizationId}}},select:{id:true,amount:true,method:true,admission:{select:{admissionNumber:true}}},take:200});return <section className="space-y-4"><h1 className="text-2xl font-bold text-primary">Pending payments</h1><p>Confirm only after payment is actually received. Balance is validated on the server.</p>{payments.map(p=><article key={p.id} className="hsja-card space-y-3 p-4"><h2 className="font-bold">{p.admission.admissionNumber} · ₹{p.amount.toFixed(2)} · {p.method}</h2><Settlement id={p.id}/></article>)}{!payments.length&&<p>No pending payments.</p>}</section>}
export default function Page(){return <Suspense fallback={<p>Loading pending payments…</p>}><Content/></Suspense>}

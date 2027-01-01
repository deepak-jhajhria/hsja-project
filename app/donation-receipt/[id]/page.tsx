import {Suspense} from "react";

// This receipt is intentionally request-time rendered: it reads route params and
// a verified donation record from the database, neither of which is build-time data.
export const instant = false;
import {notFound} from "next/navigation";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {z} from "zod";
export const metadata = { robots: { index: false, follow: false } };
import {ReceiptPrintButton} from "@/components/donations/receipt-print-button";

function ReceiptLoading(){return <main className="mx-auto max-w-2xl p-8" aria-live="polite">Loading donation acknowledgement…</main>;}

async function VerifiedReceipt({id}:{id:string}){
  if(!z.string().uuid().safeParse(id).success)notFound();
  const permission=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],"NGO");
  if(!permission.authorized)notFound();
  const d=await prisma.donation.findFirst({where:{id,status:"VERIFIED",organizationId:permission.organizationId},include:{organization:{select:{registeredName:true,address:true,city:true,state:true}}}});
  if(!d)notFound();
  return <main className="min-h-screen bg-slate-100 p-4 print:bg-white"><article className="mx-auto max-w-2xl rounded-2xl bg-white p-8"><header className="border-b pb-5 text-center"><p className="font-bold tracking-widest text-emerald-800">HSJA</p><h1 className="mt-2 text-3xl font-bold">Donation Acknowledgement</h1><p>{d.organization.registeredName}</p><p className="text-sm text-slate-500">{[d.organization.address,d.organization.city,d.organization.state].filter(Boolean).join(", ")}</p></header><p className="my-7 text-center text-3xl font-bold">₹{d.amount.toFixed(2)}</p><dl className="grid grid-cols-2 gap-4 border-y py-6 text-sm"><dt>Receipt number</dt><dd>{d.receiptNumber}</dd><dt>Donor</dt><dd>{d.name}</dd><dt>Email</dt><dd>{d.email}</dd><dt>Purpose</dt><dd>{d.purpose}</dd><dt>UPI reference</dt><dd>{d.utr}</dd><dt>HSJA reference</dt><dd>{d.reference}</dd><dt>Verified date</dt><dd>{d.reviewedAt?.toLocaleDateString("en-IN")}</dd></dl><p className="mt-6 text-xs text-slate-500">Acknowledgement issued after manual bank verification. This receipt does not claim tax deductibility under section 80G or any other provision.</p><div className="mt-8 text-center print:hidden"><ReceiptPrintButton/></div></article></main>;
}

export default async function Receipt({params}:{params:Promise<{id:string}>}){
  return <Suspense fallback={<ReceiptLoading/>}><ReceiptContent params={params}/></Suspense>;
}
async function ReceiptContent({params}:{params:Promise<{id:string}>}){
  const {id}=await params;
  return <VerifiedReceipt id={id}/>;
}

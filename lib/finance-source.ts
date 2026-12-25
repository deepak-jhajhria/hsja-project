import type {Prisma} from "@/generated/prisma/client";
import {sourcePair,minor,decimal} from "@/lib/finance-policy";
const istDay=(d:Date)=>new Date(d.getTime()+330*60000).toISOString().slice(0,10);
const utcDay=(d:Date)=>d.toISOString().slice(0,10);
export async function journalSource(tx:Prisma.TransactionClient,org:string,kind:string,id:string,liquid:string){
 const pair=sourcePair(kind,liquid);if(!pair)return null;
 const admission={branch:{organizationId:org},student:{organizationId:org}};
 if(kind==="FEE"){
  const p=await tx.payment.findFirst({where:{id,status:"COMPLETED",admission},select:{amount:true,paidAt:true,method:true,bankPaymentClaim:{select:{status:true,organizationId:true}}}});
  if(!p?.paidAt)return null;
  // Verified UPI has bank evidence; other sources use accountant-selected account.
  if(p.bankPaymentClaim?.status==="VERIFIED"&&(p.bankPaymentClaim.organizationId!==org||liquid!=="BANK"))return null;
  if(p.method==="CASH"&&liquid!=="CASH")return null;
  return {...pair,amount:p.amount.toFixed(2),day:istDay(p.paidAt)};
 }
 if(kind==="REFUND"){
  const r=await tx.paymentRefund.findFirst({where:{id,status:"COMPLETED",payment:{status:"COMPLETED",admission}},select:{amount:true,processedAt:true}});
  return r?.processedAt?{...pair,amount:r.amount.toFixed(2),day:istDay(r.processedAt)}:null;
 }
 if(kind==="DONATION"||kind==="EXPENSE"){
  const r=await tx.ngoLedgerEntry.findFirst({where:{id,organizationId:org,status:"POSTED",kind},select:{amount:true,day:true}});
  return r?{...pair,amount:r.amount.toFixed(2),day:utcDay(r.day)}:null;
 }
 return null;
}
export function sameSnapshot(a:{day:Date;amount:{toFixed(n:number):string};debit:string;credit:string},b:{day:string;amount:string;debit:string;credit:string}){const n=minor(b.amount);return n!==null&&n>BigInt(0)&&utcDay(a.day)===b.day&&a.amount.toFixed(2)===decimal(n)&&a.debit===b.debit&&a.credit===b.credit;}

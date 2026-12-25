import {prisma} from "@/lib/prisma";
import {trialBalance} from "@/lib/finance-policy";
export async function financeReport(org:string,through:string){const rows=await prisma.financeJournal.findMany({where:{organizationId:org,status:"POSTED",day:{lte:new Date(through+"T00:00:00Z")}},select:{debit:true,credit:true,amount:true},take:20001});if(rows.length>20000)return null;return trialBalance(rows.map(r=>({...r,amount:r.amount.toFixed(2)})));}

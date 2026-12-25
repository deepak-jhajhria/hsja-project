import {NextResponse} from "next/server";
import {z} from "zod";
import {prisma} from "@/lib/prisma";
import {checkApiPermission} from "@/lib/auth/api-permissions";
import {accounts,liquidAccounts,reference,minor,decimal,dateOnly,validPair,parseStatement,matchesBankLine,canReview} from "@/lib/finance-policy";
import {journalSource,sameSnapshot} from "@/lib/finance-source";
import {todayIndia} from "@/lib/timetable-policy";
import {consumeRateLimit} from "@/lib/security/rate-limit";
const id=z.string().uuid(), note=z.string().trim().min(5).max(500), confirm=z.literal("yes");
const input=z.discriminatedUnion("action",[
 z.object({action:z.literal("manual"),reference:z.string().max(80),day:z.string(),amount:z.string(),debit:z.enum(accounts),credit:z.enum(accounts),note,confirm}),
 z.object({action:z.literal("source"),kind:z.enum(["FEE","REFUND","DONATION","EXPENSE"]),id,liquid:z.enum(liquidAccounts),note,confirm}),
 z.object({action:z.literal("reverse"),id,note,confirm}),
 z.object({action:z.literal("review"),id,decision:z.enum(["POSTED","REJECTED"]),note,confirm}),
 z.object({action:z.literal("import"),csv:z.string().max(100000),confirm}),
 z.object({action:z.literal("match"),id,journalId:id,note,confirm})
]);
const failure=(message:string,status:number)=>NextResponse.json({message},{status});
export async function POST(req:Request){
 const p=await checkApiPermission(["SUPER_ADMIN","CENTRAL_ADMIN"],["FINANCE","NGO"]);if(!p.authorized)return failure(p.message,p.status);
 const parsed=input.safeParse(await req.json().catch(()=>null));if(!parsed.success)return failure("Invalid finance request. Check all fields and confirmation.",400);const d=parsed.data,org=p.organizationId,actor=p.user.id,today=todayIndia();
 try{
 const limit=await consumeRateLimit({key:`finance:${org}:${actor}`,limit:100,windowMs:3600000});if(!limit.allowed)return failure("Request limit reached.",429);
 const count=await prisma.$transaction(async tx=>{
  // Use a transaction for every financial state change and its audit record.
  const audit=async(action:string,entity:string,entityId:string)=>{await tx.auditLog.create({data:{organizationId:org,actorId:actor,action,entity,entityId}});};
  if(d.action==="import"){
   const rows=parseStatement(d.csv,today);if(!rows)throw new Error("CSV");
   const result=await tx.bankStatementLine.createMany({data:rows.map(r=>({organizationId:org,importerId:actor,reference:r.reference,day:new Date(r.day+"T00:00:00Z"),direction:r.direction,amount:r.amount}))});
   // No skipDuplicates: duplicates reject the entire batch, including conflicting reference data.
   await audit("IMPORT_BANK_STATEMENT","Organization",org);return result.count;
  }
  if(d.action==="match"){
   const line=await tx.bankStatementLine.findFirst({where:{id:d.id,organizationId:org,journalId:null}});
   const j=await tx.financeJournal.findFirst({where:{id:d.journalId,organizationId:org,status:"POSTED",statementLine:null}});
   if(!line||!j||line.importerId===actor||!matchesBankLine({...line,day:line.day.toISOString().slice(0,10),amount:line.amount.toFixed(2)},{...j,day:j.day.toISOString().slice(0,10),amount:j.amount.toFixed(2)}))throw new Error("MATCH");
   if(j.sourceKey.startsWith("FEE:")){
    const claim=await tx.bankPaymentClaim.findFirst({where:{organizationId:org,paymentId:j.sourceKey.slice(4),status:"VERIFIED"},select:{confirmedReference:true}});
    if(claim&&claim.confirmedReference!==line.reference)throw new Error("MATCH");
   }
   await tx.bankStatementLine.update({where:{id:line.id},data:{journalId:j.id,matcherId:actor,matchedAt:new Date(),matchNote:d.note}});await audit("MATCH_BANK_STATEMENT","BankStatementLine",line.id);return 1;
  }
  if(d.action==="review"){
   const j=await tx.financeJournal.findFirst({where:{id:d.id,organizationId:org}});if(!j||!canReview(j.makerId,actor,j.status))throw new Error("REVIEW");
   if(d.decision==="POSTED"){
    const [kind,sourceId]=j.sourceKey.split(":");
    if(["FEE","REFUND","DONATION","EXPENSE"].includes(kind)){
     const snapshot=await journalSource(tx,org,kind,sourceId,["FEE","DONATION"].includes(kind)?j.debit:j.credit);if(!snapshot||!sameSnapshot(j,snapshot))throw new Error("SOURCE");
    }else if(kind==="REVERSAL"){
     const orig=await tx.financeJournal.findFirst({where:{id:sourceId,organizationId:org,status:"POSTED"}});if(!orig||orig.sourceKey.startsWith("REVERSAL:")||orig.debit!==j.credit||orig.credit!==j.debit||orig.amount.toFixed(2)!==j.amount.toFixed(2)||j.day<orig.day)throw new Error("SOURCE");
    }else if(kind!=="MANUAL")throw new Error("SOURCE");
   }
   await tx.financeJournal.update({where:{id:j.id},data:{status:d.decision,reviewerId:actor,reviewedAt:new Date(),reviewNote:d.note,...(d.decision==="REJECTED"?{sourceKey:`REJECTED:${j.id}:${j.sourceKey}`}:{})}});await audit(`JOURNAL_${d.decision}`,"FinanceJournal",j.id);return 1;
  }
  let entry:{sourceKey:string;day:string;amount:string;debit:string;credit:string};
  if(d.action==="manual"){
   const ref=reference(d.reference),amount=minor(d.amount);if(!ref||amount===null||amount<=BigInt(0)||!dateOnly(d.day)||d.day>today||!validPair(d.debit,d.credit))throw new Error("INPUT");
   entry={sourceKey:`MANUAL:${ref}`,day:d.day,amount:decimal(amount),debit:d.debit,credit:d.credit};
  }else if(d.action==="source"){
   const source=await journalSource(tx,org,d.kind,d.id,d.liquid);if(!source||!dateOnly(source.day)||source.day>today||(minor(source.amount)??BigInt(0))<=BigInt(0))throw new Error("SOURCE");entry={...source,sourceKey:`${d.kind}:${d.id}`};
  }else{
   const orig=await tx.financeJournal.findFirst({where:{id:d.id,organizationId:org,status:"POSTED"}});if(!orig||orig.sourceKey.startsWith("REVERSAL:")||orig.day.toISOString().slice(0,10)>today)throw new Error("SOURCE");entry={sourceKey:`REVERSAL:${orig.id}`,day:today,amount:orig.amount.toFixed(2),debit:orig.credit,credit:orig.debit};
  }
  const j=await tx.financeJournal.create({data:{...entry,day:new Date(entry.day+"T00:00:00Z"),organizationId:org,makerId:actor,memo:d.note}});await audit("CREATE_JOURNAL_DRAFT","FinanceJournal",j.id);return 1;
 },{isolationLevel:"Serializable"});return NextResponse.json({success:true,count});
 }catch(e){const messages:Record<string,string>={CSV:"Use the exact CSV header and valid unique references, dates and amounts. No more than 500 rows.",MATCH:"Matching requires another reviewer, an unmatched posted bank journal and exact date, direction and amount.",REVIEW:"Draft review requires a different authorised admin.",SOURCE:"Source unavailable, changed, unposted, outside scope or incompatible with the selected account.",INPUT:"Check date, amount, accounts and reference."};return failure(e instanceof Error&&Object.hasOwn(messages,e.message)?messages[e.message]:"Request not confirmed. Check for duplicate references or source entries, refresh and review before retrying.",409);}
}

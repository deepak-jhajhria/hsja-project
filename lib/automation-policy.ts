import {paise} from "./cash-report-policy";
export type AutomationSettings={fee:boolean;compliance:boolean;ownerId:string};
export const automationDefaults:AutomationSettings={fee:false,compliance:false,ownerId:""};
export const uuidPattern=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
export function readAutomation(raw:unknown):AutomationSettings{
 if(!raw||typeof raw!=="object"||Array.isArray(raw))return automationDefaults;
 const x=raw as Record<string,unknown>;
 if(typeof x.ownerId!=="string"||!uuidPattern.test(x.ownerId)||typeof x.fee!=="boolean"||typeof x.compliance!=="boolean")return automationDefaults;
 return {fee:x.fee,compliance:x.compliance,ownerId:x.ownerId};
}
export function indiaPeriod(now:Date){
 const local=new Date(now.getTime()+330*60000);
 const day=local.toISOString().slice(0,10);
 const midnight=new Date(day+"T00:00:00Z");
 midnight.setUTCDate(midnight.getUTCDate()-(midnight.getUTCDay()+6)%7);
 return {day,week:midnight.toISOString().slice(0,10)};
}
export function remainingFee(fee:string,payments:{amount:string;refunds:string[]}[]){
 const balance=payments.reduce((left,p)=>left-paise(p.amount)+p.refunds.reduce((s,r)=>s+paise(r),BigInt(0)),paise(fee));
 return balance>BigInt(0)?balance:BigInt(0);
}
export function automationEnabled(value:string|undefined,configuredOrg:string|undefined,org:string){return value==="true"&&!!configuredOrg&&uuidPattern.test(configuredOrg)&&configuredOrg===org;}
export function deliveryStatus(acceptedId:string|null,providerError:boolean){return acceptedId?"ACCEPTED":providerError?"FAILED":"UNKNOWN";}
export const feeNotice={title:"Student fee balance review",body:"Your recorded course fee balance may need attention. Please review the Fees page or contact your authorised training centre. This is a balance reminder, not a payment demand or an overdue notice."};

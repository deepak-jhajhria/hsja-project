// Keep this policy independent of network and database for deterministic tests.
export function refundSnapshot(value:unknown,paymentId:string,expectedId?:string){
 if(!value||typeof value!=="object"||Array.isArray(value))return null;const r=value as Record<string,unknown>;
 if(typeof r.refund_id!=="string"||!/^\d{5,30}$/.test(r.refund_id)||r.payment_id!==paymentId||(expectedId!==undefined&&r.refund_id!==expectedId)||!(r.amount===100||(typeof r.amount==="string"&&/^100(?:\.0{1,2})?$/.test(r.amount)))||typeof r.status!=="string"||!["initiated","succeeded","failed","canceled","pending"].includes(r.status))return null;
 return {refundId:r.refund_id,status:r.status};
}
export function refundEligible(row:{status:string;paymentId:string|null;sessionId:string|null;refund:unknown}){return row.status==="VERIFIED"&&!!row.paymentId&&!!row.sessionId&&!row.refund;}

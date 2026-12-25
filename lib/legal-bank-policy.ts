export const legalName="HSJA HINDWAN SEVA JYOTI ASSOCIATION";
export const legalKinds=["INCORPORATION","SECTION_8","DARPAN","E_ANUDAAN","SECTION_332","SECTION_354","PAN","TAN","MOA","AOA","BANK","INC_20A","CSR_1","FCRA","OTHER"] as const;
export type LegalKind=typeof legalKinds[number];
export const publicLegalKinds=["INCORPORATION","SECTION_8","DARPAN","E_ANUDAAN","SECTION_332","SECTION_354"] as const;
export function isPublicLegalKind(kind:string){return (publicLegalKinds as readonly string[]).includes(kind);}
export function validLegalDate(value:string){if(!/^20\d{2}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(value+"T00:00:00Z");return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===value;}
export function legalIsCurrent(issue:string,expiry:string|null,today:string){return validLegalDate(issue)&&validLegalDate(today)&&issue<=today&&(expiry===null||validLegalDate(expiry)&&expiry>=today);}
export function requiresValidity(kind:string){return kind==="SECTION_332"||kind==="SECTION_354";}
export function normalizeBankReference(value:string){const r=value.trim().toUpperCase();return /^[A-Z0-9]{12,24}$/.test(r)?r:null;}
export function feePaise(value:string){if(!/^(?:0|[1-9]\d{0,7})(?:\.\d{1,2})?$/.test(value))return null;const [whole,fraction=""]=value.split(".");return Number(whole)*100+Number(fraction.padEnd(2,"0"));}
export function bankConfig(env:{enabled?:string;organizationId?:string;vpa?:string;name?:string},orgId:string){const vpa=env.vpa?.trim(),name=env.name?.trim();if(env.enabled!=="true"||!orgId||env.organizationId!==orgId||!vpa||!name||name!==legalName||!/^[a-zA-Z0-9._-]{2,100}@[a-zA-Z0-9.-]{2,40}$/.test(vpa))return null;return {vpa,name};}
export function bankUpiUri(config:{vpa:string;name:string}){return `upi://pay?pa=${encodeURIComponent(config.vpa)}&pn=${encodeURIComponent(config.name)}&cu=INR`;}
export function canManageAccount(input:{actorId:string;targetId:string;orgId:string;orgRoles:number;orgIds:string[];status:string;next:string}){return input.actorId!==input.targetId&&input.orgRoles===0&&input.orgIds.length>0&&input.orgIds.every(id=>id===input.orgId)&&((input.status==="ACTIVE"&&input.next==="SUSPENDED")||(input.status==="SUSPENDED"&&input.next==="ACTIVE"));}
export function isPdfHeader(bytes:Uint8Array){return bytes.length>=8&&[37,80,68,70,45].every((x,i)=>bytes[i]===x);}

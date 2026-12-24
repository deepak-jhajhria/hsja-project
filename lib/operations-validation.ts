import {z} from "zod";
export const uuid=z.string().uuid();
export const optionalId=uuid.or(z.literal("")).transform(v=>v||null);
export const day=z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine(v=>{const d=new Date(v+"T00:00:00Z");return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===v;}).transform(v=>new Date(v+"T00:00:00Z"));
export const optionalDay=day.or(z.literal("")).transform(v=>v||null);
export const money=z.string().regex(/^\d{1,12}(?:\.\d{1,2})?$/);
export const positiveMoney=money.refine(v=>Number(v)>0);
export const optionalMoney=money.or(z.literal("")).transform(v=>v||null);
export const text=(max:number)=>z.string().trim().max(max);

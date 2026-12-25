export function integerMarks(value:unknown,max=100):number|null {
 if(typeof value!=="string"||! /^(0|[1-9]\d{0,2})$/.test(value))return null;
 const n=Number(value);return n<=max?n:null;
}
export function canSubmitWrittenExam(input:{examStatus:string;admissionStatus:string;closesAt:Date;now:Date;attemptExists:boolean}){
 return input.examStatus==="PUBLISHED"&&input.admissionStatus==="CONFIRMED"&&input.closesAt.getTime()>input.now.getTime()&&!input.attemptExists;
}
export function examDeadlineIndia(day:string){
 if(!/^\d{4}-\d{2}-\d{2}$/.test(day))return null;
 const d=new Date(day+"T00:00:00Z");if(!Number.isFinite(d.getTime())||d.toISOString().slice(0,10)!==day)return null;
 return new Date(d.getTime()+86400000-19800000);
}

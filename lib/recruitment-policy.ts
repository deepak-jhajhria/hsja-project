import {createHmac} from "node:crypto";
import {isAgeEligible} from "./recruitment-age.js";

export const jobStages = ["PENDING","UNDER_REVIEW","SHORTLISTED","INTERVIEW_SCHEDULED","INTERVIEW_COMPLETED","SELECTED","APPROVED","REJECTED","CANCELLED"] as const;
export type JobStage = typeof jobStages[number];
const transitions: Record<JobStage, readonly JobStage[]> = {
 PENDING:["UNDER_REVIEW","INTERVIEW_SCHEDULED","CANCELLED"],
 UNDER_REVIEW:["SHORTLISTED","INTERVIEW_SCHEDULED","REJECTED","CANCELLED"],
 SHORTLISTED:["INTERVIEW_SCHEDULED","REJECTED","CANCELLED"],
 INTERVIEW_SCHEDULED:["INTERVIEW_SCHEDULED","INTERVIEW_COMPLETED","REJECTED","CANCELLED"],
 INTERVIEW_COMPLETED:["SELECTED","REJECTED","CANCELLED"],
 SELECTED:[], APPROVED:[], REJECTED:[], CANCELLED:[]
};
export function canReviewJob(from:string,to:string){return Object.hasOwn(transitions,from)&&transitions[from as JobStage].some(s=>s===to);}
export function canBulkScheduleJob(from:string){return from==="PENDING"||from==="UNDER_REVIEW"||from==="SHORTLISTED";}
export const qualificationLevels = ["Class 8","Class 10","Class 12","Diploma / ITI","Graduation","Postgraduation","Other"] as const;
export type EducationRow={level:string;institution:string;board?:string;year:string;result:string;certificateNumber?:string;rollNumber?:string;issueDate?:string};
export type JobDetails={version:1|2;personalDetailsVersion?:1;vacancyTitle:string;preferenceIds?:string[];preferenceTitles?:string[];dob:string;fatherName?:string;motherName?:string;gender?:string;category?:string;maritalStatus?:string;alternatePhone?:string;houseNumber?:string;village?:string;postOffice?:string;block?:string;district?:string;address:string;city:string;state:string;pin:string;education:EducationRow[];experience:string;skills:string;availability:string;preferredLocation:string;identityDocumentType?:string;declaration:true};
export function normalizedPhone(value:string){return value.trim().replace(/^\+91[- ]?/ ,"");}
/** Candidate-level dedup key. The job argument is retained for compatibility but deliberately not part of the key. */
export function submissionKey(org:string,_job:string,phone:string,name="",dob=""){
 const key=process.env.HSJA_RECRUITMENT_DEDUP_SECRET||"development-only-change-before-production";
 return createHmac("sha256",key).update(`${org}:${normalizedPhone(phone)}:${name.trim().toLocaleLowerCase("en-IN")}:${dob}`).digest("hex");
}
/** Keyed one-way Aadhaar fingerprint. The Aadhaar number itself is never persisted. */
export function aadhaarSubmissionKey(org:string,aadhaarNumber:string){
 const key=process.env.HSJA_RECRUITMENT_DEDUP_SECRET||"development-only-change-before-production";
 return createHmac("sha256",key).update(`${org}:aadhaar:${aadhaarNumber}`).digest("hex");
}
export function validDate(value:string){if(!/^\d{4}-\d{2}-\d{2}$/.test(value))return false;const d=new Date(`${value}T00:00:00Z`);return Number.isFinite(d.getTime())&&d.toISOString().slice(0,10)===value;}
export function englishText(value:unknown,min:number,max:number,multi=false): value is string {
 return typeof value==="string"&&value.trim().length>=min&&value.length<=max&&(multi?/^[\x20-\x7e\r\n]+$/:/^[\x20-\x7e]*$/).test(value);
}
const uuid=(v:unknown):v is string=>typeof v==="string"&&/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(v);
export function validateJobDetails(input:unknown,title:string,today:string,ageRules?:{minimumAge:number;maximumAge:number;ageCutoffDate:string}):JobDetails|null{
 if(!input||typeof input!=="object"||Array.isArray(input))return null;
 const d=input as Record<string,unknown>;
 const version=d.version===2?2:1;
 if(d.declaration!=="yes"||!englishText(d.address,5,400,true)||!englishText(d.city,2,80)||!englishText(d.state,2,80)||typeof d.pin!=="string"||!/^[0-9]{6}$/.test(d.pin)||!englishText(d.experience,2,1200,true)||!englishText(d.skills,2,700,true)||!englishText(d.availability,2,120)||!englishText(d.preferredLocation,0,120))return null;
 if(typeof d.dob!=="string"||(version===2&&!validDate(d.dob))||(d.dob!==""&&(!validDate(d.dob)||d.dob>today||d.dob<"1900-01-01")))return null;
 if(version===2&&ageRules&&!isAgeEligible(d.dob,ageRules.ageCutoffDate,ageRules.minimumAge,ageRules.maximumAge))return null;
 let preferenceIds:string[]|undefined,preferenceTitles:string[]|undefined;
 if(version===2){
  if(!Array.isArray(d.preferenceIds)||d.preferenceIds.length!==5||!d.preferenceIds.every(uuid)||new Set(d.preferenceIds).size!==5)return null;
  if(!Array.isArray(d.preferenceTitles)||d.preferenceTitles.length!==5||!d.preferenceTitles.every(x=>typeof x==="string"&&x.trim().length>=2&&x.length<=120))return null;
  preferenceIds=d.preferenceIds as string[];preferenceTitles=d.preferenceTitles as string[];
 }
 if(d.personalDetailsVersion===1){
  const requiredPersonal=["fatherName","motherName","gender","maritalStatus","village","postOffice","block","district"] as const;
  if(requiredPersonal.some(key=>!englishText(d[key],2,100))||!englishText(d.houseNumber,1,100))return null;
  if(!["Female","Male","Other","Prefer not to say"].includes(String(d.gender))||(d.category!==undefined&&d.category!==""&&!["General","OBC","SC","ST","EWS","Other"].includes(String(d.category)))||!["Single","Married","Widowed","Divorced","Other"].includes(String(d.maritalStatus)))return null;
  if(d.alternatePhone!==undefined&&d.alternatePhone!==""&&(typeof d.alternatePhone!=="string"||! /^(?:\+91[- ]?)?[6-9]\d{9}$/.test(d.alternatePhone)))return null;
 }
 if(version===2&&typeof d.identityDocumentType!=="string")return null;
 if(d.identityDocumentType!==undefined&&(!["Aadhaar Card (original only)","Voter ID","Driving Licence","Passport","Other government photo ID"].includes(String(d.identityDocumentType))))return null;
 if(!Array.isArray(d.education)||d.education.length<1||d.education.length>8)return null;
 const education:EducationRow[]=[];
 for(const raw of d.education){
  if(!raw||typeof raw!=="object"||Array.isArray(raw))return null;
  const e=raw as Record<string,unknown>;
  if(typeof e.level!=="string"||!qualificationLevels.some(x=>x===e.level)||!englishText(e.institution,2,140)||!englishText(e.result,0,80)||typeof e.year!=="string"||!/^[0-9]{4}$/.test(e.year)||Number(e.year)<1950||Number(e.year)>Number(today.slice(0,4))+1)return null;
  if(version===2){
   if(!englishText(e.board,2,140)||!englishText(e.certificateNumber,1,100)||!englishText(e.rollNumber,1,100)||!englishText(e.result,1,80)||typeof e.issueDate!=="string"||!validDate(e.issueDate)||e.issueDate>today||e.issueDate<"1950-01-01")return null;
  }
  education.push({level:e.level,institution:e.institution.trim(),year:e.year,result:String(e.result??"").trim(),...(typeof e.board==="string"?{board:e.board.trim()}:{}),...(typeof e.certificateNumber==="string"?{certificateNumber:e.certificateNumber.trim()}:{}),...(typeof e.rollNumber==="string"?{rollNumber:e.rollNumber.trim()}:{}),...(typeof e.issueDate==="string"?{issueDate:e.issueDate}:{})});
 }
 return {version,...(d.personalDetailsVersion===1?{personalDetailsVersion:1 as const}:{}),vacancyTitle:title,...(preferenceIds?{preferenceIds,preferenceTitles}:{}),dob:d.dob,...(typeof d.fatherName==="string"?{fatherName:d.fatherName.trim()}:{}),...(typeof d.motherName==="string"?{motherName:d.motherName.trim()}:{}),...(typeof d.gender==="string"?{gender:d.gender}:{}),...(typeof d.category==="string"?{category:d.category}:{}),...(typeof d.maritalStatus==="string"?{maritalStatus:d.maritalStatus}:{}),...(typeof d.alternatePhone==="string"?{alternatePhone:d.alternatePhone.trim()}:{}),...(typeof d.houseNumber==="string"?{houseNumber:d.houseNumber.trim()}:{}),...(typeof d.village==="string"?{village:d.village.trim()}:{}),...(typeof d.postOffice==="string"?{postOffice:d.postOffice.trim()}:{}),...(typeof d.block==="string"?{block:d.block.trim()}:{}),...(typeof d.district==="string"?{district:d.district.trim()}:{}),address:d.address.trim(),city:d.city.trim(),state:d.state.trim(),pin:d.pin,education,experience:d.experience.trim(),skills:d.skills.trim(),availability:d.availability.trim(),preferredLocation:d.preferredLocation.trim(),...(typeof d.identityDocumentType==="string"?{identityDocumentType:d.identityDocumentType}:{}),declaration:true};
}
export function jobDetailsForDisplay(input:unknown):JobDetails|null{
 if(!input||typeof input!=="object"||Array.isArray(input))return null;
 const d=input as Record<string,unknown>;
 if((d.version!==1&&d.version!==2)||typeof d.vacancyTitle!=="string")return null;
 return validateJobDetails({...d,declaration:"yes"},d.vacancyTitle,"9998-12-31");
}
export function parseInterview(dayTime:string,venue:string,now=new Date()){
 if(!/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}$/.test(dayTime)||!validDate(dayTime.slice(0,10))||!englishText(venue,3,300))return null;
 const date=new Date(`${dayTime}:00+05:30`);
 if(!Number.isFinite(date.getTime())||date<=now||date.getTime()>now.getTime()+366*86400000)return null;
 if(Number(dayTime.slice(11,13))>23||Number(dayTime.slice(14,16))>59)return null;
 return {at:date.toISOString(),venue:venue.trim()};
}
export function interviewForDisplay(input:unknown):{at:string;venue:string}|null{
 if(!input||typeof input!=="object"||Array.isArray(input))return null;
 const d=input as Record<string,unknown>;
 return typeof d.at==="string"&&Number.isFinite(Date.parse(d.at))&&typeof d.venue==="string"?{at:d.at,venue:d.venue}:null;
}

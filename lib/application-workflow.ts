import type {RecruitmentSettings} from "./recruitment-settings";

export const applicationStatuses = ["PENDING","UNDER_REVIEW","APPROVED","REJECTED","CANCELLED"] as const;
export type ApplicationStatus = typeof applicationStatuses[number];
const transitions: Record<ApplicationStatus, readonly ApplicationStatus[]> = {PENDING:["UNDER_REVIEW","CANCELLED"],UNDER_REVIEW:["APPROVED","REJECTED","CANCELLED"],APPROVED:[],REJECTED:[],CANCELLED:[]};
export function canReviewApplication(from:string,to:ApplicationStatus){return Object.hasOwn(transitions,from)&&transitions[from as ApplicationStatus].includes(to);}
export function admissionsOpen(){return process.env.HSJA_ONLINE_APPLICATIONS_ENABLED === "true";}
export function recruitmentOpen(settings?:RecruitmentSettings,now=new Date()){
 if(process.env.HSJA_JOB_APPLICATIONS_ENABLED!=="true")return false;
 const site=process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/+$/ ,"");
 if(site==="https://hsjahisar.org.in"&&process.env.HSJA_RECRUITMENT_PUBLIC_APPROVED!=="true")return false;
 if(settings){const today=new Date(now.getTime()+330*60000).toISOString().slice(0,10);return settings.enabled&&today>=settings.applicationStartDate&&today<=settings.applicationEndDate;}
 return true;
}
export function volunteeringOpen(){return process.env.HSJA_VOLUNTEER_APPLICATIONS_ENABLED === "true";}

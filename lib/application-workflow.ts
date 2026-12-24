export const applicationStatuses = ["PENDING","UNDER_REVIEW","APPROVED","REJECTED","CANCELLED"] as const;
export type ApplicationStatus = typeof applicationStatuses[number];
const transitions: Record<ApplicationStatus, readonly ApplicationStatus[]> = {PENDING:["UNDER_REVIEW","CANCELLED"],UNDER_REVIEW:["APPROVED","REJECTED","CANCELLED"],APPROVED:[],REJECTED:[],CANCELLED:[]};
export function canReviewApplication(from:string,to:ApplicationStatus){return Object.hasOwn(transitions,from)&&transitions[from as ApplicationStatus].includes(to);}
export function admissionsOpen(){return process.env.HSJA_ONLINE_APPLICATIONS_ENABLED === "true";}
export function recruitmentOpen(){return process.env.HSJA_JOB_APPLICATIONS_ENABLED === "true";}

export function volunteeringOpen(){return process.env.HSJA_VOLUNTEER_APPLICATIONS_ENABLED === "true";}

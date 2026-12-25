// Text-based registers, not substitutes for financial or academic transaction systems.
export const workspaceKinds = {
 FAQ: "Frequently asked questions", EVENT: "Events", GALLERY: "Gallery", ANNOUNCEMENT: "Announcements", MATERIAL: "Study materials / notes", TIMETABLE: "Timetable notices", ASSIGNMENT: "Assignment instructions", JOB: "Verified opportunities", TASK: "Staff tasks", VOLUNTEER: "Volunteer register", DONOR: "Donor register", PROJECT: "Organisation projects", BENEFICIARY: "Beneficiary programme notes", IMPACT: "Impact reports", PARTNERSHIP: "Collaboration / CSR", GRANT: "Grant planning", ANNUAL_REPORT: "Annual reports", RESOURCE: "Career resources", WEBSITE_SECTION: "Website content blocks", SUPPORT: "Support guidance"
} as const;
export type WorkspaceKind = keyof typeof workspaceKinds;
export const publicKinds: WorkspaceKind[] = ["FAQ","EVENT","GALLERY","JOB","RESOURCE","WEBSITE_SECTION"];
export const portalKinds: WorkspaceKind[] = ["ANNOUNCEMENT","MATERIAL","TIMETABLE","ASSIGNMENT","TASK","SUPPORT"];
export function isWorkspaceKind(value:string):value is WorkspaceKind {return Object.prototype.hasOwnProperty.call(workspaceKinds,value);}

export const managedPages=["hi","hi-about","hi-mission","hi-objectives","hi-initiatives","hi-education","hi-volunteer","hi-collaboration","hi-transparency","hi-contact","home","about","mission","objectives","our-work","initiatives","education","computer-training","courses","admission","career","news","events","gallery","join","volunteer","collaboration","donate","faq","contact","transparency","home-hero","home-about","home-mission","home-journey","home-objectives","home-initiatives","home-impact","home-values","home-education","home-career","home-team","home-events","home-news","home-join","home-faq","home-contact"] as const;

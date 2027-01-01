import {canViewAdminPath} from "./auth/admin-read-policy";
import type {AdminAction} from "./auth/action-grants";

export type AdminLink = {label:string;href:string;icon:string;keywords?:string};
export type AdminGroup = {id:string;label:string;icon:string;links:AdminLink[];direct?:boolean};
const link=(label:string,href:string,icon:string,keywords?:string):AdminLink=>({label,href,icon,keywords});
export const adminGroups:AdminGroup[] = [
 {id:"overview",label:"Overview",icon:"dashboard",direct:true,links:[link("Dashboard","/admin","dashboard","home overview")]},
 {id:"organisation",label:"Organisation",icon:"building",links:[link("Organisation settings","/admin/organisation","building"),link("Training centres","/admin/branches","map","branches centres centers"),link("Legal & compliance","/admin/legal","shield"),link("Branch delegation","/admin/branch-access","key")]},
 {id:"education",label:"Education",icon:"graduation",links:[link("Courses","/admin/courses","book"),link("Course curriculum","/admin/curriculum","layers"),link("Batches","/admin/batches","calendar"),link("Class timetable","/admin/timetable","clock"),link("Teacher assignments","/admin/assignments","clipboard")]},
 {id:"students",label:"Students",icon:"users",links:[link("Admissions","/admin/admissions","userplus"),link("Students","/admin/students","users"),link("Attendance report","/admin/attendance","check"),link("Student documents","/admin/documents","file"),link("Completion certificates","/admin/credentials","award"),link("Verify student ID","/identity-check","scan"),link("Profile requests","/admin/profile-update-requests","user"),link("Email requests","/admin/email-change-requests","mail")]},
 {id:"staff",label:"Staff & teachers",icon:"briefcase",links:[link("Staff & teachers","/admin/teachers","users"),link("Staff tasks","/admin/staff-tasks","clipboard")]},
 {id:"ngo",label:"NGO management",icon:"heart",links:[link("NGO mobile workspace","/admin/ngo-mobile","phone"),link("NGO operations","/admin/ngo","heart","projects volunteers beneficiaries donors expenses donations"),link("Donations","/admin/donations","heart","UPI donor receipts bank verification"),link("Programme delivery & grants","/admin/ngo-programmes","layers","CSR activities"),link("Programme participation report","/admin/impact-report","chart","impact")]},
 {id:"finance",label:"Finance & accounts",icon:"wallet",links:[link("Fees & payments","/admin/payments","card","refunds"),link("Bank payment verification","/admin/bank-payments","bank","UPI"),link("Finance journal & reconciliation","/admin/finance","book","ledger accounting"),link("Zoho sandbox laboratory","/admin/zoho-sandbox","flask"),link("Pending payments","/admin/payment-settlement","clock"),link("Branch budgets","/admin/branch-budgets","wallet")]},
 {id:"communication",label:"Communication",icon:"mail",links:[link("Enquiries","/admin/contact-messages","message"),link("Applications","/admin/applications","file"),link("Interview management","/admin/interviews","calendar","recruitment interview call letters bulk scheduling"),link("Recruitment settings","/admin/recruitment/settings","settings","application dates age eligibility salary notice"),link("Student notifications","/admin/notifications","bell"),link("Scheduled reminders","/admin/reminders","clock"),link("Communication centre","/admin/communications","mail"),link("Automation centre","/admin/automation","workflow")]},
 {id:"website",label:"Website CMS",icon:"globe",links:[link("Editorial centre","/admin/editorial","edit"),link("SEO centre","/admin/seo","globe","google search sitemap indexing metadata"),link("News","/admin/news","news"),link("Website pages","/admin/pages","file"),link("Hindi text editor","/admin/translations","language"),link("Navigation & footer","/admin/website-settings","menu"),link("Homepage layout","/admin/homepage-layout","layers"),link("Media library","/admin/media","image"),link("Website branding","/admin/branding","palette"),link("Content & operations","/admin/workspace","folder")]},
 {id:"reports",label:"Reports & analytics",icon:"chart",links:[link("Reports","/admin/reports","chart"),link("Cash activity report","/admin/cash-report","wallet"),link("Organisation analytics","/admin/analytics","chart"),link("Super Admin mobile workspace","/admin/mobile","phone")]},
 {id:"security",label:"Users & security",icon:"shield",links:[link("User accounts","/admin/accounts","users"),link("Admin roles","/admin/roles","shield","central NGO-only revoke"),link("Admin action delegation","/admin/action-permissions","key","permissions grants"),link("Audit logs","/admin/audit","history")]},
 {id:"account",label:"Account",icon:"settings",links:[link("Change admin email","/admin/account/email","mail"),link("Public website","/","globe")]},
];
export function visibleAdminGroups(isSuper:boolean,grants:readonly AdminAction[]):AdminGroup[]{
 return adminGroups.map(g=>({...g,links:g.links.filter(l=>canViewAdminPath(l.href,isSuper,grants))})).filter(g=>g.links.length>0);
}
export function activeAdminLink(path:string,groups:readonly AdminGroup[]){
 const clean=path.split(/[?#]/)[0].replace(/\/+$/,"")||"/";
 const candidates=groups.flatMap(group=>group.links.map(item=>({group,item}))).filter(({item})=>clean===item.href||(item.href!=="/admin"&&item.href!=="/"&&clean.startsWith(item.href+"/")));
 return candidates.sort((a,b)=>b.item.href.length-a.item.href.length)[0]??null;
}
export function searchAdminLinks(query:string,groups:readonly AdminGroup[]){
 const terms=query.trim().toLowerCase().split(/\s+/).filter(Boolean);
 if(!terms.length)return [];
 return groups.flatMap(group=>group.links.map(item=>({group,item}))).filter(({group,item})=>terms.every(t=>`${group.label} ${item.label} ${item.href} ${item.keywords??""}`.toLowerCase().includes(t))).slice(0,12);
}

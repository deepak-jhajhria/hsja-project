import type {AdminAction} from "./action-grants";
export const pageGrants: Record<string,readonly AdminAction[]> = {
  "organisation": [
    "ORGANISATION"
  ],
  "branches": [
    "ORGANISATION"
  ],
  "courses": [
    "EDUCATION"
  ],
  "curriculum": [
    "EDUCATION"
  ],
  "batches": [
    "EDUCATION"
  ],
  "assignments": [
    "EDUCATION"
  ],
  "attendance": [
    "EDUCATION"
  ],
  "admissions": [
    "EDUCATION"
  ],
  "students": [
    "STUDENTS"
  ],
  "documents": [
    "STUDENTS"
  ],
  "profile-update-requests": [
    "STUDENTS"
  ],
  "email-change-requests": [
    "STUDENTS"
  ],
  "teachers": [
    "STAFF"
  ],
  "staff-tasks": [
    "STAFF"
  ],
  "bank-payments": ["FINANCE"],
  "finance": ["FINANCE","NGO"],
  "translations": ["WEBSITE"],
  "editorial": ["WEBSITE"],
  "seo": ["WEBSITE"],
  "payments": [
    "FINANCE"
  ],
  "payment-settlement": [
    "FINANCE"
  ],
  "reports": [
    "FINANCE"
  ],
  "analytics": [
    "FINANCE",
    "EDUCATION",
    "STUDENTS",
    "ORGANISATION"
  ],
  "ngo-mobile": ["NGO"],
  "ngo": [
    "NGO"
  ],
  "donations": ["NGO"],
  "ngo-programmes": [
    "NGO"
  ],
  "branch-budgets": [
    "FINANCE",
    "NGO"
  ],
  "impact-report": [
    "NGO"
  ],
  "contact-messages": [
    "COMMUNICATION"
  ],
  "notifications": [
    "COMMUNICATION"
  ],
  "reminders": [
    "COMMUNICATION"
  ],
  "applications": [
    "APPLICATIONS"
  ],
  "interviews": [
    "APPLICATIONS"
  ],
  "recruitment": ["APPLICATIONS"],
  "news": [
    "WEBSITE"
  ],
  "pages": [
    "WEBSITE"
  ],
  "website-settings": [
    "WEBSITE"
  ],
  "homepage-layout": [
    "WEBSITE"
  ],
  "media": [
    "WEBSITE"
  ],
  "workspace": [
    "WEBSITE",
    "EDUCATION",
    "STAFF",
    "COMMUNICATION"
  ],
  "timetable": [
    "EDUCATION"
  ],
  "cash-report": [
    "FINANCE",
    "NGO"
  ]
};
const superPages = ["roles", "action-permissions", "branch-access", "credentials", "branding", "audit", "accounts", "account", "legal", "zoho-sandbox", "communications", "automation", "mobile"];
export function canViewAdminPath(path:string,isSuper:boolean,grants:readonly AdminAction[]){
 if(path==="/"||path==="/admin")return true;
 if(isSuper)return true;
 if(path==="/identity-check")return grants.includes("STUDENTS");
 if(!path.startsWith("/admin/"))return false;
 const segment=path.split("/")[2];
 if(superPages.includes(segment))return false;
 const required=Object.prototype.hasOwnProperty.call(pageGrants,segment)?pageGrants[segment]:undefined;
 return !!required&&required.every(g=>grants.includes(g));
}

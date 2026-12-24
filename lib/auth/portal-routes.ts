export const portalRoutes = [
  {role:"ADMIN",label:"Admin",login:"/auth/admin",home:"/admin",description:"Organisation and central administration"},
  {role:"BRANCH_ADMIN",label:"Branch Admin",login:"/auth/branch",home:"/branch",description:"Authorised centre operations"},
  {role:"TEACHER",label:"Teacher",login:"/auth/teacher",home:"/teacher",description:"Assigned classes and learning records"},
  {role:"STAFF",label:"Staff",login:"/auth/staff",home:"/staff",description:"Organisation duties and announcements"},
  {role:"STUDENT",label:"Student",login:"/auth/student",home:"/student",description:"Your courses, fees and profile"},
] as const;
export type LoginRole = (typeof portalRoutes)[number]["role"];
export function portalForRole(role:string){return portalRoutes.find(p=>p.role===role);}

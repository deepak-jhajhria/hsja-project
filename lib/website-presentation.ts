import {z} from "zod";
import {siteConfig} from "@/src/config/site.config";
export const publicPaths=["/","/hi","/about","/mission","/objectives","/our-work","/initiatives","/education","/computer-training","/courses","/admission","/admission/apply","/career","/career/apply","/news","/events","/gallery","/join","/volunteer","/collaboration","/donate","/faq","/contact","/transparency","/privacy-policy","/terms-and-conditions","/disclaimer","/refund-policy","/application-status"] as const;
const label=z.string().trim().min(1).max(40).refine(v=>!(/lorem ipsum|\b0000\b/i.test(v)));
const link=z.object({label,href:z.enum(publicPaths)});
const links=z.array(link).min(1).max(10).refine(rows=>new Set(rows.map(r=>r.href)).size===rows.length);
export const presentationSchema=z.object({navigation:z.array(link).min(1).max(8).refine(rows=>new Set(rows.map(r=>r.href)).size===rows.length&&rows.some(r=>r.href==="/")),footer:z.array(z.object({title:label,links})).min(1).max(3),tagline:z.string().trim().min(3).max(300).refine(v=>!(/lorem ipsum|\b0000\b/i.test(v)))});
export type Presentation=z.infer<typeof presentationSchema>;
export const defaultPresentation:Presentation={navigation:siteConfig.navigation.map(x=>({...x})),tagline:siteConfig.tagline,footer:[
 {title:"Organisation",links:[{label:"About HSJA",href:"/about"},{label:"Our Work",href:"/our-work"},{label:"Mission & Vision",href:"/mission"},{label:"Objectives",href:"/objectives"},{label:"Initiatives",href:"/initiatives"},{label:"Transparency",href:"/transparency"}]},
 {title:"Explore",links:[{label:"Education & Training",href:"/computer-training"},{label:"Courses",href:"/courses"},{label:"Jobs & Recruitment",href:"/career"},{label:"Apply Online",href:"/career/apply"},{label:"Track application",href:"/application-status"},{label:"News & Updates",href:"/news"},{label:"Gallery",href:"/gallery"},{label:"Events",href:"/events"}]},
 {title:"Connect",links:[{label:"Join HSJA",href:"/join"},{label:"Volunteer",href:"/volunteer"},{label:"Collaboration",href:"/collaboration"},{label:"Donation enquiries",href:"/donate"},{label:"FAQs",href:"/faq"},{label:"Admission Enquiry",href:"/admission"},{label:"Contact HSJA",href:"/contact"}]}
]};
export function readPresentation(raw:unknown):Presentation{const parsed=presentationSchema.safeParse(raw);return parsed.success?parsed.data:defaultPresentation;}
export function parseLinkLines(value:string){return value.split(/\r?\n/).filter(v=>v.trim()).map(row=>{const parts=row.split("|");return {label:parts.length===2?parts[0].trim():"",href:parts.length===2?parts[1].trim():""};});}
export function linkLines(rows:ReadonlyArray<{label:string;href:string}>){return rows.map(r=>`${r.label} | ${r.href}`).join("\n");}

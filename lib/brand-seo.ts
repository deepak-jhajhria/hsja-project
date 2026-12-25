/** Public brand identity. Do not add unverified contact, financial or legal claims. */
export const brandOrigin = "https://hsjahisar.org.in";
export const brandName = "HSJA";
export const legalBrandName = "HSJA HINDWAN SEVA JYOTI ASSOCIATION";
export const brandTitle = "HSJA – Hindwan Seva Jyoti Association | Official Website";
export const brandDescription = "Official website of HSJA Hindwan Seva Jyoti Association, Hisar, Haryana. Explore our focus on social welfare, education, skill development and community participation.";
export const brandIcon = "/hsja-icon-512.png";
export function googleVerification(value: string | undefined): string | undefined {
  return value && /^[A-Za-z0-9_-]{10,200}$/.test(value) ? value : undefined;
}
export function publicSegment(value:string):string|null {
  if (!value || value === "." || value === ".." || value.includes("/") || value.includes("\\") || Array.from(value).some(c=>c.charCodeAt(0)<32||c.charCodeAt(0)===127)) return null;
  try { return encodeURIComponent(value); } catch { return null; }
}
export function brandHomeTitle(title:string):string {
  return /\bHSJA\b/i.test(title) ? title : `HSJA | ${title}`;
}
export function brandGraph(origin:string) {
  if(origin!==brandOrigin) return null;
  const url=`${origin}/`;
  return {"@context":"https://schema.org","@graph":[
    {"@type":"Organization","@id":`${url}#organization`,name:legalBrandName,alternateName:brandName,url,description:brandDescription,logo:{"@type":"ImageObject",url:`${origin}${brandIcon}`}},
    {"@type":"WebSite","@id":`${url}#website`,name:brandName,alternateName:legalBrandName,url,publisher:{"@id":`${url}#organization`},inLanguage:["en-IN","hi-IN"]}
  ]};
}
/** Prevent closing the script tag even if future metadata comes from a CMS. */
export function safeJsonLd(value:unknown):string {
  return JSON.stringify(value).replace(/</g,"\\u003c").replace(/>/g,"\\u003e").replace(/&/g,"\\u0026");
}
export function seoWarnings(title:string,description:string):string[] {
  const result:string[]=[];
  if(title.trim().length<10) result.push("Short title");
  if(title.length>65) result.push("Review long title");
  if(description.trim().length<50) result.push("Short description");
  if(description.length>170) result.push("Review long description");
  return result;
}
export const staticSeo = {
  "/courses": {title:"Courses & Computer Training in Hisar",description:"Explore HSJA course information, foundational computer learning and digital literacy. Contact HSJA to confirm availability and admission details."},
  "/news": {title:"News & Updates",description:"Read published announcements and organisational updates from HSJA Hindwan Seva Jyoti Association, Hisar, Haryana."},
  "/gallery": {title:"Photo Gallery",description:"Explore authorised photographs and published activity updates from HSJA Hindwan Seva Jyoti Association."},
  "/admission": {title:"Training Admission Enquiry",description:"Contact HSJA about computer training and learning opportunities in Hisar. Availability and fees are confirmed before enrolment."},
  "/events": {title:"Events & Activities",description:"Explore published events and community activity updates from HSJA Hindwan Seva Jyoti Association."}
} as const;

import {validHindiOverride,type HindiOverride} from "./hindi-text-validation";
export {validHindiOverride} from "./hindi-text-validation";
import {hindiPages,isHindiPage} from "./hindi-pages";
export const hindiHome={title:"समुदाय के साथ, बेहतर भविष्य की ओर",body:"HSJA का उद्देश्य सामाजिक कल्याण, शिक्षा, कौशल विकास और ग्रामीण विकास के क्षेत्र में जागरूकता व सामुदायिक भागीदारी को प्रोत्साहित करना है। संस्था अपने प्रारंभिक विकास चरण में है। सत्यापित कार्यक्रमों और गतिविधियों की जानकारी उपलब्ध होने पर प्रकाशित की जाएगी।"};
export function hindiContentKey(key:string){return key==="home"||isHindiPage(key);}
export function readHindiOverrides(value:unknown):Record<string,HindiOverride>{
 const result:Record<string,HindiOverride>={};if(!value||typeof value!=="object"||Array.isArray(value))return result;
 for(const [key,entry] of Object.entries(value)){if(!hindiContentKey(key))continue;const checked=validHindiOverride(entry);if(checked)result[key]=checked;}return result;
}
export function hindiCopy(key:string,stored:unknown):HindiOverride|null{
 if(!hindiContentKey(key))return null;
 return readHindiOverrides(stored)[key]??(key==="home"?hindiHome:isHindiPage(key)?{title:hindiPages[key].title,body:hindiPages[key].body}:null);
}

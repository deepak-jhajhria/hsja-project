export function minutes(value:string){if(!/^([01]\d|2[0-3]):[0-5]\d$/.test(value))return null;const [h,m]=value.split(":").map(Number);return h*60+m;}
export function overlaps(a:number,b:number,c:number,d:number){return a<d&&c<b;}
export function clock(value:number){return `${String(Math.floor(value/60)).padStart(2,"0")}:${String(value%60).padStart(2,"0")}`;}
export function todayIndia(now=new Date()){return new Date(now.getTime()+330*60000).toISOString().slice(0,10);}

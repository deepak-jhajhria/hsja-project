import QRCode from "./vendor/qrcode/index.cjs";
export function qrGeometry(value:string){
 if(!/^[\x20-\x7e]{1,350}$/.test(value))throw new Error("QR input must be short ASCII text.");
 const qr=new QRCode(-1,0);qr.addData(value);qr.make();const n=qr.getModuleCount();const paths:string[]=[];
 for(let y=0;y<n;y++)for(let x=0;x<n;x++)if(qr.isDark(y,x))paths.push(`M${x+4} ${y+4}h1v1h-1z`);
 return {size:n+8,path:paths.join("")};
}
export function absoluteQrUrl(path:string,origin?:string){
 const configured=process.env.NEXT_PUBLIC_SITE_URL||origin;
 if(!configured)return null;
 try{const base=new URL(configured);if(!["http:","https:"].includes(base.protocol)||base.username||base.password)return null;const url=new URL(path,base.origin).toString();return /^[\x20-\x7e]{1,350}$/.test(url)?url:null;}catch{return null;}
}

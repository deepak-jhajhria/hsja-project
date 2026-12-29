export const MAX_UPLOAD_REQUEST_OVERHEAD_BYTES = 64 * 1024;
const MIME_EXTENSIONS: Record<string, readonly string[]> = {
  "application/pdf": [".pdf"], "image/jpeg": [".jpg", ".jpeg"], "image/png": [".png"],
};
export function isUploadRequestWithinLimit(request: Request, maxFileBytes: number): boolean {
  const header=request.headers.get("content-length");
  if(header===null)return true;
  if(!/^(?:0|[1-9]\d*)$/.test(header))return false;
  const length=Number(header);
  return Number.isSafeInteger(length)&&length>0&&length<=maxFileBytes+MAX_UPLOAD_REQUEST_OVERHEAD_BYTES;
}
export function getSingleUploadFile(form: FormData, field="file"): File|null {
  const values=form.getAll(field);
  return values.length===1&&values[0] instanceof File?values[0]:null;
}
export function getOptionalSingleUploadFile(form: FormData, field="file"): File|null|undefined {
  const values=form.getAll(field);
  if(values.length===0)return null;
  if(values.length!==1||!(values[0] instanceof File))return undefined;
  return values[0];
}
export function matchesUploadFileExtension(fileName:string,mimeType:string):boolean {
  const allowed=MIME_EXTENSIONS[mimeType];
  return !!allowed&&allowed.some(ext=>fileName.trim().toLowerCase().endsWith(ext));
}
export function safeUploadFileName(fileName:string,fallback:string,maxLength=160):string {
  return fileName.replace(/[\\/\x00-\x1f\x7f]/g,"_").replace(/^\.+/,"").trim().slice(0,maxLength)||fallback;
}
export function hasPdfSignature(bytes:Uint8Array):boolean {
  return bytes.length>=8&&[37,80,68,70,45].every((v,i)=>bytes[i]===v);
}
function dimensionsAllowed(width:number,height:number):boolean {
  return width>0&&height>0&&width<=20000&&height<=20000&&width*height<=40000000;
}
export function hasJpegSignature(bytes:Uint8Array):boolean {
  if(bytes.length<16||bytes[0]!==255||bytes[1]!==216||bytes[bytes.length-2]!==255||bytes[bytes.length-1]!==217)return false;
  let i=2;
  while(i+3<bytes.length-2){
    if(bytes[i]!==255){i++;continue;}
    const marker=bytes[i+1];i+=2;
    if(marker===216||marker===217||marker===1||(marker>=208&&marker<=215)||marker===0)continue;
    if(i+2>bytes.length-2)return false;
    const length=(bytes[i]<<8)|bytes[i+1];
    if(length<2||i+length>bytes.length-2)return false;
    if([192,193,194,195,197,198,199,201,202,203,205,206,207].includes(marker)){
      if(length<7)return false;
      const height=(bytes[i+3]<<8)|bytes[i+4],width=(bytes[i+5]<<8)|bytes[i+6];
      return dimensionsAllowed(width,height);
    }
    i+=length;
  }
  return false;
}
function uint32(b:Uint8Array,i:number):number {
  return (b[i]*0x1000000+(b[i+1]<<16)+(b[i+2]<<8)+b[i+3])>>>0;
}
export function hasPngSignature(bytes:Uint8Array):boolean {
  const sig=[137,80,78,71,13,10,26,10];
  if(bytes.length<45||!sig.every((v,i)=>bytes[i]===v))return false;
  let offset=8,index=0,hasIdat=false;
  while(offset+12<=bytes.length){
    const length=uint32(bytes,offset),type=String.fromCharCode(...bytes.slice(offset+4,offset+8));
    const next=offset+12+length;
    if(next>bytes.length)return false;
    if(index===0){
      if(type!=="IHDR"||length!==13)return false;
      if(!dimensionsAllowed(uint32(bytes,offset+8),uint32(bytes,offset+12)))return false;
    }
    if(type==="IDAT")hasIdat=true;
    if(type==="IEND")return length===0&&hasIdat&&next===bytes.length;
    offset=next;index++;
  }
  return false;
}
export function detectUploadMime(bytes:Uint8Array):"application/pdf"|"image/jpeg"|"image/png"|null {
  if(hasPdfSignature(bytes))return "application/pdf";
  if(hasJpegSignature(bytes))return "image/jpeg";
  if(hasPngSignature(bytes))return "image/png";
  return null;
}

import {hasJpegSignature,hasPngSignature} from "@/lib/upload-validation";
export const MAX_PUBLIC_IMAGE_BYTES=1024*1024;
export function imageMime(bytes:Uint8Array):"image/jpeg"|"image/png"|null{
 if(hasPngSignature(bytes))return "image/png";
 if(hasJpegSignature(bytes))return "image/jpeg";
 return null;
}

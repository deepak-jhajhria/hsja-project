import { NextRequest, NextResponse } from "next/server";
import { randomUUID } from "node:crypto";
import { z } from "zod";
import { prisma } from "@/lib/prisma";
import { checkStudentPermission } from "@/lib/auth/student-permissions";
import { consumeRateLimit } from "@/lib/security/rate-limit";
import {detectUploadMime,getSingleUploadFile,isUploadRequestWithinLimit,matchesUploadFileExtension,safeUploadFileName} from "@/lib/upload-validation";
import { assertFileIsClean, MalwareScannerUnavailableError } from "@/lib/security/malware-scanner";
const MAX_FILE_SIZE=5*1024*1024;
const allowedTypes=new Set(["application/pdf","image/jpeg","image/png"]);
const documentTypeSchema=z.string().trim().min(2).max(60);
export async function GET(){
 const permission=await checkStudentPermission();
 if(!permission.authorized)return NextResponse.json({success:false,message:permission.message},{status:permission.status});
 const documents=await prisma.studentDocument.findMany({where:{studentId:permission.user.studentProfile.id,scanStatus:"CLEAN"},select:{id:true,documentType:true,fileName:true,mimeType:true,sizeBytes:true,createdAt:true},orderBy:{createdAt:"desc"}});
 return NextResponse.json({success:true,documents},{headers:{"Cache-Control":"private, no-store"}});
}
export async function POST(request:NextRequest){
 try{
  const permission=await checkStudentPermission();
  if(!permission.authorized)return NextResponse.json({success:false,message:permission.message},{status:permission.status});
  const rate=await consumeRateLimit({key:`student-document-upload:${permission.user.id}`,limit:10,windowMs:3600000});
  if(!rate.allowed)return NextResponse.json({success:false,message:"Upload limit reached. Please try again later."},{status:429,headers:{"Retry-After":String(Math.max(1,Math.ceil((rate.resetAt.getTime()-Date.now())/1000)))}});
  if(!isUploadRequestWithinLimit(request,MAX_FILE_SIZE))return NextResponse.json({success:false,message:"Upload request exceeds the 5 MB limit."},{status:413});
  const form=await request.formData(),file=getSingleUploadFile(form),parsedType=documentTypeSchema.safeParse(form.get("documentType"));
  if(!file||!parsedType.success)return NextResponse.json({success:false,message:"Select exactly one valid document and document type."},{status:400});
  if(file.size<1||file.size>MAX_FILE_SIZE)return NextResponse.json({success:false,message:"File size must be between 1 byte and 5 MB."},{status:413});
  if(!allowedTypes.has(file.type)||!matchesUploadFileExtension(file.name,file.type))return NextResponse.json({success:false,message:"Only matching PDF, JPG and PNG files are allowed."},{status:415});
  const bytes=new Uint8Array(await file.arrayBuffer()),detected=detectUploadMime(bytes);
  if(!detected||detected!==file.type)return NextResponse.json({success:false,message:"File content does not match its declared type."},{status:415});
  try { await assertFileIsClean(bytes,detected); }
  catch(error) {
   if(error instanceof MalwareScannerUnavailableError)return NextResponse.json({success:false,message:"Secure file scanning is temporarily unavailable. Please try again later."},{status:503});
   return NextResponse.json({success:false,message:"The uploaded file was rejected by malware scanning."},{status:422});
  }
  const safeName=safeUploadFileName(file.name,"document",160),id=randomUUID();
  await prisma.studentDocument.create({data:{id,studentId:permission.user.studentProfile.id,documentType:parsedType.data,fileName:safeName,fileUrl:`/api/student/documents/${id}/download`,mimeType:detected,sizeBytes:bytes.byteLength,fileData:bytes,scanStatus:"CLEAN"}});
  return NextResponse.json({success:true,message:"Document uploaded successfully.",document:{id,documentType:parsedType.data,fileName:safeName,mimeType:detected,sizeBytes:bytes.byteLength}},{status:201,headers:{"Cache-Control":"private, no-store"}});
 }catch(error){console.error("Student document upload failed:",error);return NextResponse.json({success:false,message:"Unable to upload document."},{status:500});}
}

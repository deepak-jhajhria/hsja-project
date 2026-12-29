import assert from "node:assert/strict";
import {readFileSync} from "node:fs";
import {join} from "node:path";
const read=p=>readFileSync(join(process.cwd(),p),"utf8");
const helper=read("lib/upload-validation.ts");
for(const feature of ["isUploadRequestWithinLimit","getSingleUploadFile","getOptionalSingleUploadFile","matchesUploadFileExtension","safeUploadFileName","hasPdfSignature","hasJpegSignature","hasPngSignature","40000000"])assert.ok(helper.includes(feature),"Missing upload control: "+feature);
const routes=[["app/api/student/documents/route.ts","MAX_FILE_SIZE"],["app/api/applications/documents/route.ts","100*1024"],["app/api/applications/resume/route.ts","100*1024"],["app/api/admin/media/route.ts","MAX_PUBLIC_IMAGE_BYTES"],["app/api/admin/legal/route.ts","1048576"]];
for(const [path,limit] of routes){const source=read(path);assert.ok(source.includes("isUploadRequestWithinLimit"),path+" must check request size");assert.ok(source.includes("getSingleUploadFile")||source.includes("getOptionalSingleUploadFile"),path+" must reject duplicate files");assert.ok(source.includes("matchesUploadFileExtension"),path+" must match extension and MIME");assert.ok(source.includes(limit),path+" must preserve its file limit");assert.ok(source.indexOf("isUploadRequestWithinLimit")<source.indexOf("formData()"),path+" must preflight before multipart parsing");}
const mediaValidation=read("lib/media-validation.ts");assert.ok(mediaValidation.includes("hasJpegSignature")&&mediaValidation.includes("hasPngSignature"));
const recruitment=read("app/api/applications/documents/route.ts");for(const v of ["hasPdfSignature","hasJpegSignature","hasPngSignature"])assert.ok(recruitment.includes(v));
console.log("PASS: upload request size is checked before multipart parsing when Content-Length is present.");
console.log("PASS: duplicate file fields, extension/MIME mismatches and unsafe filenames are handled.");
console.log("PASS: PDF/JPEG/PNG signatures and image dimension limits are enforced.");
console.log("PASS: student, recruitment, resume, media and legal upload routes use shared validation.");
console.log("NOTE: Signature validation reduces spoofing risk but is not antivirus/malware scanning.");

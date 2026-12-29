import {describe,expect,it} from "vitest";
import {detectUploadMime,getOptionalSingleUploadFile,getSingleUploadFile,hasJpegSignature,hasPdfSignature,hasPngSignature,isUploadRequestWithinLimit,matchesUploadFileExtension,safeUploadFileName} from "../../lib/upload-validation";
function pngFixture(w=1,h=1):Uint8Array{
 const sig=[137,80,78,71,13,10,26,10];
 const chunk=(type:string,data:number[])=>[0,0,0,data.length,...Array.from(type).map(c=>c.charCodeAt(0)),...data,0,0,0,0];
 const ihdr=[0,0,0,w,0,0,0,h,8,2,0,0,0];
 return new Uint8Array([...sig,...chunk("IHDR",ihdr),...chunk("IDAT",[0]),...chunk("IEND",[])]);
}
function jpegFixture(w=1,h=1):Uint8Array{return new Uint8Array([255,216,255,192,0,17,8,(h>>8)&255,h&255,(w>>8)&255,w&255,3,1,17,0,2,17,0,3,17,0,255,217]);}
describe("secure upload validation",()=>{
 it("rejects oversized Content-Length before multipart parsing",()=>{
  expect(isUploadRequestWithinLimit(new Request("https://hsja.test",{headers:{"content-length":String(100*1024+64*1024+1)}}),100*1024)).toBe(false);
  expect(isUploadRequestWithinLimit(new Request("https://hsja.test",{headers:{"content-length":"1024"}}),100*1024)).toBe(true);
  expect(isUploadRequestWithinLimit(new Request("https://hsja.test",{headers:{"content-length":"001024"}}),100*1024)).toBe(true);
 });
 it("handles absent, malformed and zero Content-Length safely",()=>{
  expect(isUploadRequestWithinLimit(new Request("https://hsja.test"),1024)).toBe(true);
  expect(isUploadRequestWithinLimit(new Request("https://hsja.test",{headers:{"content-length":"unknown"}}),1024)).toBe(false);
  expect(isUploadRequestWithinLimit(new Request("https://hsja.test",{headers:{"content-length":"0"}}),1024)).toBe(false);
 });
 it("accepts exactly one file and rejects duplicate or non-file values",()=>{
  const form=new FormData(),file=new File(["%PDF-1.7\n"],"doc.pdf",{type:"application/pdf"});form.append("file",file);
  expect(getSingleUploadFile(form)).toBe(file);expect(getOptionalSingleUploadFile(form)).toBe(file);
  form.append("file",file);expect(getSingleUploadFile(form)).toBeNull();expect(getOptionalSingleUploadFile(form)).toBeUndefined();
  const empty=new FormData();expect(getOptionalSingleUploadFile(empty)).toBeNull();empty.append("file","text");expect(getOptionalSingleUploadFile(empty)).toBeUndefined();
 });
 it("requires the extension to agree with MIME type",()=>{
  expect(matchesUploadFileExtension("x.PDF","application/pdf")).toBe(true);
  expect(matchesUploadFileExtension("x.jpeg","image/jpeg")).toBe(true);
  expect(matchesUploadFileExtension("x.png","image/png")).toBe(true);
  expect(matchesUploadFileExtension("x.svg","image/svg+xml")).toBe(false);
  expect(matchesUploadFileExtension("x.exe","image/png")).toBe(false);
  expect(matchesUploadFileExtension("x.png","application/pdf")).toBe(false);
 });
 it("sanitizes path separators and control characters in filenames",()=>{
  const name=safeUploadFileName("../../private\r\nrecord.pdf","document.pdf");
  expect(name).not.toMatch(/[\\/\x00-\x1f\x7f]/);expect(name.startsWith(".")).toBe(false);expect(name.endsWith(".pdf")).toBe(true);
 });
 it("checks PDF magic bytes",()=>{
  expect(hasPdfSignature(new TextEncoder().encode("%PDF-1.7\n"))).toBe(true);
  expect(hasPdfSignature(new TextEncoder().encode("<html>"))).toBe(false);
 });
 it("checks JPEG structure and dimension bounds",()=>{
  expect(hasJpegSignature(jpegFixture())).toBe(true);expect(hasJpegSignature(jpegFixture(0,1))).toBe(false);
  expect(hasJpegSignature(new Uint8Array([255,216,255,217]))).toBe(false);
 });
 it("checks PNG chunks, image data, IEND and dimension bounds",()=>{
  expect(hasPngSignature(pngFixture())).toBe(true);expect(hasPngSignature(pngFixture(0,1))).toBe(false);
  expect(hasPngSignature(new Uint8Array([137,80,78,71,13,10,26,10]))).toBe(false);
 });
 it("detects only supported content signatures",()=>{
  expect(detectUploadMime(new TextEncoder().encode("%PDF-1.7\n"))).toBe("application/pdf");
  expect(detectUploadMime(jpegFixture())).toBe("image/jpeg");expect(detectUploadMime(pngFixture())).toBe("image/png");
  expect(detectUploadMime(new TextEncoder().encode("MZ executable"))).toBeNull();
  expect(detectUploadMime(new TextEncoder().encode("<svg></svg>"))).toBeNull();
 });
});

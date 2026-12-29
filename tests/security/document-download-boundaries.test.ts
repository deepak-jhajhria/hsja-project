// @vitest-environment node
import { beforeEach, describe, expect, it, vi } from "vitest";
const mocks = vi.hoisted(() => ({
  checkStudentPermission: vi.fn(), checkApiPermission: vi.fn(), consumeRateLimit: vi.fn(),
  studentDocumentFindFirst: vi.fn(), applicationDocumentFindFirst: vi.fn(),
  applicationResumeFindFirst: vi.fn(), legalRecordFindFirst: vi.fn(), auditLogCreate: vi.fn(),
}));
vi.mock("../../lib/auth/student-permissions", () => ({ checkStudentPermission: mocks.checkStudentPermission }));
vi.mock("../../lib/auth/api-permissions", () => ({ checkApiPermission: mocks.checkApiPermission }));
vi.mock("../../lib/security/rate-limit", () => ({ consumeRateLimit: mocks.consumeRateLimit }));
vi.mock("../../lib/prisma", () => ({ prisma: {
  studentDocument: { findFirst: mocks.studentDocumentFindFirst },
  applicationDocument: { findFirst: mocks.applicationDocumentFindFirst },
  applicationResume: { findFirst: mocks.applicationResumeFindFirst },
  legalRecord: { findFirst: mocks.legalRecordFindFirst },
  auditLog: { create: mocks.auditLogCreate },
} }));
import { GET as downloadStudentDocument } from "../../app/api/student/documents/[id]/download/route";
import { GET as downloadAdminStudentDocument } from "../../app/api/admin/documents/[id]/route";
import { GET as downloadApplicationDocument } from "../../app/api/admin/applications/documents/[id]/route";
import { GET as downloadApplicationResume } from "../../app/api/admin/applications/resume/[id]/route";
import { GET as downloadLegalDocument } from "../../app/api/admin/legal/[id]/route";
const documentId="11111111-1111-4111-8111-111111111111";
const applicationId="22222222-2222-4222-8222-222222222222";
const studentPermission={authorized:true,user:{id:"student-user-1",studentProfile:{id:"student-profile-1"},branchIds:["branch-1"]}};
const adminPermission={authorized:true,organizationId:"org-1",user:{id:"admin-user-1"}};
const binary=new Uint8Array([37,80,68,70,45,49,46,55]);
const params=(id:string)=>({params:Promise.resolve({id})});
const allowedRate={allowed:true,resetAt:new Date(Date.now()+60000)};
beforeEach(()=>{
 vi.clearAllMocks();
 mocks.checkStudentPermission.mockResolvedValue(studentPermission);
 mocks.checkApiPermission.mockResolvedValue(adminPermission);
 mocks.consumeRateLimit.mockResolvedValue(allowedRate);
 mocks.studentDocumentFindFirst.mockResolvedValue({fileData:binary,fileName:"student-record.pdf",mimeType:"application/pdf"});
 mocks.applicationDocumentFindFirst.mockResolvedValue({fileData:binary,fileName:"qualification.pdf",mimeType:"application/pdf",sizeBytes:binary.byteLength});
 mocks.applicationResumeFindFirst.mockResolvedValue({fileData:binary});
 mocks.legalRecordFindFirst.mockResolvedValue({fileData:binary});
 mocks.auditLogCreate.mockResolvedValue({});
});
describe("student document download ownership",()=>{
 it("denies downloads before database access when student permission is missing",async()=>{
  mocks.checkStudentPermission.mockResolvedValue({authorized:false,status:401,message:"Unauthorized"});
  const response=await downloadStudentDocument(new Request("https://hsja.test"),params(documentId));
  expect(response.status).toBe(401);expect(mocks.studentDocumentFindFirst).not.toHaveBeenCalled();
 });
 it("queries only the authenticated student's document and returns private headers",async()=>{
  const response=await downloadStudentDocument(new Request("https://hsja.test"),params(documentId));
  expect(response.status).toBe(200);
  expect(mocks.studentDocumentFindFirst).toHaveBeenCalledWith({where:{id:documentId,studentId:"student-profile-1"},select:{fileData:true,fileName:true,mimeType:true}});
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
  expect(response.headers.get("content-disposition")).toContain("student-record.pdf");
  expect(Array.from(new Uint8Array(await response.arrayBuffer()))).toEqual(Array.from(binary));
 });
 it("returns not found for a document not owned by the authenticated student",async()=>{
  mocks.studentDocumentFindFirst.mockResolvedValue(null);
  const response=await downloadStudentDocument(new Request("https://hsja.test"),params(documentId));
  expect(response.status).toBe(404);
 });
 it("stops repeated document downloads at the rate limit",async()=>{
  mocks.consumeRateLimit.mockResolvedValue({allowed:false,resetAt:new Date(Date.now()+30000)});
  const response=await downloadStudentDocument(new Request("https://hsja.test"),params(documentId));
  expect(response.status).toBe(429);expect(mocks.studentDocumentFindFirst).not.toHaveBeenCalled();
 });
});
describe("admin student document organisation boundary",()=>{
 it("denies access before reading documents when the admin grant is missing",async()=>{
  mocks.checkApiPermission.mockResolvedValue({authorized:false,status:403,message:"Forbidden"});
  const response=await downloadAdminStudentDocument(new Request("https://hsja.test"),params(documentId));
  expect(response.status).toBe(403);expect(mocks.studentDocumentFindFirst).not.toHaveBeenCalled();
 });
 it("scopes the document to the admin organisation and audits the download",async()=>{
  const response=await downloadAdminStudentDocument(new Request("https://hsja.test"),params(documentId));
  expect(response.status).toBe(200);
  expect(mocks.studentDocumentFindFirst).toHaveBeenCalledWith(expect.objectContaining({where:{id:documentId,student:{organizationId:"org-1"}}}));
  expect(mocks.auditLogCreate).toHaveBeenCalledWith(expect.objectContaining({data:expect.objectContaining({organizationId:"org-1",actorId:"admin-user-1",entity:"StudentDocument",entityId:documentId})}));
  expect(response.headers.get("cache-control")).toContain("no-store");
  expect(response.headers.get("x-content-type-options")).toBe("nosniff");
 });
});
describe("recruitment document download boundaries",()=>{
 it("rate-limits application document downloads before querying storage",async()=>{
  mocks.consumeRateLimit.mockResolvedValue({allowed:false,resetAt:new Date(Date.now()+45000)});
  const response=await downloadApplicationDocument(new Request("https://hsja.test"),params(documentId));
  expect(response.status).toBe(429);expect(response.headers.get("retry-after")).toBeTruthy();
  expect(mocks.applicationDocumentFindFirst).not.toHaveBeenCalled();
 });
 it("scopes application documents to the current organisation and audits successful downloads",async()=>{
  const response=await downloadApplicationDocument(new Request("https://hsja.test"),params(documentId));
  expect(response.status).toBe(200);
  expect(mocks.applicationDocumentFindFirst).toHaveBeenCalledWith(expect.objectContaining({where:{id:documentId,application:{organizationId:"org-1",kind:"JOB"}}}));
  expect(mocks.auditLogCreate).toHaveBeenCalledWith(expect.objectContaining({data:expect.objectContaining({organizationId:"org-1",actorId:"admin-user-1",action:"DOWNLOAD_RECRUITMENT_DOCUMENT",entityId:documentId})}));
  expect(response.headers.get("x-robots-tag")).toContain("noindex");
  expect(response.headers.get("cache-control")).toContain("no-store");
 });
 it("does not reveal application documents from another organisation",async()=>{
  mocks.applicationDocumentFindFirst.mockResolvedValue(null);
  const response=await downloadApplicationDocument(new Request("https://hsja.test"),params(documentId));
  expect(response.status).toBe(404);expect(mocks.auditLogCreate).not.toHaveBeenCalled();
 });
 it("scopes resume downloads to the current organisation and audits access",async()=>{
  const response=await downloadApplicationResume(new Request("https://hsja.test"),params(applicationId));
  expect(response.status).toBe(200);
  expect(mocks.applicationResumeFindFirst).toHaveBeenCalledWith({where:{applicationId,application:{organizationId:"org-1",kind:"JOB"}},select:{fileData:true}});
  expect(mocks.auditLogCreate).toHaveBeenCalledWith(expect.objectContaining({data:expect.objectContaining({organizationId:"org-1",actorId:"admin-user-1",action:"DOWNLOAD_RECRUITMENT_RESUME",entityId:applicationId})}));
  expect(response.headers.get("x-robots-tag")).toContain("noindex");
 });
 it("rate-limits resume downloads before querying storage",async()=>{
  mocks.consumeRateLimit.mockResolvedValue({allowed:false,resetAt:new Date(Date.now()+45000)});
  const response=await downloadApplicationResume(new Request("https://hsja.test"),params(applicationId));
  expect(response.status).toBe(429);expect(mocks.applicationResumeFindFirst).not.toHaveBeenCalled();
 });
});
describe("legal document download boundaries",()=>{
 it("scopes legal document downloads to the current organisation and audits access",async()=>{
  const response=await downloadLegalDocument(new Request("https://hsja.test"),params(documentId));
  expect(response.status).toBe(200);
  expect(mocks.legalRecordFindFirst).toHaveBeenCalledWith({where:{id:documentId,organizationId:"org-1"},select:{fileData:true}});
  expect(mocks.auditLogCreate).toHaveBeenCalledWith(expect.objectContaining({data:expect.objectContaining({organizationId:"org-1",actorId:"admin-user-1",action:"DOWNLOAD_LEGAL_DOCUMENT",entity:"LegalRecord",entityId:documentId})}));
  expect(response.headers.get("cache-control")).toContain("no-store");
 });
 it("does not read legal files when the Super Admin permission is denied",async()=>{
  mocks.checkApiPermission.mockResolvedValue({authorized:false,status:403,message:"Forbidden"});
  const response=await downloadLegalDocument(new Request("https://hsja.test"),params(documentId));
  expect(response.status).toBe(403);expect(mocks.legalRecordFindFirst).not.toHaveBeenCalled();
 });
 it("rate-limits legal document downloads",async()=>{
  mocks.consumeRateLimit.mockResolvedValue({allowed:false,resetAt:new Date(Date.now()+45000)});
  const response=await downloadLegalDocument(new Request("https://hsja.test"),params(documentId));
  expect(response.status).toBe(429);expect(mocks.legalRecordFindFirst).not.toHaveBeenCalled();
 });
});

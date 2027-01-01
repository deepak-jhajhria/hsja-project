import assert from "node:assert/strict";
import { readFileSync } from "node:fs";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");
let checks = 0;
const has = (source, value, message) => { assert.ok(source.includes(value), message || `Missing: ${value}`); checks++; };
const no = (source, value, message) => { assert.ok(!source.includes(value), message || `Unexpected: ${value}`); checks++; };

const schema = read("../prisma/schema.prisma");
const migration = read("../prisma/migrations/20270101090000_recruitment_email_otp/migration.sql");
const send = read("../app/api/recruitment/email-otp/send/route.ts");
const verify = read("../app/api/recruitment/email-otp/verify/route.ts");
const form = read("../components/website/job-application-form.tsx");
const otpUi = read("../components/website/recruitment-email-verification.tsx");
const applications = read("../app/api/applications/route.ts");
const uploads = read("../app/api/applications/documents/route.ts");
const adminApi = read("../app/api/admin/applications/route.ts");
const adminPage = read("../app/admin/applications/page.tsx");

has(schema, "model RecruitmentEmailOtp");
has(schema, "verifiedAt     DateTime?");
has(migration, 'CREATE TABLE "RecruitmentEmailOtp"');
has(migration, '"attempts" INTEGER NOT NULL DEFAULT 0');
has(send, "randomInt(100000, 1000000)");
has(send, "expiresAt: new Date(now.getTime() + 5 * 60 * 1000)");
has(send, "consumeRateLimit");
has(send, "pg_advisory_xact_lock");
has(send, ".emails.send(");
has(verify, "timingSafeEqual");
has(verify, "attempts: { lt: 5 }");
has(verify, "verifiedAt: new Date()");
has(otpUi, "/api/recruitment/email-otp/send");
has(otpUi, "/api/recruitment/email-otp/verify");
has(otpUi, 'name="emailOtpId"');
has(form, "RecruitmentEmailVerification");
has(form, 'data-step="0" hidden={step !== 0}');
has(form, 'data-step="1" hidden={step !== 1}');
has(form, 'data-step="2" hidden={step !== 2}');
has(form, 'data-step="3" hidden={step !== 3}');

has(form, "emailOtpId: value(\"emailOtpId\")");
has(form, 'name="signature"');
has(form, 'key: "candidate-signature"');
has(form, "files.signature");
has(applications, "emailOtpId:z.string().uuid().optional()");
has(applications, "EMAIL_UNVERIFIED");
has(applications, "recruitmentEmailOtp.updateMany");
has(applications, 'key:"candidate-signature"');
has(uploads, 'category==="SIGNATURE"&&documentKey==="candidate-signature"');
has(uploads, "isSignature");
has(adminApi, 'documentKey:{in:["aadhaar-card","candidate-signature"]}');
has(adminPage, "Total applications");
has(adminPage, "requiredDocsReady");
has(adminPage, "Filter applications");
no(migration, "DROP TABLE");
no(migration, "DELETE FROM");


has(form, "personalDetailsVersion: 1");
has(form, 'fatherName: value("fatherName")');
has(form, 'houseNumber: value("houseNumber")');
has(read("../lib/recruitment-policy.ts"), "personalDetailsVersion===1");
has(adminPage, "fatherName");
has(read("../lib/recruitment-pdf.ts"), "signatureBytes");
has(read("../app/api/applications/pdf/route.ts"), "signatureBytes:docs.get");
has(read("../components/website/application-form.tsx"), '"SIGNATURE"');
has(read("../env.recruitment.example"), "EMAIL_OTP_SECRET=");

console.log(`PASS: ${checks} HSJA V16 recruitment portal assertions (source-level; database, email-provider and browser integration not run).`);

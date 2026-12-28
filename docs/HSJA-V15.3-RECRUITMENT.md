> **Current implementation:** V15.5 supersedes the earlier provider instructions and schedule notes. See `docs/HSJA-V15.5-RELEASE.md`; automatic SMS/WhatsApp are disabled in the no-cost setup.

> **Current release note:** V15.4 changes the public career content and upload policy. Use `docs/HSJA-V15.4-RECRUITMENT-SEO-PUBLISHING.md` for current rules; this file is the original V15.3 setup note.

# HSJA V15.3 — Recruitment applications

> This base note is superseded where the newer `HSJA-V15.3-RECRUITMENT-EXTENSION.md` differs. The extension adds five post preferences, qualification certificate metadata and uploads, a required applicant photo, bulk interview scheduling, provider notification attempts and job SEO.

Based on the user-provided `hsjaupdated.zip`, not an earlier V15.2 release. Recruitment takes priority over the previously proposed education/NGO expansion. This release adds no examination, exam fee, appointment letter, or automatic hiring.

## Setup and launch

1. Back up the working folder and database. Extract to a new folder; copy your existing private `.env`. Do not replace the existing production database or credentials. The generated Prisma client in the archive is inherited; regenerate it.
2. `npm ci`, `npx prisma generate`, `npx prisma validate`, `npx prisma migrate status`.
3. Review `prisma/migrations/20261228130000_recruitment_applications/migration.sql`; apply to the DEVELOPMENT database only after confirming the connection and backup: `npx prisma migrate deploy`, `npx prisma generate`, `npx prisma migrate status` (34 migrations expected if the baseline had 33).
4. `npm run lint`, `npm run build`, `npm audit`, `npm audit --omit=dev`.
5. `node --experimental-strip-types scripts/hsja-v15-3-recruitment-smoke.mjs` (163 assertions), and `node --experimental-strip-types scripts/hsja-v15-regression.mjs`.
6. In local `.env` set `HSJA_JOB_APPLICATIONS_ENABLED=true`. Optional: `HSJA_RESUME_UPLOADS_ENABLED=true`. Existing public organisation scoping applies: `HSJA_PUBLIC_ORGANIZATION_ID` is required if more than one organisation exists. Use the correct organisation ID for each environment, never copy a development ID into production without verifying it.
7. Restart `npm run dev`. A Super Admin can use `/admin/workspace` to publish a JOB record at organisation scope (no branch or batch); close applications for that job by unpublishing the record. Only real, approved vacancies should be published. A news post alone does not create a JOB record.
8. Open `/career/apply`. Each published job's detail page links to `/career/apply?job=<workspace-record-id>`, which can be shared directly. `/admin/applications?kind=JOB` is the recruitment inbox.
9. After local acceptance, review and back up the correct production database, approve the additive migration and apply it using the existing deployment procedure. Deploy code and explicitly enable job applications in Production only after approval; the public-launch preflight intentionally flags enabled side-effect features for separate review. Do not turn on payments or unrelated automation. Existing SEO configuration stays unchanged.

## Applicant experience

Required: vacancy, name, Indian ten-digit mobile, email, address/city/state/PIN, one to six qualification rows (level, institution, passing/expected year, optional marks), work experience (Fresher accepted), skills, availability, statement, truthful declaration and consent. Date of birth and preferred work location are optional. New forms use English/Latin text to support the dependency-free PDF writer. Non-Latin legacy records/titles may use replacement characters in the PDF; admin inbox retains original text. No Aadhaar/PAN/bank details or caste/religion are collected. The V15.3 base release did not require a photo; the recruitment extension now requires a private JPG/JPEG applicant photo and qualification certificate uploads. A resume PDF (up to 1 MiB) can be attached after submission when enabled, using the existing private upload system; current upload quota and validation remain unchanged. The form has a full review step, server-validated submission, unique database-constrained registration reference, and a private 256-bit tracking code stored as a hash. Save both values; no public lookup or recovery of the private code. PDF download is authenticated by the reference plus private tracking code in a POST body; code is never embedded in the PDF or URL. Applicants can download again from `/application-status`. Same-page retries reuse the tracking code. The base release deduplicated per normalized mobile/vacancy/organisation. The recruitment extension deduplicates per normalized mobile, name and date of birth within the organisation; shared-contact cases may need administrator assistance. Earlier records remain readable.

## Admin workflow

`/admin/applications?kind=JOB`: search by name, mobile, email or reference; filter by vacancy/status; 25 per page; read details, open phone/email/WhatsApp client (no automatic messages), download application and resume PDF, record latest contact note, change stage. Existing application grant and organisation restrictions remain in force. Stage: PENDING -> UNDER_REVIEW -> SHORTLISTED -> INTERVIEW_SCHEDULED -> INTERVIEW_COMPLETED -> SELECTED; rejection/cancellation available at permitted stages. Interview date/time is IST; scheduling must be future, completion after the scheduled time. An applicant using private tracking sees scheduled interview details. The base release had no automatic message delivery; the recruitment extension adds bulk interview notifications when Resend/Twilio providers are configured. No employment record is created. Legacy APPROVED records remain terminal. Other application kinds retain previous workflows. Notes are latest note, not full contact history; audit logs record mutations.

## Acceptance tests (development data only)

- Publish a temporary sample JOB and verify direct apply links; unpublished jobs must reject new submissions.
- Submit with valid fields, review data, save private code; download PDF and check same reference/admin entry. Repeat with same mobile/vacancy and another private code -> rejected; test a different vacancy.
- Check invalid phone/email/date/PIN, missing declarations, oversized fields, unsupported text; ensure no record created.
- Verify tracking and PDF access with correct vs incorrect private code; verify admin PDF requires APPLICATIONS and correct organisation; no secret in generated PDF.
- Search/filter and contact links on small screen, verify latest contact note; progress through interview stages, reject invalid date and direct selection. Use test applicant only, do not send messages to sample contacts.
- Optional resume upload and private admin download. Check previous admissions and volunteers, SEO, and all roles.

## Limitations and verification

No full semantic Next.js build, real Prisma CLI validation, production migration, browser or DB integration in authoring environment: npm offline install failed ENOTCACHED for eslint. Standalone helper strict type check and all offline regression scripts pass; two-page synthetic PDF rendered, five-page maximum-length example tested. Source checks are not a security audit. No changes to actual production, legal approval records or payment settings. Section 332 is user-confirmed only; its order details remain unverified and not published. Section 354 certificate not copied into public source. The recruitment extension adds private photo/certificate uploads and bulk email/SMS/WhatsApp notification attempts, subject to provider configuration. No bulk export or legal retention workflow is included. Agree on recruitment data retention/deletion procedure before collecting real applications. Keep original signed legal PDFs private.

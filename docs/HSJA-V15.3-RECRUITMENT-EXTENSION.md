> **V15.5 supersedes the notification and schedule sections below.** Use `docs/HSJA-V15.5-RELEASE.md` for current dates, age eligibility, Admin settings and the no-cost Resend/portal notification setup. Legacy Twilio SMS/WhatsApp instructions below are historical and are not enabled in the no-cost release.

# HSJA V15.3 Recruitment Extension

> **Superseded by V15.4:** For current applicant upload rules, Aadhaar handling, public career content and SEO/publishing steps, follow `docs/HSJA-V15.4-RECRUITMENT-SEO-PUBLISHING.md`. The V15.3 requirements below describe the previous implementation and are not the current upload policy.

This is an additive extension to the V15.3 recruitment project. It keeps the single public application form and adds candidate photographs, qualification evidence, five preferences, bulk interview scheduling, provider-backed notification attempts, and recruitment SEO.

## Applicant form

- One application form is used for all published posts. Exactly five distinct published post preferences are required. The first preference is the primary vacancy relation; all five are stored in the application snapshot.
- V15.4 derives the candidate-level duplicate key with HMAC-SHA256 from the organisation and the 12-digit Aadhaar number. The raw Aadhaar number is not stored; only the keyed fingerprint is stored in `jobSubmissionKey`. Legacy name/mobile/date-of-birth duplicate checks remain as a fallback for earlier applications. This is not UIDAI verification. Set `HSJA_RECRUITMENT_DEDUP_SECRET` to a long random secret in every environment and keep it stable across deployments. Do not rotate it without a duplicate-key migration plan.
- At least one education row is required. Each row requires qualification level, school/college, board/university, original certificate number, exam roll number, issue date, passing year and marks/grade. Education certificate scans are optional in V15.4; each optional upload is limited to 100 KB. Candidates can add up to eight rows.
- A masked Aadhaar copy is the only mandatory file upload in V15.4. The first eight digits must be hidden and the file must be PDF/JPG/PNG up to 100 KB. Photo, education scans and other supporting documents are optional; each optional file is also limited to 100 KB. Files are stored privately in PostgreSQL `bytea` columns with an organisation-wide storage quota.
- Candidates are told to bring the printed application PDF, original Aadhaar card and all original educational certificates. Admin staff must verify the physical originals before making a selection decision.
- V15.4 collects the 12-digit Aadhaar number for candidate-level duplicate prevention and a masked Aadhaar copy. The number is processed in memory to create a keyed HMAC and is not stored in plaintext or included in the PDF/admin list. No UIDAI verification or OTP is performed. This does not remove legal obligations: before launch, obtain Indian legal/UIDAI advice and confirm whether HSJA may collect/use the number and masked copy, whether OVSE registration or other conditions apply, and whether a non-Aadhaar alternative must be offered. Do not treat an HMAC/hash as a workaround for a legal restriction. See https://uidai.gov.in/en/aadhaar-act and https://uidai.gov.in/pa/ovse.

## Private document storage

New models: `ApplicationDocument` and `RecruitmentNotification`. The migration is `20261228180000_recruitment_documents_and_notifications`. Apply migrations to a backed-up DEVELOPMENT database first. Uploaded files are organisation-scoped through their parent application; admin download endpoints require the `APPLICATIONS` permission and are marked `no-store` / `noindex`. Super Admin can permanently remove a document through the protected API after explicit confirmation. Set a retention/deletion policy before accepting real candidate data.

## Bulk interview management

Admin navigation: **Communication → Interview management** (`/admin/interviews`). It lists eligible PENDING / UNDER_REVIEW / SHORTLISTED job candidates. Admin can select multiple candidates or paste registration numbers, set one future IST date/time and venue, then approve and attempt email, SMS and WhatsApp notifications for the whole batch. A batch accepts up to 100 registration numbers. Candidates are moved to `INTERVIEW_SCHEDULED`; the private application tracker shows the interview date and venue. The interview message tells candidates to bring the printed application PDF and original education certificates.

Single-candidate stage updates from `/admin/applications` remain available; use the Interview Management page when notification delivery is required. Delivery attempts are recorded per candidate and channel as `ACCEPTED`, `FAILED`, `NOT_CONFIGURED` or `SKIPPED`. `ACCEPTED` means the provider accepted the request, not that a handset delivered or read it.

## Notification provider configuration

- Email: configure `RESEND_API_KEY` and `EMAIL_FROM` (verified sender) for Resend.
- SMS: configure `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, and `TWILIO_SMS_FROM`. For India, ensure the sender, route, consent and any applicable DLT/template requirements are approved with the provider before sending.
- WhatsApp: configure the same Twilio account credentials plus `TWILIO_WHATSAPP_FROM` and an approved `TWILIO_WHATSAPP_CONTENT_SID`. The approved template must contain four variables in this order: candidate name, registration number, interview date/time, venue. A WhatsApp business-initiated template is required where the platform's policy requires it.
- If a provider is not configured, the application is still scheduled but the notification is marked `NOT_CONFIGURED`; it is not reported as sent. Configure credentials in the hosting provider's encrypted environment settings, never in source control or chat.

Example environment keys (values intentionally blank):

```dotenv
HSJA_JOB_APPLICATIONS_ENABLED=true
NEXT_PUBLIC_SITE_URL=https://hsjahisar.org.in
HSJA_RECRUITMENT_DEDUP_SECRET=
RESEND_API_KEY=
EMAIL_FROM=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_SMS_FROM=
TWILIO_WHATSAPP_FROM=
TWILIO_WHATSAPP_CONTENT_SID=
```

Generate a production dedup secret, for example with `openssl rand -hex 32`. Never use the example blank value in production.

## Recruitment SEO

- Career and application pages target truthful local phrases such as “jobs in Hisar”, “HSJA recruitment”, and “careers in Hisar”.
- Published individual opportunity pages have canonical metadata and `JobPosting` JSON-LD only when the published description is sufficiently complete. They identify the hiring organisation and Hisar, Haryana job location.
- Published job opportunity URLs are included in `sitemap.xml`. The application remains one shared form with five preferences.
- This improves technical discoverability; it cannot guarantee first position in Google. Actual ranking also depends on complete and accurate vacancy descriptions, employer reputation, links, crawl/index status and competition. Admin must publish genuine role descriptions, eligibility, location, datePosted and application status; do not invent salary, closing dates or benefits.

## Setup and verification

1. Back up the code and database. Extract this project to a new directory and copy the private `.env` manually; do not overwrite the production database or secrets.
2. `npm ci`
3. `npx prisma validate`
4. `npx prisma generate`
5. Review `prisma/migrations/20261228180000_recruitment_documents_and_notifications/migration.sql` and apply it to a backed-up DEVELOPMENT database only: `npx prisma migrate deploy`.
6. `npm run lint` and `npm run build`.
7. Run `node --experimental-strip-types scripts/hsja-v15-3-recruitment-smoke.mjs` and `node --experimental-strip-types scripts/hsja-v15-regression.mjs`.
8. Publish five approved JOB records at organisation scope. Test a candidate application using synthetic details and dummy documents only. Confirm the PDF includes the photo, admin can open documents, duplicate detection behaves as expected, bulk scheduling changes only selected candidates, and provider delivery states are truthful.
9. Configure Resend/Twilio credentials and test with internal staff numbers/emails before any public notification. Confirm SMS/WhatsApp consent and local provider registration requirements.
10. After development acceptance, back up production, review and apply the additive migration, deploy the code, configure production environment variables, and enable recruitment only after HSJA authorises the launch.

## Verification boundary

The offline V15.3 extension smoke test checks 200 helper/source assertions. The updated 16-script V15 regression suite also runs offline. In this authoring environment, `npm ci` did not complete, so no full Next.js typecheck/build, Prisma CLI validation, real DB migration, browser test, provider delivery or hosting deployment has been completed. Source assertions do not replace those integration checks. No production DB, domain, Google Search Console property or provider account was changed.

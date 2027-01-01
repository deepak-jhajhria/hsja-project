# HSJA V16 — Recruitment application portal

## Scope

V16 turns the recruitment application into a five-step, mobile-first flow:
1. Email registration and one-time email verification.
2. Personal information (parent names, DOB, gender, category, marital status, mobile numbers and full postal address).
3. Five distinct post preferences and education / certificate details.
4. Masked Aadhaar, candidate signature, optional photograph, experience and declarations.
5. Final review and submission, followed by the private tracking reference and printable PDF.

The admin application inbox adds summary metrics, filters, clearer applicant cards, expanded personal details, document status, private document links and the existing stage/contact/interview actions.

## New backend capabilities

- Recruitment email OTP issue and verification endpoints:
  - POST /api/recruitment/email-otp/send
  - POST /api/recruitment/email-otp/verify
- Six-digit OTPs are HMAC-hashed, expire after five minutes, are single-use, and have five verification attempts.
- OTP issuance is rate limited by IP and email and serialized with a PostgreSQL advisory lock.
- A verified OTP must match the exact application email and is consumed transactionally when the application is created.
- Candidate signature is stored as a private application document, validated as JPG/PNG and limited to 100 KB.
- Stage changes require both masked Aadhaar and candidate signature for the new recruitment flow.
- JPEG signature previews are embedded in the printable application PDF; PNG signatures remain available as private uploaded documents and are identified in the PDF.
- The application tracker can upload missing Aadhaar or signature documents after initial submission.
- Existing application fields and old application JSON records remain readable. Expanded personal details are versioned with personalDetailsVersion.

## Environment

Set these existing Resend values after verifying the sending domain:
- RESEND_API_KEY
- EMAIL_FROM

Add EMAIL_OTP_SECRET using a stable random value of at least 32 characters (recommended: `openssl rand -hex 32`). Keep it identical across all production instances and do not commit the secret. The sample is documented in `env.recruitment.example`.

## Database and checks

The additive migration is:
`prisma/migrations/20270101090000_recruitment_email_otp/migration.sql`

After reviewing a backup and confirming the intended database:
```bash
npx prisma migrate deploy
npx prisma generate
npx prisma migrate status
npm run test:recruitment-portal
npm run lint
npm run build
```

Do not apply this migration to production until the database target, backup and deployment approval have been confirmed. The authoring pass did not run a live database migration, Resend delivery, browser E2E or production build; those remain required acceptance checks.

## Privacy and launch checks

- Keep uploads private and verify that admin document-download authorization continues to be tenant-scoped.
- Only masked Aadhaar copies may be uploaded; the first eight digits must be hidden.
- Do not enable the public recruitment form until the approved vacancies, dates, privacy notice, email sender and OTP secret are configured.
- Test OTP expiry, resend cooldown, hourly limits, incorrect attempts, email mismatch, replay, duplicate application handling, required signature/Aadhaar uploads, mobile layout, PDF output and admin stage restrictions with test records only.

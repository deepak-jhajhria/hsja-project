# HSJA Official Website Update

This update evolves the existing `hsja-platform` project into the official website of **HSJA HINDWAN SEWA JYOTI ASSOCIATION**. The Computer Training Programme is presented as one programme of the Association, not as a separate organisation.

## Public website sections

- Home
- About HSJA, vision, mission and values
- Our Work / focus areas
- Computer Training Programme and active course listings
- Existing Courses and course detail pages
- Admission information
- News and updates
- Gallery (uses images from published news posts)
- Transparency and public information
- Contact HSJA

## Admin functionality

- Existing admin, course, admission, student, staff, batch, payment, refund, news and website-page functionality is retained.
- New Contact Messages inbox is available at `/admin/contact-messages`.
- Contact messages can be marked New, Read or Resolved.
- Public contact submissions are validated and rate-limited using the existing PostgreSQL-backed rate limiter.

## Database change

A new `ContactMessage` model and migration were added:

`prisma/migrations/20261223180000_add_contact_messages/migration.sql`

Before deploying, run the normal Prisma migration process against the intended database and regenerate the Prisma client. Do not run the migration against Production until the schema change has been reviewed and a current backup is available.

## Before publishing

Replace or confirm the following information using official records:

- Official phone number and email address
- Board / director details and consent to publish
- Final approved objectives and programme descriptions against the MOA/AOA
- Verified legal documents and tax approvals before uploading them
- Actual programme availability, course duration, fees and admission dates
- Real HSJA photographs and activity reports

The site intentionally avoids inventing directors, achievements, impact statistics, approvals, accreditations or programme outcomes.

## Validation limitation

The uploaded archive did not contain `node_modules`. Dependency installation was attempted but timed out in this environment, so a fresh TypeScript, ESLint and Next.js production build could not be completed here. After extracting the ZIP, run:

```bash
npm ci
npx prisma generate
npx prisma validate
npx tsc --noEmit
npm run lint
npm run build
```

Ensure `DIRECT_URL` and `DATABASE_URL` are configured in the local environment before running Prisma commands. Apply the new migration only after reviewing the target database and confirming a backup.

This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.

## HSJA expansion handover

Read [the expansion report](docs/HSJA-UPDATE-REPORT.md) before installing or applying the new migration. This version is an untested source expansion, not a completed 43-phase production release. Use [the test checklist](docs/HSJA-TEST-CHECKLIST.md). The old generated Prisma client has been omitted; generate it from the updated schema after installing dependencies. Never use production credentials for local testing.

## Revision 3 — role logins and operational expansion
See `docs/HSJA-V3-RELEASE.md` for setup, changed workflows, safety rules, testing, and the remaining 43-phase scope. `docs/HSJA-V3-CHANGED-FILES.txt` lists source changes relative to revision 2. Apply the new additive migration only to the confirmed Development branch first.


## V15.3 Recruitment Extension

The recruitment extension adds a single application form with five post preferences, detailed education certificate fields, private applicant photo/certificate uploads, bulk interview scheduling and configured email/SMS/WhatsApp notification attempts. See `docs/HSJA-V15.3-RECRUITMENT-EXTENSION.md` and `env.recruitment.example` before enabling recruitment. Apply the additive Prisma migration only after backing up and testing against a development database.

Offline checks: `npm run test:recruitment` and `npm run test:v15-regression`. These do not replace `npm ci`, Prisma validation/migration, Next.js build, browser, database or provider integration tests.


## V15.4 — Recruitment publishing and local SEO

See [the V15.4 recruitment and SEO publishing runbook](docs/HSJA-V15.4-RECRUITMENT-SEO-PUBLISHING.md) for the public Hisar recruitment page, five approved vacancy records, Aadhaar privacy/deduplication, 100 KB upload limits, manual admin publishing steps, Google Search Console setup and launch checks. V15.4 supersedes the earlier V15.3 upload rules; keep live recruitment disabled until management and legal/privacy approval are complete.

## V15.5 — Recruitment schedule and no-cost notifications

V15.5 is the current recruitment update. It adds Admin-controlled application and interview windows, 18–50 age validation on the application closing date, a salary/remuneration note, and a free-tier Resend email queue with database-enforced daily/monthly caps. Candidate tracking pages are updated immediately. Automated SMS and WhatsApp are disabled in the no-cost setup; existing manual contact links remain. See [the V15.5 release and setup guide](docs/HSJA-V15.5-RELEASE.md). Merge the new values from `env.recruitment.example` into the existing private `.env`; the private `.env` itself is not included in the source ZIP. V15.5 requires the new additive Prisma migration and regenerated client. Do not publish or enable production recruitment until local/staging tests and management approvals are complete.

## Phase 25 — Private malware scanning

See `docs/HSJA-UI-UPDATE-PHASE-25.md` and `env.malware-scanner.example` for the self-hosted ClamAV scanner deployment, server-only application settings, fail-closed upload behavior, and Development-only legacy file rescan procedure. Do not enable production uploads until the scanner endpoint is reachable and the clean-file workflow has been validated.

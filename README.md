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

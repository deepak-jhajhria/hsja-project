# Updated release testing checklist

- [ ] Backup existing source and Development database; confirm Neon branch and auth configuration.
- [ ] `npm ci`, `npx prisma generate`, `npx prisma validate`; review and apply new migration to Development only; `npx prisma migrate status`.
- [ ] `npm run lint`, `npm run build`, `npm run dev`.
- [ ] Check previous public routes, all original admin modules and student portal before creating new data.
- [ ] Super Admin login; Central Admin cannot access role grant API or Super Admin page; invalid/suspended users cannot log into portals.
- [ ] Register a test STAFF, TEACHER and BRANCH_ADMIN through existing staff module. Verify role routing, active membership, assigned branch scope, cross-branch access denial and no access to existing central admin APIs.
- [ ] Assign teacher through admin; reject unrelated branch teacher. Teacher can view only assigned batches; unassign and verify access removed.
- [ ] Record daily attendance for confirmed admissions in a running batch; reject another batch/other student, invalid dates, duplicate rows, suspended teacher. Check student-own attendance and admin report.
- [ ] Create pending payment, complete after actual test receipt, cancel/fail another pending payment, reject repeat settlement/overpayment. Reconcile existing payments/refunds and net collection; concurrent test.
- [ ] Confirm admission in active batch; reject full/inactive batch and suspended membership; test inactive membership reactivation and concurrent capacity.
- [ ] Verify new transaction audit logs and student in-app notifications; unrelated users cannot read/mark notifications.
- [ ] Submit enquiries from contact, admissions, join, volunteer, collaboration and approved opportunity. Confirm optional email, required mobile, consent and unique reference; verify spam/rate limiting, status updates, filters and notes.
- [ ] Create DRAFT, publish, edit and archive an authorised public event/gallery/opportunity; unpublished records must not be public. Verify public organisation scoping and page-specific content blocks. Test invalid image URL and placeholder publishing rejection.
- [ ] Publish approved policy pages through existing CMS and verify footer; reject reserved slugs.
- [ ] Verify student document download ownership and organisation-scoped admin download; reject direct unauthorized access and oversized/invalid uploads. Check audit trail.
- [ ] At 320,375,430,768,1024,1366,1440,1920 px check public pages, admin menu, tables, forms, student and staff/teacher/branch portals, keyboard focus, contrast and overflow.
- [ ] Verify SEO, site URL, robots, sitemap, images, approved information, error and empty states.
- [ ] Review security risks, data retention and audit coverage. Review SSL, backups, production Neon/Auth/Vercel environment; only deploy after approval.


## V15.5 recruitment acceptance

- [ ] Admin → Recruitment settings displays 30 Dec 2026–7 Jan 2027 application dates, 8–14 Jan tentative interview dates, 18–50 age eligibility and a salary note without an invented amount.
- [ ] Change dates in staging and verify the public form and server API enforce the same IST application window; candidates cannot submit before start or after close.
- [ ] Verify DOB boundary cases: 18 and 50 on the configured closing date pass; under 18 and over 50 fail on both client and server.
- [ ] Verify individual and bulk interview scheduling reject dates outside the Admin-configured interview window.
- [ ] Configure a verified Resend sender on the free tier; send only to controlled test inboxes. Confirm 100/day and 3,000/30-day recruitment caps, queued leftovers, retry policy and provider ACCEPTED logs.
- [ ] Verify every scheduled candidate sees the interview date/venue on the private tracking page. SMS and WhatsApp must remain manual-only in the no-cost setup; never mark them as sent.
- [ ] Confirm `.env` is not in the ZIP or Git; merge `env.recruitment.example` keys into the existing private `.env` without replacing database/auth secrets.

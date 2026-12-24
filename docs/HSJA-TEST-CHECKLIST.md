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

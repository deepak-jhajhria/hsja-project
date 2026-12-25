# HSJA V15 — 43-phase readiness audit

Source baseline: user-uploaded V14 ZIP. Status is based on source and release notes, not independent runtime certification. “Implemented” means source exists; all still need runtime acceptance. “Partial” means an important part of the original phase is missing or unverified. “External” means actual execution requires an environment/provider/approval. No phase is declared production-certified merely from helper tests. Single organisation is the intended initial deployment; courses, website pages and news remain global models and must not be treated as tenant-isolated multi-organisation data.

| Phase | Area | Source status | Evidence / outstanding acceptance |
|---|---|---|---|
| 1 | Technical stabilisation | Implemented | package lock, previous fixes; fresh npm ci, Prisma, lint, build required |
| 2 | Security and roles | Partial | lib/auth, proxy, role grants; verify real access matrix, auth throttling, upstream body limits, CSP and session revocation |
| 3 | Organisation settings | Implemented | /admin/organisation, branding, settings; verify registered details with records |
| 4 | Branches | Implemented | /admin/branches, branch-access and operations; cross-branch runtime tests |
| 5 | Courses | Implemented | /admin/courses; fees/duration approval and global catalogue review |
| 6 | Batches | Implemented | /admin/batches, assignments; overlap and permissions tests |
| 7 | Admissions | Implemented | /admin/admissions, public application workflow; test duplicate and approval paths |
| 8 | Student management | Implemented | /admin/students, student profiles, private documents; ownership and retention checks |
| 9 | Fees/refunds | Partial | /admin/payments, bank claims, finance and sandbox refunds; actual settlement and CA review pending |
| 10 | Design system | Implemented | existing HSJA styles, responsive components; visual/mobile audit pending |
| 11 | Website | Implemented | public NGO-first pages; organisation review of claims, policies, content and accessibility |
| 12 | Enquiry | Implemented | /api/contact, staff enquiries; abuse, consent and retention tests |
| 13 | Admin portal | Implemented | /admin, grants and management modules; end-to-end role tests |
| 14 | Student portal | Implemented | /student, fees, profile, learning; ownership and logout tests |
| 15 | CMS/news | Partial | editorial draft/publish, media, global news/pages; full visual editing, history and tenant isolation not complete |
| 16 | Reports | Partial | cash, finance, impact and mobile aggregates; CA, completeness, real data/performance review |
| 17 | Audit | Implemented | AuditLog and admin audit page; review coverage, retention and tamper protection |
| 18 | SEO/responsiveness | Partial | V15 opt-in indexing, sitemap and noindex headers; verify deployed headers, metadata and accessibility |
| 19 | Regression | Partial | V3–V15 offline helpers and mocked API; full browser/DB/provider regression outstanding |
| 20 | Deployment | External | V15 offline preflight, runbook; no hosting, DNS, TLS or DB deployment performed |
| 21 | Teacher portal | Implemented | /teacher, assigned batches, learning and attendance; real role tests |
| 22 | Staff portal | Implemented | /staff, tasks, enquiries; branch scope tests |
| 23 | Attendance/timetable | Implemented | ClassSession, AttendanceSession, role views; overlap, replay and timezone checks |
| 24 | Events/gallery | Implemented | public events/gallery, media and NGO activities; consent and publishing checks |
| 25 | Notifications | Partial | in-app notices, manual email, automation; push/SMS/WhatsApp not connected |
| 26 | Advanced enquiries/docs | Partial | private documents, resume, applications; malware scan, retention and capacity review |
| 27 | Recruitment | Implemented | career opportunities, applications and resume; actual applicant flow and consent tests |
| 28 | Volunteers | Implemented | NGO participants, participation, applications; consent and access checks |
| 29 | Donors | Partial | NGO ledger, donation enquiry; live donation checkout and compliant receipts pending |
| 30 | NGO projects | Implemented | NGO projects and programmes; approved public publication/field workflows still need review |
| 31 | Beneficiary/impact | Partial | consented participation reports; not verified unique people or measured outcomes |
| 32 | Expenses | Partial | NGO ledger, maker-checker journal; CA-approved accounting, fiscal closure and multi-account reconciliation pending |
| 33 | CSR/grants | Partial | NgoGrant, programme records; full utilisation/compliance workflow review |
| 34 | Advanced LMS | Partial | courses/lessons/quizzes/written attempts; content, assessment rules and runtime validation |
| 35 | Online payments | External | isolated Zoho sandbox checkout/refund; webhook delivery, live KYC/bank, settlement, production integration not complete |
| 36 | Certificates | Partial | CompletionCredential and verification; approved issuance, wording and access testing |
| 37 | Student ID | Implemented | credentials and identity checks; verify privacy and issuance |
| 38 | QR attendance | Implemented | attendance sessions/check-in, QR policy; actual replay, scope and expiry tests |
| 39 | Multilingual | Partial | 26 editorial variants, 10 Hindi variants; remaining page translation |
| 40 | Mobile app | Partial | PWA, /admin/mobile, /admin/ngo-mobile, report API; native apps not delivered |
| 41 | Automation | Partial | V13 rules, dispatch endpoint, delivery log; real email and external scheduling, broader channels pending |
| 42 | Analytics | Partial | V14 aggregate report and CSV; actual data reconciliation and load testing |
| 43 | Scaling | External | indexes and bounded queries, runbooks; query plans, concurrency, rate-limit trust, backup/restore, monitoring and load/security tests |

Release gate: do not launch merely because the offline suite passes. Finish the deployment runbook and evidence-based signoff. V16–V19 Super Admin native app and V20–V23 NGO native app remain proposed follow-on milestones, not delivered binaries.

import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {ageOnDate,isAgeEligible,eligibleDobRange} from '../lib/recruitment-age.js';
import {defaultRecruitmentSettings,recruitmentSettingsFromRecord,isValidRecruitmentSettings} from '../lib/recruitment-settings.ts';
import {recruitmentOpen} from '../lib/application-workflow.ts';
import {validateJobDetails} from '../lib/recruitment-policy.ts';
import {indiaMonthStart} from '../lib/recruitment-quota-policy.js';
let n=0;const eq=(a,b)=>{assert.deepEqual(a,b);n++};const ok=a=>{assert.ok(a);n++};const no=a=>{assert.equal(a,false);n++};

// Inclusive age boundary on the application closing date (India calendar date).
eq(ageOnDate('2009-01-07','2027-01-07'),18);eq(ageOnDate('2009-01-08','2027-01-07'),17);eq(ageOnDate('1976-01-08','2027-01-07'),50);eq(ageOnDate('1976-01-07','2027-01-07'),51);eq(ageOnDate('2027-01-08','2027-01-07'),null);
ok(isAgeEligible('2009-01-07','2027-01-07',18,50));ok(isAgeEligible('1976-01-08','2027-01-07',18,50));no(isAgeEligible('2009-01-08','2027-01-07',18,50));no(isAgeEligible('1976-01-07','2027-01-07',18,50));no(isAgeEligible('not-a-date','2027-01-07',18,50));
eq(eligibleDobRange('2027-01-07',18,50),{min:'1976-01-08',max:'2009-01-07'});eq(eligibleDobRange('invalid',18,50),null);
eq(indiaMonthStart(new Date('2026-12-31T18:30:00.000Z')).toISOString(),'2026-12-31T18:30:00.000Z');eq(indiaMonthStart(new Date('2026-12-28T00:00:00.000Z')).toISOString(),'2026-11-30T18:30:00.000Z');

// Default schedule and safe database-record conversion.
eq(defaultRecruitmentSettings.applicationStartDate,'2026-12-30');eq(defaultRecruitmentSettings.applicationEndDate,'2027-01-07');eq(defaultRecruitmentSettings.interviewStartDate,'2027-01-08');eq(defaultRecruitmentSettings.interviewEndDate,'2027-01-14');eq(defaultRecruitmentSettings.minimumAge,18);eq(defaultRecruitmentSettings.maximumAge,50);ok(defaultRecruitmentSettings.salaryNote.toLowerCase().includes('salary-based'));ok(isValidRecruitmentSettings(defaultRecruitmentSettings));
const record=recruitmentSettingsFromRecord({applicationStartDate:new Date('2026-12-31T00:00:00.000Z'),applicationEndDate:new Date('2027-01-09T00:00:00.000Z'),interviewStartDate:new Date('2027-01-10T00:00:00.000Z'),interviewEndDate:new Date('2027-01-16T00:00:00.000Z'),ageCutoffDate:new Date('2027-01-09T00:00:00.000Z'),minimumAge:18,maximumAge:50,salaryNote:'As per final approved notice.',enabled:true});eq(record.applicationStartDate,'2026-12-31');eq(record.ageCutoffDate,'2027-01-09');ok(isValidRecruitmentSettings(record));no(isValidRecruitmentSettings({...record,applicationStartDate:'2027-01-10'}));no(isValidRecruitmentSettings({...record,interviewEndDate:'2027-01-01'}));no(isValidRecruitmentSettings({...record,minimumAge:17}));

// Recruitment availability is enforced against IST dates, not browser time.
const saved={enabled:process.env.HSJA_JOB_APPLICATIONS_ENABLED,site:process.env.NEXT_PUBLIC_SITE_URL,approved:process.env.HSJA_RECRUITMENT_PUBLIC_APPROVED};
process.env.HSJA_JOB_APPLICATIONS_ENABLED='true';process.env.NEXT_PUBLIC_SITE_URL='https://staging.example.org';delete process.env.HSJA_RECRUITMENT_PUBLIC_APPROVED;
no(recruitmentOpen(defaultRecruitmentSettings,new Date('2026-12-29T17:59:59.000Z')));
ok(recruitmentOpen(defaultRecruitmentSettings,new Date('2026-12-29T18:30:00.000Z')));
ok(recruitmentOpen(defaultRecruitmentSettings,new Date('2027-01-07T18:29:00.000Z')));
no(recruitmentOpen(defaultRecruitmentSettings,new Date('2027-01-07T18:30:00.000Z')));
no(recruitmentOpen({...defaultRecruitmentSettings,enabled:false},new Date('2026-12-29T18:30:00.000Z')));
process.env.NEXT_PUBLIC_SITE_URL='https://hsjahisar.org.in';delete process.env.HSJA_RECRUITMENT_PUBLIC_APPROVED;no(recruitmentOpen(defaultRecruitmentSettings,new Date('2026-12-29T18:30:00.000Z')));process.env.HSJA_RECRUITMENT_PUBLIC_APPROVED='true';ok(recruitmentOpen(defaultRecruitmentSettings,new Date('2026-12-29T18:30:00.000Z')));
for(const [k,v] of Object.entries(saved)){if(v===undefined)delete process.env[k];else process.env[k]=v;}

// Server-side application validation uses the same 18–50 cutoff.
const ids=['11111111-2222-4333-8444-555555555555','21111111-2222-4333-8444-555555555555','31111111-2222-4333-8444-555555555555','41111111-2222-4333-8444-555555555555','51111111-2222-4333-8444-555555555555'];
const candidate={version:2,declaration:'yes',preferenceIds:ids,preferenceTitles:['Volunteer','Supervisor','Block Coordinator','District Coordinator','Project Manager'],dob:'2009-01-07',address:'Sample Street, Example House',city:'Hisar',state:'Haryana',pin:'125001',identityDocumentType:'Aadhaar Card (original only)',education:[{level:'Class 8',institution:'Example School',board:'Haryana Board',year:'2024',result:'70%',certificateNumber:'CERT-8-001',rollNumber:'ROLL-8-001',issueDate:'2024-06-30'}],experience:'Fresher',skills:'Computer, office tools',availability:'Immediate',preferredLocation:'Hisar'};
ok(validateJobDetails(candidate,'Volunteer','2026-12-28',{minimumAge:18,maximumAge:50,ageCutoffDate:'2027-01-07'}));eq(validateJobDetails({...candidate,dob:'2009-01-08'},'Volunteer','2026-12-28',{minimumAge:18,maximumAge:50,ageCutoffDate:'2027-01-07'}),null);eq(validateJobDetails({...candidate,dob:'1976-01-07'},'Volunteer','2026-12-28',{minimumAge:18,maximumAge:50,ageCutoffDate:'2027-01-07'}),null);

const src=p=>readFileSync(p,'utf8');
const schema=src('prisma/schema.prisma');ok(schema.includes('model RecruitmentSettings'));ok(schema.includes('recruitmentSettings RecruitmentSettings?'));
const migration=src('prisma/migrations/20261228193000_recruitment_settings_and_free_email_queue/migration.sql');ok(migration.includes('CREATE TABLE "RecruitmentSettings"'));ok(migration.includes('ADD COLUMN "attemptedAt"'));no(/DROP TABLE|DELETE FROM|TRUNCATE TABLE/i.test(migration));
const adminPage=src('app/admin/recruitment/settings/page.tsx');ok(adminPage.includes('RecruitmentSettingsForm'));
const settingsApi=src('app/api/admin/recruitment/settings/route.ts');ok(settingsApi.includes('UPDATE_RECRUITMENT_SETTINGS'));ok(settingsApi.includes('applicationEndDate'));
const apply=src('app/(website)/career/apply/page.tsx');ok(apply.includes('recruitmentOpen(settings)'));ok(apply.includes('minimumAge={settings.minimumAge}'));
const form=src('components/website/job-application-form.tsx');ok(form.includes('isAgeEligible(data.jobDetails.dob'));ok(form.includes('eligibleDobRange(ageCutoffDate'));
const notifications=src('lib/recruitment-notifications.ts');ok(notifications.includes('FREE_RESEND_DAILY_LIMIT=100'));ok(notifications.includes('FREE_RESEND_MONTHLY_LIMIT=3000'));ok(notifications.includes('attemptedAt'));ok(notifications.includes('pg_advisory_xact_lock'));ok(notifications.includes('new Resend'));ok(notifications.includes('indiaMonthStart'));
const interviews=src('app/api/admin/interviews/route.ts');ok(interviews.includes('interviewStartDate'));ok(interviews.includes('dispatchPendingRecruitmentEmails'));ok(interviews.includes('channel:"PORTAL"'));no(interviews.includes('TWILIO'));
const individualReview=src('app/api/admin/applications/route.ts');ok(individualReview.includes('INTERVIEW_WINDOW'));ok(individualReview.includes('recruitmentSettingsFromRecord'));
const env=src('env.recruitment.example');ok(env.includes('HSJA_RESEND_FREE_DAILY_LIMIT=100'));ok(env.includes('HSJA_RESEND_FREE_MONTHLY_LIMIT=3000'));no(env.includes('TWILIO_'));
const nav=src('lib/admin-navigation.ts');ok(nav.includes('/admin/recruitment/settings'));
console.log(`${n} V15.5 recruitment, age-window, settings and free-email assertions passed (offline; no DB/browser/provider integration).`);

import Link from "next/link";
import { Suspense } from "react";
import { connection } from "next/server";
import { ManagedSections } from "@/components/website/managed-sections";
import { PublishedWorkspace } from "@/components/website/workspace-public";
import { editorialMetadata } from "@/lib/editorial-server";
import { brandOrigin, legalBrandName, safeJsonLd } from "@/lib/brand-seo";
import { indexingEnabled } from "@/lib/deployment-policy";
import { recruitmentOpen } from "@/lib/application-workflow";
import { getPublicOrganizationId } from "@/lib/public-organization";
import { getRecruitmentSettings } from "@/lib/recruitment-settings-server";

const vacancies = [
  { title: "Volunteer", hindi: "वॉलंटियर", posts: 400 },
  { title: "Supervisor", hindi: "सुपरवाइज़र", posts: 70 },
  { title: "Block Coordinator", hindi: "ब्लॉक कोऑर्डिनेटर", posts: 20 },
  { title: "District Coordinator", hindi: "जिला कोऑर्डिनेटर", posts: 8 },
  { title: "Project Manager", hindi: "प्रोजेक्ट मैनेजर", posts: 2 },
] as const;

async function PublishedJobDetails() {
  await connection();
  const organizationId = await getPublicOrganizationId();
  if (!organizationId) return null;
  return <PublishedWorkspace kind="JOB" hideEmpty />;
}

function RecruitmentStructuredData() {
  if (!indexingEnabled(process.env)) return null;
  const graph = {
    "@context": "https://schema.org",
    "@type": "CollectionPage",
    name: "HSJA Recruitment in Hisar — 500 Posts",
    description: "HSJA Hindwan Seva Jyoti Association salary-based recruitment in Hisar, Haryana: 500 advertised posts, 18–50 age eligibility and one application with five preferences.",
    url: `${brandOrigin}/career`,
    publisher: { "@type": "Organization", name: legalBrandName, url: brandOrigin },
    mainEntity: {
      "@type": "ItemList",
      name: "HSJA recruitment post categories",
      numberOfItems: vacancies.length,
      itemListElement: vacancies.map((vacancy, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: {
          "@type": "Thing",
          name: `${vacancy.title} — ${vacancy.posts} posts`,
          description: `${vacancy.posts} ${vacancy.title} positions listed in the HSJA recruitment advertisement for Hisar, Haryana.`,
        },
      })),
    },
  };
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: safeJsonLd(graph) }} />;
}

export async function generateMetadata() {
  const base = await editorialMetadata("career");
  const title = "HSJA Recruitment in Hisar | 500 Vacancies | Apply Online";
  const description = "HSJA Hindwan Seva Jyoti Association recruitment in Hisar, Haryana: 500 advertised posts across Volunteer, Supervisor, Block Coordinator, District Coordinator and Project Manager categories. Interview-based selection; one online form with five preferences.";
  return {
    ...base,
    title,
    description,
    keywords: [
      "jobs in Hisar",
      "Hisar jobs",
      "HSJA recruitment",
      "HSJA jobs",
      "Hisar vacancy 2026",
      "Volunteer jobs Hisar",
      "Supervisor vacancy Hisar",
      "Block Coordinator jobs Haryana",
      "District Coordinator vacancy",
      "Project Manager jobs Hisar",
      "online job application Hisar",
    ],
    alternates: { canonical: `${brandOrigin}/career`, languages: { "hi-IN": `${brandOrigin}/hi/career`, "en-IN": `${brandOrigin}/career` } },
    openGraph: {
      title,
      description,
      url: `${brandOrigin}/career`,
      siteName: "HSJA",
      type: "website",
      locale: "en_IN",
    },
    twitter: { card: "summary", title, description },
    robots: { index: indexingEnabled(process.env), follow: indexingEnabled(process.env) },
  };
}

async function RecruitmentStatus() {
  await connection();

  const organizationId = await getPublicOrganizationId();
  const recruitmentSettings = organizationId
    ? await getRecruitmentSettings(organizationId)
    : null;

  const applicationsOpen = Boolean(
    recruitmentSettings &&
    recruitmentOpen(recruitmentSettings)
  );

  return (
    <>
      <div className="rounded-xl border bg-muted/30 p-5 leading-7">
        <h3 className="font-bold text-primary">
          Eligibility and selection
        </h3>

        <p className="mt-2">
          The supplied advertisement states educational eligibility
          from Class 8 pass to graduate level. The exact qualification
          for each post must be checked in the approved vacancy notice
          before applying.
        </p>

        <p className="mt-2">
          Selection is through interview only. No written examination
          is part of this recruitment process.
        </p>

        {recruitmentSettings && (
          <p className="mt-2">
            Age eligibility: {recruitmentSettings.minimumAge}–
            {recruitmentSettings.maximumAge} years as on{" "}
            {recruitmentSettings.ageCutoffDate}.
            Application window:{" "}
            {recruitmentSettings.applicationStartDate} to{" "}
            {recruitmentSettings.applicationEndDate}.
          </p>
        )}

        {recruitmentSettings && (
          <p className="mt-2">
            {recruitmentSettings.salaryNote}
          </p>
        )}

        <p className="mt-2">
          The supplied advertisement also states 70% women
          reservation. Candidates should refer to the final
          approved HSJA notice for applicable category-wise terms.
        </p>
      </div>

      <div className="flex flex-wrap gap-3">
        {applicationsOpen ? (
          <Link
            href="/career/apply"
            className="hsja-button hsja-button-primary"
          >
            Start online application
          </Link>
        ) : (
          <span className="rounded-lg border px-4 py-3 text-sm">
            Online applications are currently closed.
            Check the application dates below.
          </span>
        )}

        <Link
          href="/application-status"
          className="hsja-button hsja-button-outline"
        >
          Track application / download PDF
        </Link>
      </div>
    </>
  );
}

export default function CareerPage() {
  return (
    <main>
      <RecruitmentStructuredData />
      <section className="bg-primary px-5 py-14 text-white sm:px-8 lg:py-18">
        <div className="mx-auto max-w-300">
          <p className="text-xs font-extrabold uppercase tracking-[.2em] text-[#F0CD7B]">HSJA · Official recruitment · Hisar, Haryana</p>
          <h1 className="mt-4 max-w-4xl text-4xl font-extrabold leading-tight tracking-[-.04em] sm:text-5xl">HSJA Recruitment in Hisar — 500 Posts</h1>
          <p className="mt-5 max-w-3xl leading-8 text-white/85">
            Hindwan Seva Jyoti Association (HSJA) is publishing recruitment information for 500 positions across five post categories. Selection is interview-based; there is no written examination. Candidates can submit one application and select all five post preferences.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/career/apply" className="hsja-button hsja-button-gold">Apply online</Link>
            <Link href="/application-status" className="hsja-button hsja-button-outline !border-white/70 !bg-transparent !text-white hover:!bg-white/10">Track application / download PDF</Link>
          </div>
        </div>
      </section>

      <section className="hsja-container hsja-section space-y-8">
        <div className="grid gap-4 sm:grid-cols-3">
          <article className="hsja-card p-5"><p className="text-sm text-muted-foreground">Advertised positions</p><p className="mt-1 text-3xl font-extrabold text-primary">500</p></article>
          <article className="hsja-card p-5"><p className="text-sm text-muted-foreground">Post preferences</p><p className="mt-1 text-3xl font-extrabold text-primary">5</p></article>
          <article className="hsja-card p-5"><p className="text-sm text-muted-foreground">Selection method</p><p className="mt-1 text-xl font-extrabold text-primary">Interview only</p></article>
        </div>

        <section aria-labelledby="hsja-vacancy-list" className="space-y-4">
          <div>
            <p className="text-xs font-bold uppercase tracking-[.2em] text-[#916514]">Verified opportunities</p>
            <h2 id="hsja-vacancy-list" className="mt-2 text-3xl font-bold text-primary">Recruitment posts and vacancies</h2>
            <p className="mt-2 max-w-3xl leading-7 text-muted-foreground">The five categories and post counts below reflect the HSJA recruitment advertisement supplied for publication.</p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vacancies.map((vacancy) => (
              <article key={vacancy.title} className="hsja-card space-y-2 p-5">
                <h3 className="text-xl font-bold text-primary">{vacancy.title}</h3>
                <p className="text-sm text-muted-foreground">{vacancy.hindi}</p>
                <p className="text-3xl font-extrabold text-primary">{vacancy.posts} <span className="text-base font-semibold">posts</span></p>
                <p className="text-sm">HSJA recruitment · Hisar, Haryana</p>
              </article>
            ))}
          </div>
          <Suspense
            fallback={
              <div className="rounded-xl border bg-muted/30 p-5">
                <h3 className="font-bold text-primary">
                  Eligibility and selection
                </h3>
                <p className="mt-2 text-muted-foreground">
                  Loading current recruitment settings...
                </p>
              </div>
            }
          >
            <RecruitmentStatus />
          </Suspense>
        </section>

        <section className="grid gap-5 rounded-2xl bg-background p-6 sm:p-8 md:grid-cols-2">
          <div>
            <h2 className="text-xl font-bold text-primary">One form for all five preferences</h2>
            <p className="mt-2 leading-7 text-muted-foreground">Choose five different post preferences in priority order. Submit one application, receive a unique registration number and download your application PDF.</p>
            <p className="mt-2 leading-7 text-muted-foreground">Upload only a masked Aadhaar copy (first eight digits hidden), up to 100 KB. Photograph and scanned education certificates are optional. Enter original certificate number, roll number and issue date accurately.</p>
          </div>
          <div>
            <h2 className="text-xl font-bold text-primary">Documents to bring to interview</h2>
            <ul className="mt-2 list-disc space-y-1 pl-5 leading-7 text-muted-foreground">
              <li>Printed copy of the submitted application PDF.</li>
              <li>Original Aadhaar card.</li>
              <li>Original certificates and mark sheets for every qualification entered.</li>
              <li>Any additional original documents mentioned in the official interview call.</li>
            </ul>
          </div>
        </section>

        <section className="rounded-xl border bg-muted/20 p-5" aria-labelledby="aadhaar-privacy">
          <h2 id="aadhaar-privacy" className="text-xl font-bold text-primary">Applicant data and Aadhaar privacy</h2>
          <p className="mt-2 text-sm leading-7 text-muted-foreground">The 12-digit Aadhaar number is used only for duplicate-application prevention. HSJA stores a keyed one-way fingerprint, not the number itself. The masked Aadhaar copy is stored privately for authorised recruitment staff. No UIDAI verification or OTP is performed. Upload only a masked copy with the first eight digits hidden. Read the <Link href="/privacy-policy" className="font-semibold text-primary underline">HSJA privacy notice</Link> before applying.</p>
        </section>

        <section className="space-y-4" aria-labelledby="hsja-recruitment-faq">
          <h2 id="hsja-recruitment-faq" className="text-2xl font-bold text-primary">HSJA recruitment — frequently asked questions</h2>
          <div className="grid gap-3 md:grid-cols-2">
            <details className="hsja-card p-4"><summary className="cursor-pointer font-bold">Is there a written examination?</summary><p className="mt-2 text-sm leading-7 text-muted-foreground">No. This recruitment is interview-based; no written examination is part of the stated process.</p></details>
            <details className="hsja-card p-4"><summary className="cursor-pointer font-bold">Can I select all five posts?</summary><p className="mt-2 text-sm leading-7 text-muted-foreground">Yes. Submit one application and select five different post preferences in priority order.</p></details>
            <details className="hsja-card p-4"><summary className="cursor-pointer font-bold">Which document must be uploaded?</summary><p className="mt-2 text-sm leading-7 text-muted-foreground">Only a masked Aadhaar copy is mandatory, up to 100 KB, with the first eight digits hidden. Photograph and scanned education certificates are optional.</p></details>
            <details className="hsja-card p-4"><summary className="cursor-pointer font-bold">What should I bring to the interview?</summary><p className="mt-2 text-sm leading-7 text-muted-foreground">Bring the printed application PDF, original Aadhaar card and original certificates and mark sheets for all qualifications entered in the form.</p></details>
          </div>
        </section>

        <section className="space-y-3" aria-labelledby="career-resources">
          <h2 id="career-resources" className="text-2xl font-bold text-primary">Career resources</h2>
          <Suspense fallback={<p>Loading resources…</p>}><PublishedWorkspace kind="RESOURCE" /></Suspense>
        </section>

        <Suspense fallback={null}><PublishedJobDetails /></Suspense>
      </section>
      <Suspense fallback={null}><ManagedSections page="career" /></Suspense>
    </main>
  );
}

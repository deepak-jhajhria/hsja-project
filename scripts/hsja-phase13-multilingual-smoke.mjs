import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const root = process.cwd();
const temp = mkdtempSync(join(tmpdir(), "hsja-phase13-"));
const typeRoots = join(temp, "empty-types");
mkdirSync(typeRoots);
let assertions = 0;
function check(value, message) {
  assert.ok(value, message);
  assertions += 1;
}
function equal(actual, expected, message) {
  assert.deepEqual(actual, expected, message);
  assertions += 1;
}
const read = (path) => readFileSync(join(root, path), "utf8");

try {
  execFileSync(process.execPath, [
    require.resolve("typescript/bin/tsc"),
    "--target", "ES2020", "--module", "commonjs", "--strict", "--skipLibCheck",
    "--typeRoots", typeRoots, "--outDir", temp,
    "lib/editorial-policy.ts", "lib/hindi-content-policy.ts",
  ], { stdio: "inherit" });

  const policy = require(join(temp, "editorial-policy.js"));
  const hindiPolicy = require(join(temp, "hindi-content-policy.js"));
  const { hindiPages, isHindiPage } = require(join(temp, "hindi-pages.js"));

  const expectedNew = [
    "courses", "admission", "events", "news", "gallery",
    "faq", "our-work", "computer-training", "join", "donate",
  ];
  const expectedExisting = [
    "about", "mission", "objectives", "initiatives", "education",
    "career", "volunteer", "collaboration", "transparency", "contact",
  ];
  equal(Object.keys(hindiPages).length, 20, "Hindi content must cover 20 information pages.");
  for (const slug of [...expectedExisting, ...expectedNew]) {
    check(isHindiPage(slug), `Hindi content is missing the ${slug} page.`);
    check(policy.isEditorialKey(`hi-${slug}`), `Admin editorial CMS must recognise hi-${slug}.`);
    equal(policy.editorialPath(`hi-${slug}`), `/hi/${slug}`, `Hindi editorial path for ${slug} must be stable.`);
    equal(policy.languageAlternates(`hi-${slug}`), {
      "en-IN": `/${slug}`,
      "hi-IN": `/hi/${slug}`,
    }, `English/Hindi SEO alternates for ${slug} must be paired.`);

    const page = hindiPages[slug];
    check(/[\u0900-\u097F]/u.test(page.title), `${slug} title must contain Hindi text.`);
    check(/[\u0900-\u097F]/u.test(page.body), `${slug} description must contain Hindi text.`);
    check(page.sections.length > 0, `${slug} must provide translated information sections.`);
    check(page.sections.every(([title, body]) => title.trim() && body.trim()), `${slug} sections must not be empty.`);

    const englishPath = page.english === "/"
      ? "app/(website)/page.tsx"
      : `app/(website)${page.english}/page.tsx`;
    check(existsSync(join(root, englishPath)), `${slug} must link to a real English counterpart: ${page.english}`);
    for (const action of page.actions ?? []) {
      check(action.href.startsWith("/") && !action.href.startsWith("//"), `${slug} action links must be local paths.`);
      const actionPath = `app/(website)${action.href}/page.tsx`;
      check(existsSync(join(root, actionPath)), `${slug} action target must exist: ${action.href}`);
    }
    const fallback = hindiPolicy.hindiCopy(slug, null);
    equal(fallback?.title, page.title, `Hindi editorial fallback title for ${slug} must match its source content.`);
    equal(fallback?.body, page.body, `Hindi editorial fallback body for ${slug} must match its source content.`);
  }

  for (const slug of expectedNew) check(expectedExisting.includes(slug) === false, "New and existing Hindi page inventories must remain distinct.");

  const template = read("app/(website)/hi/[slug]/page.tsx");
  check(template.includes('hrefLang="en"'), "Hindi detail pages must identify English-language destination links.");
  check(template.includes('lang="hi"'), "Hindi detail page content must declare Hindi.");
  check(template.includes('"actions" in page'), "Optional translated action links must be safely narrowed by TypeScript.");
  check(template.includes('href={page.english}'), "Every Hindi detail page must expose its English counterpart.");

  const home = read("app/(website)/hi/page.tsx");
  check(home.includes("Object.entries(hindiPages)"), "Hindi homepage navigation must automatically list every Hindi page.");
  const header = read("components/website/header.tsx");
  check(header.includes("hindiNavigationLabels") && header.includes('"/about": "संस्था का परिचय"'), "Primary public navigation must use Hindi labels on Hindi pages.");
  check((header.match(/displayNavigation\\.map/g) ?? []).length === 2, "Desktop and mobile navigation must share the localized labels.");
  check(header.includes('inHindi ? "पोर्टल लॉगिन" : "Portal Login"'), "Mobile portal action must be localized on Hindi pages.");
  check(header.includes("isHindiPage(slug)"), "Header language switch must recognise the expanded Hindi page inventory.");
  check(header.includes('lang={inHindi?"en":"hi"}') && header.includes('hrefLang={inHindi?"en":"hi"}'), "Header language switch must declare the destination language.");

  const donation = hindiPages.donate.body + hindiPages.donate.sections.flat().join(" ");
  check(donation.includes("ऑनलाइन दान") && donation.includes("बैंक विवरण"), "Hindi donation guidance must disclose that online payment is unavailable and bank details must not be sent.");
  check(donation.includes("विदेशी स्रोत"), "Hindi donation guidance must retain the foreign-source restriction.");
  check(donation.includes("कर लाभ"), "Hindi donation guidance must avoid implying a tax benefit.");
  check((hindiPages.join.body + hindiPages.join.sections.flat().join(" ")).includes("गारंटी नहीं"), "Hindi join page must not promise employment or volunteer placement.");
  check(hindiPages.admission.body.includes("प्रवेश की पुष्टि नहीं"), "Hindi admission page must not imply an enquiry guarantees admission.");
  check(hindiPages.courses.body.includes("सक्रिय पाठ्यक्रमों"), "Hindi course page must direct users to current published course availability.");
  check(hindiPages.events.body.includes("स्वीकृत और प्रकाशित"), "Hindi events page must distinguish approved published activities.");
  check(hindiPages.news.sections.some(([, body]) => body.includes("अंग्रेज़ी")), "Hindi news page must disclose when original content is English.");

  console.log(`PASS: ${assertions} Phase 13 multilingual assertions across ${Object.keys(hindiPages).length} Hindi pages.`);
  console.log("PASS: English counterparts, Hindi editorial fallbacks, CMS keys, canonical language alternates, homepage links and safe admission/donation wording.");
  console.log("LIMIT: source/content-policy checks only; professional translation review and rendered browser QA remain required.");
} finally {
  rmSync(temp, { recursive: true, force: true });
}

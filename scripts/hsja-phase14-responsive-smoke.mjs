import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { existsSync, readdirSync, readFileSync, mkdtempSync, mkdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, relative } from "node:path";

const require = createRequire(import.meta.url);
const root = process.cwd();
const temp = mkdtempSync(join(tmpdir(), "hsja-phase14-"));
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
function filesUnder(directory) {
  if (!existsSync(join(root, directory))) return [];
  return readdirSync(join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const path = join(directory, entry.name);
    return entry.isDirectory() ? filesUnder(path) : [path];
  });
}

try {
  execFileSync(process.execPath, [
    require.resolve("typescript/bin/tsc"),
    "--target", "ES2020", "--module", "commonjs", "--strict", "--skipLibCheck",
    "--rootDir", ".", "--typeRoots", typeRoots, "--outDir", temp,
    "src/config/responsive.config.ts", "lib/hindi-pages.ts",
  ], { stdio: "inherit" });

  const { responsiveConfig, responsiveViewports } = require(join(temp, "src/config/responsive.config.js"));
  const { hindiPathForEnglishPath, isHindiPage } = require(join(temp, "lib/hindi-pages.js"));
  const css = read("app/globals.css");
  const mobileHook = read("hooks/use-mobile.ts");
  const websiteHeader = read("components/website/header.tsx");
  const portalShell = read("components/portal/portal-shell.tsx");
  const adminShell = read("components/admin/admin-shell.tsx");
  const adminHeader = read("components/admin/header.tsx");
  const studentLayout = read("app/student/layout.tsx");
  const studentSidebar = read("app/student/student-sidebar.tsx");
  const table = read("components/ui/table.tsx");
  const dialog = read("components/ui/dialog.tsx");
  const sheet = read("components/ui/sheet.tsx");

  // Representative phone, tablet, laptop and desktop viewports.
  equal(responsiveViewports.length, 10, "The responsive QA matrix must contain ten representative viewports.");
  const widths = responsiveViewports.map(({ width }) => width);
  for (const width of [320, 360, 375, 430, 768, 1024, 1280, 1366, 1440, 1920]) {
    check(widths.includes(width), `Responsive QA matrix is missing the ${width}px viewport.`);
  }
  check(responsiveViewports.every(({ width, height }) => width > 0 && height > 0), "Every viewport preset must have positive dimensions.");
  check(responsiveViewports.some(({ width, height }) => width === 1024 && height < width), "Tablet landscape must be represented.");
  check(responsiveConfig.breakpoints.tablet === "768px", "The tablet breakpoint must match the mobile hook.");
  check(mobileHook.includes("const MOBILE_BREAKPOINT = 768") && mobileHook.includes("max-width: ${MOBILE_BREAKPOINT - 1}px"), "The shared mobile hook must use a 767px maximum width.");

  // Route inventory: keep responsive coverage across all major portal families.
  const pages = filesUnder("app").filter((path) => basename(path) === "page.tsx").map((path) => relative(root, join(root, path)).replaceAll("\\", "/"));
  const count = (prefix) => pages.filter((path) => path.startsWith(prefix)).length;
  check(pages.length >= 130, `Expected at least 130 application pages, found ${pages.length}.`);
  check(count("app/(website)/") >= 30, "Public website route inventory must remain covered.");
  check(count("app/admin/") >= 50, "Admin route inventory must remain covered.");
  check(count("app/student/") >= 15, "Student route inventory must remain covered.");
  check(count("app/branch/") >= 5 && count("app/teacher/") >= 5 && count("app/staff/") >= 3, "Branch, teacher and staff routes must remain in the responsive QA inventory.");

  // Hindi navigation must preserve the selected language for every primary link.
  const primaryLinks = ["/", "/about", "/our-work", "/career", "/education", "/join", "/news", "/contact"];
  const expectedHindi = ["/hi", "/hi/about", "/hi/our-work", "/hi/career", "/hi/education", "/hi/join", "/hi/news", "/hi/contact"];
  equal(primaryLinks.map(hindiPathForEnglishPath), expectedHindi, "Primary website navigation must remain inside Hindi routes.");
  check(hindiPathForEnglishPath("/unknown-page") === null, "Unknown English routes must not be mapped to a fabricated Hindi route.");
  check(expectedHindi.slice(1).every((path) => isHindiPage(path.slice(4))), "Every translated primary navigation route must exist in the Hindi page registry.");
  check(websiteHeader.includes("hindiPathForEnglishPath(item.href) ?? item.href"), "Hindi navigation must use the shared translated-route resolver.");
  check((websiteHeader.match(/displayNavigation\.map/g) ?? []).length === 2, "Desktop and mobile website navigation must use the same translated routes.");
  check(websiteHeader.includes('aria-expanded={open}') && websiteHeader.includes('aria-controls="hsja-mobile-navigation"'), "Public mobile navigation must expose disclosure state.");
  check(websiteHeader.includes('if (event.key !== "Escape") return') && websiteHeader.includes("menuButtonRef.current?.focus()"), "Public navigation must support Escape and restore focus.");

  // All protected portal families must keep their responsive shells and mobile controls.
  check(adminShell.includes("<AdminHeader") && adminShell.includes("hsja-admin-sidebar"), "Admin shell must retain its desktop sidebar and responsive header.");
  check(adminHeader.includes("lg:hidden") && adminHeader.includes('aria-controls="admin-mobile-menu"') && adminHeader.includes("hsja-admin-mobile-menu"), "Admin header must retain an accessible mobile navigation drawer.");
  check(portalShell.includes("hsja-workspace-sidebar") && portalShell.includes("hsja-workspace-menu-button"), "Branch, teacher and staff portals must retain their shared responsive navigation.");
  check(portalShell.includes("aria-expanded={mobileOpen}") && portalShell.includes("hsja-workspace-backdrop"), "Shared portal navigation must expose state and a mobile backdrop.");
  check(portalShell.includes("menuButtonRef.current?.focus()"), "Shared portal navigation must restore focus after Escape.");
  check(studentLayout.includes("<StudentSidebar />") && studentLayout.includes("min-w-0 flex-1"), "Student layout must retain its responsive sidebar and shrink-safe content.");
  check(studentSidebar.includes("aria-controls=\"student-navigation\"") && studentSidebar.includes("aria-expanded={mobileOpen}"), "Student navigation must expose accessible mobile disclosure state.");
  check(studentSidebar.includes("menuButtonRef.current?.focus()"), "Student navigation must restore focus after Escape.");

  // Layout primitives must contain their own overflow and viewport constraints.
  check(/\*\s*,\s*\*::before\s*,\s*\*::after\s*\{\s*box-sizing:\s*border-box\s*;/.test(css), "Global layout and pseudo-elements must use border-box sizing.");
  check(/\.hsja-container\s*\{\s*width:\s*min\(calc\(100%\s*-\s*2rem\),\s*var\(--hsja-container\)\);/.test(css), "Public content containers must be fluid and max-width constrained.");
  check(css.includes("@media (max-width: 639px)") && css.includes("@media (max-width: 767px)") && css.includes("@media (max-width: 1023px)"), "Phone, mobile and portal breakpoints must all be present.");
  check(css.includes("@media (prefers-reduced-motion: reduce)"), "Responsive transitions must respect reduced-motion preferences.");
  check(/\.hsja-portal\s*\{\s*min-width:\s*0;\s*overflow-wrap:\s*anywhere;/.test(css), "Portal content must be shrink-safe and wrap long text.");
  check(css.includes(".hsja-workspace-sidebar.is-open") && css.includes("width: min(290px, calc(100vw - 52px));"), "Workspace drawer must fit narrow phone viewports.");
  check(css.includes("width: min(292px, calc(100vw - 48px));"), "Student drawer must fit narrow phone viewports.");
  check(table.includes('className="relative w-full overflow-x-auto"'), "Data tables must scroll within their own container rather than widening the page.");
  check(css.includes('max-height: min(88dvh, 900px);') && css.includes("overflow-y: auto;"), "Dialogs must fit short screens and scroll internally.");
  check(dialog.includes("max-w-[calc(100%-2rem)]"), "Dialog width must stay within narrow screens.");
  check(sheet.includes("data-[side=right]:w-3/4") && sheet.includes("data-[side=right]:sm:max-w-sm"), "Mobile sheets must remain bounded by viewport width.");

  // Common interactive targets should be comfortably tappable on touch devices.
  const adminIcon = css.match(/\.hsja-admin-icon-button\s*\{([^}]+)\}/)?.[1] ?? "";
  const workspaceMenu = css.match(/\.hsja-workspace-menu-button\s*\{([^}]+)\}/)?.[1] ?? "";
  check(/width:\s*44px/.test(adminIcon) && /height:\s*44px/.test(adminIcon), "Admin icon controls must have 44px touch targets.");
  check(/width:\s*44px/.test(workspaceMenu) && /height:\s*44px/.test(workspaceMenu), "Workspace menu controls must have 44px touch targets.");
  check(/\.hsja-student-mobile-trigger\s*\{[^}]*width:\s*44px;[^}]*height:\s*44px;/s.test(css), "Student mobile menu trigger must have a 44px touch target.");
  check(/min-height:\s*44px/.test(css.slice(css.indexOf(".hsja-button {"), css.indexOf(".hsja-button:hover"))), "Shared buttons must have a 44px minimum height.");
  check(dialog.includes("min-h-11 min-w-11") && sheet.includes("min-h-11 min-w-11"), "Dialog and sheet close controls must have 44px minimum touch targets.");

  console.log(`PASS: ${assertions} Phase 14 responsive-readiness assertions across ${pages.length} application pages and ${responsiveViewports.length} viewport presets.`);
  console.log(`PASS: website ${count("app/(website)/")}, admin ${count("app/admin/")}, student ${count("app/student/")}, branch ${count("app/branch/")}, teacher ${count("app/teacher/")}, staff ${count("app/staff/")} route inventories.`);
  console.log("PASS: Hindi route continuity, portal navigation, touch targets, table overflow, bounded dialogs/sheets and reduced-motion rules.");
  console.log("LIMIT: source-level responsive readiness only; physical-device/browser rendering, zoom and assistive-technology checks remain manual release gates.");
} finally {
  rmSync(temp, { recursive: true, force: true });
}

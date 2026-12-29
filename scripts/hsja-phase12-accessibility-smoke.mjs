import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const require = createRequire(import.meta.url);
const ts = require("typescript");
const root = process.cwd();
const read = (file) => readFileSync(join(root, file), "utf8");
let assertions = 0;
function check(value, message) {
  assert.ok(value, message);
  assertions += 1;
}
function contrastRatio(foreground, background) {
  function luminance(hex) {
    const channels = [1, 3, 5].map((index) => parseInt(hex.slice(index, index + 2), 16) / 255);
    const linear = channels.map((value) => value <= 0.04045 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4);
    return 0.2126 * linear[0] + 0.7152 * linear[1] + 0.0722 * linear[2];
  }
  const values = [luminance(foreground), luminance(background)].sort((a, b) => b - a);
  return (values[0] + 0.05) / (values[1] + 0.05);
}
function sourceFiles(directory) {
  return readdirSync(join(root, directory), { withFileTypes: true }).flatMap((entry) => {
    const full = join(directory, entry.name);
    if (entry.isDirectory()) return sourceFiles(full);
    return /\.(tsx|jsx)$/.test(entry.name) ? [full] : [];
  });
}
function hasSkipTarget(source, target) {
  return source.includes(`href="#${target}"`) && source.includes(`id="${target}"`) && source.includes("tabIndex={-1}");
}

// Every primary workspace must offer a visible-on-focus skip link and a stable focus target.
const workspaces = [
  ["public website", "app/(website)/layout.tsx", "hsja-main-content"],
  ["Admin", "components/admin/admin-shell.tsx", "admin-main"],
  ["Branch/Teacher/Staff", "components/portal/portal-shell.tsx", "workspace-main"],
  ["Student", "app/student/layout.tsx", "student-main"],
];
for (const [name, file, target] of workspaces) {
  const source = read(file);
  check(hasSkipTarget(source, target), `${name} workspace must have a skip link and focusable main target.`);
  check(source.includes("Skip to main content"), `${name} skip link must have a clear accessible name.`);
}

// Mobile and disclosure navigation must expose their state and return focus on Escape.
const websiteHeader = read("components/website/header.tsx");
check(websiteHeader.includes('aria-label={inHindi ? "मुख्य नेविगेशन" : "Main navigation"}'), "Public desktop navigation must have a localized landmark label.");
check(websiteHeader.includes('aria-label={inHindi ? "मोबाइल नेविगेशन" : "Mobile navigation"}'), "Public mobile navigation must have a localized landmark label.");
check(websiteHeader.includes('aria-controls="hsja-mobile-navigation"') && websiteHeader.includes('id="hsja-mobile-navigation"'), "Public mobile menu control must reference its navigation.");
check(websiteHeader.includes('aria-controls="hsja-portal-navigation"') && websiteHeader.includes('id="hsja-portal-navigation"'), "Public portal disclosure must reference its content.");
check(websiteHeader.includes("event.key !== \"Escape\"") && websiteHeader.includes("menuButtonRef.current?.focus()"), "Public mobile navigation must close on Escape and restore focus.");
check(websiteHeader.includes("portalButtonRef.current?.focus()"), "Public portal disclosure must restore focus on Escape.");
const workspaceShell = read("components/portal/portal-shell.tsx");
check(workspaceShell.includes('aria-controls="workspace-navigation"') && workspaceShell.includes('id="workspace-navigation"'), "Workspace menu control must reference its navigation.");
check(workspaceShell.includes("event.key !== \"Escape\"") && workspaceShell.includes("menuButtonRef.current?.focus()"), "Branch, Teacher and Staff navigation must close on Escape and restore focus.");
const studentSidebar = read("app/student/student-sidebar.tsx");
check(studentSidebar.includes('aria-controls="student-navigation"') && studentSidebar.includes('id="student-navigation"'), "Student menu control must reference its navigation.");
check(studentSidebar.includes("event.key !== \"Escape\"") && studentSidebar.includes("menuButtonRef.current?.focus()"), "Student navigation must close on Escape and restore focus.");
const adminShell = read("components/admin/admin-shell.tsx");
check(adminShell.includes('href="#admin-main"') && adminShell.includes('id="admin-main"'), "Admin skip navigation must retain its main-content target.");

// Hindi content identifies its language at the content boundary; language switches identify their destination.
const rootLayout = read("app/layout.tsx");
check(rootLayout.includes('<html\n      lang="en"'), "Default document language must be declared as English.");
check(read("app/(website)/hi/page.tsx").includes('<main lang="hi"'), "Hindi homepage must declare Hindi language.");
check(read("app/(website)/hi/[slug]/page.tsx").includes('<main lang="hi">'), "Hindi detail pages must declare Hindi language.");
check(websiteHeader.includes("lang={inHindi?") && websiteHeader.includes("hrefLang={inHindi?"), "Language switch must declare the destination language.");

// Shared keyboard focus, reduced-motion behavior and verified text contrast.
const globalCss = read("app/globals.css");
check(globalCss.includes(":focus-visible") && globalCss.includes("outline: 3px solid"), "Global keyboard focus indicator must be visible.");
check(globalCss.includes("@media (prefers-reduced-motion: reduce)"), "Motion must respect the reduced-motion preference.");
check(contrastRatio("#65736D", "#F7F8F5") >= 4.5, "Muted body text on the public background must meet WCAG AA contrast.");
check(contrastRatio("#52645B", "#FFFFFF") >= 4.5, "Public header secondary text must meet WCAG AA contrast.");
check(contrastRatio("#F0CD7B", "#123D32") >= 4.5, "Footer accent text on the primary background must meet WCAG AA contrast.");

// Public-site images must declare alt text explicitly, including empty alt for decorative imagery.
let imageCount = 0;
const missingAlt = [];
for (const file of [...sourceFiles("app/(website)"), ...sourceFiles("components/website")]) {
  const source = ts.createSourceFile(file, read(file), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
  function visit(node) {
    if (ts.isJsxSelfClosingElement(node) || ts.isJsxOpeningElement(node)) {
      const tag = node.tagName.getText(source);
      if (tag === "Image" || tag === "img") {
        imageCount += 1;
        const hasAlt = node.attributes.properties.some((property) =>
          ts.isJsxAttribute(property) && property.name.getText(source) === "alt"
        );
        if (!hasAlt) missingAlt.push(file);
      }
    }
    ts.forEachChild(node, visit);
  }
  visit(source);
}
check(imageCount > 0, "Public-site image audit must inspect at least one image.");
check(missingAlt.length === 0, `Public-site images missing alt attributes: ${missingAlt.join(", ")}`);

// Sign-in controls retain native form semantics and announce authentication feedback.
const login = read("components/auth/portal-login.tsx");
check(login.includes('type="email"') && login.includes('autoComplete="username"') && login.includes("required"), "Portal sign-in must retain a labelled, required email field.");
check(login.includes('autoComplete="current-password"') && login.includes('role="status"'), "Portal sign-in must provide password autocomplete and an announced status message.");

console.log(`PASS: ${assertions} Phase 12 accessibility assertions across ${imageCount} public-site images.`);
console.log("PASS: skip navigation, keyboard disclosure, focus restoration, language semantics, contrast, reduced motion, image alt text and sign-in semantics.");
console.log("LIMIT: source-level accessibility regression checks; screen-reader and browser interaction verification remain part of the manual release gate.");

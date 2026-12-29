import assert from "node:assert/strict";
import { createRequire } from "node:module";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { deploymentFindings, httpsOrigin, indexingEnabled, privateRouteRoots } from "../lib/deployment-policy.ts";

const root = process.cwd();
const read = (file) => readFileSync(join(root, file), "utf8");
let assertions = 0;
function check(value, message) {
  assert.ok(value, message);
  assertions += 1;
}
function equal(actual, expected, message) {
  assert.equal(actual, expected, message);
  assertions += 1;
}
function pageFiles(dir) {
  return readdirSync(join(root, dir), { withFileTypes: true }).flatMap((entry) => {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) return pageFiles(full);
    return entry.name === "page.tsx" ? [full] : [];
  });
}

// Route inventory: public website, every portal shell, and critical workflows.
const routes = pageFiles("app");
check(routes.length >= 130, `Expected at least 130 app pages; found ${routes.length}.`);
for (const file of [
  "app/(website)/page.tsx",
  "app/(website)/about/page.tsx",
  "app/(website)/admission/page.tsx",
  "app/(website)/contact/page.tsx",
  "app/(website)/courses/page.tsx",
  "app/(website)/events/page.tsx",
  "app/(website)/news/page.tsx",
  "app/(website)/transparency/page.tsx",
  "app/auth/sign-in/page.tsx",
  "app/auth/forgot-password/page.tsx",
  "app/admin/layout.tsx",
  "app/branch/layout.tsx",
  "app/teacher/layout.tsx",
  "app/staff/layout.tsx",
  "app/student/layout.tsx",
  "app/admin/admissions/page.tsx",
  "app/admin/payments/page.tsx",
  "app/admin/attendance/page.tsx",
  "app/admin/media/page.tsx",
  "app/admin/news/page.tsx",
  "app/admin/pages/page.tsx",
  "app/branch/register-student/page.tsx",
  "app/teacher/attendance/[id]/page.tsx",
  "app/staff/tasks/page.tsx",
  "app/student/attendance/page.tsx",
  "app/student/profile/page.tsx",
]) check(existsSync(join(root, file)), `Missing critical route: ${file}`);

// Authentication and authorisation invariants.
const pagePermissions = read("lib/auth/permissions.ts");
const apiPermissions = read("lib/auth/api-permissions.ts");
check(pagePermissions.includes('redirect("/unauthorized")'), "Page permission guard must deny unauthorised access.");
check(pagePermissions.includes('user.status !== "ACTIVE"'), "Page permission guard must reject inactive users.");
check(pagePermissions.includes("organizationIds.length !== 1"), "Page permission guard must reject ambiguous organisation scope.");
check(pagePermissions.includes("actionAllowed"), "Page permission guard must honour delegated action grants.");
check(apiPermissions.includes('user.status !== "ACTIVE"'), "API permission guard must reject inactive users.");
check(apiPermissions.includes("organizationIds.length !== 1"), "API permission guard must reject ambiguous organisation scope.");
check(apiPermissions.includes("actionAllowed"), "API permission guard must honour delegated action grants.");

const routeContracts = [
  ["app/api/admissions/route.ts", ["checkApiPermission", '"EDUCATION"', "isolationLevel: \"Serializable\""]],
  ["app/api/payments/route.ts", ["checkApiPermission", "checkBranchAccess", "PAYMENT_EXCEEDS_BALANCE"]],
  ["app/api/admin/roles/route.ts", ["checkApiPermission", '["SUPER_ADMIN"]', "auditLog.create"]],
  ["app/api/admin/finance/route.ts", ["checkApiPermission", '"FINANCE"', "isolationLevel:\"Serializable\""]],
  ["app/api/admin/media/route.ts", ["checkApiPermission", 'form.get("approved")!=="yes"', "MAX_PUBLIC_IMAGE_BYTES", "imageMime"]],
  ["app/api/student/documents/route.ts", ["checkStudentPermission", "MAX_FILE_SIZE", "detectUploadMime"]],
  ["app/api/student/documents/[id]/download/route.ts", ["checkStudentPermission", "studentId: permission.user.studentProfile.id", '"Cache-Control": "private, no-store']],
];
for (const [file, tokens] of routeContracts) {
  const source = read(file);
  for (const token of tokens) check(source.includes(token), `Security contract missing in ${file}: ${token}`);
}

// Browser-facing API perimeter: CSRF, origin, payload size and cache policy.
const require = createRequire(import.meta.url);
const ts = require("typescript");
const proxySource = read("proxy.ts");
const compiled = ts.transpileModule(proxySource, {
  compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 },
}).outputText;
const proxyModule = { exports: {} };
const nextServerMock = {
  NextResponse: {
    next: () => new Response(null, { status: 200 }),
    json: (value, options = {}) => new Response(JSON.stringify(value), {
      status: options.status ?? 200,
      headers: options.headers,
    }),
  },
};
new Function("require", "module", "exports", compiled)(
  (name) => {
    if (name === "next/server") return nextServerMock;
    throw new Error("Unexpected proxy import: " + name);
  },
  proxyModule,
  proxyModule.exports,
);
const { proxy } = proxyModule.exports;
function request(pathname, method = "GET", headers = {}) {
  return {
    nextUrl: { pathname, origin: "https://hsja.example.test" },
    method,
    headers: new Headers(headers),
  };
}
let response = proxy(request("/api/payments", "POST", { "sec-fetch-site": "cross-site" }));
equal(response.status, 403, "Cross-site API mutations must be rejected.");
response = proxy(request("/api/payments", "POST", { origin: "https://attacker.example" }));
equal(response.status, 403, "Cross-origin API mutations must be rejected.");
response = proxy(request("/api/payments", "POST", { origin: "not-a-url" }));
equal(response.status, 403, "Malformed Origin headers must be rejected.");
response = proxy(request("/api/payments", "POST", { "content-length": "not-a-number" }));
equal(response.status, 400, "Malformed content lengths must be rejected.");
response = proxy(request("/api/payments", "POST", { "content-length": "1048577", "content-type": "application/json" }));
equal(response.status, 413, "Oversized JSON API bodies must be rejected.");
response = proxy(request("/api/admin/media", "POST", { "content-length": "6000001", "content-type": "multipart/form-data; boundary=test" }));
equal(response.status, 413, "Oversized media uploads must be rejected.");
response = proxy(request("/api/payments", "POST", { "content-length": "2", "content-type": "text/plain" }));
equal(response.status, 415, "Unsupported mutation content types must be rejected.");
response = proxy(request("/api/payments"));
equal(response.status, 200, "Read-only API requests should pass the perimeter.");
equal(response.headers.get("cache-control"), "no-store, max-age=0", "API responses must be non-cacheable.");
response = proxy(request("/api/auth/sign-in", "POST", { "sec-fetch-site": "cross-site" }));
equal(response.status, 200, "Neon Auth protocol routes must remain outside the generic API perimeter.");
response = proxy(request("/not-an-api", "POST", { "sec-fetch-site": "cross-site" }));
equal(response.status, 200, "Non-API routes must pass through the API perimeter.");

// Response hardening and private-route indexing policy.
const adminHeader = read("components/admin/header.tsx");
check(!adminHeader.includes("aria-expanded={searchOpen"), "Search textbox must not expose an unsupported expanded state.");
check(adminHeader.includes('aria-controls="admin-search-results"'), "Admin search results must remain programmatically associated with the search field.");

const nextConfig = read("next.config.ts");
for (const header of ["X-Content-Type-Options", "X-Frame-Options", "Referrer-Policy", "Strict-Transport-Security", "Content-Security-Policy-Report-Only"]) {
  check(nextConfig.includes(header), `Missing security response header: ${header}`);
}
for (const rootName of ["admin", "student", "teacher", "staff", "branch", "api", "auth"]) {
  check(privateRouteRoots.includes(rootName), `Private route root is missing no-index policy: ${rootName}`);
}
equal(httpsOrigin("https://hsjahisar.org.in"), "https://hsjahisar.org.in", "Canonical public origin should be accepted.");
equal(httpsOrigin("http://hsjahisar.org.in"), null, "Non-HTTPS public origin should be rejected.");
equal(httpsOrigin("https://hsjahisar.org.in/path"), null, "Non-root site URL should be rejected.");
equal(indexingEnabled({ HSJA_PUBLIC_INDEXING_ENABLED: "true", NEXT_PUBLIC_SITE_URL: "https://hsjahisar.org.in" }), true, "Indexing requires explicit approval and canonical site origin.");
equal(indexingEnabled({ HSJA_PUBLIC_INDEXING_ENABLED: "true", NEXT_PUBLIC_SITE_URL: "https://preview.example.test" }), false, "Preview environments must never be indexed.");

// Offline deployment-policy fixtures use dummy values only; no environment secrets are read.
const validEnv = {
  DATABASE_URL: "postgresql://ci:ci@db.example.test/hsja?sslmode=verify-full",
  DIRECT_URL: "postgresql://ci:ci@db.example.test/hsja?sslmode=verify-full",
  NEON_AUTH_BASE_URL: "https://auth.example.test",
  NEON_AUTH_COOKIE_SECRET: "x".repeat(32),
  NEXT_PUBLIC_SITE_URL: "https://preview.example.test",
  HSJA_PUBLIC_ORGANIZATION_ID: "00000000-0000-4000-8000-000000000001",
};
const stagingFindings = deploymentFindings(validEnv, "staging");
check(!stagingFindings.some((finding) => finding.level === "error"), "A valid isolated staging configuration should have no policy errors.");
check(deploymentFindings({ ...validEnv, HSJA_PUBLIC_INDEXING_ENABLED: "true" }, "staging").some((finding) => finding.code === "STAGING_INDEXING"), "Staging indexing must be blocked.");
const publicEnv = { ...validEnv, NEXT_PUBLIC_SITE_URL: "https://hsjahisar.org.in" };
check(!deploymentFindings(publicEnv, "public").some((finding) => finding.level === "error"), "A restricted public launch configuration should pass policy checks.");
check(deploymentFindings({ ...publicEnv, HSJA_DIRECT_UPI_ENABLED: "true" }, "public").some((finding) => finding.code === "HSJA_DIRECT_UPI_ENABLED_REVIEW"), "Public side effects must require separate approval.");
check(deploymentFindings({ ...publicEnv, NEXT_PUBLIC_API_TOKEN: "dummy" }, "public").some((finding) => finding.code === "PUBLIC_SECRET_NAME"), "Secret-like NEXT_PUBLIC variables must be rejected.");

console.log(`PASS: ${assertions} Phase 11 release QA assertions across ${routes.length} app routes.`);
console.log("PASS: route inventory, role boundaries, API perimeter, response hardening and deployment policy.");
console.log("LIMIT: source/contract QA only; no real database, provider, browser interaction or production mutation was performed.");

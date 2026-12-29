import { expect, test, type Page } from "@playwright/test";

function collectClientDiagnostics(page: Page) {
  const issues: string[] = [];
  page.on("pageerror", error => issues.push(`pageerror: ${error.message}`));
  page.on("console", message => {
    if (message.type() === "error") issues.push(`console: ${message.text()}`);
  });
  page.on("requestfailed", request => {
    if (request.url().includes("/_next/")) {
      issues.push(`requestfailed: ${request.url()} (${request.failure()?.errorText ?? "unknown"})`);
    }
  });
  return issues;
}

const portals = [
  { role: "ADMIN", label: "Admin", login: "/auth/admin", home: "/admin" },
  { role: "BRANCH_ADMIN", label: "Branch Admin", login: "/auth/branch", home: "/branch" },
  { role: "TEACHER", label: "Teacher", login: "/auth/teacher", home: "/teacher" },
  { role: "STAFF", label: "Staff", login: "/auth/staff", home: "/staff" },
  { role: "STUDENT", label: "Student", login: "/auth/student", home: "/student" },
] as const;

const viewports = [
  { name: "compact phone", width: 320, height: 568 },
  { name: "phone", width: 375, height: 812 },
  { name: "tablet portrait", width: 768, height: 1024 },
  { name: "tablet landscape", width: 1024, height: 768 },
  { name: "desktop", width: 1440, height: 900 },
] as const;

async function expectNoHorizontalOverflow(page: import("@playwright/test").Page, label: string) {
  const dimensions = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(
    dimensions.content,
    `${label}: document content (${dimensions.content}px) exceeds viewport (${dimensions.viewport}px)`,
  ).toBeLessThanOrEqual(dimensions.viewport + 1);
}

for (const portal of portals) {
  test(`${portal.label} login presents the correct role and accessible form controls`, async ({ page }) => {
    const clientIssues = collectClientDiagnostics(page);
    await page.goto(portal.login);

    await expect(page).toHaveURL(new RegExp(`${portal.login.replaceAll("/", "\\/")}(?:\\?|$)`));
    await expect(page.getByRole("heading", { name: `${portal.label} sign in` })).toBeVisible();

    const email = page.getByLabel("Email address");
    const password = page.getByLabel("Password", { exact: true });
    await expect(email).toBeVisible();
    await expect(email).toHaveAttribute("type", "email");
    await expect(email).toHaveAttribute("required", "");
    await expect(password).toBeVisible();
    await expect(password).toHaveAttribute("type", "password");
    await expect(password).toHaveAttribute("required", "");

    const selectedPortalLink = page.getByRole("link", { name: `${portal.label} login`, exact: true });
    await expect(selectedPortalLink).toHaveAttribute("href", portal.login);
    await expect(selectedPortalLink).toHaveAttribute("aria-current", "page");
    await expect(page.getByRole("link", { name: "Forgot password?" })).toHaveAttribute("href", "/auth/forgot-password");

    const showPassword = page.getByRole("button", { name: "Show password" });
    await showPassword.click();
    try {
      await expect(password).toHaveAttribute("type", "text");
    } catch (error) {
      const detail = error instanceof Error ? error.message : String(error);
      throw new Error(`${detail}\\nClient runtime diagnostics:\\n${clientIssues.length ? clientIssues.join("\\n") : "No page errors or failed Next.js requests were captured."}`);
    }
    await page.getByRole("button", { name: "Hide password" }).click();
    await expect(password).toHaveAttribute("type", "password");

    for (const viewport of viewports) {
      await page.setViewportSize({ width: viewport.width, height: viewport.height });
      await expectNoHorizontalOverflow(page, `${portal.label} login at ${viewport.name}`);
    }
  });
}

for (const portal of portals) {
  test(`unauthenticated ${portal.label} dashboard redirects to its own login`, async ({ page }) => {
    await page.goto(portal.home);
    await expect(page).toHaveURL(new RegExp(`${portal.login.replaceAll("/", "\\/")}(?:\\?|$)`));
    await expect(page.getByRole("heading", { name: `${portal.label} sign in` })).toBeVisible();
  });
}

test("unauthorized page offers a safe return and correct-portal route", async ({ page }) => {
  await page.goto("/unauthorized");
  await expect(page.getByRole("heading", { name: "Access Denied" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Go to Homepage" })).toHaveAttribute("href", "/");
  await expect(page.getByRole("link", { name: "Choose the correct login portal" })).toHaveAttribute("href", "/auth/sign-in");
});

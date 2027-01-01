import { expect, test, type Page } from "@playwright/test";

const viewports = [
  { name: "compact phone", width: 320, height: 568 },
  { name: "phone", width: 375, height: 812 },
  { name: "tablet", width: 768, height: 1024 },
  { name: "laptop", width: 1366, height: 768 },
  { name: "desktop", width: 1440, height: 900 },
] as const;

function collectIssues(page: Page) {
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

async function expectNoOverflow(page: Page, label: string) {
  const size = await page.evaluate(() => ({
    viewport: document.documentElement.clientWidth,
    content: document.documentElement.scrollWidth,
  }));
  expect(size.content, `${label}: horizontal overflow ${size.content}px > ${size.viewport}px`)
    .toBeLessThanOrEqual(size.viewport + 1);
}

test("recruitment application page renders and remains responsive", async ({ page }) => {
  const issues = collectIssues(page);
  await page.goto("/career/apply");
  await expect(page.getByRole("heading", { name: "Apply Online for HSJA Recruitment" })).toBeVisible();

  const applicationForm = page.locator('form').filter({ has: page.locator('[data-step="0"]') });
  const isOpen = await applicationForm.count() > 0;

  if (isOpen) {
    await expect(applicationForm).toBeVisible();
    await expect(applicationForm.locator('[data-step="0"]')).toBeVisible();
    const emailInput = applicationForm.locator('input[name="email"]');
    await expect(emailInput).toBeVisible();
    await expect(emailInput).toHaveAttribute("type", "email");
    await expect(emailInput).toHaveAttribute("required", "");
    await expect(applicationForm.locator('input[name="emailOtpId"]')).toHaveCount(0);
    await emailInput.fill("candidate@example.com");
    await applicationForm.getByRole("button", { name: "Save & Continue" }).click();
    await expect(applicationForm.locator('[data-step="1"]')).toBeVisible();
  } else {
    await expect(page.getByText("Online applications are not currently open.")).toBeVisible();
  }

  for (const viewport of viewports) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await expectNoOverflow(page, `Recruitment application at ${viewport.name}`);
  }

  expect(issues, issues.join("\\n")).toEqual([]);
});

test("application status page loads without client runtime errors", async ({ page }) => {
  const issues = collectIssues(page);
  await page.goto("/application-status");
  await expect(page.locator("body")).toBeVisible();
  await expect(page.locator("body")).not.toBeEmpty();
  expect(issues, issues.join("\\n")).toEqual([]);
});

test("admin applications route does not expose applicant records to an unauthenticated visitor", async ({ page }) => {
  await page.goto("/admin/applications");
  await expect(page).toHaveURL(/\/auth\/admin|\/auth\/sign-in|\/unauthorized/);
  await expect(page.getByText("Total applications")).toHaveCount(0);
});

test("recruitment page has no horizontal overflow at compact phone width", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 568 });
  await page.goto("/career/apply");
  await expect(page.getByRole("heading", { name: "Apply Online for HSJA Recruitment" })).toBeVisible();
  await expectNoOverflow(page, "Recruitment page at 320px");
});

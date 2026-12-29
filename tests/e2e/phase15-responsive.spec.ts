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

async function expectHeaderHydrated(page: Page, issues: string[]) {
  const trigger = page.locator('button[aria-controls="hsja-mobile-navigation"]');
  try {
    await expect(trigger).toHaveAttribute("data-hydrated", "true", { timeout: 10_000 });
  } catch (error) {
    const detail = error instanceof Error ? error.message : String(error);
    throw new Error(`${detail}\\nClient runtime diagnostics:\\n${issues.length ? issues.join("\\n") : "No page errors or failed Next.js requests were captured."}`);
  }
}

const viewportMatrix = [
  { name: "compact phone", width: 320, height: 568 },
  { name: "Android phone", width: 360, height: 800 },
  { name: "phone", width: 375, height: 812 },
  { name: "large phone", width: 430, height: 932 },
  { name: "tablet portrait", width: 768, height: 1024 },
  { name: "tablet landscape", width: 1024, height: 768 },
  { name: "small desktop", width: 1280, height: 800 },
  { name: "laptop", width: 1366, height: 768 },
  { name: "desktop", width: 1440, height: 900 },
  { name: "wide desktop", width: 1920, height: 1080 },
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

test("public homepage has no document-level overflow across the ten viewport presets", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body")).toBeVisible();

  for (const viewport of viewportMatrix) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await expectNoHorizontalOverflow(page, `Public homepage at ${viewport.name}`);
  }
});

test("portal sign-in form remains within compact phone and tablet widths", async ({ page }) => {
  await page.goto("/auth/sign-in");
  await expect(page.getByRole("heading", { name: "Sign in to your account" })).toBeVisible();

  for (const viewport of viewportMatrix.slice(0, 6)) {
    await page.setViewportSize({ width: viewport.width, height: viewport.height });
    await expectNoHorizontalOverflow(page, `Sign-in page at ${viewport.name}`);
  }

  await expect(page.getByRole("textbox", { name: "Email address" })).toBeVisible();
});

test("English mobile navigation closes on Escape and restores focus", async ({ page }) => {
  const clientIssues = collectClientDiagnostics(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");

  const trigger = page.locator('button[aria-controls="hsja-mobile-navigation"]');
  const navigation = page.getByRole("navigation", { name: "Mobile navigation" });
  await expect(trigger).toBeVisible();
  await expectHeaderHydrated(page, clientIssues);
  await trigger.click();
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await expect(navigation).toBeVisible();

  await page.keyboard.press("Escape");
  await expect(trigger).toHaveAttribute("aria-expanded", "false");
  await expect(navigation).toHaveCount(0);
  await expect(trigger).toBeFocused();
});

test("Hindi primary navigation stays on translated Hindi routes", async ({ page }) => {
  const clientIssues = collectClientDiagnostics(page);
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/hi");

  const trigger = page.locator('button[aria-controls="hsja-mobile-navigation"]');
  const navigation = page.getByRole("navigation", { name: "मोबाइल नेविगेशन" });
  await expect(trigger).toBeVisible();
  await expectHeaderHydrated(page, clientIssues);
  await trigger.click();
  await expect(navigation).toBeVisible();

  await expect(navigation.getByRole("link", { name: "संस्था का परिचय" })).toHaveAttribute("href", "/hi/about");
});

test("public skip link is the first keyboard stop and reaches main content", async ({ page }) => {
  await page.goto("/");
  const skipLink = page.locator('a[href="#hsja-main-content"]').first();

  await page.keyboard.press("Tab");
  await expect(skipLink).toBeFocused();
  await expect(skipLink).toBeVisible();

  await page.keyboard.press("Enter");
  await expect(page.locator("#hsja-main-content")).toBeFocused();
});

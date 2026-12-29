import { expect, test } from "@playwright/test";

test("public application shell loads", async ({ page }) => {
  await page.goto("/");
  await expect(page.locator("body")).toBeVisible();
  await expect(page.locator("body")).not.toBeEmpty();
});

test("public shell has no document-level horizontal overflow across responsive breakpoints", async ({ page }) => {
  for (const width of [320, 375, 430, 768, 1024, 1280, 1440, 1920]) {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const dimensions = await page.evaluate(() => ({
      viewport: document.documentElement.clientWidth,
      content: document.documentElement.scrollWidth,
    }));
    expect(
      dimensions.content,
      `Unexpected horizontal overflow at viewport width ${width}px`,
    ).toBeLessThanOrEqual(dimensions.viewport + 1);
  }
});

import { expect, test } from "@playwright/test";

for (const width of [360, 390, 768, 1280]) {
  test(`the landing page fits ${width}px, and /uae leads to it`, async ({ page }) => {
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/uae");
    await expect(page).toHaveURL(/\/$/);
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Sell across");
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  });
}

test("reduced motion: the flags stand still", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  expect(await page.locator(".n-band > div").evaluate((e) => getComputedStyle(e).animationName)).toBe("none");
});

import { expect, test } from "@playwright/test";

test("loads the homepage and intro page @smoke", async ({ page }, testInfo) => {
  const homepageResponse = await page.goto(".");
  expect(homepageResponse?.status()).toBeLessThan(400);
  await expect(page.getByRole("heading", { level: 1, name: /^MDTG$/ })).toBeVisible();
  await page.screenshot({ fullPage: true, path: testInfo.outputPath("homepage.png") });

  const introResponse = await page.goto("docs/intro");
  expect(introResponse?.status()).toBeLessThan(400);
  await expect(page.getByRole("heading", { level: 1, name: /^MDTG/ })).toBeVisible();
  await page.screenshot({ fullPage: true, path: testInfo.outputPath("intro.png") });
});

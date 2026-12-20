import { expect, test } from "@playwright/test";

test("loads the homepage and intro page @smoke", async ({ page }) => {
  const homepageResponse = await page.goto(".");
  expect(homepageResponse?.status()).toBeLessThan(400);
  await expect(page.getByRole("heading", { level: 1, name: /^MDTG$/ })).toBeVisible();

  const introResponse = await page.goto("docs/intro");
  expect(introResponse?.status()).toBeLessThan(400);
  await expect(page.getByRole("heading", { level: 1, name: /^MDTG/ })).toBeVisible();
});

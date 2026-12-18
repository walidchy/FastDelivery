import { expect, test } from "@playwright/test";

test.use({ viewport: { width: 360, height: 800 }, reducedMotion: "reduce" });

test("ENF-005 keyboard and compact screen", async ({page}) => {
  await page.goto("/status");
  await expect(page.getByText("Tous les services sont opérationnels")).toBeVisible();
  await page.keyboard.press("Tab");
  await expect(page.getByLabel("Switch to English")).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  expect(await page.evaluate(() => document.body.scrollWidth)).toBeLessThanOrEqual(360);
});

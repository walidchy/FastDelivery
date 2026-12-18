import { expect, test } from "@playwright/test";

test("TS-001 web to migrated storage and manual refresh", async ({ page }) => {
  await page.goto("/status");
  await expect(page.getByText("Opérationnel", {exact:true})).toHaveCount(3);
  const reply = page.waitForResponse("**/api/status");
  await page.getByRole("button", { name: "Actualiser" }).click();
  expect((await reply).status()).toBe(200);
  await page.getByLabel("Switch to English").click();
  await expect(page.getByRole("heading", { level:1 })).toHaveText("All systems operational");
  await page.getByLabel("Switch theme").click();
  await expect(page.locator(".shell")).toHaveAttribute("data-theme", "dark");
});

test("TA-001 given an unreachable API, retry restores verified checks", async ({ page }) => {
  await page.route("**/api/status", route => route.fulfill({status:502, json:{state:"offline"}}));
  await page.goto("/status");
  await expect(page.getByText("Service interrompu")).toBeVisible();
  await expect(page.getByText("Indisponible")).toBeVisible();
  await expect(page.getByText("Non vérifié")).toBeVisible();
  await page.unroute("**/api/status");
  await page.getByText("Réessayer").click();
  await expect(page.getByText("Opérationnel", {exact:true})).toHaveCount(3);
});

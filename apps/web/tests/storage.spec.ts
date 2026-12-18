import { expect, test } from "@playwright/test";

test("TA-001 a storage failure does not mark the responding API offline", async ({page}) => {
  await page.route("**/api/status", route => route.fulfill({ status:503, json:{state:"storage"} }));
  await page.goto("/status");
  await expect(page.getByText("Service interrompu")).toBeVisible();
  const rows = page.getByRole("listitem");
  await expect(rows.filter({hasText:"API FastDelivery"})).toContainText("Opérationnel");
  await expect(rows.filter({hasText:"Base de données"})).toContainText("Indisponible");
});

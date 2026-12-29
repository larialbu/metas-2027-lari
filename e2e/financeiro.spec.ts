import { expect, test } from "@playwright/test";

test.describe("Aba Financeiro", () => {
  test("E2E-06: navega para Financeiro, alterna para 2027, edita valor e persiste após reload", async ({
    page,
  }) => {
    await page.goto("/");

    const sidebar = page.getByRole("complementary", { name: "Navegação principal" });
    await sidebar.getByRole("link", { name: "Financeiro" }).click();

    await expect(page).toHaveURL(/\/financeiro$/);
    await expect(page.getByRole("heading", { level: 1, name: "Financeiro" })).toBeVisible();

    await page.getByRole("tab", { name: "2027" }).click();
    await expect(page.getByTestId("financeiro-2027-notice")).toBeVisible();

    await page.getByLabel("💵 Salário Jan").fill("8000");
    await expect(page.getByTestId("card-annual-receitas")).toContainText("8.000,00");

    await page.reload();
    await page.getByRole("tab", { name: "2027" }).click();
    await expect(page.getByTestId("card-annual-receitas")).toContainText("8.000,00");
  });
});

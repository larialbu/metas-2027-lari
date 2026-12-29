import { expect, test } from "@playwright/test";

test.describe("Navegação Metas 2027", () => {
  test("E2E-01: acesso à raiz abre tela de boas-vindas sem login", async ({ page }) => {
    await page.goto("/");

    await expect(
      page.getByRole("heading", {
        level: 1,
        name: "Bem-vinda, Lari! Como você está hoje?",
      })
    ).toBeVisible();

    await expect(page.getByTestId("daily-phrase")).toBeVisible();
    await expect(page.locator('input[type="password"]')).toHaveCount(0);
  });

  test("E2E-02: navegação entre abas ativas e histórico do navegador", async ({ page }) => {
    await page.goto("/");

    const sidebar = page.getByRole("complementary", { name: "Navegação principal" });

    await sidebar.getByRole("link", { name: "Conteúdo" }).click();
    await expect(page).toHaveURL(/\/areas\/criar-conteudo-grana$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Criar conteúdo" })
    ).toBeVisible();

    await sidebar.getByRole("link", { name: "Financeiro" }).click();
    await expect(page).toHaveURL(/\/financeiro$/);
    await expect(
      page.getByRole("heading", { level: 1, name: "Financeiro" })
    ).toBeVisible();

    await page.goBack();
    await expect(page).toHaveURL(/\/areas\/criar-conteudo-grana$/);
  });

  test("E2E-03: menu recolhível e ausência de overflow horizontal no mobile", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 375, height: 812 });
    await page.goto("/");

    const hasHorizontalOverflow = await page.evaluate(
      () => document.documentElement.scrollWidth > window.innerWidth
    );
    expect(hasHorizontalOverflow).toBe(false);

    const openMenuButton = page.getByRole("button", { name: "Abrir menu" });
    await expect(openMenuButton).toBeVisible();
    await expect(openMenuButton).toHaveAttribute("aria-expanded", "false");

    await openMenuButton.click();
    await expect(openMenuButton).toHaveAttribute("aria-expanded", "true");

    const sidebar = page.getByRole("complementary", { name: "Navegação principal" });
    const financeiroLink = sidebar.getByRole("link", { name: "Financeiro" });
    await expect(financeiroLink).toBeVisible();

    await financeiroLink.click();
    await expect(page).toHaveURL(/\/financeiro$/);
    await expect(openMenuButton).toHaveAttribute("aria-expanded", "false");
  });
});

import { expect, test } from "@playwright/test";

test.describe("Área GEG", () => {
  test("E2E-07: acessa GEG, marca onboarding e cria evento no Mini Notion", async ({
    page,
  }) => {
    await page.goto("/");

    const sidebar = page.getByRole("complementary", { name: "Navegação principal" });
    await sidebar.getByRole("link", { name: "GEG" }).click();

    await expect(page).toHaveURL(/\/areas\/geg$/);
    await expect(page.getByTestId("geg-checklist-progress")).toContainText("0 de 7 concluídos");

    await page
      .getByRole("checkbox", { name: /Ver e baixar certificado/i })
      .click();
    await expect(page.getByTestId("geg-checklist-progress")).toContainText("1 de 7 concluídos");

    await page.getByRole("tab", { name: /Eventos \(Mini Notion\)/i }).click();
    await page.getByRole("button", { name: "Novo evento" }).click();
    await page.getByLabel("Título do evento").fill("Meetup GEG 2027");

    await page.reload();
    await expect(page.getByTestId("geg-checklist-progress")).toContainText("1 de 7 concluídos");

    await page.getByRole("tab", { name: /Eventos \(Mini Notion\)/i }).click();
    await expect(page.getByLabel("Título do evento")).toHaveValue("Meetup GEG 2027");
  });
});

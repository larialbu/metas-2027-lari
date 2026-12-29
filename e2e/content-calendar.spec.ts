import { expect, test } from "@playwright/test";

test.describe("Calendário de Conteúdo", () => {
  test("E2E-04: acessa Conteúdo, cria conteúdos no dia e mantém após reload", async ({
    page,
  }) => {
    await page.goto("/areas/criar-conteudo-grana");

    await expect(
      page.getByRole("heading", { level: 1, name: "Criar conteúdo" })
    ).toBeVisible();

    await page.getByRole("button", { name: "Adicionar hoje" }).click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();

    await dialog.getByLabel("Título / Tema *").fill("Vídeo de planejamento 2027");
    await dialog.getByLabel("Descrição").fill("Explicar metas e rotina");
    await dialog
      .getByLabel("Textos de apoio (roteiro, legenda, links, hashtags)")
      .fill("Hook inicial + CTA nos comentários");
    await dialog.getByText("Instagram (Reels / Carrossel / Stories)").click();
    await dialog.getByLabel("Status").selectOption("em_andamento");
    await dialog.getByRole("button", { name: "Adicionar conteúdo" }).click();

    await expect(dialog.getByText("Vídeo de planejamento 2027")).toBeVisible();
    await expect(dialog.getByText("Em andamento")).toBeVisible();

    await dialog.getByRole("button", { name: "Fechar modal" }).click();
    await expect(dialog).toBeHidden();

    await page.reload();

    await expect(page.getByText("Vídeo de planejamento 2027")).toBeVisible();
  });

  test("E2E-05: cadastra conteúdo com valor, encerra o mês, valida somente leitura e reabre", async ({
    page,
  }) => {
    await page.goto("/areas/criar-conteudo-grana");

    await page.getByRole("button", { name: "Adicionar hoje" }).click();
    const dayDialog = page.getByRole("dialog");

    await dayDialog.getByLabel("Título / Tema *").fill("Publi fechada");
    await dayDialog.getByLabel("Valor (R$)").fill("850");
    await dayDialog.getByLabel("Status").selectOption("postado");
    await dayDialog.getByRole("button", { name: "Adicionar conteúdo" }).click();

    await expect(dayDialog.getByText("R$ 850,00")).toBeVisible();
    await dayDialog.getByRole("button", { name: "Fechar modal" }).click();

    await page.getByRole("button", { name: "Encerrar o mês" }).click();
    const closeDialog = page.getByRole("dialog");
    await expect(closeDialog).toBeVisible();

    await closeDialog.getByLabel("Anotações de fechamento (opcional)").fill("Meta batida");
    await closeDialog.getByRole("button", { name: "Confirmar encerramento" }).click();

    await expect(page.getByTestId("month-closed-banner")).toBeVisible();

    await page.reload();
    await expect(page.getByTestId("month-closed-banner")).toBeVisible();

    await page.getByRole("button", { name: "Reabrir mês" }).click();
    await expect(page.getByRole("button", { name: "Encerrar o mês" })).toBeVisible();
  });
});

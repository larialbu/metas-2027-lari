import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getAreaBySlug } from "@/config/areas";
import { formatIsoDate } from "@/lib/calendar-utils";
import {
  INGLES_RECURRING_SEEDED_KEY,
  loadContentItems,
} from "@/lib/content-calendar-storage";
import { ContentAreaWorkspace } from "./ContentAreaWorkspace";
import { ContentCalendarView } from "./ContentCalendarView";

describe("ContentCalendarView & ContentAreaWorkspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem(INGLES_RECURRING_SEEDED_KEY, "1");
  });

  it("TI-01: ContentAreaWorkspace renderiza cabeçalho da área e calendário", () => {
    const area = getAreaBySlug("criar-conteudo-grana");
    expect(area).toBeDefined();

    render(<ContentAreaWorkspace area={area!} />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Criar conteúdo" })
    ).toBeVisible();
    expect(screen.getByText("Calendário de conteúdo")).toBeVisible();
    expect(screen.getByRole("button", { name: "Hoje" })).toBeVisible();
  });

  it("TI-02 e TI-03: cria múltiplos conteúdos no mesmo dia, edita status e exclui", () => {
    render(<ContentCalendarView />);

    const todayIso = formatIsoDate(new Date());
    fireEvent.click(screen.getByTestId(`calendar-day-${todayIso}`));

    expect(screen.getByRole("dialog")).toBeVisible();

    fireEvent.change(screen.getByLabelText("Título / Tema *"), {
      target: { value: "Reels de abertura" },
    });
    fireEvent.change(screen.getByLabelText("Descrição"), {
      target: { value: "Apresentação das metas" },
    });
    fireEvent.change(
      screen.getByLabelText("Textos de apoio (roteiro, legenda, links, hashtags)"),
      { target: { value: "Roteiro curto em 3 blocos" } }
    );
    fireEvent.click(screen.getByText("Instagram (Reels / Carrossel / Stories)"));
    fireEvent.click(screen.getByRole("button", { name: "Adicionar conteúdo" }));

    expect(
      screen.getByRole("heading", { level: 3, name: "Reels de abertura" })
    ).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Novo conteúdo" }));
    fireEvent.change(screen.getByLabelText("Título / Tema *"), {
      target: { value: "Thread no LinkedIn" },
    });
    fireEvent.click(screen.getByText("LinkedIn / Threads / X"));
    fireEvent.click(screen.getByRole("button", { name: "Adicionar conteúdo" }));

    expect(loadContentItems()).toHaveLength(2);
    expect(screen.getByText("2 conteúdos planejados para este dia")).toBeVisible();

    fireEvent.click(screen.getByRole("button", { name: "Editar Reels de abertura" }));
    fireEvent.change(screen.getByLabelText("Status"), {
      target: { value: "postado" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar alterações" }));

    expect(screen.getAllByText("Postado").length).toBeGreaterThanOrEqual(1);
    expect(loadContentItems().find((i) => i.title === "Reels de abertura")?.status).toBe(
      "postado"
    );

    fireEvent.click(screen.getByRole("button", { name: "Excluir Thread no LinkedIn" }));
    expect(loadContentItems()).toHaveLength(1);
  });

  it("TI-04: encerra mês movendo pendentes, ativa modo somente leitura e reabre", () => {
    render(<ContentCalendarView />);

    const todayIso = formatIsoDate(new Date());
    fireEvent.click(screen.getByTestId(`calendar-day-${todayIso}`));

    fireEvent.change(screen.getByLabelText("Título / Tema *"), {
      target: { value: "Publi do mês" },
    });
    fireEvent.change(screen.getByLabelText("Valor (R$)"), {
      target: { value: "900" },
    });
    fireEvent.change(screen.getByLabelText("Status"), {
      target: { value: "postado" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar conteúdo" }));

    fireEvent.click(screen.getByRole("button", { name: "Novo conteúdo" }));
    fireEvent.change(screen.getByLabelText("Título / Tema *"), {
      target: { value: "Ideia pendente" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar conteúdo" }));
    fireEvent.click(screen.getByRole("button", { name: "Fechar modal" }));

    fireEvent.click(screen.getByRole("button", { name: "Encerrar o mês" }));
    expect(screen.getByRole("dialog")).toBeVisible();

    fireEvent.change(screen.getByLabelText("Anotações de fechamento (opcional)"), {
      target: { value: "Fechei bem o mês" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar encerramento" }));

    expect(screen.getByTestId("month-closed-banner")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Encerrar o mês" })).toBeNull();
    expect(loadContentItems().find((i) => i.title === "Ideia pendente")?.date).not.toBe(
      todayIso
    );

    fireEvent.click(screen.getByTestId(`calendar-day-${todayIso}`));
    expect(screen.getByText("Mês encerrado — visualização somente leitura.")).toBeVisible();
    expect(screen.queryByRole("button", { name: "Novo conteúdo" })).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Fechar modal" }));

    fireEvent.click(screen.getByRole("button", { name: "Reabrir mês" }));
    expect(screen.getByRole("button", { name: "Encerrar o mês" })).toBeVisible();
  });

  it("permite mover um item para outro dia diretamente pelo modal", () => {
    render(<ContentCalendarView />);

    const todayIso = formatIsoDate(new Date());
    fireEvent.click(screen.getByTestId(`calendar-day-${todayIso}`));
    fireEvent.change(screen.getByLabelText("Título / Tema *"), {
      target: { value: "Gravar aula" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar conteúdo" }));

    fireEvent.click(screen.getByRole("button", { name: "Mover Gravar aula para outro dia" }));
    fireEvent.change(screen.getByLabelText("Mover para:"), {
      target: { value: "2027-01-20" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Confirmar troca" }));

    expect(loadContentItems().find((i) => i.title === "Gravar aula")?.date).toBe(
      "2027-01-20"
    );
  });
});

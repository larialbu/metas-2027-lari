import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getAreaBySlug } from "@/config/areas";
import { AutomacaoDmWorkspace } from "./AutomacaoDmWorkspace";

describe("AutomacaoDmWorkspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("TI-02: cria nova automação, alterna status e simula disparo na Caixa de entrada", () => {
    const area = getAreaBySlug("automacao-dm")!;
    render(<AutomacaoDmWorkspace area={area} />);

    expect(screen.getByRole("heading", { level: 1, name: "Automação DM" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /Nova automação/i }));
    fireEvent.change(screen.getByLabelText("Nome da automação"), {
      target: { value: "DM Curso Next" },
    });
    fireEvent.change(screen.getByLabelText(/Palavras-chave/i), {
      target: { value: "nextjs" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar automação" }));

    expect(screen.getByText("DM Curso Next")).toBeVisible();

    const toggleBtn = screen.getByRole("button", { name: "Pausar DM Curso Next" });
    fireEvent.click(toggleBtn);
    expect(screen.getByRole("button", { name: "Ativar DM Curso Next" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("tab", { name: /Conexão & Webhook/i }));
    fireEvent.change(screen.getByLabelText("Comentário simulado"), {
      target: { value: "quero o link!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Simular disparo de DM/i }));

    expect(screen.getByText(/DM enviada para @visitante/i)).toBeVisible();
  });
});

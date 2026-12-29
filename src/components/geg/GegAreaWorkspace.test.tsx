import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getAreaBySlug } from "@/config/areas";
import { loadGegChecklist, loadGegEvents } from "@/lib/geg-storage";
import { GegAreaWorkspace } from "./GegAreaWorkspace";

describe("GegAreaWorkspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("TI-07: alterna entre Checklist e Eventos, marca passo oficial e cria evento", () => {
    const area = getAreaBySlug("geg")!;
    render(<GegAreaWorkspace area={area} />);

    expect(screen.getByTestId("geg-checklist-progress")).toHaveTextContent(
      "0 de 7 concluídos"
    );

    const firstCheckbox = screen.getByRole("checkbox", {
      name: /Ver e baixar certificado/i,
    });
    fireEvent.click(firstCheckbox);

    expect(screen.getByTestId("geg-checklist-progress")).toHaveTextContent(
      "1 de 7 concluídos"
    );
    expect(loadGegChecklist()[0].completed).toBe(true);

    fireEvent.click(screen.getByRole("tab", { name: /Eventos \(Mini Notion\)/i }));
    fireEvent.click(screen.getByRole("button", { name: "Novo evento" }));

    fireEvent.change(screen.getByLabelText("Título do evento"), {
      target: { value: "Workshop IA na Escola" },
    });
    fireEvent.change(screen.getByLabelText("Nova tarefa do evento"), {
      target: { value: "Enviar convite" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar" }));

    expect(loadGegEvents()).toHaveLength(1);
    expect(loadGegEvents()[0].title).toBe("Workshop IA na Escola");
    expect(loadGegEvents()[0].subtasks[0].text).toBe("Enviar convite");
  });
});

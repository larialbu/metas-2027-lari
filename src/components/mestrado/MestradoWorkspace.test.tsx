import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getAreaBySlug } from "@/config/areas";
import { loadMestradoState } from "@/lib/mestrado-storage";
import { MestradoWorkspace } from "./MestradoWorkspace";

describe("MestradoWorkspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("exibe título da dissertação, alterna abas e persiste anotações/checklist", () => {
    const area = getAreaBySlug("mestrado")!;
    render(<MestradoWorkspace area={area} />);

    expect(
      screen.getByText(/Promovendo Engajamento em Observatórios de Projetos/i)
    ).toBeVisible();
    expect(screen.getByRole("link", { name: "Abrir no Docs" })).toHaveAttribute(
      "href",
      "https://docs.google.com/document/d/15rAL3zSRvkj7ZQIbJr5dWEr9G6Oo7X5N/edit"
    );

    fireEvent.click(screen.getByRole("tab", { name: /Anotações & Entregas/i }));
    fireEvent.change(screen.getByLabelText("Anotações gerais da dissertação"), {
      target: { value: "Revisar capítulo 3" },
    });

    const firstTask = screen.getByRole("checkbox", {
      name: /Revisar capítulos pendentes/i,
    });
    fireEvent.click(firstTask);

    expect(loadMestradoState().notes).toBe("Revisar capítulo 3");
    expect(loadMestradoState().tasks[0].done).toBe(true);
  });
});

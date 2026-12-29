import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { ContentItemForm } from "./ContentItemForm";

describe("ContentItemForm", () => {
  it("TU-05: valida título obrigatório antes de salvar", () => {
    const onSave = vi.fn();
    const onCancel = vi.fn();

    render(
      <ContentItemForm
        initialDate="2027-01-15"
        onSave={onSave}
        onCancel={onCancel}
      />
    );

    fireEvent.click(screen.getByRole("button", { name: "Adicionar conteúdo" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "Informe um título ou tema para o conteúdo."
    );
    expect(onSave).not.toHaveBeenCalled();

    fireEvent.change(screen.getByLabelText("Título / Tema *"), {
      target: { value: "  Carrossel 2027  " },
    });
    fireEvent.click(screen.getByText("TikTok"));
    fireEvent.change(screen.getByLabelText("Status"), {
      target: { value: "em_andamento" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar conteúdo" }));

    expect(onSave).toHaveBeenCalledWith(
      {
        type: "conteudo",
        time: "",
        title: "Carrossel 2027",
        date: "2027-01-15",
        status: "em_andamento",
        value: null,
        platforms: ["TikTok"],
        description: "",
        supportingText: "",
      },
      undefined
    );
  });

  it("TU-09: aceita valor opcional em R$", () => {
    const onSave = vi.fn();
    render(
      <ContentItemForm
        initialDate="2027-01-15"
        onSave={onSave}
        onCancel={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText("Título / Tema *"), {
      target: { value: "Publi marca X" },
    });
    fireEvent.change(screen.getByLabelText("Valor (R$)"), {
      target: { value: "750.5" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar conteúdo" }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        title: "Publi marca X",
        value: 750.5,
      }),
      undefined
    );
  });

  it("TU-18: permite escolher tipo Rotina / Saúde e horário sem exigir plataformas", () => {
    const onSave = vi.fn();
    render(
      <ContentItemForm
        initialDate="2027-01-15"
        onSave={onSave}
        onCancel={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText("Tipo"), { target: { value: "rotina" } });
    expect(screen.queryByText("Onde vai ser postado")).toBeNull();

    fireEvent.change(screen.getByLabelText("Horário (opcional)"), {
      target: { value: "07:30" },
    });
    fireEvent.change(screen.getByLabelText("Título / Tema *"), {
      target: { value: "Aula de natação" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar conteúdo" }));

    expect(onSave).toHaveBeenCalledWith(
      expect.objectContaining({
        type: "rotina",
        time: "07:30",
        title: "Aula de natação",
        platforms: [],
      }),
      undefined
    );
  });
});

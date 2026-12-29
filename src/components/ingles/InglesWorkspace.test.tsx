import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getAreaBySlug } from "@/config/areas";
import { loadInglesState, parseInglesDocText, saveInglesState } from "@/lib/ingles-storage";
import { InglesWorkspace } from "./InglesWorkspace";

describe("InglesWorkspace & parseInglesDocText", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("faz parse do texto do Google Docs em módulos mensais e tópicos", () => {
    const sample = [
      "📌 Trilha de Estudos de Inglês Autodidata",
      "🗓️ Mês 1: Fundamentos Básicos",
      "Foco: Construir a base",
      "* Alfabeto e Pronúncia",
      "* Verbo To Be",
      "🎯 Prática Mês 1: Escreva um parágrafo",
    ].join("\n");

    const parsed = parseInglesDocText(sample);
    expect(parsed.months).toHaveLength(1);
    expect(parsed.months[0].title).toBe("Mês 1: Fundamentos Básicos");
    expect(parsed.months[0].topics).toEqual(["Alfabeto e Pronúncia", "Verbo To Be"]);
  });

  it("marca tópicos como concluídos e salva anotações no caderno", () => {
    saveInglesState({
      completedTopics: {},
      notes: "",
      vocabularyNotes: "",
      courseAccessNotes: "",
      courseLogin: "",
      coursePassword: "",
      docSnapshot: {
        title: "Trilha de Estudos de Inglês Autodidata",
        months: [
          {
            id: "ingles-m-1",
            title: "Mês 1: Fundamentos",
            focus: "Base",
            topics: ["Alfabeto e Pronúncia"],
            practice: "Gravar áudio",
          },
        ],
        rawContent: "...",
        syncedAt: "2026-12-28T00:00:00.000Z",
      },
    });

    const area = getAreaBySlug("ingles")!;
    render(<InglesWorkspace area={area} />);

    const checkbox = screen.getByRole("checkbox", { name: /Alfabeto e Pronúncia/i });
    fireEvent.click(checkbox);
    expect(loadInglesState().completedTopics["ingles-m-1-0"]).toBe(true);

    fireEvent.click(screen.getByRole("tab", { name: "Start Idiomas" }));
    expect(screen.getByRole("link", { name: "Acessar plataforma" })).toHaveAttribute(
      "href",
      "https://ead.fenglish.com.br/"
    );
    expect(screen.getByText("454awaeu")).toBeVisible();
    fireEvent.change(screen.getByLabelText("Login"), {
      target: { value: "meu.login" },
    });
    expect(loadInglesState().courseLogin).toBe("meu.login");
    fireEvent.change(screen.getByLabelText(/Meus dados de acesso/i), {
      target: { value: "Aula terça e quinta 19h" },
    });
    expect(loadInglesState().courseAccessNotes).toBe("Aula terça e quinta 19h");

    fireEvent.click(screen.getByRole("tab", { name: /Caderno & Vocabulário/i }));
    fireEvent.change(screen.getByLabelText(/Caderno de frases/i), {
      target: { value: "I am studying English." },
    });
    expect(loadInglesState().notes).toBe("I am studying English.");
  });
});

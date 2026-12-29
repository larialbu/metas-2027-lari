import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getAreaBySlug } from "@/config/areas";
import { loadBbtsProjects, loadStudyProjects } from "@/lib/bbts-estudos-storage";
import { BbtsWorkspace } from "./BbtsWorkspace";
import { EstudosWorkspace } from "../estudos/EstudosWorkspace";

describe("BbtsWorkspace & EstudosWorkspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("TI-08: BbtsWorkspace alterna entre IA Hub e SIGOV, cria projeto e salva notas", () => {
    const bbtsArea = getAreaBySlug("bbts")!;
    render(<BbtsWorkspace area={bbtsArea} />);

    expect(screen.getByRole("tab", { name: "IA Hub" })).toHaveAttribute("aria-selected", "true");
    fireEvent.change(screen.getByLabelText("Anotações — IA Hub"), {
      target: { value: "Definir roadmap IA Hub" },
    });

    fireEvent.click(screen.getByRole("tab", { name: "SIGOV" }));
    expect(screen.getByLabelText("Anotações — SIGOV")).toHaveValue("");
    fireEvent.change(screen.getByLabelText("Anotações — SIGOV"), {
      target: { value: "Revisar entregas SIGOV" },
    });

    expect(loadBbtsProjects().find((p) => p.name === "IA Hub")?.notes).toBe(
      "Definir roadmap IA Hub"
    );
    expect(loadBbtsProjects().find((p) => p.name === "SIGOV")?.notes).toBe(
      "Revisar entregas SIGOV"
    );
  });

  it("TI-09: EstudosWorkspace alterna entre Estudos IA, Full Stack (com check) e Projetos", () => {
    const estudosArea = getAreaBySlug("pos-ia-projetos")!;
    render(<EstudosWorkspace area={estudosArea} />);

    expect(screen.getByRole("link", { name: /laricode\.com/i })).toHaveAttribute(
      "href",
      "https://www.laricode.com/"
    );
    expect(
      screen.getByText("LLMs, Harness, Context Engineering & Spec-Driven Development")
    ).toBeVisible();

    const firstTopic = screen.getByRole("checkbox", {
      name: /Harness e Context Engineering/i,
    });
    expect(firstTopic).toHaveAttribute("aria-checked", "false");
    fireEvent.click(firstTopic);
    expect(firstTopic).toHaveAttribute("aria-checked", "true");

    fireEvent.click(screen.getByRole("tab", { name: "Estudos Full Stack" }));
    expect(screen.getByText("Micro Frontends, React, Next.js & Performance")).toBeVisible();
    expect(screen.getAllByRole("checkbox").length).toBeGreaterThan(0);

    fireEvent.click(screen.getByRole("tab", { name: /Projetos/i }));
    fireEvent.change(screen.getByLabelText("Nome do projeto de estudo"), {
      target: { value: "Agente de Resumo" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar projeto" }));

    expect(loadStudyProjects().some((p) => p.title === "Agente de Resumo")).toBe(true);
  });
});

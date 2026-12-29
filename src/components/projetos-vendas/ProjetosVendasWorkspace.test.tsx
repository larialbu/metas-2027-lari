import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getAreaBySlug } from "@/config/areas";
import { loadFinanceiroYear } from "@/lib/financeiro-storage";
import { loadWorkSales } from "@/lib/projetos-vendas-storage";
import { ProjetosVendasWorkspace } from "./ProjetosVendasWorkspace";

describe("ProjetosVendasWorkspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("adiciona projeto/venda concluído e soma automaticamente no Financeiro 2027", () => {
    const area = getAreaBySlug("projeto-prefeitura")!;
    render(<ProjetosVendasWorkspace area={area} />);

    fireEvent.change(screen.getByLabelText("Nome do projeto ou venda"), {
      target: { value: "Sistema Prefeitura" },
    });
    fireEvent.change(screen.getByLabelText("Valor do projeto ou venda"), {
      target: { value: "3500" },
    });
    fireEvent.change(screen.getByLabelText("Data do projeto ou venda"), {
      target: { value: "2027-02-15" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar" }));

    expect(screen.getByText("Sistema Prefeitura")).toBeVisible();
    expect(loadWorkSales()).toHaveLength(1);

    const fin2027 = loadFinanceiroYear(2027);
    const externos = fin2027.rows.find((r) => r.label.toLowerCase().includes("externos"));
    expect(externos?.months[1]).toBe(3500);
  });
});

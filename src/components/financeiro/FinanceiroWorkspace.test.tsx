import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getAllAreas } from "@/config/areas";
import { Sidebar } from "../Sidebar";
import { FinanceiroWorkspace } from "./FinanceiroWorkspace";

describe("FinanceiroWorkspace & Sidebar", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("TI-06: Sidebar exibe link Financeiro separado das 10 áreas", () => {
    render(
      <Sidebar areas={getAllAreas()} isOpenMobile={false} onCloseMobile={() => {}} />
    );

    const link = screen.getByRole("link", { name: "Financeiro" });
    expect(link).toHaveAttribute("href", "/financeiro");
  });

  it("TI-05: FinanceiroWorkspace edita célula, adiciona linha e recalcula balanço", () => {
    render(<FinanceiroWorkspace />);

    fireEvent.click(screen.getByRole("tab", { name: "2027" }));
    expect(screen.getByTestId("financeiro-2027-notice")).toBeVisible();

    fireEvent.change(screen.getByLabelText("💵 Salário Jan"), {
      target: { value: "6000" },
    });
    fireEvent.change(screen.getByLabelText("🏠 Aluguel Jan"), {
      target: { value: "1200" },
    });

    expect(screen.getByTestId("card-annual-receitas")).toHaveTextContent("6.000,00");
    expect(screen.getByTestId("card-annual-despesas")).toHaveTextContent("1.200,00");
    expect(screen.getByTestId("card-annual-sobra")).toHaveTextContent("4.800,00");

    const addButtons = screen.getAllByRole("button", { name: "Adicionar linha" });
    fireEvent.click(addButtons[0]);
    fireEvent.change(screen.getByLabelText("Nova categoria em Receitas"), {
      target: { value: "Freela Extra" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar linha" }));

    expect(screen.getByText("Freela Extra")).toBeVisible();
  });
});

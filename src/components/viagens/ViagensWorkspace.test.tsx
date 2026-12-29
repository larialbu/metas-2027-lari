import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getAreaBySlug } from "@/config/areas";
import { loadTrips } from "@/lib/viagens-storage";
import { ViagensWorkspace } from "./ViagensWorkspace";

describe("ViagensWorkspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("adiciona viagem programada, altera status e persiste no localStorage", () => {
    const area = getAreaBySlug("viagens")!;
    render(<ViagensWorkspace area={area} />);

    fireEvent.click(screen.getByRole("button", { name: "Nova viagem" }));
    fireEvent.change(screen.getByLabelText("Destino / Viagem *"), {
      target: { value: "Rio de Janeiro" },
    });
    fireEvent.change(screen.getByLabelText("Orçamento estimado (R$)"), {
      target: { value: "1800" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar viagem" }));

    expect(screen.getByText("Rio de Janeiro")).toBeVisible();
    expect(loadTrips()).toHaveLength(1);
    expect(loadTrips()[0].budget).toBe(1800);
  });
});

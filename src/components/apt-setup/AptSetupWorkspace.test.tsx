import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getAreaBySlug } from "@/config/areas";
import { loadWishlistItems } from "@/lib/apt-setup-storage";
import { AptSetupWorkspace } from "./AptSetupWorkspace";

describe("AptSetupWorkspace", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("alterna entre abas Apartamento e Setup, adiciona itens e marca comprado", () => {
    const area = getAreaBySlug("apt-setup")!;
    render(<AptSetupWorkspace area={area} />);

    fireEvent.change(screen.getByLabelText("Nome do item para comprar"), {
      target: { value: "Cafeteira" },
    });
    fireEvent.change(screen.getByLabelText("Valor estimado do item"), {
      target: { value: "350" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar" }));

    expect(screen.getByText("Cafeteira")).toBeVisible();

    fireEvent.click(screen.getByRole("tab", { name: "Setup" }));
    expect(screen.queryByText("Cafeteira")).toBeNull();

    fireEvent.change(screen.getByLabelText("Nome do item para comprar"), {
      target: { value: "Teclado Mecânico" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar" }));

    expect(loadWishlistItems()).toHaveLength(2);

    const checkbox = screen.getByRole("checkbox", {
      name: /Marcar Teclado Mecânico como comprado/i,
    });
    fireEvent.click(checkbox);
    expect(checkbox).toHaveAttribute("aria-checked", "true");
  });
});

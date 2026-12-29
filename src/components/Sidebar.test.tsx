import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { getAllAreas, getNavigationSubgroups } from "@/config/areas";
import { Sidebar } from "./Sidebar";

let mockPathname = "/";

vi.mock("next/navigation", () => ({
  usePathname: () => mockPathname,
}));

describe("Sidebar", () => {
  it("TI-01: exibe abas ativas (Visão Geral, Conteúdo, Financeiro) e desativa as não iniciadas", () => {
    mockPathname = "/areas/criar-conteudo-grana";
    const onCloseMobile = vi.fn();
    const areas = getAllAreas();

    render(
      <Sidebar areas={areas} isOpenMobile={true} onCloseMobile={onCloseMobile} />
    );

    const overviewLink = screen.getByRole("link", { name: /Visão Geral 2027/i });
    expect(overviewLink).toHaveAttribute("href", "/");
    expect(overviewLink).not.toHaveAttribute("aria-current", "page");

    const conteudoLink = screen.getByRole("link", { name: "Conteúdo" });
    expect(conteudoLink).toHaveAttribute("href", "/areas/criar-conteudo-grana");
    expect(conteudoLink).toHaveAttribute("aria-current", "page");

    const financeiroLink = screen.getByRole("link", { name: "Financeiro" });
    expect(financeiroLink).toHaveAttribute("href", "/financeiro");

    const disabledItems = getNavigationSubgroups()
      .flatMap((g) => g.items)
      .filter((item) => !item.enabled);

    for (const item of disabledItems) {
      expect(screen.queryByRole("link", { name: item.shortLabel })).toBeNull();
      expect(screen.getByText(item.shortLabel).closest("[aria-disabled='true']")).not.toBeNull();
    }

    fireEvent.click(conteudoLink);
    expect(onCloseMobile).toHaveBeenCalledTimes(1);
  });
});

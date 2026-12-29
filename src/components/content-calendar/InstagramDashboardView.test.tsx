import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { loadInstagramState } from "@/lib/instagram-storage";
import { InstagramDashboardView } from "./InstagramDashboardView";

describe("InstagramDashboardView", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("exibe guia de configuração salvo, registra post e calcula engajamento", () => {
    render(<InstagramDashboardView />);

    expect(screen.getByTestId("ig-setup-guide")).toBeVisible();
    expect(screen.getByRole("link", { name: "Abrir @lari.devcode" })).toHaveAttribute(
      "href",
      "https://www.instagram.com/lari.devcode/"
    );

    fireEvent.change(screen.getByLabelText("Seguidores"), { target: { value: "5200" } });
    fireEvent.change(screen.getByLabelText("Tema do post do Instagram"), {
      target: { value: "Reels IA no trabalho" },
    });
    fireEvent.change(screen.getByLabelText("Alcance do post"), { target: { value: "1000" } });
    fireEvent.change(screen.getByLabelText("Curtidas do post"), { target: { value: "80" } });
    fireEvent.change(screen.getByLabelText("Salvamentos do post"), { target: { value: "20" } });
    fireEvent.click(screen.getByRole("button", { name: "Adicionar" }));

    expect(screen.getByTestId("ig-avg-eng")).toHaveTextContent("10%");
    expect(loadInstagramState().followers).toBe(5200);
    expect(loadInstagramState().posts).toHaveLength(1);
  });
});

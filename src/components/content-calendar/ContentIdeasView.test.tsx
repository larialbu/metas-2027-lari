import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { getEmbedPreviewUrl, loadContentIdeas } from "@/lib/content-ideas-storage";
import { ContentIdeasView } from "./ContentIdeasView";

describe("ContentIdeasView", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("gera URLs de prévia para Instagram e TikTok", () => {
    expect(getEmbedPreviewUrl("https://www.instagram.com/reels/DdaMJtahEDP/")).toBe(
      "https://www.instagram.com/reel/DdaMJtahEDP/embed/"
    );
    expect(getEmbedPreviewUrl("https://www.instagram.com/p/DhYuyz9GEcd/")).toBe(
      "https://www.instagram.com/p/DhYuyz9GEcd/embed/"
    );
    expect(
      getEmbedPreviewUrl("https://www.tiktok.com/@netoodev/video/7702546576031436053")
    ).toBe("https://www.tiktok.com/embed/v2/7702546576031436053");
  });

  it("inicia em grade com prévias, alterna para lista, filtra e adiciona ideia", () => {
    render(<ContentIdeasView />);

    const container = screen.getByTestId("ideas-container");
    expect(container.className).toContain("grid");
    expect(screen.getByRole("button", { name: "Ver em grade" })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    expect(screen.getByTitle("Prévia de Chamaram meu Mac de note")).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: "Ver em lista" }));
    expect(container.className).toContain("space-y-3");

    expect(screen.getByRole("button", { name: "Todas (33)" })).toBeVisible();
    fireEvent.click(screen.getByRole("button", { name: "Posts (9)" }));
    expect(screen.queryByText("Chamaram meu Mac de note")).toBeNull();
    expect(screen.getByText("Minha vida na mesma tela")).toBeVisible();

    fireEvent.change(screen.getByLabelText("Título da nova ideia"), {
      target: { value: "Reels bastidores 2027" },
    });
    fireEvent.click(screen.getByRole("button", { name: "Salvar ideia" }));

    expect(loadContentIdeas()).toHaveLength(34);
  });
});

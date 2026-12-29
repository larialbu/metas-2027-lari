import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { getAreaBySlug } from "@/config/areas";
import { AreaPlaceholderView } from "./AreaPlaceholderView";

describe("AreaPlaceholderView", () => {
  it("TU-03: exibe título, resumo e bloco placeholder da área", () => {
    const area = getAreaBySlug("mestrado");
    expect(area).toBeDefined();

    render(<AreaPlaceholderView area={area!} />);

    expect(screen.getByRole("heading", { level: 1, name: area!.title })).toBeInTheDocument();
    expect(screen.getByText(area!.summary)).toBeInTheDocument();
    expect(screen.getByTestId("area-placeholder-box")).toBeVisible();
    expect(screen.getByText(area!.placeholderHint)).toBeInTheDocument();
  });
});

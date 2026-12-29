import { render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { formatIsoDate } from "@/lib/calendar-utils";
import {
  INGLES_RECURRING_SEEDED_KEY,
  upsertContentItem,
} from "@/lib/content-calendar-storage";
import { OverviewGrid } from "./OverviewGrid";

describe("OverviewGrid", () => {
  beforeEach(() => {
    window.localStorage.clear();
    window.localStorage.setItem(INGLES_RECURRING_SEEDED_KEY, "1");
  });

  it("TI-10: exibe boas-vindas no topo e lista compromissos da semana abaixo", () => {
    const todayIso = formatIsoDate(new Date());
    upsertContentItem([], {
      type: "rotina",
      time: "07:00",
      date: todayIso,
      title: "Aula de natação",
      description: "",
      supportingText: "",
      platforms: [],
      status: "pendente",
    });

    render(<OverviewGrid />);

    expect(
      screen.getByRole("heading", {
        level: 1,
        name: "Bem-vinda, Lari! Como você está hoje?",
      })
    ).toBeInTheDocument();

    expect(screen.getByTestId("daily-phrase")).toBeVisible();
    expect(screen.getByText("O que tem para a semana")).toBeVisible();
    expect(screen.getByText("Aula de natação")).toBeVisible();
    expect(screen.getByText("07:00")).toBeVisible();
    expect(screen.getByText("Rotina / Saúde")).toBeVisible();
  });
});

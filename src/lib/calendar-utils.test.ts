import { describe, expect, it } from "vitest";
import {
  formatDisplayDate,
  formatIsoDate,
  formatMonthYearLabel,
  getMonthGrid,
  getWeekDays,
  shiftMonth,
} from "./calendar-utils";

describe("calendar-utils", () => {
  it("TU-01: getMonthGrid gera 35 ou 42 células alinhadas Domingo–Sábado", () => {
    const gridJan2027 = getMonthGrid(2027, 0, new Date(2027, 0, 15));

    expect([35, 42]).toContain(gridJan2027.length);
    expect(gridJan2027[0].isoDate).toBe("2026-12-27");
    expect(gridJan2027[0].isCurrentMonth).toBe(false);

    const todayCell = gridJan2027.find((cell) => cell.isoDate === "2027-01-15");
    expect(todayCell).toBeDefined();
    expect(todayCell?.isToday).toBe(true);
    expect(todayCell?.isCurrentMonth).toBe(true);

    const currentMonthCells = gridJan2027.filter((cell) => cell.isCurrentMonth);
    expect(currentMonthCells).toHaveLength(31);
  });

  it("TU-02: shiftMonth navega corretamente entre anos (dez ↔ jan)", () => {
    expect(shiftMonth(2026, 11, 1)).toEqual({ year: 2027, month: 0 });
    expect(shiftMonth(2027, 0, -1)).toEqual({ year: 2026, month: 11 });
    expect(shiftMonth(2027, 5, 2)).toEqual({ year: 2027, month: 7 });
  });

  it("formata datas e cabeçalho de mês em pt-BR", () => {
    expect(formatIsoDate(new Date(2027, 2, 5))).toBe("2027-03-05");
    expect(formatMonthYearLabel(2027, 0)).toBe("Janeiro 2027");
    expect(formatDisplayDate("2027-01-15")).toBe("15 de janeiro de 2027");
  });

  it("TU-17: getWeekDays retorna os 7 dias da semana atual (Dom–Sáb)", () => {
    const ref = new Date(2026, 11, 28); // Segunda 28/12/2026
    const week = getWeekDays(ref);
    expect(week).toHaveLength(7);
    expect(week[0].isoDate).toBe("2026-12-27");
    expect(week[0].weekdayLabel).toBe("Dom");
    expect(week[1].isToday).toBe(true);
    expect(week[6].isoDate).toBe("2027-01-02");
  });
});

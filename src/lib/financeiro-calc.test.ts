import { beforeEach, describe, expect, it } from "vitest";
import {
  computeYearBalance,
  createDefaultFinanceiroRows,
  ensureMestradoScholarship,
  parseBrlNumber,
  parseGoogleSheetCsv,
} from "./financeiro-calc";
import { loadFinanceiroYear, saveFinanceiroYear } from "./financeiro-storage";

describe("financeiro-calc & financeiro-storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("TU-10: computeYearBalance replica fórmulas de receitas, despesas, investimentos e sobra", () => {
    const rows = createDefaultFinanceiroRows();
    const salary = rows.find((r) => r.label.includes("Salário"))!;
    const rent = rows.find((r) => r.label.includes("Aluguel"))!;
    const card = rows.find((r) => r.label === "Parceladas")!;
    const invest = rows.find((r) => r.group === "investimentos")!;

    salary.months[0] = 5000;
    rent.months[0] = 1000;
    card.months[0] = 500;
    invest.months[0] = 1000;

    const balance = computeYearBalance(rows);
    expect(balance.receitasByMonth[0]).toBe(5000);
    expect(balance.despesasByMonth[0]).toBe(1500);
    expect(balance.investByMonth[0]).toBe(1000);
    expect(balance.sobraByMonth[0]).toBe(2500);
    expect(balance.annualSobra).toBe(2500);
  });

  it("TU-11: parseGoogleSheetCsv extrai grupos e valores R$ da planilha 2026", () => {
    const sampleCsv = [
      ",Receita (R) 💸,Janeiro,Fevereiro,março,abril,maio,junho,julho,agosto,setembro,outubro,novembro,Dezembro,Total Anual",
      ',💵 Salário ," R$  5.249,00 "," R$  6.305,56 ",,,,,,,,,,,',
      ",Receita Total,\" R$  5.249,00 \",\" R$  6.305,56 \",,,,,,,,,,,",
      ",Despesas Fixas,,,,,,,,,,,,,",
      ',🏠 Aluguel," R$  500,00 "," R$  500,00 ",,,,,,,,,,,',
      ",Balanço Total 🧮,,,,,,,,,,,,,",
      ',Total em Investimentos,,,,,,,,," R$  2.516,58 ",,,,',
    ].join("\n");

    const parsed = parseGoogleSheetCsv(sampleCsv);
    expect(parsed).toHaveLength(3);
    expect(parsed[0].group).toBe("receitas");
    expect(parsed[0].months[0]).toBeCloseTo(5249);
    expect(parsed[1].group).toBe("despesas_fixas");
    expect(parsed[1].months[1]).toBeCloseTo(500);
    expect(parsed[2].group).toBe("investimentos");
    expect(parsed[2].months[8]).toBeCloseTo(2516.58);
    expect(parseBrlNumber(" R$  -   ")).toBe(0);
  });

  it("TU-12: loadFinanceiroYear e saveFinanceiroYear persistem isolados por ano", () => {
    const data2027 = loadFinanceiroYear(2027);
    data2027.rows[0].months[0] = 7777;
    saveFinanceiroYear(2027, data2027);

    expect(loadFinanceiroYear(2027).rows[0].months[0]).toBe(7777);
    expect(loadFinanceiroYear(2026).rows[0].months[0]).toBe(0);
  });

  it("ensureMestradoScholarship preenche Nov/Dez 2025 com 2100 sem sobrescrever 2026", () => {
    const rows2025 = ensureMestradoScholarship([], 2025);
    const bolsa2025 = rows2025.find((r) => r.label.includes("Bolsa"));
    expect(bolsa2025?.months[10]).toBe(2100);
    expect(bolsa2025?.months[11]).toBe(2100);
    expect(bolsa2025?.months[9]).toBe(0);

    const rows2026 = ensureMestradoScholarship(createDefaultFinanceiroRows(2026), 2026);
    const bolsa2026 = rows2026.find((r) => r.label.toLowerCase().includes("bolsa"));
    expect(bolsa2026?.months[0]).toBe(2100);
    expect(bolsa2026?.months[9]).toBe(2100);
    expect(bolsa2026?.months[10]).toBe(0);

    const cartoes2027 = createDefaultFinanceiroRows(2027).filter((r) => r.group === "cartoes");
    expect(cartoes2027).toHaveLength(1);
    expect(cartoes2027[0].label).toBe("Cartão de Crédito (Total)");
  });
});

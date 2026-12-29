export type FinanceiroYear = 2024 | 2025 | 2026 | 2027;

export const FINANCEIRO_YEARS: readonly FinanceiroYear[] = [2024, 2025, 2026, 2027];

export type FinanceiroGroupKey =
  | "receitas"
  | "despesas_fixas"
  | "financiamento"
  | "cartoes"
  | "investimentos";

export interface FinanceiroRow {
  id: string;
  group: FinanceiroGroupKey;
  label: string;
  months: number[]; // length 12 (0 = Jan .. 11 = Dez)
}

export interface FinanceiroYearData {
  year: FinanceiroYear;
  rows: FinanceiroRow[];
  lastSyncedAt: string | null;
}

export interface FinanceiroBalance {
  receitasByMonth: number[];
  fixasByMonth: number[];
  dividasByMonth: number[];
  cartoesByMonth: number[];
  despesasByMonth: number[];
  investByMonth: number[];
  sobraByMonth: number[];
  annualReceitas: number;
  annualFixas: number;
  annualDividas: number;
  annualCartoes: number;
  annualDespesas: number;
  annualInvestimentos: number;
  annualSobra: number;
}

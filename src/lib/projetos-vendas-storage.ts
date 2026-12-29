import type { FinanceiroYear } from "@/types/financeiro";
import type { WorkSaleInput, WorkSaleItem } from "@/types/projetos-vendas";
import { loadFinanceiroYear, saveFinanceiroYear } from "./financeiro-storage";
import { scheduleTabSync } from "./sheets-client-sync";

export const PROJETOS_VENDAS_STORAGE_KEY = "metas2027:projetos-vendas:v1";

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `sale-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function loadWorkSales(): WorkSaleItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(PROJETOS_VENDAS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WorkSaleItem[]) : [];
  } catch {
    return [];
  }
}

export function saveWorkSales(items: WorkSaleItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(PROJETOS_VENDAS_STORAGE_KEY, JSON.stringify(items));
    scheduleTabSync("Projetos_Vendas", items);
  } catch {
    // Ignore storage errors
  }
}

/** Syncs completed/paid work & sales values into Financeiro's Externos row by year/month. */
export function syncWorkSalesToFinanceiro(items: WorkSaleItem[]): void {
  if (typeof window === "undefined") return;

  const totalsByYearMonth = new Map<FinanceiroYear, number[]>();

  for (const item of items) {
    if (item.status !== "concluido") continue;
    if (!Number.isFinite(item.value) || item.value <= 0) continue;

    const [yearStr, monthStr] = item.date.split("-");
    const year = Number(yearStr) as FinanceiroYear;
    const monthIdx = Number(monthStr) - 1;

    if (![2024, 2025, 2026, 2027].includes(year) || monthIdx < 0 || monthIdx > 11) {
      continue;
    }

    if (!totalsByYearMonth.has(year)) {
      totalsByYearMonth.set(year, Array.from({ length: 12 }, () => 0));
    }
    totalsByYearMonth.get(year)![monthIdx] += item.value;
  }

  for (const [year, monthTotals] of totalsByYearMonth.entries()) {
    const yearData = loadFinanceiroYear(year);
    const externosIdx = yearData.rows.findIndex((row) =>
      row.label.toLowerCase().includes("externos")
    );

    if (externosIdx >= 0) {
      const updatedMonths = [...yearData.rows[externosIdx].months];
      for (let m = 0; m < 12; m += 1) {
        if (monthTotals[m] > 0) {
          updatedMonths[m] = monthTotals[m];
        }
      }
      yearData.rows[externosIdx] = {
        ...yearData.rows[externosIdx],
        months: updatedMonths,
      };
      saveFinanceiroYear(year, yearData);
    }
  }
}

export function upsertWorkSale(
  items: WorkSaleItem[],
  input: WorkSaleInput,
  existingId?: string
): WorkSaleItem[] {
  const now = new Date().toISOString();
  const normalized: WorkSaleInput = {
    ...input,
    title: input.title.trim(),
    client: input.client.trim(),
    notes: input.notes.trim(),
    value: Number.isFinite(input.value) && input.value >= 0 ? input.value : 0,
  };

  let nextItems: WorkSaleItem[];
  if (existingId && items.some((i) => i.id === existingId)) {
    nextItems = items.map((i) =>
      i.id === existingId ? { id: existingId, ...normalized, updatedAt: now } : i
    );
  } else {
    nextItems = [{ id: createId(), ...normalized, updatedAt: now }, ...items];
  }

  saveWorkSales(nextItems);
  syncWorkSalesToFinanceiro(nextItems);
  return nextItems;
}

export function deleteWorkSale(items: WorkSaleItem[], id: string): WorkSaleItem[] {
  const next = items.filter((i) => i.id !== id);
  saveWorkSales(next);
  syncWorkSalesToFinanceiro(next);
  return next;
}

import {
  createDefaultFinanceiroRows,
  ensureMestradoScholarship,
} from "./financeiro-calc";
import { scheduleTabSync } from "./sheets-client-sync";
import type { FinanceiroYear, FinanceiroYearData } from "@/types/financeiro";

export const FINANCEIRO_STORAGE_KEY = "metas2027:financeiro:v1";

type FinanceiroStoreMap = Partial<Record<FinanceiroYear, FinanceiroYearData>>;

function readStore(): FinanceiroStoreMap {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(FINANCEIRO_STORAGE_KEY);
    if (!raw) return {};
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    return parsed as FinanceiroStoreMap;
  } catch {
    return {};
  }
}

/** Loads financial data for a given year, falling back to the 2026 matrix template. */
export function loadFinanceiroYear(year: FinanceiroYear): FinanceiroYearData {
  const store = readStore();
  const existing = store[year];
  if (existing && Array.isArray(existing.rows)) {
    return existing;
  }
  return {
    year,
    rows: ensureMestradoScholarship(createDefaultFinanceiroRows(year), year),
    lastSyncedAt: null,
  };
}

/** Saves financial data for a specific year in localStorage. */
export function saveFinanceiroYear(
  year: FinanceiroYear,
  data: FinanceiroYearData
): void {
  if (typeof window === "undefined") return;
  try {
    const store = readStore();
    store[year] = data;
    window.localStorage.setItem(FINANCEIRO_STORAGE_KEY, JSON.stringify(store));
    if (year === 2027) {
      scheduleTabSync("Financeiro_2027", data.rows);
    }
  } catch {
    // Ignore storage quota errors safely
  }
}

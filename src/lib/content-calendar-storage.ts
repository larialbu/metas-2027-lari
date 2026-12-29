import type {
  ContentItem,
  ContentItemInput,
  ContentStatus,
  MonthSummary,
  MonthlyClosureRecord,
} from "@/types/content-calendar";
import type { FinanceiroYear } from "@/types/financeiro";
import { loadFinanceiroYear, saveFinanceiroYear } from "./financeiro-storage";
import { scheduleTabSync } from "./sheets-client-sync";

export const CONTENT_CALENDAR_STORAGE_KEY = "metas2027:content-calendar:v1";
export const MONTH_CLOSURES_STORAGE_KEY = "metas2027:month-closures:v1";
export const INGLES_RECURRING_SEEDED_KEY = "metas2027:ingles-2027-seeded:v1";

const VALID_STATUSES: readonly ContentStatus[] = ["pendente", "em_andamento", "postado"];

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `content-${Date.now()}-${Math.random().toString(36).slice(2, 9)}`;
}

function isValidContentItem(value: unknown): value is ContentItem {
  if (!value || typeof value !== "object") {
    return false;
  }
  const candidate = value as Record<string, unknown>;
  return (
    typeof candidate.id === "string" &&
    typeof candidate.date === "string" &&
    typeof candidate.title === "string" &&
    typeof candidate.description === "string" &&
    typeof candidate.supportingText === "string" &&
    Array.isArray(candidate.platforms) &&
    typeof candidate.status === "string" &&
    VALID_STATUSES.includes(candidate.status as ContentStatus) &&
    (candidate.value === undefined ||
      candidate.value === null ||
      (typeof candidate.value === "number" && Number.isFinite(candidate.value)))
  );
}

/** Loads all content items from localStorage, returning [] on SSR or invalid JSON. */
export function loadContentItems(): ContentItem[] {
  if (typeof window === "undefined") {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(CONTENT_CALENDAR_STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidContentItem);
  } catch {
    return [];
  }
}

/** Persists the full list of content items to localStorage. */
export function saveContentItems(items: ContentItem[]): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(CONTENT_CALENDAR_STORAGE_KEY, JSON.stringify(items));
    scheduleTabSync("Calendario", items);
    return true;
  } catch {
    return false;
  }
}

/** Creates or updates a content item and persists the resulting list. */
export function upsertContentItem(
  items: ContentItem[],
  input: ContentItemInput,
  existingId?: string
): ContentItem[] {
  const now = new Date().toISOString();
  const normalized: ContentItemInput = {
    ...input,
    type: input.type ?? "conteudo",
    time: input.time?.trim() ?? "",
    title: input.title.trim(),
    description: input.description.trim(),
    supportingText: input.supportingText,
    platforms: [...input.platforms],
    value:
      typeof input.value === "number" && Number.isFinite(input.value) && input.value >= 0
        ? input.value
        : null,
  };

  let nextItems: ContentItem[];

  if (existingId && items.some((item) => item.id === existingId)) {
    nextItems = items.map((item) =>
      item.id === existingId
        ? {
            ...item,
            ...normalized,
            updatedAt: now,
          }
        : item
    );
  } else {
    const newItem: ContentItem = {
      id: createId(),
      ...normalized,
      createdAt: now,
      updatedAt: now,
    };
    nextItems = [...items, newItem];
  }

  saveContentItems(nextItems);
  syncPostedPublisToFinanceiro(nextItems);
  return nextItems;
}

/** Removes a content item by id and persists the resulting list. */
export function deleteContentItem(items: ContentItem[], id: string): ContentItem[] {
  const nextItems = items.filter((item) => item.id !== id);
  saveContentItems(nextItems);
  syncPostedPublisToFinanceiro(nextItems);
  return nextItems;
}

/** Syncs posted content values (publis) by year/month into Financeiro's Parcerias row. */
export function syncPostedPublisToFinanceiro(items: ContentItem[]): void {
  if (typeof window === "undefined") return;

  const totalsByYearMonth = new Map<FinanceiroYear, number[]>();

  for (const item of items) {
    if (item.status !== "postado") continue;
    if (typeof item.value !== "number" || !Number.isFinite(item.value) || item.value <= 0) {
      continue;
    }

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
    const parceriasIdx = yearData.rows.findIndex((row) =>
      row.label.toLowerCase().includes("parcerias")
    );

    if (parceriasIdx >= 0) {
      const updatedMonths = [...yearData.rows[parceriasIdx].months];
      for (let m = 0; m < 12; m += 1) {
        if (monthTotals[m] > 0) {
          updatedMonths[m] = monthTotals[m];
        }
      }
      yearData.rows[parceriasIdx] = {
        ...yearData.rows[parceriasIdx],
        months: updatedMonths,
      };
      saveFinanceiroYear(year, yearData);
    }
  }
}

/** Groups content items by their YYYY-MM-DD date key. */
export function groupItemsByDate(items: ContentItem[]): Record<string, ContentItem[]> {
  return items.reduce<Record<string, ContentItem[]>>((acc, item) => {
    if (!acc[item.date]) {
      acc[item.date] = [];
    }
    acc[item.date].push(item);
    return acc;
  }, {});
}

/** Moves an existing item by id to targetIsoDate and persists. */
export function moveContentItemToDate(
  items: ContentItem[],
  id: string,
  targetIsoDate: string
): ContentItem[] {
  const now = new Date().toISOString();
  const nextItems = items.map((item) =>
    item.id === id ? { ...item, date: targetIsoDate, updatedAt: now } : item
  );
  saveContentItems(nextItems);
  syncPostedPublisToFinanceiro(nextItems);
  return nextItems;
}

function toIsoLocal(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Generates "Estudar Inglês" items for every Tue, Wed, Thu from startDate through 2027-12-31. */
export function generateInglesSchedule2027(
  startDate: Date = new Date()
): ContentItem[] {
  const end = new Date(2027, 11, 31);
  const cursor = new Date(
    startDate.getFullYear(),
    startDate.getMonth(),
    startDate.getDate()
  );
  const now = new Date().toISOString();
  const generated: ContentItem[] = [];

  while (cursor <= end) {
    const day = cursor.getDay(); // 2 = Tue, 3 = Wed, 4 = Thu
    if (day === 2 || day === 3 || day === 4) {
      const iso = toIsoLocal(cursor);
      generated.push({
        id: `ingles-auto-${iso}`,
        date: iso,
        type: "rotina",
        time: "",
        title: "Estudar Inglês",
        description: "Aula / prática semanal de inglês (Terça, Quarta e Quinta).",
        supportingText: "",
        platforms: [],
        status: "pendente",
        value: null,
        createdAt: now,
        updatedAt: now,
      });
    }
    cursor.setDate(cursor.getDate() + 1);
  }

  return generated;
}

/** One-time client seed for Tue/Wed/Thu English studies until Dec 2027. */
export function ensureInglesSchedule2027Seeded(): ContentItem[] {
  const existing = loadContentItems();
  if (typeof window === "undefined") return existing;

  try {
    if (window.localStorage.getItem(INGLES_RECURRING_SEEDED_KEY) === "1") {
      return existing;
    }

    const existingIds = new Set(existing.map((i) => i.id));
    const toAdd = generateInglesSchedule2027().filter((i) => !existingIds.has(i.id));
    const merged = [...existing, ...toAdd];
    saveContentItems(merged);
    window.localStorage.setItem(INGLES_RECURRING_SEEDED_KEY, "1");
    return merged;
  } catch {
    return existing;
  }
}

/** Computes status counts and financial totals for all items in a YYYY-MM month. */
export function computeMonthSummary(items: ContentItem[], monthKey: string): MonthSummary {
  const prefix = `${monthKey}-`;
  const monthItems = items.filter((item) => item.date.startsWith(prefix));

  let postedCount = 0;
  let inProgressCount = 0;
  let pendingCount = 0;
  let totalValue = 0;
  let postedValue = 0;

  for (const item of monthItems) {
    const amount = typeof item.value === "number" && Number.isFinite(item.value) ? item.value : 0;
    totalValue += amount;

    if (item.status === "postado") {
      postedCount += 1;
      postedValue += amount;
    } else if (item.status === "em_andamento") {
      inProgressCount += 1;
    } else {
      pendingCount += 1;
    }
  }

  return {
    totalItems: monthItems.length,
    postedCount,
    inProgressCount,
    pendingCount,
    totalValue,
    postedValue,
  };
}

/** Moves pending and in-progress items from monthKey to nextMonthFirstDayIso and persists. */
export function moveUnfinishedItemsToNextMonth(
  items: ContentItem[],
  monthKey: string,
  nextMonthFirstDayIso: string
): { nextItems: ContentItem[]; movedCount: number } {
  const prefix = `${monthKey}-`;
  const now = new Date().toISOString();
  let movedCount = 0;

  const nextItems = items.map((item) => {
    if (item.date.startsWith(prefix) && item.status !== "postado") {
      movedCount += 1;
      return {
        ...item,
        date: nextMonthFirstDayIso,
        updatedAt: now,
      };
    }
    return item;
  });

  if (movedCount > 0) {
    saveContentItems(nextItems);
  }

  return { nextItems, movedCount };
}

/** Loads monthly closure records keyed by YYYY-MM from localStorage. */
export function loadMonthClosures(): Record<string, MonthlyClosureRecord> {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(MONTH_CLOSURES_STORAGE_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return {};
    }
    return parsed as Record<string, MonthlyClosureRecord>;
  } catch {
    return {};
  }
}

function saveMonthClosures(closures: Record<string, MonthlyClosureRecord>): boolean {
  if (typeof window === "undefined") {
    return false;
  }

  try {
    window.localStorage.setItem(MONTH_CLOSURES_STORAGE_KEY, JSON.stringify(closures));
    scheduleTabSync("Fechamentos_Mes", closures);
    return true;
  } catch {
    return false;
  }
}

/** Saves a monthly closure record and persists to localStorage. */
export function closeMonthRecord(
  closures: Record<string, MonthlyClosureRecord>,
  record: MonthlyClosureRecord
): Record<string, MonthlyClosureRecord> {
  const next = {
    ...closures,
    [record.monthKey]: record,
  };
  saveMonthClosures(next);
  return next;
}

/** Removes a monthly closure record (reopening the month) and persists to localStorage. */
export function reopenMonthRecord(
  closures: Record<string, MonthlyClosureRecord>,
  monthKey: string
): Record<string, MonthlyClosureRecord> {
  const next = { ...closures };
  delete next[monthKey];
  saveMonthClosures(next);
  return next;
}

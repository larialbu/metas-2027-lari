"use client";

import type { ContentItem } from "@/types/content-calendar";
import type { SheetTabName } from "./google-sheets-server";

const pendingTimers = new Map<string, ReturnType<typeof setTimeout>>();

export const SHEETS_SYNCED_EVENT = "metas2027:sheets-synced";
export const SHEETS_SYNC_STATUS_EVENT = "metas2027:sheets-sync-status";

const TAB_TO_STORAGE_KEY: Partial<Record<SheetTabName, string>> = {
  Calendario: "metas2027:content-calendar:v1",
  Fechamentos_Mes: "metas2027:month-closures:v1",
  Ideias_Conteudo: "metas2027:content-ideas:v1",
  Instagram_Painel: "metas2027:instagram-dashboard:v1",
  Automacoes_DM: "metas2027:automacao-dm:v1",
  Projetos_Vendas: "metas2027:projetos-vendas:v1",
  GEG_Onboarding: "metas2027:geg-checklist:v1",
  GEG_Eventos: "metas2027:geg-events:v1",
  Estudos_Trilhas: "metas2027:study-tracks:v2",
  Estudos_Projetos: "metas2027:study-projects:v1",
  Mestrado: "metas2027:mestrado:v1",
  Ingles: "metas2027:ingles:v1",
  Viagens: "metas2027:viagens:v1",
  Apt_Setup: "metas2027:apt-setup:v1",
};

function emitSyncStatus(status: "saving" | "saved" | "error", message?: string): void {
  if (typeof window === "undefined") return;
  window.dispatchEvent(
    new CustomEvent(SHEETS_SYNC_STATUS_EVENT, { detail: { status, message } })
  );
}

/** Schedules a fast background sync (keepalive) of a tab to Google Sheets. */
export function scheduleTabSync(tab: SheetTabName, payload: unknown): void {
  if (typeof window === "undefined") return;
  if (process.env.NODE_ENV === "test") return;

  const existingTimer = pendingTimers.get(tab);
  if (existingTimer) {
    clearTimeout(existingTimer);
  }

  emitSyncStatus("saving");

  const timer = setTimeout(() => {
    pendingTimers.delete(tab);
    void fetch("/api/sheets/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tab, payload }),
      keepalive: true,
    })
      .then(async (res) => {
        if (!res.ok) {
          const errBody = (await res.json().catch(() => ({}))) as { error?: string };
          emitSyncStatus("error", errBody.error ?? `Erro HTTP ${res.status}`);
          return;
        }
        emitSyncStatus("saved");
      })
      .catch(() => {
        emitSyncStatus("error", "Falha de conexão ao salvar na planilha.");
      });
  }, 150);

  pendingTimers.set(tab, timer);
}

/** Applies all pulled tab payloads from Google Sheets into localStorage. */
export function applyPulledTabsData(tabsData: Partial<Record<SheetTabName, unknown>>): void {
  if (typeof window === "undefined" || !tabsData) return;

  for (const [tabKey, value] of Object.entries(tabsData) as [SheetTabName, unknown][]) {
    if (value === undefined || value === null) continue;
    if (Array.isArray(value) && value.length === 0) continue;
    if (
      !Array.isArray(value) &&
      typeof value === "object" &&
      Object.keys(value).length === 0
    ) {
      continue;
    }

    if (tabKey === "Automacoes_DM") {
      const dm = value as { rules?: unknown[]; logs?: unknown[] };
      if (
        (!Array.isArray(dm.rules) || dm.rules.length === 0) &&
        (!Array.isArray(dm.logs) || dm.logs.length === 0)
      ) {
        continue;
      }
    }

    if (
      tabKey === "Financeiro_2024" ||
      tabKey === "Financeiro_2025" ||
      tabKey === "Financeiro_2026" ||
      tabKey === "Financeiro_2027"
    ) {
      const yearKey = tabKey.replace("Financeiro_", "");
      try {
        const rawStore = window.localStorage.getItem("metas2027:financeiro:v1");
        const store = rawStore ? (JSON.parse(rawStore) as Record<string, unknown>) : {};
        store[yearKey] = {
          year: Number(yearKey),
          rows: value,
          lastSyncedAt: new Date().toISOString(),
        };
        window.localStorage.setItem("metas2027:financeiro:v1", JSON.stringify(store));
      } catch {
        // Ignore parse error
      }
      continue;
    }

    const storageKey = TAB_TO_STORAGE_KEY[tabKey];
    if (storageKey) {
      window.localStorage.setItem(storageKey, JSON.stringify(value));
    }
  }

  window.dispatchEvent(new CustomEvent(SHEETS_SYNCED_EVENT));
}

/** Backward-compatible helper to apply pulled Calendario items. */
export function applyPulledCalendarioItems(items: ContentItem[]): void {
  applyPulledTabsData({ Calendario: items });
}

/** Fetches all tabs from Google Sheets and updates localStorage. */
export async function pullAllTabsFromSheet(): Promise<boolean> {
  if (typeof window === "undefined") return false;
  if (process.env.NODE_ENV === "test") return false;

  try {
    const res = await fetch("/api/sheets/sync", { cache: "no-store" });
    if (!res.ok) return false;
    const payload = (await res.json()) as {
      tabsData?: Partial<Record<SheetTabName, unknown>>;
      calendario?: ContentItem[];
    };
    if (payload.tabsData) {
      applyPulledTabsData(payload.tabsData);
      return true;
    }
    if (Array.isArray(payload.calendario) && payload.calendario.length > 0) {
      applyPulledCalendarioItems(payload.calendario);
      return true;
    }
    return false;
  } catch {
    return false;
  }
}

/** Fetches the latest Calendario rows from Google Sheets and updates localStorage. */
export async function pullCalendarioFromSheet(): Promise<ContentItem[] | null> {
  if (typeof window === "undefined") return null;
  if (process.env.NODE_ENV === "test") return null;

  try {
    const res = await fetch("/api/sheets/sync?tab=Calendario", { cache: "no-store" });
    if (!res.ok) return null;
    const payload = (await res.json()) as { data?: ContentItem[] };
    if (!Array.isArray(payload.data) || payload.data.length === 0) {
      return null;
    }
    applyPulledCalendarioItems(payload.data);
    return payload.data;
  } catch {
    return null;
  }
}

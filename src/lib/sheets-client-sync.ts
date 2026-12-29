"use client";

import type { ContentItem } from "@/types/content-calendar";
import type { SheetTabName } from "./google-sheets-server";

const pendingTimers = new Map<string, ReturnType<typeof setTimeout>>();

export const SHEETS_SYNCED_EVENT = "metas2027:sheets-synced";
const CALENDAR_KEY = "metas2027:content-calendar:v1";

/** Schedules a debounced background sync of a single tab to Google Sheets. */
export function scheduleTabSync(tab: SheetTabName, payload: unknown): void {
  if (typeof window === "undefined") return;
  if (process.env.NODE_ENV === "test") return;

  const existingTimer = pendingTimers.get(tab);
  if (existingTimer) {
    clearTimeout(existingTimer);
  }

  const timer = setTimeout(() => {
    pendingTimers.delete(tab);
    void fetch("/api/sheets/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ tab, payload }),
    }).catch(() => {
      // Fail silently in background; localStorage keeps data safe
    });
  }, 800);

  pendingTimers.set(tab, timer);
}

/** Saves pulled Calendario items into localStorage and notifies open calendar views. */
export function applyPulledCalendarioItems(items: ContentItem[]): void {
  if (typeof window === "undefined" || !Array.isArray(items) || items.length === 0) {
    return;
  }
  window.localStorage.setItem(CALENDAR_KEY, JSON.stringify(items));
  window.dispatchEvent(new CustomEvent(SHEETS_SYNCED_EVENT));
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

"use client";

import type { SheetTabName } from "./google-sheets-server";

const pendingTimers = new Map<string, ReturnType<typeof setTimeout>>();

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

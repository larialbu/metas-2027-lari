import type { WishlistInput, WishlistItem } from "@/types/apt-setup";
import { scheduleTabSync } from "./sheets-client-sync";

export const APT_SETUP_STORAGE_KEY = "metas2027:apt-setup:v1";

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `wish-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function loadWishlistItems(): WishlistItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(APT_SETUP_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as WishlistItem[]) : [];
  } catch {
    return [];
  }
}

export function saveWishlistItems(items: WishlistItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(APT_SETUP_STORAGE_KEY, JSON.stringify(items));
    scheduleTabSync("Apt_Setup", items);
  } catch {
    // Ignore storage errors
  }
}

export function upsertWishlistItem(
  items: WishlistItem[],
  input: WishlistInput,
  existingId?: string
): WishlistItem[] {
  const now = new Date().toISOString();
  const normalized: WishlistInput = {
    ...input,
    name: input.name.trim(),
    url: input.url.trim(),
    notes: input.notes.trim(),
    price:
      typeof input.price === "number" && Number.isFinite(input.price) && input.price >= 0
        ? input.price
        : null,
  };

  let nextItems: WishlistItem[];
  if (existingId && items.some((item) => item.id === existingId)) {
    nextItems = items.map((item) =>
      item.id === existingId ? { id: existingId, ...normalized, updatedAt: now } : item
    );
  } else {
    nextItems = [{ id: createId(), ...normalized, updatedAt: now }, ...items];
  }

  saveWishlistItems(nextItems);
  return nextItems;
}

export function deleteWishlistItem(items: WishlistItem[], id: string): WishlistItem[] {
  const next = items.filter((item) => item.id !== id);
  saveWishlistItems(next);
  return next;
}

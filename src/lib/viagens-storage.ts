import type { TripInput, TripItem } from "@/types/viagens";
import { scheduleTabSync } from "./sheets-client-sync";

export const VIAGENS_STORAGE_KEY = "metas2027:viagens:v1";

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `trip-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function loadTrips(): TripItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(VIAGENS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as TripItem[]) : [];
  } catch {
    return [];
  }
}

export function saveTrips(trips: TripItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(VIAGENS_STORAGE_KEY, JSON.stringify(trips));
    scheduleTabSync("Viagens", trips);
  } catch {
    // Ignore storage errors
  }
}

export function upsertTrip(
  trips: TripItem[],
  input: TripInput,
  existingId?: string
): TripItem[] {
  const now = new Date().toISOString();
  const normalized: TripInput = {
    ...input,
    destination: input.destination.trim(),
    transportAndStay: input.transportAndStay.trim(),
    budget:
      typeof input.budget === "number" && Number.isFinite(input.budget) && input.budget >= 0
        ? input.budget
        : null,
  };

  let nextTrips: TripItem[];
  if (existingId && trips.some((t) => t.id === existingId)) {
    nextTrips = trips.map((t) =>
      t.id === existingId ? { id: existingId, ...normalized, updatedAt: now } : t
    );
  } else {
    nextTrips = [{ id: createId(), ...normalized, updatedAt: now }, ...trips];
  }

  saveTrips(nextTrips);
  return nextTrips;
}

export function deleteTrip(trips: TripItem[], id: string): TripItem[] {
  const next = trips.filter((t) => t.id !== id);
  saveTrips(next);
  return next;
}

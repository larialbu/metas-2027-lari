export type TripStatus = "ideia" | "planejando" | "confirmada" | "realizada";

export interface TripChecklistItem {
  id: string;
  text: string;
  done: boolean;
}

export interface TripItem {
  id: string;
  destination: string;
  startDate: string;
  endDate: string;
  status: TripStatus;
  budget?: number | null;
  transportAndStay: string;
  checklist: TripChecklistItem[];
  notes: string;
  updatedAt: string;
}

export type TripInput = Omit<TripItem, "id" | "updatedAt">;

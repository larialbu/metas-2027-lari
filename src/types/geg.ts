export interface GegChecklistItem {
  id: string;
  title: string;
  description: string;
  url?: string;
  urlLabel?: string;
  completed: boolean;
  notes: string;
  isCustom: boolean;
}

export type GegEventFormat = "online" | "presencial" | "hibrido";

export type GegEventStatus = "ideia" | "planejando" | "divulgado" | "realizado";

export interface GegEventSubtask {
  id: string;
  text: string;
  done: boolean;
}

export interface GegEventPage {
  id: string;
  title: string;
  dateTime: string;
  format: GegEventFormat;
  status: GegEventStatus;
  locationOrLink: string;
  subtasks: GegEventSubtask[];
  notes: string;
  updatedAt: string;
}

export type GegEventInput = Omit<GegEventPage, "id" | "updatedAt">;

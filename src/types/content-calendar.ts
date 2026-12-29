export type ContentStatus = "pendente" | "em_andamento" | "postado";

export type CalendarItemType = "conteudo" | "rotina" | "evento" | "lembrete";

export const CALENDAR_ITEM_TYPE_OPTIONS: readonly {
  value: CalendarItemType;
  label: string;
}[] = [
  { value: "conteudo", label: "Conteúdo" },
  { value: "rotina", label: "Rotina / Saúde" },
  { value: "evento", label: "Evento" },
  { value: "lembrete", label: "Pessoal / Lembrete" },
];

export const CONTENT_PLATFORMS = [
  "Instagram (Reels / Carrossel / Stories)",
  "TikTok",
  "YouTube / Shorts",
  "LinkedIn / Threads / X",
  "Blog / Newsletter",
] as const;

export type ContentPlatform = (typeof CONTENT_PLATFORMS)[number];

export const CONTENT_STATUS_OPTIONS: readonly {
  value: ContentStatus;
  label: string;
}[] = [
  { value: "pendente", label: "Pendente" },
  { value: "em_andamento", label: "Em andamento" },
  { value: "postado", label: "Postado" },
];

export interface ContentItem {
  id: string;
  date: string; // YYYY-MM-DD
  type?: CalendarItemType;
  time?: string; // HH:MM
  title: string;
  description: string;
  supportingText: string;
  platforms: string[];
  status: ContentStatus;
  value?: number | null;
  createdAt: string;
  updatedAt: string;
}

export type ContentItemInput = Omit<ContentItem, "id" | "createdAt" | "updatedAt">;

export interface MonthSummary {
  totalItems: number;
  postedCount: number;
  inProgressCount: number;
  pendingCount: number;
  totalValue: number;
  postedValue: number;
}

export interface MonthlyClosureRecord {
  monthKey: string; // YYYY-MM
  closedAt: string;
  notes: string;
  movedPendingCount: number;
  summary: MonthSummary;
}

export interface CalendarDayCell {
  isoDate: string;
  dayNumber: number;
  isCurrentMonth: boolean;
  isToday: boolean;
}

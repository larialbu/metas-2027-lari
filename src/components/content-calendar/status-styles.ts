import type { CalendarItemType, ContentStatus } from "@/types/content-calendar";

export const ITEM_TYPE_META: Record<
  CalendarItemType,
  { label: string; badgeClassName: string }
> = {
  conteudo: {
    label: "Conteúdo",
    badgeClassName: "border-purple-200 bg-purple-50 text-purple-800",
  },
  rotina: {
    label: "Rotina / Saúde",
    badgeClassName: "border-teal-200 bg-teal-50 text-teal-800",
  },
  evento: {
    label: "Evento",
    badgeClassName: "border-blue-200 bg-blue-50 text-blue-800",
  },
  lembrete: {
    label: "Pessoal / Lembrete",
    badgeClassName: "border-zinc-200 bg-zinc-50 text-zinc-700",
  },
};

export const STATUS_META: Record<
  ContentStatus,
  { label: string; badgeClassName: string; dotClassName: string }
> = {
  pendente: {
    label: "Pendente",
    badgeClassName: "border-amber-200 bg-amber-50 text-amber-800",
    dotClassName: "bg-amber-500",
  },
  em_andamento: {
    label: "Em andamento",
    badgeClassName: "border-sky-200 bg-sky-50 text-sky-800",
    dotClassName: "bg-sky-500",
  },
  postado: {
    label: "Postado",
    badgeClassName: "border-emerald-200 bg-emerald-50 text-emerald-800",
    dotClassName: "bg-emerald-500",
  },
};

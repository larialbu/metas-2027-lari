"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { CalendarDays } from "lucide-react";
import type { AreaMeta2027 } from "@/config/areas";
import { getWeekDays } from "@/lib/calendar-utils";
import {
  ensureInglesSchedule2027Seeded,
  groupItemsByDate,
  loadContentItems,
} from "@/lib/content-calendar-storage";
import { pullCalendarioFromSheet, SHEETS_SYNCED_EVENT } from "@/lib/sheets-client-sync";
import type { ContentItem } from "@/types/content-calendar";
import { ITEM_TYPE_META, STATUS_META } from "./content-calendar/status-styles";

interface OverviewGridProps {
  areas?: readonly AreaMeta2027[];
}

const DAILY_PHRASES = [
  "Um passo por dia já te leva muito mais longe do que você imagina.",
  "Constância vale mais do que pressa — cuide do seu ritmo hoje.",
  "Pequenos avanços em uma frente já fazem o dia valer a pena.",
  "Foco no que importa agora; o resto pode esperar sua vez.",
  "Seu espaço, seu tempo, suas metas — um bloquinho de cada vez.",
  "Hoje é um ótimo dia para tirar uma ideia do papel.",
  "Respira fundo, escolhe uma prioridade e vai com calma.",
  "Progresso real é feito nos dias comuns, sem precisar de perfeição.",
  "Celebre o que você já concluiu antes de olhar o que falta.",
  "Clareza na cabeça e leveza na rotina: comece pelo mais simples.",
  "Cada entrega pequena constrói o seu 2027 com solidez.",
  "Você não precisa fazer tudo hoje — só o próximo passo certo.",
  "Organizar é abrir espaço mental para criar com mais tranquilidade.",
  "Confie no processo que você está construindo semana após semana.",
] as const;

function getDailyPhraseIndex(date: Date): number {
  const startOfYear = new Date(date.getFullYear(), 0, 0);
  const diffMs = date.getTime() - startOfYear.getTime();
  const dayOfYear = Math.floor(diffMs / (1000 * 60 * 60 * 24));
  return Math.abs(dayOfYear) % DAILY_PHRASES.length;
}

const QUICK_LINKS = [
  { label: "Conteúdo", href: "/areas/criar-conteudo-grana", dot: "bg-[#2455ff]" },
  { label: "Projetos / Vendas", href: "/areas/projetos-vendas", dot: "bg-[#2455ff]" },
  { label: "Estudos", href: "/areas/pos-ia-projetos", dot: "bg-[#f7b924]" },
  { label: "Inglês", href: "/areas/ingles", dot: "bg-[#f7b924]" },
  { label: "Mestrado", href: "/areas/mestrado", dot: "bg-[#f7b924]" },
  { label: "Financeiro", href: "/financeiro", dot: "bg-[#15803d]" },
  { label: "Apt + setup", href: "/areas/apt-setup", dot: "bg-[#15803d]" },
  { label: "Viagens", href: "/areas/viagens", dot: "bg-[#15803d]" },
  { label: "GEG", href: "/areas/geg", dot: "bg-[#f04e37]" },
] as const;

/** Home landing view with top greeting + daily phrase and read-only weekly schedule below. */
export function OverviewGrid({ }: OverviewGridProps) {
  const [now] = useState(() => new Date());
  const [phraseIndex, setPhraseIndex] = useState(0);
  const [items, setItems] = useState<ContentItem[]>([]);

  useEffect(() => {
    setPhraseIndex(getDailyPhraseIndex(new Date()));
    setItems(ensureInglesSchedule2027Seeded());

    const handleSheetsSynced = () => {
      setItems(loadContentItems());
    };
    window.addEventListener(SHEETS_SYNCED_EVENT, handleSheetsSynced);
    void pullCalendarioFromSheet();

    return () => {
      window.removeEventListener(SHEETS_SYNCED_EVENT, handleSheetsSynced);
    };
  }, []);

  const weekDays = useMemo(() => getWeekDays(now), [now]);
  const itemsByDate = useMemo(() => groupItemsByDate(items), [items]);
  const weeklyItems = useMemo(
    () => weekDays.flatMap((day) => itemsByDate[day.isoDate] ?? []),
    [weekDays, itemsByDate]
  );
  const weeklyDoneCount = useMemo(
    () => weeklyItems.filter((item) => item.status === "postado").length,
    [weeklyItems]
  );

  return (
    <section className="flex min-h-[75vh] flex-col justify-center space-y-10">
      <header className="space-y-3 border-b border-[#e4dfd4] pb-6">
        <h1 className="text-3xl font-bold tracking-[-0.03em] text-[#141923] sm:text-4xl">
          Bem-vinda, Lari! Como você está hoje?
        </h1>

        <p
          data-testid="daily-phrase"
          className="max-w-xl text-sm leading-relaxed text-[#525a69]"
        >
          {DAILY_PHRASES[phraseIndex]}
        </p>

        <div className="flex flex-wrap items-center gap-2.5 pt-1 font-mono text-xs text-[#525a69]">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-white px-3 py-1 shadow-[0_1px_2px_rgba(20,25,35,0.03)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#2455ff]" aria-hidden="true" />
            <span>{weeklyItems.length} na semana</span>
          </span>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-white px-3 py-1 shadow-[0_1px_2px_rgba(20,25,35,0.03)]">
            <span className="h-1.5 w-1.5 rounded-full bg-[#15803d]" aria-hidden="true" />
            <span>{weeklyDoneCount} concluídos</span>
          </span>
        </div>

        <nav aria-label="Atalhos das frentes" className="flex flex-wrap gap-2 pt-2">
          {QUICK_LINKS.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-[#f2efe8]/70 px-3 py-1 text-xs font-medium text-[#141923] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#cfc8b9] hover:bg-white"
            >
              <span className={`h-1.5 w-1.5 rounded-full ${item.dot}`} aria-hidden="true" />
              <span>{item.label}</span>
            </Link>
          ))}
        </nav>
      </header>

      <div className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-lg font-bold tracking-[-0.02em] text-[#141923]">
              O que tem para a semana
            </h2>
            <p className="font-mono text-xs text-[#525a69]">
              {weekDays[0]?.dayMonthLabel} — {weekDays[6]?.dayMonthLabel}
            </p>
          </div>

          <Link
            href="/areas/criar-conteudo-grana"
            className="inline-flex items-center gap-2 rounded-full border border-[#e4dfd4] bg-white px-4 py-2 text-xs font-semibold text-[#141923] shadow-[0_1px_2px_rgba(20,25,35,0.04)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#2455ff] hover:text-[#2455ff]"
          >
            <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Abrir calendário</span>
          </Link>
        </div>

        <div
          data-testid="weekly-agenda-list"
          className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-7"
        >
          {weekDays.map((day) => {
            const dayItems = [...(itemsByDate[day.isoDate] ?? [])].sort((a, b) =>
              (a.time ?? "").localeCompare(b.time ?? "")
            );

            return (
              <div
                key={day.isoDate}
                className={`flex min-h-[230px] flex-col rounded-2xl border p-3.5 transition-all duration-150 hover:-translate-y-0.5 ${day.isToday
                  ? "border-[#2455ff] bg-white shadow-[0_10px_28px_-14px_rgba(36,85,255,0.22)]"
                  : "border-[#e4dfd4] bg-white/85 hover:border-[#cfc8b9]"
                  }`}
              >
                <div className="mb-3 flex items-center justify-between border-b border-[#f2efe8] pb-2">
                  <span
                    className={`inline-flex rounded-full px-2.5 py-0.5 text-xs font-semibold ${day.isToday
                      ? "bg-[#2455ff] text-white"
                      : "bg-[#f2efe8] text-[#141923]"
                      }`}
                  >
                    {day.weekdayLabel}
                  </span>
                  <span className="text-xs text-[#78808f] tabular-nums">{day.dayMonthLabel}</span>
                </div>

                {dayItems.length === 0 ? (
                  <p className="my-auto text-center text-xs text-[#78808f]/60">Livre</p>
                ) : (
                  <ul className="space-y-2">
                    {dayItems.map((item) => {
                      const typeMeta = ITEM_TYPE_META[item.type ?? "conteudo"];
                      const statusMeta = STATUS_META[item.status];
                      return (
                        <li
                          key={item.id}
                          className="space-y-1.5 rounded-xl bg-[#faf8f4] p-2.5 text-xs"
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span
                              className={`inline-flex rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${typeMeta.badgeClassName}`}
                            >
                              {typeMeta.label}
                            </span>
                            {item.time ? (
                              <span className="font-semibold text-[#141923] tabular-nums">
                                {item.time}
                              </span>
                            ) : null}
                          </div>

                          <p className="line-clamp-2 font-medium leading-snug text-[#141923]">
                            {item.title}
                          </p>

                          <span
                            className={`inline-flex rounded-full border px-1.5 py-0.5 text-[10px] font-medium ${statusMeta.badgeClassName}`}
                          >
                            {statusMeta.label}
                          </span>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

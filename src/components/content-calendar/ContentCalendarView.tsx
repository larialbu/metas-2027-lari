"use client";

import { useEffect, useMemo, useState } from "react";
import { CheckCircle2, ChevronLeft, ChevronRight, Lock, Plus, RotateCcw } from "lucide-react";
import {
  WEEKDAY_LABELS,
  formatCurrencyBrl,
  formatIsoDate,
  formatMonthKey,
  formatMonthYearLabel,
  getFirstDayOfNextMonthIso,
  getMonthGrid,
  shiftMonth,
} from "@/lib/calendar-utils";
import {
  closeMonthRecord,
  computeMonthSummary,
  deleteContentItem,
  ensureInglesSchedule2027Seeded,
  groupItemsByDate,
  loadContentItems,
  loadMonthClosures,
  moveContentItemToDate,
  moveUnfinishedItemsToNextMonth,
  reopenMonthRecord,
  upsertContentItem,
} from "@/lib/content-calendar-storage";
import { pullCalendarioFromSheet, SHEETS_SYNCED_EVENT } from "@/lib/sheets-client-sync";
import type {
  ContentItem,
  ContentItemInput,
  MonthlyClosureRecord,
} from "@/types/content-calendar";
import { CloseMonthModal } from "./CloseMonthModal";
import { DayCell } from "./DayCell";
import { DayContentModal } from "./DayContentModal";

/** Interactive monthly content calendar with localStorage persistence and day modal. */
export function ContentCalendarView() {
  const [now] = useState(() => new Date());
  const [viewPeriod, setViewPeriod] = useState(() => ({
    year: now.getFullYear(),
    month: now.getMonth(),
  }));
  const [items, setItems] = useState<ContentItem[]>([]);
  const [closures, setClosures] = useState<Record<string, MonthlyClosureRecord>>({});
  const [selectedDate, setSelectedDate] = useState<string | null>(null);
  const [isCloseModalOpen, setIsCloseModalOpen] = useState(false);

  useEffect(() => {
    setItems(ensureInglesSchedule2027Seeded());
    setClosures(loadMonthClosures());

    const handleSheetsSynced = () => {
      setItems(loadContentItems());
    };
    window.addEventListener(SHEETS_SYNCED_EVENT, handleSheetsSynced);
    void pullCalendarioFromSheet();

    return () => {
      window.removeEventListener(SHEETS_SYNCED_EVENT, handleSheetsSynced);
    };
  }, []);

  const gridCells = useMemo(
    () => getMonthGrid(viewPeriod.year, viewPeriod.month, now),
    [viewPeriod.year, viewPeriod.month, now]
  );

  const itemsByDate = useMemo(() => groupItemsByDate(items), [items]);
  const monthLabel = formatMonthYearLabel(viewPeriod.year, viewPeriod.month);
  const monthKey = formatMonthKey(viewPeriod.year, viewPeriod.month);
  const activeClosure = closures[monthKey];
  const isMonthClosed = Boolean(activeClosure);
  const currentMonthSummary = useMemo(
    () => computeMonthSummary(items, monthKey),
    [items, monthKey]
  );

  function handleNavigateMonth(delta: number) {
    setViewPeriod((prev) => shiftMonth(prev.year, prev.month, delta));
  }

  function handleGoToday() {
    setViewPeriod({ year: now.getFullYear(), month: now.getMonth() });
  }

  function handleSaveItem(input: ContentItemInput, existingId?: string) {
    setItems((prev) => upsertContentItem(prev, input, existingId));
  }

  function handleDeleteItem(id: string) {
    setItems((prev) => deleteContentItem(prev, id));
  }

  function handleMoveItem(id: string, targetIsoDate: string) {
    setItems((prev) => moveContentItemToDate(prev, id, targetIsoDate));
  }

  function handleConfirmCloseMonth({
    moveUnfinished,
    notes,
  }: {
    moveUnfinished: boolean;
    notes: string;
  }) {
    let updatedItems = items;
    let movedPendingCount = 0;

    if (moveUnfinished) {
      const nextFirstDay = getFirstDayOfNextMonthIso(viewPeriod.year, viewPeriod.month);
      const moved = moveUnfinishedItemsToNextMonth(items, monthKey, nextFirstDay);
      updatedItems = moved.nextItems;
      movedPendingCount = moved.movedCount;
      setItems(updatedItems);
    }

    const finalSummary = computeMonthSummary(updatedItems, monthKey);
    setClosures((prev) =>
      closeMonthRecord(prev, {
        monthKey,
        closedAt: new Date().toISOString(),
        notes,
        movedPendingCount,
        summary: finalSummary,
      })
    );
    setIsCloseModalOpen(false);
  }

  function handleReopenMonth() {
    setClosures((prev) => reopenMonthRecord(prev, monthKey));
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h2 className="text-lg font-semibold capitalize text-[#141923]">{monthLabel}</h2>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="inline-flex items-center rounded-full border border-[#e4dfd4] bg-white">
            <button
              type="button"
              onClick={() => handleNavigateMonth(-1)}
              aria-label="Mês anterior"
              className="rounded-l-md p-2 text-[#141923] transition-colors hover:bg-[#faf8f4]"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={handleGoToday}
              className="border-x border-[#e4dfd4] px-3 py-1.5 text-xs font-medium text-[#141923] transition-colors hover:bg-[#faf8f4]"
            >
              Hoje
            </button>
            <button
              type="button"
              onClick={() => handleNavigateMonth(1)}
              aria-label="Próximo mês"
              className="rounded-r-md p-2 text-[#141923] transition-colors hover:bg-[#faf8f4]"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {!isMonthClosed ? (
            <>
              <button
                type="button"
                onClick={() => setIsCloseModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-xs font-medium text-[#141923] transition-colors hover:bg-[#faf8f4]"
              >
                <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Encerrar o mês</span>
              </button>

              <button
                type="button"
                onClick={() => setSelectedDate(formatIsoDate(now))}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2455ff]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Adicionar hoje</span>
              </button>
            </>
          ) : null}
        </div>
      </div>

      {activeClosure ? (
        <div
          data-testid="month-closed-banner"
          className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-[#e4dfd4] bg-[#faf8f4] px-4 py-3"
        >
          <div className="space-y-1">
            <div className="flex items-center gap-2 text-xs font-semibold text-[#141923]">
              <Lock className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Mês encerrado</span>
            </div>
            <p className="text-xs text-[#525a69]">
              {activeClosure.summary.postedCount} postados ·{" "}
              {formatCurrencyBrl(activeClosure.summary.postedValue)} realizados
              {activeClosure.movedPendingCount > 0
                ? ` · ${activeClosure.movedPendingCount} movidos para o próximo mês`
                : ""}
              {activeClosure.notes ? ` · “${activeClosure.notes}”` : ""}
            </p>
          </div>

          <button
            type="button"
            onClick={handleReopenMonth}
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs font-medium text-[#141923] transition-colors hover:bg-[#f2efe8]"
          >
            <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Reabrir mês</span>
          </button>
        </div>
      ) : null}

      <div className="rounded-xl border border-[#e4dfd4] bg-[#faf8f4] p-2 sm:p-3">
        <div className="mb-2 grid grid-cols-7 gap-1.5 sm:gap-2">
          {WEEKDAY_LABELS.map((label) => (
            <div
              key={label}
              className="py-1 text-center text-[11px] font-medium uppercase tracking-wide text-[#525a69]"
            >
              {label}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1.5 sm:gap-2">
          {gridCells.map((cell) => (
            <DayCell
              key={cell.isoDate}
              cell={cell}
              items={itemsByDate[cell.isoDate] ?? []}
              onSelect={setSelectedDate}
              onDropItem={!isMonthClosed ? handleMoveItem : undefined}
            />
          ))}
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-4 text-xs text-[#525a69]">
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-amber-500" aria-hidden="true" />
          Pendente
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-sky-500" aria-hidden="true" />
          Em andamento
        </span>
        <span className="inline-flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-emerald-500" aria-hidden="true" />
          Postado
        </span>
      </div>

      {selectedDate ? (
        <DayContentModal
          isoDate={selectedDate}
          items={itemsByDate[selectedDate] ?? []}
          isMonthClosed={isMonthClosed}
          onClose={() => setSelectedDate(null)}
          onSaveItem={handleSaveItem}
          onDeleteItem={handleDeleteItem}
          onMoveItem={handleMoveItem}
        />
      ) : null}

      {isCloseModalOpen ? (
        <CloseMonthModal
          monthLabel={monthLabel}
          summary={currentMonthSummary}
          onClose={() => setIsCloseModalOpen(false)}
          onConfirm={handleConfirmCloseMonth}
        />
      ) : null}
    </div>
  );
}

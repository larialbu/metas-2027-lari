"use client";

import type { CalendarDayCell, ContentItem } from "@/types/content-calendar";
import { STATUS_META } from "./status-styles";

interface DayCellProps {
  cell: CalendarDayCell;
  items: ContentItem[];
  onSelect: (isoDate: string) => void;
  onDropItem?: (itemId: string, targetIsoDate: string) => void;
}

const MAX_INLINE_ITEMS = 2;

/** Interactive monthly calendar cell displaying day number and draggable content previews. */
export function DayCell({ cell, items, onSelect, onDropItem }: DayCellProps) {
  const visibleItems = items.slice(0, MAX_INLINE_ITEMS);
  const remainingCount = items.length - visibleItems.length;

  return (
    <button
      type="button"
      onClick={() => onSelect(cell.isoDate)}
      onDragOver={(event) => {
        if (onDropItem) event.preventDefault();
      }}
      onDrop={(event) => {
        if (!onDropItem) return;
        event.preventDefault();
        const itemId = event.dataTransfer.getData("text/plain");
        if (itemId) {
          onDropItem(itemId, cell.isoDate);
        }
      }}
      data-testid={`calendar-day-${cell.isoDate}`}
      aria-label={`Dia ${cell.isoDate}, ${items.length} ${
        items.length === 1 ? "conteúdo" : "conteúdos"
      }`}
      className={`group flex min-h-[84px] flex-col items-stretch justify-between rounded-lg border p-2 text-left transition-colors sm:min-h-[104px] ${
        cell.isCurrentMonth
          ? "border-[#e4dfd4] bg-white hover:border-[#2455ff] hover:bg-[#faf8f4]"
          : "border-[#f2efe8] bg-[#faf8f4] text-[#78808f] hover:border-[#e4dfd4]"
      }`}
    >
      <div className="flex items-center justify-between">
        <span
          className={`inline-flex h-6 w-6 items-center justify-center rounded-full text-xs font-medium ${
            cell.isToday
              ? "bg-[#141923] text-white"
              : cell.isCurrentMonth
                ? "text-[#141923]"
                : "text-[#9b9b97]"
          }`}
        >
          {cell.dayNumber}
        </span>

        {items.length > 0 ? (
          <span className="text-[10px] font-medium text-[#525a69] sm:hidden">
            {items.length}
          </span>
        ) : null}
      </div>

      <div className="mt-1.5 space-y-1">
        {visibleItems.map((item) => {
          const statusMeta = STATUS_META[item.status];
          return (
            <div
              key={item.id}
              draggable={Boolean(onDropItem)}
              onDragStart={(event) => {
                event.stopPropagation();
                event.dataTransfer.setData("text/plain", item.id);
              }}
              className="hidden items-center gap-1.5 truncate rounded bg-[#faf8f4] px-1.5 py-0.5 text-[11px] text-[#141923] sm:flex"
            >
              <span
                className={`h-1.5 w-1.5 shrink-0 rounded-full ${statusMeta.dotClassName}`}
                aria-hidden="true"
              />
              <span className="truncate">{item.title}</span>
            </div>
          );
        })}

        {items.length > 0 ? (
          <div className="flex items-center gap-1 sm:hidden">
            {items.slice(0, 3).map((item) => (
              <span
                key={item.id}
                className={`h-1.5 w-1.5 rounded-full ${STATUS_META[item.status].dotClassName}`}
                aria-hidden="true"
              />
            ))}
          </div>
        ) : null}

        {remainingCount > 0 ? (
          <p className="hidden px-1 text-[10px] font-medium text-[#525a69] sm:block">
            +{remainingCount} mais
          </p>
        ) : null}
      </div>
    </button>
  );
}

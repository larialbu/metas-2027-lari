"use client";

import { useEffect, useState } from "react";
import { ArrowRightLeft, Lock, Pencil, Plus, Trash2, X } from "lucide-react";
import { formatCurrencyBrl, formatDisplayDate } from "@/lib/calendar-utils";
import type { ContentItem, ContentItemInput } from "@/types/content-calendar";
import { ContentItemForm } from "./ContentItemForm";
import { ITEM_TYPE_META, STATUS_META } from "./status-styles";

interface DayContentModalProps {
  isoDate: string;
  items: ContentItem[];
  isMonthClosed?: boolean;
  onClose: () => void;
  onSaveItem: (input: ContentItemInput, existingId?: string) => void;
  onDeleteItem: (id: string) => void;
  onMoveItem?: (id: string, targetIsoDate: string) => void;
}

/** Accessible dialog for viewing, adding, editing, moving, and removing content on a given day. */
export function DayContentModal({
  isoDate,
  items,
  isMonthClosed = false,
  onClose,
  onSaveItem,
  onDeleteItem,
  onMoveItem,
}: DayContentModalProps) {
  const [mode, setMode] = useState<"list" | "form">(
    !isMonthClosed && items.length === 0 ? "form" : "list"
  );
  const [editingItem, setEditingItem] = useState<ContentItem | null>(null);
  const [movingItemId, setMovingItemId] = useState<string | null>(null);
  const [moveTargetDate, setMoveTargetDate] = useState<string>(isoDate);

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleStartCreate() {
    setEditingItem(null);
    setMode("form");
  }

  function handleStartEdit(item: ContentItem) {
    setEditingItem(item);
    setMode("form");
  }

  function handleSave(input: ContentItemInput, existingId?: string) {
    onSaveItem(input, existingId);
    setEditingItem(null);
    setMode("list");
  }

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
      onClick={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="day-modal-title"
        className="flex max-h-[90vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-[#e4dfd4] bg-white shadow-xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#e4dfd4] px-5 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#525a69]">
              Conteúdos do dia
            </p>
            <h2 id="day-modal-title" className="mt-0.5 text-lg font-semibold text-[#141923]">
              {formatDisplayDate(isoDate)}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal"
            className="rounded-md p-1.5 text-[#525a69] transition-colors hover:bg-[#faf8f4] hover:text-[#141923]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <div className="flex-1 overflow-y-auto px-5 py-4">
          {mode === "form" && !isMonthClosed ? (
            <ContentItemForm
              key={editingItem?.id ?? `new-${isoDate}`}
              initialDate={isoDate}
              editingItem={editingItem}
              onSave={handleSave}
              onCancel={() => {
                setEditingItem(null);
                if (items.length > 0) {
                  setMode("list");
                } else {
                  onClose();
                }
              }}
            />
          ) : (
            <div className="space-y-4">
              {isMonthClosed ? (
                <div className="flex items-center gap-2 rounded-lg border border-[#e4dfd4] bg-[#faf8f4] px-3 py-2 text-xs text-[#555552]">
                  <Lock className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
                  <span>Mês encerrado — visualização somente leitura.</span>
                </div>
              ) : null}

              <div className="flex items-center justify-between gap-3">
                <p className="text-xs text-[#525a69]">
                  {items.length}{" "}
                  {items.length === 1 ? "conteúdo planejado" : "conteúdos planejados"} para este
                  dia
                </p>
                {!isMonthClosed ? (
                  <button
                    type="button"
                    onClick={handleStartCreate}
                    className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-[#2455ff]"
                  >
                    <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Novo conteúdo</span>
                  </button>
                ) : null}
              </div>

              {items.length === 0 ? (
                <p className="rounded-lg border border-dashed border-[#e4dfd4] p-6 text-center text-xs text-[#525a69]">
                  Nenhum conteúdo registrado neste dia.
                </p>
              ) : null}

              <ul className="space-y-3">
                {items.map((item) => {
                  const statusMeta = STATUS_META[item.status];
                  const typeMeta = ITEM_TYPE_META[item.type ?? "conteudo"];
                  return (
                    <li
                      key={item.id}
                      className="rounded-lg border border-[#e4dfd4] bg-[#faf8f4] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0 flex-1 space-y-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="text-sm font-semibold text-[#141923]">{item.title}</h3>
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${typeMeta.badgeClassName}`}
                            >
                              {typeMeta.label}
                            </span>
                            {item.time ? (
                              <span className="rounded bg-[#f2efe8] px-1.5 py-0.5 text-[11px] font-medium text-[#141923]">
                                {item.time}
                              </span>
                            ) : null}
                            <span
                              className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${statusMeta.badgeClassName}`}
                            >
                              {statusMeta.label}
                            </span>
                            {typeof item.value === "number" && item.value > 0 ? (
                              <span className="inline-flex items-center rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-800">
                                {formatCurrencyBrl(item.value)}
                              </span>
                            ) : null}
                          </div>

                          {item.platforms.length > 0 ? (
                            <div className="flex flex-wrap gap-1.5">
                              {item.platforms.map((platform) => (
                                <span
                                  key={platform}
                                  className="rounded bg-[#f2efe8] px-2 py-0.5 text-[11px] text-[#555552]"
                                >
                                  {platform}
                                </span>
                              ))}
                            </div>
                          ) : null}

                          {item.description ? (
                            <p className="text-xs leading-relaxed text-[#444440]">
                              {item.description}
                            </p>
                          ) : null}

                          {item.supportingText ? (
                            <div className="mt-2 rounded-full border border-[#e4dfd4] bg-white p-2.5">
                              <p className="text-[11px] font-medium text-[#525a69]">
                                Textos de apoio
                              </p>
                              <p className="mt-1 whitespace-pre-wrap text-xs leading-relaxed text-[#141923]">
                                {item.supportingText}
                              </p>
                            </div>
                          ) : null}
                        </div>

                        {!isMonthClosed ? (
                          <div className="flex shrink-0 items-center gap-1">
                            {onMoveItem ? (
                              <button
                                type="button"
                                onClick={() => {
                                  setMovingItemId(movingItemId === item.id ? null : item.id);
                                  setMoveTargetDate(item.date);
                                }}
                                aria-label={`Mover ${item.title} para outro dia`}
                                title="Mover para outro dia"
                                className="rounded-md p-1.5 text-[#525a69] transition-colors hover:bg-[#f2efe8] hover:text-[#141923]"
                              >
                                <ArrowRightLeft className="h-4 w-4" aria-hidden="true" />
                              </button>
                            ) : null}
                            <button
                              type="button"
                              onClick={() => handleStartEdit(item)}
                              aria-label={`Editar ${item.title}`}
                              className="rounded-md p-1.5 text-[#525a69] transition-colors hover:bg-[#f2efe8] hover:text-[#141923]"
                            >
                              <Pencil className="h-4 w-4" aria-hidden="true" />
                            </button>
                            <button
                              type="button"
                              onClick={() => onDeleteItem(item.id)}
                              aria-label={`Excluir ${item.title}`}
                              className="rounded-md p-1.5 text-[#525a69] transition-colors hover:bg-red-50 hover:text-red-600"
                            >
                              <Trash2 className="h-4 w-4" aria-hidden="true" />
                            </button>
                          </div>
                        ) : null}
                      </div>

                      {!isMonthClosed && onMoveItem && movingItemId === item.id ? (
                        <div className="mt-3 flex flex-wrap items-center gap-2 border-t border-[#e4dfd4] pt-3">
                          <label
                            htmlFor={`move-date-${item.id}`}
                            className="text-xs font-medium text-[#141923]"
                          >
                            Mover para:
                          </label>
                          <input
                            id={`move-date-${item.id}`}
                            type="date"
                            value={moveTargetDate}
                            onChange={(e) => setMoveTargetDate(e.target.value)}
                            className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1 text-xs text-[#141923]"
                          />
                          <button
                            type="button"
                            onClick={() => {
                              if (moveTargetDate) {
                                onMoveItem(item.id, moveTargetDate);
                                setMovingItemId(null);
                              }
                            }}
                            className="rounded-full bg-[#141923] px-3 py-1 text-xs font-medium text-white hover:bg-[#2455ff]"
                          >
                            Confirmar troca
                          </button>
                        </div>
                      ) : null}
                    </li>
                  );
                })}
              </ul>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

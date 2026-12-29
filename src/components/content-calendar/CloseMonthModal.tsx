"use client";

import { useEffect, useState, type FormEvent } from "react";
import { CheckCircle2, X } from "lucide-react";
import { formatCurrencyBrl } from "@/lib/calendar-utils";
import type { MonthSummary } from "@/types/content-calendar";

interface CloseMonthModalProps {
  monthLabel: string;
  summary: MonthSummary;
  onClose: () => void;
  onConfirm: (options: { moveUnfinished: boolean; notes: string }) => void;
}

/** Accessible dialog for reviewing monthly totals and confirming month closure. */
export function CloseMonthModal({
  monthLabel,
  summary,
  onClose,
  onConfirm,
}: CloseMonthModalProps) {
  const unfinishedCount = summary.pendingCount + summary.inProgressCount;
  const [moveUnfinished, setMoveUnfinished] = useState(unfinishedCount > 0);
  const [notes, setNotes] = useState("");

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onClose();
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [onClose]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onConfirm({ moveUnfinished: unfinishedCount > 0 && moveUnfinished, notes: notes.trim() });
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
        aria-labelledby="close-month-title"
        className="flex max-h-[90vh] w-full max-w-lg flex-col overflow-hidden rounded-xl border border-[#e4dfd4] bg-white shadow-xl"
      >
        <header className="flex items-start justify-between gap-4 border-b border-[#e4dfd4] px-5 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-wide text-[#525a69]">
              Fechamento mensal
            </p>
            <h2
              id="close-month-title"
              className="mt-0.5 text-lg font-semibold capitalize text-[#141923]"
            >
              Encerrar {monthLabel}
            </h2>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar modal de encerramento"
            className="rounded-md p-1.5 text-[#525a69] transition-colors hover:bg-[#faf8f4] hover:text-[#141923]"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </header>

        <form onSubmit={handleSubmit} className="flex-1 space-y-4 overflow-y-auto px-5 py-4">
          <div className="grid grid-cols-3 gap-2">
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-center">
              <p className="text-lg font-semibold text-emerald-800">{summary.postedCount}</p>
              <p className="text-[11px] font-medium text-emerald-700">Postados</p>
            </div>
            <div className="rounded-lg border border-sky-200 bg-sky-50 p-3 text-center">
              <p className="text-lg font-semibold text-sky-800">{summary.inProgressCount}</p>
              <p className="text-[11px] font-medium text-sky-700">Em andamento</p>
            </div>
            <div className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-center">
              <p className="text-lg font-semibold text-amber-800">{summary.pendingCount}</p>
              <p className="text-[11px] font-medium text-amber-700">Pendentes</p>
            </div>
          </div>

          <div className="rounded-lg border border-[#e4dfd4] bg-[#faf8f4] p-3.5 text-xs">
            <div className="flex items-center justify-between">
              <span className="text-[#525a69]">Valor total planejado no mês</span>
              <span className="font-semibold text-[#141923]">
                {formatCurrencyBrl(summary.totalValue)}
              </span>
            </div>
            <div className="mt-1.5 flex items-center justify-between">
              <span className="text-[#525a69]">Valor dos conteúdos postados</span>
              <span className="font-semibold text-emerald-700">
                {formatCurrencyBrl(summary.postedValue)}
              </span>
            </div>
          </div>

          {unfinishedCount > 0 ? (
            <fieldset className="space-y-2 rounded-lg border border-[#e4dfd4] p-3.5">
              <legend className="px-1 text-xs font-medium text-[#141923]">
                O que fazer com os {unfinishedCount}{" "}
                {unfinishedCount === 1 ? "item não postado" : "itens não postados"}?
              </legend>

              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#141923]">
                <input
                  type="radio"
                  name="unfinishedAction"
                  checked={moveUnfinished}
                  onChange={() => setMoveUnfinished(true)}
                  className="mt-0.5"
                />
                <span>
                  <strong>Mover para o próximo mês (dia 1º)</strong> — leva pendentes e em
                  andamento para o mês seguinte.
                </span>
              </label>

              <label className="flex cursor-pointer items-start gap-2.5 text-xs text-[#141923]">
                <input
                  type="radio"
                  name="unfinishedAction"
                  checked={!moveUnfinished}
                  onChange={() => setMoveUnfinished(false)}
                  className="mt-0.5"
                />
                <span>
                  <strong>Manter no histórico deste mês</strong> — permanece aqui como registro.
                </span>
              </label>
            </fieldset>
          ) : null}

          <div>
            <label htmlFor="close-month-notes" className="block text-xs font-medium text-[#141923]">
              Anotações de fechamento (opcional)
            </label>
            <textarea
              id="close-month-notes"
              rows={3}
              value={notes}
              onChange={(event) => setNotes(event.target.value)}
              placeholder="Principais aprendizados, o que funcionou bem ou observações do mês..."
              className="mt-1.5 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-sm text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:outline-none"
            />
          </div>

          <div className="flex items-center justify-end gap-2 border-t border-[#e4dfd4] pt-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-full border border-[#e4dfd4] bg-white px-3.5 py-2 text-xs font-medium text-[#141923] transition-colors hover:bg-[#faf8f4]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2455ff]"
            >
              <CheckCircle2 className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Confirmar encerramento</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

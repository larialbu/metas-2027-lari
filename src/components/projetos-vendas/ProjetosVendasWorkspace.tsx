"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Briefcase, Calendar, Plus, Trash2 } from "lucide-react";
import type { AreaMeta2027 } from "@/config/areas";
import { formatCurrencyBrl, formatIsoDate } from "@/lib/calendar-utils";
import {
  deleteWorkSale,
  loadWorkSales,
  upsertWorkSale,
} from "@/lib/projetos-vendas-storage";
import type { WorkSaleItem, WorkSaleStatus } from "@/types/projetos-vendas";
import { AreaIcon } from "../AreaIcon";

interface ProjetosVendasWorkspaceProps {
  area: AreaMeta2027;
}

const STATUS_META: Record<WorkSaleStatus, { label: string; className: string }> = {
  orcamento: { label: "Orçamento", className: "border-zinc-200 bg-zinc-50 text-zinc-700" },
  em_andamento: { label: "Em andamento", className: "border-sky-200 bg-sky-50 text-sky-800" },
  concluido: { label: "Concluído / Pago", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
};

/** Workspace for tracking freelance projects/sales with automatic sync to Financeiro. */
export function ProjetosVendasWorkspace({ area }: ProjetosVendasWorkspaceProps) {
  const [items, setItems] = useState<WorkSaleItem[]>([]);
  const [title, setTitle] = useState("");
  const [client, setClient] = useState("");
  const [date, setDate] = useState(() => formatIsoDate(new Date()));
  const [valueInput, setValueInput] = useState("");
  const [status, setStatus] = useState<WorkSaleStatus>("concluido");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setItems(loadWorkSales());
  }, []);

  const totalCompleted = useMemo(
    () =>
      items
        .filter((i) => i.status === "concluido")
        .reduce((sum, i) => sum + i.value, 0),
    [items]
  );

  const totalPipeline = useMemo(
    () =>
      items
        .filter((i) => i.status !== "concluido")
        .reduce((sum, i) => sum + i.value, 0),
    [items]
  );

  function handleAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim()) {
      setErrorMsg("Informe o nome do projeto ou venda.");
      return;
    }

    const parsedValue = Number(valueInput.trim().replace(",", "."));
    if (!Number.isFinite(parsedValue) || parsedValue < 0) {
      setErrorMsg("Informe um valor válido.");
      return;
    }

    setErrorMsg(null);
    const next = upsertWorkSale(items, {
      title: title.trim(),
      client,
      date: date || formatIsoDate(new Date()),
      value: parsedValue,
      status,
      notes,
    });
    setItems(next);
    setTitle("");
    setClient("");
    setValueInput("");
    setStatus("concluido");
    setNotes("");
  }

  function handleStatusChange(item: WorkSaleItem, nextStatus: WorkSaleStatus) {
    setItems(
      upsertWorkSale(
        items,
        {
          title: item.title,
          client: item.client,
          date: item.date,
          value: item.value,
          status: nextStatus,
          notes: item.notes,
        },
        item.id
      )
    );
  }

  function handleDelete(id: string) {
    setItems(deleteWorkSale(items, id));
  }

  return (
    <section className="space-y-6">
      <header className="space-y-3 border-b border-[#e4dfd4] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#2455ff]/25 bg-[#2455ff]/10 text-[#2455ff]">
              <AreaIcon name={area.icon} className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#141923] sm:text-3xl">
                Projetos / Vendas
              </h1>
              <p className="text-sm text-[#525a69]">
                Trabalhos realizados e vendas — os valores concluídos entram automaticamente no Financeiro (Externos).
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1 font-mono text-[11px] font-medium text-[#525a69]">
            sync → financeiro 2027
          </span>
        </div>
      </header>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
          <p className="text-xs text-[#525a69]">Total concluído (enviado ao Financeiro)</p>
          <p className="mt-1 font-mono text-lg font-semibold text-emerald-700 tabular-nums" data-testid="total-concluido">
            {formatCurrencyBrl(totalCompleted)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
          <p className="text-xs text-[#525a69]">Em orçamento / andamento</p>
          <p className="mt-1 font-mono text-lg font-semibold text-[#141923] tabular-nums">
            {formatCurrencyBrl(totalPipeline)}
          </p>
        </div>
      </div>

      <form
        onSubmit={handleAdd}
        className="space-y-3 rounded-xl border border-dashed border-[#e4dfd4] bg-[#faf8f4] p-4"
        noValidate
      >
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-4">
          <div className="sm:col-span-2">
            <input
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errorMsg) setErrorMsg(null);
              }}
              placeholder="Projeto ou venda realizada..."
              aria-label="Nome do projeto ou venda"
              className="w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
            />
            {errorMsg ? (
              <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                {errorMsg}
              </p>
            ) : null}
          </div>

          <input
            type="text"
            value={client}
            onChange={(e) => setClient(e.target.value)}
            placeholder="Cliente / Origem"
            aria-label="Cliente ou origem"
            className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
          />

          <input
            type="number"
            min="0"
            step="0.01"
            value={valueInput}
            onChange={(e) => setValueInput(e.target.value)}
            placeholder="Valor (R$)"
            aria-label="Valor do projeto ou venda"
            className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            aria-label="Data do projeto ou venda"
            className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
          />

          <select
            aria-label="Status do projeto ou venda"
            value={status}
            onChange={(e) => setStatus(e.target.value as WorkSaleStatus)}
            className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1.5 text-xs text-[#141923]"
          >
            <option value="concluido">Concluído / Pago</option>
            <option value="em_andamento">Em andamento</option>
            <option value="orcamento">Orçamento</option>
          </select>

          <input
            type="text"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Observações..."
            aria-label="Observações do projeto ou venda"
            className="min-w-[180px] flex-1 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
          />

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#2455ff]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Adicionar</span>
          </button>
        </div>
      </form>

      {items.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#e4dfd4] bg-[#faf8f4] p-10 text-center">
          <Briefcase className="mx-auto h-7 w-7 text-[#9b9b97]" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-[#141923]">
            Nenhum projeto ou venda registrado ainda
          </p>
          <p className="mt-1 text-xs text-[#525a69]">
            Adicione acima os trabalhos realizados para contabilizar automaticamente no Financeiro.
          </p>
        </div>
      ) : (
        <ul className="space-y-2.5">
          {items.map((item) => {
            const badge = STATUS_META[item.status];
            return (
              <li
                key={item.id}
                className="flex flex-wrap items-start justify-between gap-3 rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h2 className="text-sm font-semibold text-[#141923]">{item.title}</h2>
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                    <span className="rounded-full border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-800">
                      {formatCurrencyBrl(item.value)}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#525a69]">
                    {item.client ? <span>{item.client}</span> : null}
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3 w-3" aria-hidden="true" />
                      {item.date}
                    </span>
                  </div>

                  {item.notes ? <p className="text-xs text-[#525a69]">{item.notes}</p> : null}
                </div>

                <div className="flex items-center gap-2">
                  <select
                    aria-label={`Status de ${item.title}`}
                    value={item.status}
                    onChange={(e) =>
                      handleStatusChange(item, e.target.value as WorkSaleStatus)
                    }
                    className="rounded-md border border-[#e4dfd4] bg-[#faf8f4] px-2 py-1 text-xs text-[#141923]"
                  >
                    <option value="concluido">Concluído / Pago</option>
                    <option value="em_andamento">Em andamento</option>
                    <option value="orcamento">Orçamento</option>
                  </select>

                  <button
                    type="button"
                    onClick={() => handleDelete(item.id)}
                    aria-label={`Excluir ${item.title}`}
                    className="rounded p-1 text-[#9b9b97] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

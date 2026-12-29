"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Calendar, Check, Plane, Plus, Trash2 } from "lucide-react";
import type { AreaMeta2027 } from "@/config/areas";
import { formatCurrencyBrl } from "@/lib/calendar-utils";
import { deleteTrip, loadTrips, upsertTrip } from "@/lib/viagens-storage";
import type { TripItem, TripStatus } from "@/types/viagens";
import { AreaIcon } from "../AreaIcon";

interface ViagensWorkspaceProps {
  area: AreaMeta2027;
}

const TRIP_STATUS_META: Record<TripStatus, { label: string; className: string }> = {
  ideia: { label: "Ideia", className: "border-zinc-200 bg-zinc-50 text-zinc-700" },
  planejando: { label: "Planejando", className: "border-sky-200 bg-sky-50 text-sky-800" },
  confirmada: { label: "Confirmada", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
  realizada: { label: "Realizada", className: "border-purple-200 bg-purple-50 text-purple-800" },
};

/** Workspace for managing scheduled and planned trips in 2027. */
export function ViagensWorkspace({ area }: ViagensWorkspaceProps) {
  const [trips, setTrips] = useState<TripItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<TripStatus | "todas">("todas");
  const [isFormOpen, setIsFormOpen] = useState(false);

  const [destination, setDestination] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState<TripStatus>("planejando");
  const [budgetInput, setBudgetInput] = useState("");
  const [transportAndStay, setTransportAndStay] = useState("");
  const [notes, setNotes] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [checklistInputs, setChecklistInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    setTrips(loadTrips());
  }, []);

  const filteredTrips = useMemo(
    () => (statusFilter === "todas" ? trips : trips.filter((t) => t.status === statusFilter)),
    [trips, statusFilter]
  );

  const totalBudget = useMemo(
    () =>
      trips.reduce(
        (sum, t) => sum + (typeof t.budget === "number" && Number.isFinite(t.budget) ? t.budget : 0),
        0
      ),
    [trips]
  );

  function handleAddTrip(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!destination.trim()) {
      setErrorMsg("Informe o destino da viagem.");
      return;
    }

    const parsedBudget = budgetInput.trim() === "" ? null : Number(budgetInput.replace(",", "."));
    setErrorMsg(null);

    const next = upsertTrip(trips, {
      destination: destination.trim(),
      startDate,
      endDate,
      status,
      budget: parsedBudget !== null && Number.isFinite(parsedBudget) ? parsedBudget : null,
      transportAndStay,
      checklist: [
        { id: `chk-${Date.now()}-1`, text: "Passagem aérea", done: false },
        { id: `chk-${Date.now()}-2`, text: "Hospedagem", done: false },
      ],
      notes: notes.trim(),
    });

    setTrips(next);
    setDestination("");
    setStartDate("");
    setEndDate("");
    setStatus("planejando");
    setBudgetInput("");
    setTransportAndStay("");
    setNotes("");
    setIsFormOpen(false);
  }

  function updateTripField(trip: TripItem, patch: Partial<TripItem>) {
    const next = upsertTrip(
      trips,
      {
        destination: patch.destination ?? trip.destination,
        startDate: patch.startDate ?? trip.startDate,
        endDate: patch.endDate ?? trip.endDate,
        status: patch.status ?? trip.status,
        budget: patch.budget !== undefined ? patch.budget : trip.budget,
        transportAndStay: patch.transportAndStay ?? trip.transportAndStay,
        checklist: patch.checklist ?? trip.checklist,
        notes: patch.notes ?? trip.notes,
      },
      trip.id
    );
    setTrips(next);
  }

  function handleAddChecklistItem(trip: TripItem) {
    const text = (checklistInputs[trip.id] ?? "").trim();
    if (!text) return;
    updateTripField(trip, {
      checklist: [...trip.checklist, { id: `chk-${Date.now()}`, text, done: false }],
    });
    setChecklistInputs((prev) => ({ ...prev, [trip.id]: "" }));
  }

  function handleToggleChecklist(trip: TripItem, itemId: string) {
    updateTripField(trip, {
      checklist: trip.checklist.map((c) => (c.id === itemId ? { ...c, done: !c.done } : c)),
    });
  }

  function handleDeleteTrip(id: string) {
    setTrips(deleteTrip(trips, id));
  }

  return (
    <section className="space-y-6">
      <header className="space-y-3 border-b border-[#e4dfd4] pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#15803d]/25 bg-[#15803d]/10 text-[#15803d]">
              <AreaIcon name={area.icon} className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#141923] sm:text-3xl">
                {area.title}
              </h1>
              <p className="text-sm text-[#525a69]">{area.summary}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setIsFormOpen((prev) => !prev)}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3.5 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2455ff]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Nova viagem</span>
          </button>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-[#525a69]">
          <span>
            <strong className="text-[#141923]">{trips.length}</strong>{" "}
            {trips.length === 1 ? "viagem programada" : "viagens programadas"}
          </span>
          <span>·</span>
          <span>
            Orçamento estimado:{" "}
            <strong className="text-[#141923]">{formatCurrencyBrl(totalBudget)}</strong>
          </span>
        </div>

        <select
          aria-label="Filtrar viagens por status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as TripStatus | "todas")}
          className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1.5 text-xs text-[#141923]"
        >
          <option value="todas">Todas as viagens</option>
          <option value="ideia">Ideia</option>
          <option value="planejando">Planejando</option>
          <option value="confirmada">Confirmada</option>
          <option value="realizada">Realizada</option>
        </select>
      </div>

      {isFormOpen ? (
        <form
          onSubmit={handleAddTrip}
          className="space-y-4 rounded-xl border border-[#e4dfd4] bg-[#faf8f4] p-5"
          noValidate
        >
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="trip-destination" className="block text-xs font-medium text-[#141923]">
                Destino / Viagem *
              </label>
              <input
                id="trip-destination"
                type="text"
                value={destination}
                onChange={(e) => {
                  setDestination(e.target.value);
                  if (errorMsg) setErrorMsg(null);
                }}
                placeholder="Ex.: São Paulo, Recife, Evento GEG..."
                className="mt-1 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
              />
              {errorMsg ? (
                <p role="alert" className="mt-1 text-xs font-medium text-red-600">
                  {errorMsg}
                </p>
              ) : null}
            </div>

            <div>
              <label htmlFor="trip-start" className="block text-xs font-medium text-[#141923]">
                Data de ida
              </label>
              <input
                id="trip-start"
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="mt-1 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
              />
            </div>

            <div>
              <label htmlFor="trip-end" className="block text-xs font-medium text-[#141923]">
                Data de volta
              </label>
              <input
                id="trip-end"
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
                className="mt-1 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
              />
            </div>

            <div>
              <label htmlFor="trip-status" className="block text-xs font-medium text-[#141923]">
                Status
              </label>
              <select
                id="trip-status"
                value={status}
                onChange={(e) => setStatus(e.target.value as TripStatus)}
                className="mt-1 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
              >
                <option value="ideia">Ideia</option>
                <option value="planejando">Planejando</option>
                <option value="confirmada">Confirmada</option>
                <option value="realizada">Realizada</option>
              </select>
            </div>

            <div>
              <label htmlFor="trip-budget" className="block text-xs font-medium text-[#141923]">
                Orçamento estimado (R$)
              </label>
              <input
                id="trip-budget"
                type="number"
                min="0"
                step="0.01"
                value={budgetInput}
                onChange={(e) => setBudgetInput(e.target.value)}
                placeholder="0,00"
                className="mt-1 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="trip-stay" className="block text-xs font-medium text-[#141923]">
                Voo / Hospedagem
              </label>
              <input
                id="trip-stay"
                type="text"
                value={transportAndStay}
                onChange={(e) => setTransportAndStay(e.target.value)}
                placeholder="Ex.: Voo Latam 08:30 · Hotel Centro"
                className="mt-1 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="trip-notes" className="block text-xs font-medium text-[#141923]">
                Roteiro e anotações
              </label>
              <textarea
                id="trip-notes"
                rows={2}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Lugares para ir, reservas, lembretes..."
                className="mt-1 w-full rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setIsFormOpen(false)}
              className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
            >
              Cancelar
            </button>
            <button
              type="submit"
              className="rounded-full bg-[#141923] px-4 py-1.5 text-xs font-medium text-white"
            >
              Salvar viagem
            </button>
          </div>
        </form>
      ) : null}

      {filteredTrips.length === 0 ? (
        <div className="rounded-xl border border-dashed border-[#e4dfd4] bg-[#faf8f4] p-10 text-center">
          <Plane className="mx-auto h-7 w-7 text-[#9b9b97]" aria-hidden="true" />
          <p className="mt-2 text-sm font-medium text-[#141923]">Nenhuma viagem programada ainda</p>
          <p className="mt-1 text-xs text-[#525a69]">
            Clique em <strong>Nova viagem</strong> para adicionar seu próximo destino de 2027.
          </p>
        </div>
      ) : (
        <ul className="space-y-4">
          {filteredTrips.map((trip) => {
            const badge = TRIP_STATUS_META[trip.status];
            return (
              <li
                key={trip.id}
                className="space-y-3 rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-5"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h2 className="text-base font-semibold text-[#141923]">{trip.destination}</h2>
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[11px] font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      {typeof trip.budget === "number" && trip.budget > 0 ? (
                        <span className="rounded-full border border-[#e4dfd4] bg-[#faf8f4] px-2 py-0.5 text-[11px] font-medium text-[#141923]">
                          {formatCurrencyBrl(trip.budget)}
                        </span>
                      ) : null}
                    </div>

                    {trip.startDate || trip.endDate ? (
                      <p className="flex items-center gap-1.5 text-xs text-[#525a69]">
                        <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>
                          {trip.startDate || "?"} {trip.endDate ? `→ ${trip.endDate}` : ""}
                        </span>
                      </p>
                    ) : null}

                    {trip.transportAndStay ? (
                      <p className="text-xs text-[#525a69]">{trip.transportAndStay}</p>
                    ) : null}
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Status de ${trip.destination}`}
                      value={trip.status}
                      onChange={(e) =>
                        updateTripField(trip, { status: e.target.value as TripStatus })
                      }
                      className="rounded-md border border-[#e4dfd4] bg-[#faf8f4] px-2 py-1 text-xs text-[#141923]"
                    >
                      <option value="ideia">Ideia</option>
                      <option value="planejando">Planejando</option>
                      <option value="confirmada">Confirmada</option>
                      <option value="realizada">Realizada</option>
                    </select>

                    <button
                      type="button"
                      onClick={() => handleDeleteTrip(trip.id)}
                      aria-label={`Excluir viagem ${trip.destination}`}
                      className="rounded p-1 text-[#9b9b97] hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {trip.notes ? (
                  <p className="whitespace-pre-wrap rounded-lg border border-[#f2efe8] bg-[#faf8f4] p-3 text-xs text-[#444440]">
                    {trip.notes}
                  </p>
                ) : null}

                <div className="space-y-2 border-t border-[#f2efe8] pt-3">
                  <ul className="space-y-1.5">
                    {trip.checklist.map((item) => (
                      <li key={item.id}>
                        <button
                          type="button"
                          onClick={() => handleToggleChecklist(trip, item.id)}
                          className="flex items-center gap-2 text-xs"
                        >
                          <span
                            className={`inline-flex h-4 w-4 items-center justify-center rounded border ${
                              item.done
                                ? "border-[#2455ff] bg-[#141923] text-white"
                                : "border-[#cfcfcb] bg-white"
                            }`}
                          >
                            {item.done ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                          </span>
                          <span
                            className={
                              item.done ? "text-[#78808f] line-through" : "text-[#141923]"
                            }
                          >
                            {item.text}
                          </span>
                        </button>
                      </li>
                    ))}
                  </ul>

                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={checklistInputs[trip.id] ?? ""}
                      onChange={(e) =>
                        setChecklistInputs((prev) => ({ ...prev, [trip.id]: e.target.value }))
                      }
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddChecklistItem(trip);
                        }
                      }}
                      placeholder="Adicionar item ao checklist da viagem..."
                      aria-label={`Novo item para ${trip.destination}`}
                      className="flex-1 rounded-md border border-[#ecece9] px-2.5 py-1 text-xs text-[#141923]"
                    />
                    <button
                      type="button"
                      onClick={() => handleAddChecklistItem(trip)}
                      className="rounded-md border border-[#e4dfd4] bg-[#faf8f4] px-2.5 py-1 text-xs font-medium text-[#141923]"
                    >
                      Adicionar
                    </button>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}

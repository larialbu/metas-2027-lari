"use client";

import { useEffect, useMemo, useState } from "react";
import { Calendar, Check, FileText, MapPin, Plus, Trash2 } from "lucide-react";
import { deleteGegEvent, loadGegEvents, upsertGegEvent } from "@/lib/geg-storage";
import type {
  GegEventFormat,
  GegEventPage,
  GegEventStatus,
  GegEventSubtask,
} from "@/types/geg";

const STATUS_LABELS: Record<GegEventStatus, { label: string; className: string }> = {
  ideia: { label: "Ideia", className: "border-zinc-200 bg-zinc-50 text-zinc-700" },
  planejando: { label: "Planejando", className: "border-sky-200 bg-sky-50 text-sky-800" },
  divulgado: { label: "Divulgado", className: "border-amber-200 bg-amber-50 text-amber-800" },
  realizado: { label: "Realizado", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
};

const FORMAT_LABELS: Record<GegEventFormat, string> = {
  online: "Online",
  presencial: "Presencial",
  hibrido: "Híbrido",
};

/** Mini Notion workspace for planning and managing GEG events. */
export function GegEventsView() {
  const [events, setEvents] = useState<GegEventPage[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<GegEventStatus | "todos">("todos");
  const [newSubtaskText, setNewSubtaskText] = useState("");

  useEffect(() => {
    const loaded = loadGegEvents();
    setEvents(loaded);
    if (loaded.length > 0) {
      setSelectedId(loaded[0].id);
    }
  }, []);

  const filteredEvents = useMemo(
    () =>
      statusFilter === "todos"
        ? events
        : events.filter((ev) => ev.status === statusFilter),
    [events, statusFilter]
  );

  const selectedEvent = useMemo(
    () => events.find((ev) => ev.id === selectedId) ?? null,
    [events, selectedId]
  );

  function handleCreateEvent() {
    const { nextEvents, savedEvent } = upsertGegEvent(events, {
      title: "Novo evento GEG",
      dateTime: "",
      format: "online",
      status: "ideia",
      locationOrLink: "",
      subtasks: [],
      notes: "",
    });
    setEvents(nextEvents);
    setSelectedId(savedEvent.id);
    setStatusFilter("todos");
  }

  function updateSelectedEvent(patch: Partial<GegEventPage>) {
    if (!selectedEvent) return;
    const { nextEvents } = upsertGegEvent(
      events,
      {
        title: patch.title ?? selectedEvent.title,
        dateTime: patch.dateTime ?? selectedEvent.dateTime,
        format: patch.format ?? selectedEvent.format,
        status: patch.status ?? selectedEvent.status,
        locationOrLink: patch.locationOrLink ?? selectedEvent.locationOrLink,
        subtasks: patch.subtasks ?? selectedEvent.subtasks,
        notes: patch.notes ?? selectedEvent.notes,
      },
      selectedEvent.id
    );
    setEvents(nextEvents);
  }

  function handleDeleteEvent(id: string) {
    const next = deleteGegEvent(events, id);
    setEvents(next);
    if (selectedId === id) {
      setSelectedId(next[0]?.id ?? null);
    }
  }

  function handleAddSubtask() {
    if (!selectedEvent) return;
    const trimmed = newSubtaskText.trim();
    if (!trimmed) return;
    const nextSubtask: GegEventSubtask = {
      id: `sub-${Date.now()}`,
      text: trimmed,
      done: false,
    };
    updateSelectedEvent({ subtasks: [...selectedEvent.subtasks, nextSubtask] });
    setNewSubtaskText("");
  }

  function handleToggleSubtask(subId: string) {
    if (!selectedEvent) return;
    updateSelectedEvent({
      subtasks: selectedEvent.subtasks.map((st) =>
        st.id === subId ? { ...st, done: !st.done } : st
      ),
    });
  }

  function handleRemoveSubtask(subId: string) {
    if (!selectedEvent) return;
    updateSelectedEvent({
      subtasks: selectedEvent.subtasks.filter((st) => st.id !== subId),
    });
  }

  return (
    <div className="grid grid-cols-1 gap-4 lg:grid-cols-[260px_1fr]">
      <div className="space-y-3 rounded-xl border border-[#e4dfd4] bg-[#faf8f4] p-3">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-xs font-semibold uppercase tracking-wide text-[#525a69]">
            Eventos ({events.length})
          </h2>
          <button
            type="button"
            onClick={handleCreateEvent}
            className="inline-flex items-center gap-1 rounded-full bg-[#141923] px-2.5 py-1.5 text-xs font-medium text-white hover:bg-[#2455ff]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Novo evento</span>
          </button>
        </div>

        <select
          aria-label="Filtrar eventos por status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value as GegEventStatus | "todos")}
          className="w-full rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1.5 text-xs text-[#141923]"
        >
          <option value="todos">Todos os status</option>
          <option value="ideia">Ideia</option>
          <option value="planejando">Planejando</option>
          <option value="divulgado">Divulgado</option>
          <option value="realizado">Realizado</option>
        </select>

        {filteredEvents.length === 0 ? (
          <p className="rounded-lg border border-dashed border-[#e4dfd4] p-4 text-center text-xs text-[#525a69]">
            Nenhum evento aqui ainda. Clique em <strong>Novo evento</strong> para começar.
          </p>
        ) : (
          <ul className="space-y-1.5">
            {filteredEvents.map((ev) => {
              const isSelected = ev.id === selectedEvent?.id;
              const badge = STATUS_LABELS[ev.status];
              return (
                <li key={ev.id}>
                  <button
                    type="button"
                    onClick={() => setSelectedId(ev.id)}
                    className={`w-full rounded-lg border p-2.5 text-left transition-colors ${
                      isSelected
                        ? "border-[#2455ff] bg-white"
                        : "border-transparent bg-white/70 hover:border-[#e4dfd4] hover:bg-white"
                    }`}
                  >
                    <p className="truncate text-xs font-semibold text-[#141923]">
                      {ev.title || "Sem título"}
                    </p>
                    <div className="mt-1.5 flex items-center justify-between gap-2">
                      <span
                        className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${badge.className}`}
                      >
                        {badge.label}
                      </span>
                      <span className="text-[10px] text-[#78808f]">
                        {FORMAT_LABELS[ev.format]}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-5">
        {!selectedEvent ? (
          <div className="flex min-h-[320px] flex-col items-center justify-center space-y-3 text-center">
            <FileText className="h-8 w-8 text-[#78808f]" aria-hidden="true" />
            <div className="space-y-1">
              <p className="text-sm font-medium text-[#141923]">Mini Notion de Eventos do GEG</p>
              <p className="max-w-sm text-xs text-[#525a69]">
                Crie páginas para seus encontros, workshops e meetups do GEG com pauta, formato,
                link e checklist interno.
              </p>
            </div>
            <button
              type="button"
              onClick={handleCreateEvent}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3.5 py-2 text-xs font-medium text-white hover:bg-[#2455ff]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Criar primeiro evento</span>
            </button>
          </div>
        ) : (
          <div className="space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-[#e4dfd4] pb-4">
              <input
                type="text"
                aria-label="Título do evento"
                value={selectedEvent.title}
                onChange={(e) => updateSelectedEvent({ title: e.target.value })}
                placeholder="Nome do evento..."
                className="w-full text-xl font-semibold text-[#141923] placeholder:text-[#78808f] focus:outline-none"
              />
              <button
                type="button"
                onClick={() => handleDeleteEvent(selectedEvent.id)}
                aria-label={`Excluir evento ${selectedEvent.title}`}
                className="shrink-0 rounded-md p-1.5 text-[#9b9b97] hover:bg-red-50 hover:text-red-600"
              >
                <Trash2 className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="geg-event-datetime"
                  className="flex items-center gap-1.5 text-xs font-medium text-[#525a69]"
                >
                  <Calendar className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Data e horário</span>
                </label>
                <input
                  id="geg-event-datetime"
                  type="datetime-local"
                  value={selectedEvent.dateTime}
                  onChange={(e) => updateSelectedEvent({ dateTime: e.target.value })}
                  className="mt-1 w-full rounded-md border border-[#e4dfd4] px-2.5 py-1.5 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label htmlFor="geg-event-format" className="block text-xs font-medium text-[#525a69]">
                    Formato
                  </label>
                  <select
                    id="geg-event-format"
                    value={selectedEvent.format}
                    onChange={(e) =>
                      updateSelectedEvent({ format: e.target.value as GegEventFormat })
                    }
                    className="mt-1 w-full rounded-md border border-[#e4dfd4] px-2.5 py-1.5 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
                  >
                    <option value="online">Online</option>
                    <option value="presencial">Presencial</option>
                    <option value="hibrido">Híbrido</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="geg-event-status" className="block text-xs font-medium text-[#525a69]">
                    Status
                  </label>
                  <select
                    id="geg-event-status"
                    value={selectedEvent.status}
                    onChange={(e) =>
                      updateSelectedEvent({ status: e.target.value as GegEventStatus })
                    }
                    className="mt-1 w-full rounded-md border border-[#e4dfd4] px-2.5 py-1.5 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
                  >
                    <option value="ideia">Ideia</option>
                    <option value="planejando">Planejando</option>
                    <option value="divulgado">Divulgado</option>
                    <option value="realizado">Realizado</option>
                  </select>
                </div>
              </div>

              <div className="sm:col-span-2">
                <label
                  htmlFor="geg-event-location"
                  className="flex items-center gap-1.5 text-xs font-medium text-[#525a69]"
                >
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Local ou Link (Meet / Inscrição)</span>
                </label>
                <input
                  id="geg-event-location"
                  type="text"
                  value={selectedEvent.locationOrLink}
                  onChange={(e) => updateSelectedEvent({ locationOrLink: e.target.value })}
                  placeholder="Ex.: https://meet.google.com/... ou Auditório"
                  className="mt-1 w-full rounded-md border border-[#e4dfd4] px-2.5 py-1.5 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
                />
              </div>
            </div>

            <div className="space-y-2 border-t border-[#e4dfd4] pt-4">
              <h3 className="text-xs font-semibold uppercase tracking-wide text-[#525a69]">
                Checklist do evento
              </h3>

              {selectedEvent.subtasks.length > 0 ? (
                <ul className="space-y-1.5">
                  {selectedEvent.subtasks.map((st) => (
                    <li key={st.id} className="flex items-center justify-between gap-2 text-xs">
                      <button
                        type="button"
                        onClick={() => handleToggleSubtask(st.id)}
                        className="flex items-center gap-2 text-left"
                      >
                        <span
                          className={`inline-flex h-4 w-4 items-center justify-center rounded border ${
                            st.done
                              ? "border-[#2455ff] bg-[#141923] text-white"
                              : "border-[#cfcfcb] bg-white"
                          }`}
                        >
                          {st.done ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                        </span>
                        <span className={st.done ? "text-[#78808f] line-through" : "text-[#141923]"}>
                          {st.text}
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleRemoveSubtask(st.id)}
                        aria-label={`Remover subtarefa ${st.text}`}
                        className="text-[#9b9b97] hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>
              ) : null}

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newSubtaskText}
                  onChange={(e) => setNewSubtaskText(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddSubtask();
                    }
                  }}
                  placeholder="Adicionar tarefa do evento (ex.: Criar arte, Abrir formulário...)"
                  aria-label="Nova tarefa do evento"
                  className="flex-1 rounded-md border border-[#e4dfd4] px-2.5 py-1.5 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={handleAddSubtask}
                  className="rounded-md border border-[#e4dfd4] bg-[#faf8f4] px-3 py-1.5 text-xs font-medium text-[#141923] hover:bg-[#f1f1ef]"
                >
                  Adicionar
                </button>
              </div>
            </div>

            <div className="space-y-1.5 border-t border-[#e4dfd4] pt-4">
              <label htmlFor="geg-event-notes" className="block text-xs font-semibold uppercase tracking-wide text-[#525a69]">
                Pauta e Anotações livres
              </label>
              <textarea
                id="geg-event-notes"
                rows={6}
                value={selectedEvent.notes}
                onChange={(e) => updateSelectedEvent({ notes: e.target.value })}
                placeholder="Escreva aqui a pauta do encontro, palestrantes, links de apresentação, ideias..."
                className="w-full rounded-md border border-[#e4dfd4] bg-[#faf8f4] p-3 text-xs leading-relaxed text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

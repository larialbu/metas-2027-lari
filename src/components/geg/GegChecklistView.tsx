"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Check, ExternalLink, Mail, Plus, Trash2 } from "lucide-react";
import {
  createDefaultGegChecklist,
  loadGegChecklist,
  saveGegChecklist,
} from "@/lib/geg-storage";
import type { GegChecklistItem } from "@/types/geg";

/** Interactive onboarding checklist for Certified GEG Leaders with official links. */
export function GegChecklistView() {
  const [items, setItems] = useState<GegChecklistItem[]>(() => createDefaultGegChecklist());
  const [newTaskTitle, setNewTaskTitle] = useState("");
  const [newTaskUrl, setNewTaskUrl] = useState("");

  useEffect(() => {
    setItems(loadGegChecklist());
  }, []);

  function updateAndSave(next: GegChecklistItem[]) {
    setItems(next);
    saveGegChecklist(next);
  }

  function toggleItem(id: string) {
    updateAndSave(
      items.map((item) =>
        item.id === id ? { ...item, completed: !item.completed } : item
      )
    );
  }

  function updateNotes(id: string, notes: string) {
    updateAndSave(
      items.map((item) => (item.id === id ? { ...item, notes } : item))
    );
  }

  function handleAddCustomItem(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmedTitle = newTaskTitle.trim();
    if (!trimmedTitle) return;

    const trimmedUrl = newTaskUrl.trim();
    const created: GegChecklistItem = {
      id: `custom-${Date.now()}`,
      title: trimmedTitle,
      description: "Tarefa adicionada manualmente.",
      url: trimmedUrl || undefined,
      urlLabel: trimmedUrl ? "Abrir link" : undefined,
      completed: false,
      notes: "",
      isCustom: true,
    };

    updateAndSave([...items, created]);
    setNewTaskTitle("");
    setNewTaskUrl("");
  }

  function handleDeleteCustomItem(id: string) {
    updateAndSave(items.filter((item) => item.id !== id));
  }

  const completedCount = items.filter((item) => item.completed).length;
  const progressPercent = items.length > 0 ? Math.round((completedCount / items.length) * 100) : 0;

  return (
    <div className="space-y-6">
      <div className="rounded-xl border border-[#e4dfd4] bg-[#faf8f4] p-4">
        <div className="flex items-center justify-between text-xs font-medium text-[#141923]">
          <span>Progresso de onboarding — Líder GEG Certificado</span>
          <span data-testid="geg-checklist-progress">
            {completedCount} de {items.length} concluídos ({progressPercent}%)
          </span>
        </div>
        <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e4dfd4]">
          <div
            className="h-full rounded-full bg-[#141923] transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
      </div>

      <ul className="space-y-3">
        {items.map((item) => (
          <li
            key={item.id}
            className={`rounded-xl border p-4 transition-colors ${
              item.completed
                ? "border-[#e4dfd4] bg-[#faf8f4]"
                : "border-[#e4dfd4] bg-white"
            }`}
          >
            <div className="flex items-start gap-3">
              <button
                type="button"
                role="checkbox"
                aria-checked={item.completed}
                aria-label={`Marcar "${item.title}" como ${
                  item.completed ? "pendente" : "concluído"
                }`}
                onClick={() => toggleItem(item.id)}
                className={`mt-0.5 inline-flex h-5 w-5 shrink-0 items-center justify-center rounded border transition-colors ${
                  item.completed
                    ? "border-[#2455ff] bg-[#141923] text-white"
                    : "border-[#cfcfcb] bg-white hover:border-[#2455ff]"
                }`}
              >
                {item.completed ? <Check className="h-3.5 w-3.5" aria-hidden="true" /> : null}
              </button>

              <div className="min-w-0 flex-1 space-y-2">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <h3
                    className={`text-sm font-semibold ${
                      item.completed ? "text-[#78808f] line-through" : "text-[#141923]"
                    }`}
                  >
                    {item.title}
                  </h3>

                  <div className="flex items-center gap-2">
                    {item.url ? (
                      <a
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-[#e4dfd4] bg-[#faf8f4] px-2.5 py-1 text-xs font-medium text-[#141923] transition-colors hover:bg-[#f1f1ef]"
                      >
                        <span>{item.urlLabel ?? "Abrir link"}</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}

                    {item.isCustom ? (
                      <button
                        type="button"
                        onClick={() => handleDeleteCustomItem(item.id)}
                        aria-label={`Remover ${item.title}`}
                        className="rounded p-1 text-[#9b9b97] hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    ) : null}
                  </div>
                </div>

                <p className="text-xs leading-relaxed text-[#525a69]">{item.description}</p>

                <input
                  type="text"
                  value={item.notes}
                  onChange={(e) => updateNotes(item.id, e.target.value)}
                  placeholder="Anotação pessoal (ex.: enviado em 05/01, aguardando retorno...)"
                  aria-label={`Anotação para ${item.title}`}
                  className="w-full rounded-md border border-[#ecece9] bg-[#faf8f4] px-2.5 py-1.5 text-xs text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:bg-white focus:outline-none"
                />
              </div>
            </div>
          </li>
        ))}
      </ul>

      <form
        onSubmit={handleAddCustomItem}
        className="flex flex-wrap items-center gap-2 rounded-xl border border-dashed border-[#e4dfd4] bg-[#faf8f4] p-3.5"
      >
        <input
          type="text"
          value={newTaskTitle}
          onChange={(e) => setNewTaskTitle(e.target.value)}
          placeholder="Adicionar nova tarefa ao checklist..."
          aria-label="Nova tarefa do checklist GEG"
          className="min-w-[200px] flex-1 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:outline-none"
        />
        <input
          type="url"
          value={newTaskUrl}
          onChange={(e) => setNewTaskUrl(e.target.value)}
          placeholder="Link opcional (https://...)"
          aria-label="Link opcional da tarefa"
          className="min-w-[180px] flex-1 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:outline-none"
        />
        <button
          type="submit"
          className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2455ff]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Adicionar</span>
        </button>
      </form>

      <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
        <h3 className="text-xs font-semibold uppercase tracking-wide text-[#525a69]">
          Contatos úteis — Equipe GEG
        </h3>
        <div className="mt-2 flex flex-wrap gap-4 text-xs text-[#141923]">
          <a
            href="mailto:sabinahussaini@google.com"
            className="inline-flex items-center gap-1.5 hover:underline"
          >
            <Mail className="h-3.5 w-3.5 text-[#525a69]" aria-hidden="true" />
            <span>Sabina Hussaini (GEG Global): sabinahussaini@google.com</span>
          </a>
          <a
            href="mailto:gfe-communities@google.com"
            className="inline-flex items-center gap-1.5 hover:underline"
          >
            <Mail className="h-3.5 w-3.5 text-[#525a69]" aria-hidden="true" />
            <span>Dúvidas gerais: gfe-communities@google.com</span>
          </a>
        </div>
      </div>
    </div>
  );
}

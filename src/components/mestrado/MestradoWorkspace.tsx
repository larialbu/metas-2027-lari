"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  BookOpen,
  Check,
  ExternalLink,
  FileText,
  Link2,
  Plus,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { AreaMeta2027 } from "@/config/areas";
import {
  DISSERTACAO_DOC_URL,
  DISSERTACAO_TITLE,
  createDefaultMestradoState,
  loadMestradoState,
  saveMestradoState,
} from "@/lib/mestrado-storage";
import { SHEETS_SYNCED_EVENT } from "@/lib/sheets-client-sync";
import type { MestradoDocSnapshot, MestradoState } from "@/types/mestrado";
import { AreaIcon } from "../AreaIcon";

interface MestradoWorkspaceProps {
  area: AreaMeta2027;
}

/** Workspace for tracking the Master's dissertation (Google Docs sync, notes, and defense checklist). */
export function MestradoWorkspace({ area }: MestradoWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<"dissertacao" | "anotacoes" | "links">(
    "dissertacao"
  );
  const [state, setState] = useState<MestradoState>(() => createDefaultMestradoState());
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [newTaskText, setNewTaskText] = useState("");
  const [newLinkTitle, setNewLinkTitle] = useState("");
  const [newLinkUrl, setNewLinkUrl] = useState("");

  useEffect(() => {
    setState(loadMestradoState());
    const handleSynced = () => {
      setState(loadMestradoState());
    };
    window.addEventListener(SHEETS_SYNCED_EVENT, handleSynced);
    return () => {
      window.removeEventListener(SHEETS_SYNCED_EVENT, handleSynced);
    };
  }, []);

  function updateAndSave(patch: Partial<MestradoState>) {
    const next: MestradoState = { ...state, ...patch };
    setState(next);
    saveMestradoState(next);
  }

  async function handleSyncDoc() {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const response = await fetch("/api/mestrado/doc");
      const payload = (await response.json()) as MestradoDocSnapshot & { error?: string };

      if (!response.ok || !payload.content) {
        setSyncError(payload.error ?? "Não foi possível carregar a dissertação.");
        return;
      }

      updateAndSave({ docSnapshot: payload });
    } catch {
      setSyncError("Erro de conexão ao consultar o Google Docs.");
    } finally {
      setIsSyncing(false);
    }
  }

  function toggleTask(id: string) {
    updateAndSave({
      tasks: state.tasks.map((t) => (t.id === id ? { ...t, done: !t.done } : t)),
    });
  }

  function handleAddTask() {
    const trimmed = newTaskText.trim();
    if (!trimmed) return;
    updateAndSave({
      tasks: [...state.tasks, { id: `m-task-${Date.now()}`, text: trimmed, done: false }],
    });
    setNewTaskText("");
  }

  function removeTask(id: string) {
    updateAndSave({ tasks: state.tasks.filter((t) => t.id !== id) });
  }

  function handleAddLink(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newLinkTitle.trim() || !newLinkUrl.trim()) return;
    updateAndSave({
      links: [
        ...state.links,
        { id: `m-link-${Date.now()}`, title: newLinkTitle.trim(), url: newLinkUrl.trim() },
      ],
    });
    setNewLinkTitle("");
    setNewLinkUrl("");
  }

  function removeLink(id: string) {
    updateAndSave({ links: state.links.filter((l) => l.id !== id) });
  }

  const doc = state.docSnapshot;

  return (
    <section className="space-y-6">
      <header className="space-y-3 border-b border-[#e4dfd4] pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-start gap-3">
            <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-[#f7b924]/40 bg-[#f7b924]/15 text-[#a16207]">
              <AreaIcon name={area.icon} className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#141923] sm:text-3xl">
                {area.title}
              </h1>
              <p className="mt-1 max-w-2xl text-xs font-medium text-[#525a69]">
                {DISSERTACAO_TITLE} · CIn-UFPE
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={handleSyncDoc}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2455ff] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{isSyncing ? "Puxando..." : "Atualizar do Google Docs"}</span>
            </button>

            <a
              href={DISSERTACAO_DOC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-xs font-medium text-[#141923] transition-colors hover:bg-[#faf8f4]"
            >
              <span>Abrir no Docs</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {syncError ? (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900"
        >
          {syncError}
        </div>
      ) : null}

      <div
        role="tablist"
        aria-label="Seções do Mestrado"
        className="flex flex-wrap items-center gap-2 border-b border-[#e4dfd4] pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "dissertacao"}
          onClick={() => setActiveTab("dissertacao")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "dissertacao"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <FileText className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Dissertação</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "anotacoes"}
          onClick={() => setActiveTab("anotacoes")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "anotacoes"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Anotações &amp; Entregas</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "links"}
          onClick={() => setActiveTab("links")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "links"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Referências &amp; Links ({state.links.length})</span>
        </button>
      </div>

      {activeTab === "dissertacao" ? (
        <div className="space-y-4">
          {!doc ? (
            <div className="rounded-xl border border-dashed border-[#e4dfd4] bg-[#faf8f4] p-8 text-center">
              <FileText className="mx-auto h-8 w-8 text-[#9b9b97]" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-[#141923]">
                Puxar texto e estrutura da dissertação
              </p>
              <p className="mx-auto mt-1 max-w-md text-xs text-[#525a69]">
                Clique em <strong>Atualizar do Google Docs</strong> acima para importar o conteúdo
                mais recente da sua dissertação, contagem de palavras e seções.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
                  <p className="text-xs text-[#525a69]">Palavras</p>
                  <p className="mt-1 text-lg font-semibold text-[#141923]">
                    {doc.wordCount.toLocaleString("pt-BR")}
                  </p>
                </div>
                <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
                  <p className="text-xs text-[#525a69]">Páginas estimadas</p>
                  <p className="mt-1 text-lg font-semibold text-[#141923]">
                    ~{doc.estimatedPages}
                  </p>
                </div>
                <div className="col-span-2 rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4 sm:col-span-1">
                  <p className="text-xs text-[#525a69]">Seções detectadas</p>
                  <p className="mt-1 text-lg font-semibold text-[#141923]">
                    {doc.sections.length}
                  </p>
                </div>
              </div>

              {doc.sections.length > 0 ? (
                <div className="rounded-xl border border-[#e4dfd4] bg-[#faf8f4] p-4">
                  <h2 className="text-xs font-semibold uppercase tracking-wide text-[#525a69]">
                    Estrutura identificada
                  </h2>
                  <ul className="mt-2 grid grid-cols-1 gap-1 sm:grid-cols-2">
                    {doc.sections.map((sec) => (
                      <li key={sec} className="truncate text-xs text-[#141923]">
                        • {sec}
                      </li>
                    ))}
                  </ul>
                </div>
              ) : null}

              <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-5">
                <h2 className="mb-3 text-xs font-semibold uppercase tracking-wide text-[#525a69]">
                  Texto importado do Google Docs
                </h2>
                <div
                  data-testid="dissertacao-content"
                  className="max-h-[460px] overflow-y-auto whitespace-pre-wrap rounded-lg border border-[#f2efe8] bg-[#faf8f4] p-4 text-xs leading-relaxed text-[#141923]"
                >
                  {doc.content}
                </div>
              </div>
            </div>
          )}
        </div>
      ) : null}

      {activeTab === "anotacoes" ? (
        <div className="space-y-5">
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
              <label
                htmlFor="mestrado-notes"
                className="block text-xs font-semibold uppercase tracking-wide text-[#525a69]"
              >
                Anotações gerais da dissertação
              </label>
              <textarea
                id="mestrado-notes"
                rows={7}
                value={state.notes}
                onChange={(e) => updateAndSave({ notes: e.target.value })}
                placeholder="Ideias de escrita, ajustes nos capítulos, pontos para revisar..."
                className="mt-2 w-full rounded-lg border border-[#ecece9] bg-[#faf8f4] p-3 text-xs leading-relaxed text-[#141923] focus:border-[#2455ff] focus:bg-white focus:outline-none"
              />
            </div>

            <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
              <label
                htmlFor="mestrado-advisor-notes"
                className="block text-xs font-semibold uppercase tracking-wide text-[#525a69]"
              >
                Feedbacks do orientador / banca
              </label>
              <textarea
                id="mestrado-advisor-notes"
                rows={7}
                value={state.advisorNotes}
                onChange={(e) => updateAndSave({ advisorNotes: e.target.value })}
                placeholder="Registre aqui os apontamentos de reuniões de orientação e da banca..."
                className="mt-2 w-full rounded-lg border border-[#ecece9] bg-[#faf8f4] p-3 text-xs leading-relaxed text-[#141923] focus:border-[#2455ff] focus:bg-white focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-3 rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-5">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#525a69]">
              Checklist de entregas para finalização
            </h2>

            <ul className="space-y-2">
              {state.tasks.map((task) => (
                <li key={task.id} className="flex items-center justify-between gap-2 text-xs">
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.done}
                    onClick={() => toggleTask(task.id)}
                    className="flex items-center gap-2.5 text-left"
                  >
                    <span
                      className={`inline-flex h-4 w-4 items-center justify-center rounded border ${
                        task.done
                          ? "border-[#2455ff] bg-[#141923] text-white"
                          : "border-[#cfcfcb] bg-white"
                      }`}
                    >
                      {task.done ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                    </span>
                    <span className={task.done ? "text-[#78808f] line-through" : "text-[#141923]"}>
                      {task.text}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => removeTask(task.id)}
                    aria-label={`Remover tarefa ${task.text}`}
                    className="text-[#9b9b97] hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                </li>
              ))}
            </ul>

            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={newTaskText}
                onChange={(e) => setNewTaskText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddTask();
                  }
                }}
                placeholder="Nova pendência da dissertação..."
                aria-label="Nova pendência do mestrado"
                className="flex-1 rounded-md border border-[#e4dfd4] px-3 py-1.5 text-xs text-[#141923]"
              />
              <button
                type="button"
                onClick={handleAddTask}
                className="rounded-full bg-[#141923] px-3 py-1.5 text-xs font-medium text-white"
              >
                Adicionar
              </button>
            </div>
          </div>
        </div>
      ) : null}

      {activeTab === "links" ? (
        <div className="space-y-4">
          <form
            onSubmit={handleAddLink}
            className="flex flex-wrap gap-2 rounded-xl border border-dashed border-[#e4dfd4] bg-[#faf8f4] p-3.5"
          >
            <input
              type="text"
              value={newLinkTitle}
              onChange={(e) => setNewLinkTitle(e.target.value)}
              placeholder="Título (ex.: Repositório, Artigo base...)"
              aria-label="Título do link do mestrado"
              className="min-w-[180px] flex-1 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs"
            />
            <input
              type="url"
              value={newLinkUrl}
              onChange={(e) => setNewLinkUrl(e.target.value)}
              placeholder="https://..."
              aria-label="URL do link do mestrado"
              className="min-w-[220px] flex-1 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs"
            />
            <button
              type="submit"
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3 py-1.5 text-xs font-medium text-white"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Adicionar link</span>
            </button>
          </form>

          <ul className="space-y-2">
            {state.links.map((link) => (
              <li
                key={link.id}
                className="flex items-center justify-between gap-3 rounded-xl border border-[#e4dfd4] bg-white px-4 py-3"
              >
                <a
                  href={link.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 text-xs font-medium text-[#141923] hover:underline"
                >
                  <ExternalLink className="h-3.5 w-3.5 text-[#525a69]" aria-hidden="true" />
                  <span>{link.title}</span>
                </a>

                <button
                  type="button"
                  onClick={() => removeLink(link.id)}
                  aria-label={`Remover link ${link.title}`}
                  className="text-[#9b9b97] hover:text-red-600"
                >
                  <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                </button>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </section>
  );
}

"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  ExternalLink,
  Film,
  Image as ImageIcon,
  LayoutGrid,
  Lightbulb,
  List,
  Plus,
  Search,
  Trash2,
} from "lucide-react";
import {
  createDefaultContentIdeas,
  deleteContentIdea,
  getEmbedPreviewUrl,
  loadContentIdeas,
  upsertContentIdea,
} from "@/lib/content-ideas-storage";
import type {
  ContentIdeaCategory,
  ContentIdeaItem,
  ContentIdeaStatus,
} from "@/types/content-ideas";

const CATEGORY_META: Record<
  ContentIdeaCategory,
  { label: string; className: string }
> = {
  video: { label: "Vídeo / Reels", className: "border-purple-200 bg-purple-50 text-purple-800" },
  post: { label: "Post", className: "border-sky-200 bg-sky-50 text-sky-800" },
  dica_video: { label: "Dica de vídeo", className: "border-amber-200 bg-amber-50 text-amber-800" },
};

const IDEA_STATUS_OPTIONS: readonly { value: ContentIdeaStatus; label: string }[] = [
  { value: "ideia", label: "Ideia" },
  { value: "roteirizando", label: "Roteirizando" },
  { value: "pronto", label: "Gravado / Pronto" },
  { value: "postado", label: "Postado" },
];

/** Repository of saved video, post, and video-tip ideas with embed previews and grid/list view. */
export function ContentIdeasView() {
  const [ideas, setIdeas] = useState<ContentIdeaItem[]>(() => createDefaultContentIdeas());
  const [viewMode, setViewMode] = useState<"grade" | "lista">("grade");
  const [categoryFilter, setCategoryFilter] = useState<ContentIdeaCategory | "todas">("todas");
  const [statusFilter, setStatusFilter] = useState<ContentIdeaStatus | "todos">("todos");
  const [searchQuery, setSearchQuery] = useState("");

  const [newTitle, setNewTitle] = useState("");
  const [newCategory, setNewCategory] = useState<ContentIdeaCategory>("video");
  const [newUrl, setNewUrl] = useState("");
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  useEffect(() => {
    setIdeas(loadContentIdeas());
  }, []);

  const filteredIdeas = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ideas.filter((item) => {
      if (categoryFilter !== "todas" && item.category !== categoryFilter) return false;
      if (statusFilter !== "todos" && item.status !== statusFilter) return false;
      if (q && !item.title.toLowerCase().includes(q) && !item.notes.toLowerCase().includes(q)) {
        return false;
      }
      return true;
    });
  }, [ideas, categoryFilter, statusFilter, searchQuery]);

  const counts = useMemo(
    () => ({
      video: ideas.filter((i) => i.category === "video").length,
      post: ideas.filter((i) => i.category === "post").length,
      dica_video: ideas.filter((i) => i.category === "dica_video").length,
    }),
    [ideas]
  );

  function handleAddIdea(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!newTitle.trim()) {
      setErrorMsg("Informe o título da ideia.");
      return;
    }
    setErrorMsg(null);
    setIdeas(
      upsertContentIdea(ideas, {
        title: newTitle.trim(),
        category: newCategory,
        url: newUrl.trim(),
        status: "ideia",
        notes: "",
      })
    );
    setNewTitle("");
    setNewUrl("");
  }

  function updateIdea(item: ContentIdeaItem, patch: Partial<ContentIdeaItem>) {
    setIdeas(
      upsertContentIdea(
        ideas,
        {
          title: patch.title ?? item.title,
          category: patch.category ?? item.category,
          url: patch.url ?? item.url,
          status: patch.status ?? item.status,
          notes: patch.notes ?? item.notes,
        },
        item.id
      )
    );
  }

  function handleDelete(id: string) {
    setIdeas(deleteContentIdea(ideas, id));
  }

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-3 gap-3">
        <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-[#525a69]">
            <Film className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Vídeos / Reels</span>
          </div>
          <p className="mt-1 text-lg font-semibold text-[#141923]">{counts.video}</p>
        </div>

        <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-[#525a69]">
            <ImageIcon className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Posts</span>
          </div>
          <p className="mt-1 text-lg font-semibold text-[#141923]">{counts.post}</p>
        </div>

        <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-3.5">
          <div className="flex items-center gap-1.5 text-xs text-[#525a69]">
            <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Dicas de vídeo</span>
          </div>
          <p className="mt-1 text-lg font-semibold text-[#141923]">{counts.dica_video}</p>
        </div>
      </div>

      <form
        onSubmit={handleAddIdea}
        className="space-y-2.5 rounded-xl border border-dashed border-[#e4dfd4] bg-[#faf8f4] p-4"
        noValidate
      >
        <p className="text-xs font-semibold text-[#141923]">Salvar nova ideia ou referência</p>
        <div className="flex flex-wrap gap-2">
          <input
            type="text"
            value={newTitle}
            onChange={(e) => {
              setNewTitle(e.target.value);
              if (errorMsg) setErrorMsg(null);
            }}
            placeholder="Título da ideia..."
            aria-label="Título da nova ideia"
            className="min-w-[200px] flex-1 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
          />

          <select
            aria-label="Categoria da nova ideia"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value as ContentIdeaCategory)}
            className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1.5 text-xs text-[#141923]"
          >
            <option value="video">Vídeo / Reels</option>
            <option value="post">Post</option>
            <option value="dica_video">Dica de vídeo</option>
          </select>

          <input
            type="url"
            value={newUrl}
            onChange={(e) => setNewUrl(e.target.value)}
            placeholder="Link de referência (Instagram, TikTok...)"
            aria-label="Link da nova ideia"
            className="min-w-[220px] flex-1 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
          />

          <button
            type="submit"
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#2455ff]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Salvar ideia</span>
          </button>
        </div>
        {errorMsg ? (
          <p role="alert" className="text-xs font-medium text-red-600">
            {errorMsg}
          </p>
        ) : null}
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5">
          {(
            [
              { key: "todas", label: `Todas (${ideas.length})` },
              { key: "video", label: `Vídeos (${counts.video})` },
              { key: "post", label: `Posts (${counts.post})` },
              { key: "dica_video", label: `Dicas (${counts.dica_video})` },
            ] as const
          ).map((btn) => (
            <button
              key={btn.key}
              type="button"
              onClick={() => setCategoryFilter(btn.key)}
              className={`rounded-md px-2.5 py-1 text-xs font-medium transition-colors ${
                categoryFilter === btn.key
                  ? "bg-[#141923] text-white"
                  : "border border-[#e4dfd4] bg-white text-[#525a69] hover:bg-[#faf8f4]"
              }`}
            >
              {btn.label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <div className="relative">
            <Search
              className="pointer-events-none absolute left-2.5 top-2 h-3.5 w-3.5 text-[#9b9b97]"
              aria-hidden="true"
            />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Buscar ideia..."
              aria-label="Buscar ideias"
              className="rounded-full border border-[#e4dfd4] bg-white py-1.5 pl-8 pr-3 text-xs text-[#141923]"
            />
          </div>

          <select
            aria-label="Filtrar ideias por status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as ContentIdeaStatus | "todos")}
            className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1.5 text-xs text-[#141923]"
          >
            <option value="todos">Todos os status</option>
            {IDEA_STATUS_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>

          <div
            role="group"
            aria-label="Modo de visualização"
            className="inline-flex rounded-full border border-[#e4dfd4] bg-white p-0.5"
          >
            <button
              type="button"
              onClick={() => setViewMode("grade")}
              aria-pressed={viewMode === "grade"}
              aria-label="Ver em grade"
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors ${
                viewMode === "grade"
                  ? "bg-[#141923] text-white"
                  : "text-[#525a69] hover:text-[#141923]"
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Grade</span>
            </button>
            <button
              type="button"
              onClick={() => setViewMode("lista")}
              aria-pressed={viewMode === "lista"}
              aria-label="Ver em lista"
              className={`inline-flex items-center gap-1 rounded px-2 py-1 text-xs font-medium transition-colors ${
                viewMode === "lista"
                  ? "bg-[#141923] text-white"
                  : "text-[#525a69] hover:text-[#141923]"
              }`}
            >
              <List className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Lista</span>
            </button>
          </div>
        </div>
      </div>

      <ul
        data-testid="ideas-container"
        className={
          viewMode === "grade"
            ? "grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3"
            : "space-y-3"
        }
      >
        {filteredIdeas.map((idea) => {
          const catMeta = CATEGORY_META[idea.category];
          const embedUrl = getEmbedPreviewUrl(idea.url);

          return (
            <li
              key={idea.id}
              className={`overflow-hidden rounded-xl border border-[#e4dfd4] bg-white ${
                viewMode === "lista" ? "flex flex-col sm:flex-row" : "flex flex-col"
              }`}
            >
              {embedUrl ? (
                <div
                  className={
                    viewMode === "grade"
                      ? "h-[360px] w-full border-b border-[#f2efe8] bg-[#faf8f4]"
                      : "h-[220px] w-full shrink-0 border-b border-[#f2efe8] bg-[#faf8f4] sm:h-auto sm:w-48 sm:border-b-0 sm:border-r"
                  }
                >
                  <iframe
                    src={embedUrl}
                    title={`Prévia de ${idea.title}`}
                    loading="lazy"
                    allowFullScreen
                    className="h-full w-full border-0"
                  />
                </div>
              ) : null}

              <div className="flex flex-1 flex-col justify-between gap-3 p-4">
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold leading-snug text-[#141923]">
                      {idea.title}
                    </h3>
                    <button
                      type="button"
                      onClick={() => handleDelete(idea.id)}
                      aria-label={`Excluir ideia ${idea.title}`}
                      className="shrink-0 rounded p-1 text-[#9b9b97] hover:bg-red-50 hover:text-red-600"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    <span
                      className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${catMeta.className}`}
                    >
                      {catMeta.label}
                    </span>

                    <select
                      aria-label={`Status de ${idea.title}`}
                      value={idea.status}
                      onChange={(e) =>
                        updateIdea(idea, { status: e.target.value as ContentIdeaStatus })
                      }
                      className="rounded-md border border-[#e4dfd4] bg-[#faf8f4] px-2 py-0.5 text-[11px] text-[#141923]"
                    >
                      {IDEA_STATUS_OPTIONS.map((opt) => (
                        <option key={opt.value} value={opt.value}>
                          {opt.label}
                        </option>
                      ))}
                    </select>

                    {idea.url ? (
                      <a
                        href={idea.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 rounded-md border border-[#e4dfd4] bg-[#faf8f4] px-2 py-0.5 text-[11px] font-medium text-[#141923] hover:bg-[#f1f1ef]"
                      >
                        <span>Abrir</span>
                        <ExternalLink className="h-3 w-3" aria-hidden="true" />
                      </a>
                    ) : null}
                  </div>
                </div>

                <input
                  type="text"
                  value={idea.notes}
                  onChange={(e) => updateIdea(idea, { notes: e.target.value })}
                  placeholder="Roteiro rápido, áudio, legenda..."
                  aria-label={`Anotações de ${idea.title}`}
                  className="w-full rounded-md border border-[#ecece9] bg-[#faf8f4] px-2.5 py-1.5 text-xs text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:bg-white focus:outline-none"
                />
              </div>
            </li>
          );
        })}
      </ul>
    </div>
  );
}

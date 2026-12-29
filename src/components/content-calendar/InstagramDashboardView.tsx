"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  BarChart3,
  Bookmark,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Eye,
  Heart,
  Info,
  Plus,
  RefreshCw,
  Trash2,
  Users,
} from "lucide-react";
import {
  computePostEngagementRate,
  createDefaultInstagramState,
  loadInstagramState,
  saveInstagramState,
} from "@/lib/instagram-storage";
import type {
  InstagramDashboardState,
  InstagramPostFormat,
  InstagramPostMetric,
} from "@/types/instagram-dashboard";

/** Professional Instagram dashboard (@lari.devcode) with manual tracking and saved Meta API setup guide. */
export function InstagramDashboardView() {
  const [state, setState] = useState<InstagramDashboardState>(() =>
    createDefaultInstagramState()
  );
  const [isGuideOpen, setIsGuideOpen] = useState(true);
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncMessage, setSyncMessage] = useState<string | null>(null);

  const [postTitle, setPostTitle] = useState("");
  const [postFormat, setPostFormat] = useState<InstagramPostFormat>("Reels");
  const [postDate, setPostDate] = useState("");
  const [postReach, setPostReach] = useState("");
  const [postLikes, setPostLikes] = useState("");
  const [postComments, setPostComments] = useState("");
  const [postSaves, setPostSaves] = useState("");
  const [postShares, setPostShares] = useState("");

  useEffect(() => {
    setState(loadInstagramState());
    if (process.env.NODE_ENV !== "test") {
      void handleSyncApi(true);
    }
  }, []);

  function updateAndSave(patch: Partial<InstagramDashboardState>) {
    const next: InstagramDashboardState = { ...state, ...patch };
    setState(next);
    saveInstagramState(next);
  }

  const avgEngagementRate = useMemo(() => {
    if (state.posts.length === 0) return 0;
    const sum = state.posts.reduce((acc, p) => acc + computePostEngagementRate(p), 0);
    return Number((sum / state.posts.length).toFixed(2));
  }, [state.posts]);

  const totalSaves = useMemo(
    () => state.posts.reduce((acc, p) => acc + p.saves, 0),
    [state.posts]
  );

  async function handleSyncApi(silent = false) {
    setIsSyncing(true);
    if (!silent) setSyncMessage(null);
    try {
      const res = await fetch("/api/instagram/insights", { cache: "no-store" });
      const data = (await res.json()) as {
        configured?: boolean;
        followers?: number;
        posts?: InstagramPostMetric[];
        error?: string;
      };
      if (!res.ok) {
        if (!silent) {
          setSyncMessage(
            data.error ?? "API não configurada ainda. Use os campos manuais enquanto não ativa."
          );
        }
        return;
      }
      const current = loadInstagramState();
      const patch: Partial<InstagramDashboardState> = {};
      if (typeof data.followers === "number" && data.followers > 0) {
        patch.followers = data.followers;
      }
      if (Array.isArray(data.posts) && data.posts.length > 0) {
        patch.posts = data.posts;
      }
      const next: InstagramDashboardState = { ...current, ...patch };
      setState(next);
      saveInstagramState(next);
      if (!silent) {
        setSyncMessage("Dados atualizados via Instagram Graph API.");
      }
    } catch {
      if (!silent) {
        setSyncMessage("Erro ao consultar a rota /api/instagram/insights.");
      }
    } finally {
      setIsSyncing(false);
    }
  }

  function handleAddPost(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!postTitle.trim()) return;

    const newPost: InstagramPostMetric = {
      id: `ig-post-${Date.now()}`,
      title: postTitle.trim(),
      format: postFormat,
      date: postDate || new Date().toISOString().slice(0, 10),
      reach: Number(postReach) || 0,
      likes: Number(postLikes) || 0,
      comments: Number(postComments) || 0,
      saves: Number(postSaves) || 0,
      shares: Number(postShares) || 0,
    };

    updateAndSave({ posts: [newPost, ...state.posts] });
    setPostTitle("");
    setPostReach("");
    setPostLikes("");
    setPostComments("");
    setPostSaves("");
    setPostShares("");
  }

  function handleDeletePost(id: string) {
    updateAndSave({ posts: state.posts.filter((p) => p.id !== id) });
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-lg font-semibold text-[#141923]">
            Painel Profissional — {state.handle}
          </h2>
          <p className="text-xs text-[#525a69]">
            Acompanhe seguidores, alcance, engajamento e desempenho dos seus conteúdos.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleSyncApi(false)}
            disabled={isSyncing}
            className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3 py-2 text-xs font-medium text-white hover:bg-[#2455ff] disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>{isSyncing ? "Sincronizando..." : "Atualizar via API"}</span>
          </button>

          <a
            href="https://www.instagram.com/lari.devcode/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-xs font-medium text-[#141923] hover:bg-[#faf8f4]"
          >
            <span>Abrir @lari.devcode</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </div>

      {syncMessage ? (
        <div
          role="status"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900"
        >
          {syncMessage}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#525a69]">
            <Users className="h-3.5 w-3.5" aria-hidden="true" />
            <label htmlFor="ig-followers">Seguidores</label>
          </div>
          <input
            id="ig-followers"
            type="number"
            min="0"
            value={state.followers || ""}
            placeholder="0"
            onChange={(e) => updateAndSave({ followers: Number(e.target.value) || 0 })}
            className="mt-1.5 w-full border-b border-transparent bg-transparent text-lg font-semibold text-[#141923] focus:border-[#2455ff] focus:outline-none"
          />
        </div>

        <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#525a69]">
            <Eye className="h-3.5 w-3.5" aria-hidden="true" />
            <label htmlFor="ig-reach">Alcance (30d)</label>
          </div>
          <input
            id="ig-reach"
            type="number"
            min="0"
            value={state.reach30d || ""}
            placeholder="0"
            onChange={(e) => updateAndSave({ reach30d: Number(e.target.value) || 0 })}
            className="mt-1.5 w-full border-b border-transparent bg-transparent text-lg font-semibold text-[#141923] focus:border-[#2455ff] focus:outline-none"
          />
        </div>

        <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#525a69]">
            <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Engajamento médio</span>
          </div>
          <p className="mt-1.5 text-lg font-semibold text-emerald-700" data-testid="ig-avg-eng">
            {avgEngagementRate}%
          </p>
        </div>

        <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
          <div className="flex items-center gap-1.5 text-xs text-[#525a69]">
            <Bookmark className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Salvamentos nos posts</span>
          </div>
          <p className="mt-1.5 text-lg font-semibold text-[#141923]">{totalSaves}</p>
        </div>
      </div>

      <div className="rounded-xl border border-[#e4dfd4] bg-[#faf8f4]">
        <button
          type="button"
          onClick={() => setIsGuideOpen((prev) => !prev)}
          aria-expanded={isGuideOpen}
          className="flex w-full items-center justify-between gap-2 px-4 py-3 text-left"
        >
          <span className="flex items-center gap-2 text-xs font-semibold text-[#141923]">
            <Info className="h-4 w-4 text-[#525a69]" aria-hidden="true" />
            <span>Configuração salva para quando quiser conectar a API oficial do Instagram</span>
          </span>
          {isGuideOpen ? (
            <ChevronUp className="h-4 w-4 text-[#525a69]" aria-hidden="true" />
          ) : (
            <ChevronDown className="h-4 w-4 text-[#525a69]" aria-hidden="true" />
          )}
        </button>

        {isGuideOpen ? (
          <div
            data-testid="ig-setup-guide"
            className="space-y-2 border-t border-[#e4dfd4] px-4 py-3 text-xs leading-relaxed text-[#525a69]"
          >
            <ol className="list-decimal space-y-1 pl-4">
              <li>
                No Instagram, mantenha <strong>@lari.devcode</strong> como{" "}
                <strong>Conta Profissional</strong> (Criador de Conteúdo ou Empresa) vinculada a
                uma Página do Facebook.
              </li>
              <li>
                Em <strong>developers.facebook.com</strong>, crie um App e adicione o produto{" "}
                <strong>Instagram Graph API</strong>.
              </li>
              <li>
                Gere um <strong>Access Token de longa duração</strong> com as permissões{" "}
                <code>instagram_basic</code>, <code>instagram_manage_insights</code> e{" "}
                <code>pages_show_list</code>, e copie o <strong>IG User ID</strong>.
              </li>
              <li>
                Adicione <code>INSTAGRAM_ACCESS_TOKEN</code> e <code>INSTAGRAM_USER_ID</code> no
                arquivo <code>.env.local</code> para o botão <strong>Atualizar via API</strong>{" "}
                puxar os dados reais automaticamente.
              </li>
            </ol>
          </div>
        ) : null}
      </div>

      <form
        onSubmit={handleAddPost}
        className="space-y-3 rounded-xl border border-dashed border-[#e4dfd4] bg-[#faf8f4] p-4"
      >
        <p className="text-xs font-semibold text-[#141923]">
          Registrar desempenho de post / Reels
        </p>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          <input
            type="text"
            value={postTitle}
            onChange={(e) => setPostTitle(e.target.value)}
            placeholder="Tema do post / Reels..."
            aria-label="Tema do post do Instagram"
            className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
          />
          <select
            aria-label="Formato do post"
            value={postFormat}
            onChange={(e) => setPostFormat(e.target.value as InstagramPostFormat)}
            className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1.5 text-xs text-[#141923]"
          >
            <option value="Reels">Reels</option>
            <option value="Carrossel">Carrossel</option>
            <option value="Post">Post</option>
            <option value="Stories">Stories</option>
          </select>
          <input
            type="date"
            value={postDate}
            onChange={(e) => setPostDate(e.target.value)}
            aria-label="Data do post"
            className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
          />
        </div>

        <div className="grid grid-cols-2 gap-2 sm:grid-cols-6">
          <input
            type="number"
            min="0"
            value={postReach}
            onChange={(e) => setPostReach(e.target.value)}
            placeholder="Alcance"
            aria-label="Alcance do post"
            className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1.5 text-xs"
          />
          <input
            type="number"
            min="0"
            value={postLikes}
            onChange={(e) => setPostLikes(e.target.value)}
            placeholder="Curtidas"
            aria-label="Curtidas do post"
            className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1.5 text-xs"
          />
          <input
            type="number"
            min="0"
            value={postComments}
            onChange={(e) => setPostComments(e.target.value)}
            placeholder="Comentários"
            aria-label="Comentários do post"
            className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1.5 text-xs"
          />
          <input
            type="number"
            min="0"
            value={postSaves}
            onChange={(e) => setPostSaves(e.target.value)}
            placeholder="Salvamentos"
            aria-label="Salvamentos do post"
            className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1.5 text-xs"
          />
          <input
            type="number"
            min="0"
            value={postShares}
            onChange={(e) => setPostShares(e.target.value)}
            placeholder="Compartilh."
            aria-label="Compartilhamentos do post"
            className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1.5 text-xs"
          />
          <button
            type="submit"
            className="inline-flex items-center justify-center gap-1 rounded-full bg-[#141923] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2455ff]"
          >
            <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Adicionar</span>
          </button>
        </div>
      </form>

      {state.posts.length > 0 ? (
        <div className="overflow-x-auto rounded-xl border border-[#e4dfd4] bg-white">
          <table className="w-full min-w-[640px] border-collapse text-left text-xs">
            <thead>
              <tr className="border-b border-[#e4dfd4] bg-[#faf8f4] text-[#525a69]">
                <th className="px-4 py-2.5 font-medium">Conteúdo</th>
                <th className="px-3 py-2.5 font-medium">Formato</th>
                <th className="px-3 py-2.5 text-right font-medium">Alcance</th>
                <th className="px-3 py-2.5 text-right font-medium">
                  <Heart className="inline h-3.5 w-3.5" aria-label="Curtidas" />
                </th>
                <th className="px-3 py-2.5 text-right font-medium">Salv.</th>
                <th className="px-3 py-2.5 text-right font-medium">Engaj.</th>
                <th className="w-10 px-2 py-2.5" />
              </tr>
            </thead>
            <tbody>
              {state.posts.map((post) => (
                <tr key={post.id} className="border-b border-[#f2efe8]">
                  <td className="px-4 py-2.5 font-medium text-[#141923]">
                    {post.title}
                    <span className="ml-2 text-[10px] text-[#78808f]">{post.date}</span>
                  </td>
                  <td className="px-3 py-2.5 text-[#525a69]">{post.format}</td>
                  <td className="px-3 py-2.5 text-right">{post.reach.toLocaleString("pt-BR")}</td>
                  <td className="px-3 py-2.5 text-right">{post.likes}</td>
                  <td className="px-3 py-2.5 text-right">{post.saves}</td>
                  <td className="px-3 py-2.5 text-right font-semibold text-emerald-700">
                    {computePostEngagementRate(post)}%
                  </td>
                  <td className="px-2 py-2.5 text-center">
                    <button
                      type="button"
                      onClick={() => handleDeletePost(post.id)}
                      aria-label={`Remover post ${post.title}`}
                      className="text-[#9b9b97] hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : null}
    </div>
  );
}

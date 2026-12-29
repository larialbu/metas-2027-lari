import type { ContentIdeaInput, ContentIdeaItem } from "@/types/content-ideas";
import { scheduleTabSync } from "./sheets-client-sync";

export const CONTENT_IDEAS_STORAGE_KEY = "metas2027:content-ideas:v1";

function createId(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `idea-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Initial 24 video, post, and video-tip references provided by the user. */
export function createDefaultContentIdeas(): ContentIdeaItem[] {
  const now = "2026-12-29T10:00:00.000Z";
  const seed: Array<{
    id: string;
    title: string;
    category: ContentIdeaItem["category"];
    url: string;
  }> = [
    { id: "vid-1", category: "video", title: "Chamaram meu Mac de note", url: "https://www.instagram.com/reels/DdaMJtahEDP/" },
    { id: "vid-2", category: "video", title: "Primeiro da minha árvore", url: "https://www.instagram.com/reels/DeP0H4GBNkz/" },
    { id: "vid-3", category: "video", title: "O que você faz", url: "https://www.instagram.com/reels/DdhDqrbxkR3/" },
    { id: "vid-4", category: "video", title: "Resolvendo bug com brilho nos olhos", url: "https://www.instagram.com/reels/DcwhoTIoZpp/" },
    { id: "vid-5", category: "video", title: "Ainda é decolado ter um diploma", url: "https://www.instagram.com/reels/DduxQA9J-F7/" },
    { id: "vid-6", category: "video", title: "Você trabalha demais", url: "https://www.instagram.com/reels/DeXNVKrSQUh/" },
    { id: "vid-7", category: "video", title: "Seja seu maior fã", url: "https://www.instagram.com/reels/Dci-fNFRhU6/" },
    { id: "vid-8", category: "video", title: "Hoje é sexta, nada que me pare (Teams)", url: "https://www.instagram.com/reels/DeRbAgKS0pG/" },
    { id: "vid-9", category: "video", title: "4 é par: eu, Claude, café, VSCode", url: "http://instagram.com/reels/DesRBSey8rL/" },
    { id: "vid-10", category: "video", title: "Pode me chamar quando precisar de um sistema", url: "https://www.instagram.com/reels/De1wqBbv-rW/" },
    { id: "vid-11", category: "video", title: "Já usei seu nome como variável", url: "https://www.tiktok.com/@netoodev/video/7702546576031436053?_r=1&_t=ZS-9B5BfvtmtVO" },
    { id: "vid-12", category: "video", title: "Depois de fazer uma automação em 5 horas que eu levaria 10 min", url: "https://www.instagram.com/reels/DfYGfYktY9N/" },
    { id: "vid-13", category: "video", title: "Mas quem colocou tanta pressão em você", url: "https://www.instagram.com/reels/Dc3SoNdIRHp/" },
    { id: "vid-14", category: "video", title: "Você só fala de tecnologia", url: "https://www.instagram.com/reels/DdXN6WPRx8O/" },
    { id: "vid-15", category: "video", title: "Alguém sabe declarar uma variável", url: "https://www.instagram.com/reels/DgDpZNdohuG/" },
    { id: "vid-16", category: "video", title: "Bênção do desenrolo", url: "https://www.instagram.com/reels/Df-2u_gKuHy/" },
    { id: "vid-17", category: "video", title: "Terminar, passar um pano na máquina", url: "https://www.instagram.com/reels/DfdpgrKt7BE/" },
    { id: "vid-18", category: "video", title: "Bem-vinda ao mundo do corporativo", url: "http://instagram.com/reels/DfhMfuyOw9g/" },
    { id: "vid-19", category: "video", title: "As BB quer IA boa", url: "https://www.instagram.com/reels/Dfnp34uM6sB/" },
    { id: "vid-20", category: "video", title: "Ignorei e fui estudar", url: "https://www.instagram.com/reels/DfUoPEoqTsJ/" },
    { id: "vid-21", category: "video", title: "Servidor 24h", url: "https://www.instagram.com/reel/DfpibSyiA3t/?dmpr=MWpwZzVuMzN4djZ5dw==" },
    { id: "vid-22", category: "video", title: "Sabe falar", url: "https://www.instagram.com/reel/Dg8c0cmvR73/?lqvp=MTlsd3VpdHc0cGFwOA==" },

    { id: "post-1", category: "post", title: "Qual seu insta?", url: "https://www.instagram.com/p/DeXdQcAIGag/?mdxt=MXVycWZ5YzR1cHJzMA%3D%3D&img_index=4" },
    { id: "post-2", category: "post", title: "As BB quer", url: "https://www.instagram.com/p/DfVR-3QGyF5/?obrf=MTY5MDJrZGQwNXIzNA%3D%3D" },
    { id: "post-3", category: "post", title: "Apps que deixei de pagar porque fiz com IA", url: "https://www.instagram.com/p/Dhgn97OoCTO/?bqrl=MWZicndqZ3dzcjlreQ==" },
    { id: "post-4", category: "post", title: "Tudo é vergonhoso até...", url: "https://www.instagram.com/p/DhMAyLRFpOw/" },
    { id: "post-5", category: "post", title: "Como eu hackearia um app vibe codado", url: "https://www.instagram.com/p/DhQ_NH5oPCQ/" },
    { id: "post-6", category: "post", title: "Post conclusão mestrado", url: "https://www.instagram.com/p/Dg3GSLUhrCF/" },
    { id: "post-7", category: "post", title: "Post doutorado", url: "https://www.instagram.com/p/DhTwV6MPau_/" },
    { id: "post-8", category: "post", title: "Minha vida na mesma tela", url: "https://www.instagram.com/p/DhYuyz9GEcd/" },
    { id: "post-9", category: "post", title: "Antes e depois", url: "https://www.instagram.com/p/DhbbGWrCu49/" },

    { id: "dica-1", category: "dica_video", title: "Dica de vídeo #1", url: "https://www.instagram.com/reels/DayfJX4pGtK/" },
    { id: "dica-2", category: "dica_video", title: "Dica de vídeo #2", url: "https://www.instagram.com/reels/DfaDZX4C1r_/" },
  ];

  return seed.map((item) => ({
    ...item,
    status: "ideia",
    notes: "",
    updatedAt: now,
  }));
}

export function loadContentIdeas(): ContentIdeaItem[] {
  const defaults = createDefaultContentIdeas();
  if (typeof window === "undefined") return defaults;
  try {
    const raw = window.localStorage.getItem(CONTENT_IDEAS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) return defaults;
    const existing = parsed as ContentIdeaItem[];
    const existingIds = new Set(existing.map((i) => i.id));
    const missingDefaults = defaults.filter((d) => !existingIds.has(d.id));
    return missingDefaults.length > 0 ? [...existing, ...missingDefaults] : existing;
  } catch {
    return defaults;
  }
}

export function saveContentIdeas(items: ContentIdeaItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(CONTENT_IDEAS_STORAGE_KEY, JSON.stringify(items));
    scheduleTabSync("Ideias_Conteudo", items);
  } catch {
    // Ignore storage errors
  }
}

export function upsertContentIdea(
  items: ContentIdeaItem[],
  input: ContentIdeaInput,
  existingId?: string
): ContentIdeaItem[] {
  const now = new Date().toISOString();
  const normalized: ContentIdeaInput = {
    ...input,
    title: input.title.trim(),
    url: input.url.trim(),
    notes: input.notes,
  };

  let next: ContentIdeaItem[];
  if (existingId && items.some((i) => i.id === existingId)) {
    next = items.map((i) =>
      i.id === existingId ? { id: existingId, ...normalized, updatedAt: now } : i
    );
  } else {
    next = [{ id: createId(), ...normalized, updatedAt: now }, ...items];
  }

  saveContentIdeas(next);
  return next;
}

export function deleteContentIdea(
  items: ContentIdeaItem[],
  id: string
): ContentIdeaItem[] {
  const next = items.filter((i) => i.id !== id);
  saveContentIdeas(next);
  return next;
}

/** Converts an Instagram (reel/reels/p) or TikTok video URL into its embeddable preview URL. */
export function getEmbedPreviewUrl(rawUrl: string): string | null {
  if (!rawUrl) return null;
  const igMatch = rawUrl.match(/instagram\.com\/(?:reels?|p)\/([A-Za-z0-9_-]+)/i);
  if (igMatch) {
    const isPost = /instagram\.com\/p\//i.test(rawUrl);
    return `https://www.instagram.com/${isPost ? "p" : "reel"}/${igMatch[1]}/embed/`;
  }

  const tiktokMatch = rawUrl.match(/tiktok\.com\/@[^/]+\/video\/(\d+)/i);
  if (tiktokMatch) {
    return `https://www.tiktok.com/embed/v2/${tiktokMatch[1]}`;
  }

  return null;
}

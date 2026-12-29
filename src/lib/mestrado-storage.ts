import type { MestradoState } from "@/types/mestrado";
import { scheduleTabSync } from "./sheets-client-sync";

export const MESTRADO_STORAGE_KEY = "metas2027:mestrado:v1";

export const DISSERTACAO_DOC_URL =
  "https://docs.google.com/document/d/15rAL3zSRvkj7ZQIbJr5dWEr9G6Oo7X5N/edit";

export const DISSERTACAO_TITLE =
  "Promovendo Engajamento em Observatórios de Projetos: Uma Abordagem Baseada em Mecanismos de Colaboração";

export function createDefaultMestradoState(): MestradoState {
  return {
    notes: "",
    advisorNotes: "",
    tasks: [
      { id: "m-t1", text: "Revisar capítulos pendentes da dissertação", done: false },
      { id: "m-t2", text: "Validar resultados / avaliação com observatório", done: false },
      { id: "m-t3", text: "Revisão de formatação e normas (CIn-UFPE)", done: false },
      { id: "m-t4", text: "Agendar e preparar apresentação da defesa", done: false },
    ],
    links: [
      {
        id: "m-link-doc",
        title: "Dissertação no Google Docs",
        url: DISSERTACAO_DOC_URL,
      },
    ],
    docSnapshot: null,
  };
}

export function loadMestradoState(): MestradoState {
  if (typeof window === "undefined") return createDefaultMestradoState();
  try {
    const raw = window.localStorage.getItem(MESTRADO_STORAGE_KEY);
    if (!raw) return createDefaultMestradoState();
    const parsed = JSON.parse(raw) as Partial<MestradoState>;
    const defaults = createDefaultMestradoState();
    return {
      notes: typeof parsed.notes === "string" ? parsed.notes : defaults.notes,
      advisorNotes:
        typeof parsed.advisorNotes === "string" ? parsed.advisorNotes : defaults.advisorNotes,
      tasks: Array.isArray(parsed.tasks) ? parsed.tasks : defaults.tasks,
      links: Array.isArray(parsed.links) && parsed.links.length > 0 ? parsed.links : defaults.links,
      docSnapshot: parsed.docSnapshot ?? null,
    };
  } catch {
    return createDefaultMestradoState();
  }
}

export function saveMestradoState(state: MestradoState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(MESTRADO_STORAGE_KEY, JSON.stringify(state));
    scheduleTabSync("Mestrado", state);
  } catch {
    // Ignore storage errors
  }
}

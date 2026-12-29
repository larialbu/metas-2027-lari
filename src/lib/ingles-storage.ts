import type { InglesMonthModule, InglesState } from "@/types/ingles";
import { scheduleTabSync } from "./sheets-client-sync";

export const INGLES_STORAGE_KEY = "metas2027:ingles:v1";

export const INGLES_DOC_URL =
  "https://docs.google.com/document/d/182RQh9o3LJVp1COI_kCjn_yOByZcN4gULlNzajs0KlQ/edit?usp=sharing";

export function createDefaultInglesState(): InglesState {
  return {
    completedTopics: {},
    notes: "",
    vocabularyNotes: "",
    courseAccessNotes: "",
    courseLogin: process.env.NEXT_PUBLIC_START_IDIOMAS_LOGIN ?? "",
    coursePassword: process.env.NEXT_PUBLIC_START_IDIOMAS_PASSWORD ?? "",
    docSnapshot: null,
  };
}

export function loadInglesState(): InglesState {
  if (typeof window === "undefined") return createDefaultInglesState();
  try {
    const raw = window.localStorage.getItem(INGLES_STORAGE_KEY);
    if (!raw) return createDefaultInglesState();
    const parsed = JSON.parse(raw) as Partial<InglesState>;
    return {
      completedTopics:
        parsed.completedTopics && typeof parsed.completedTopics === "object"
          ? parsed.completedTopics
          : {},
      notes: typeof parsed.notes === "string" ? parsed.notes : "",
      vocabularyNotes:
        typeof parsed.vocabularyNotes === "string" ? parsed.vocabularyNotes : "",
      courseAccessNotes:
        typeof parsed.courseAccessNotes === "string" ? parsed.courseAccessNotes : "",
      courseLogin:
        typeof parsed.courseLogin === "string" && parsed.courseLogin !== ""
          ? parsed.courseLogin
          : (process.env.NEXT_PUBLIC_START_IDIOMAS_LOGIN ?? ""),
      coursePassword:
        typeof parsed.coursePassword === "string" && parsed.coursePassword !== ""
          ? parsed.coursePassword
          : (process.env.NEXT_PUBLIC_START_IDIOMAS_PASSWORD ?? ""),
      docSnapshot: parsed.docSnapshot ?? null,
    };
  } catch {
    return createDefaultInglesState();
  }
}

export function saveInglesState(state: InglesState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(INGLES_STORAGE_KEY, JSON.stringify(state));
    scheduleTabSync("Ingles", {
      completedTopics: state.completedTopics,
      notes: state.notes,
      vocabularyNotes: state.vocabularyNotes,
      courseAccessNotes: state.courseAccessNotes,
    });
  } catch {
    // Ignore storage errors
  }
}

/** Parses the English study track Google Doc plain text into monthly modules. */
export function parseInglesDocText(rawText: string): {
  title: string;
  months: InglesMonthModule[];
} {
  const lines = rawText
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let title = "Trilha de Estudos de Inglês Autodidata";
  const months: InglesMonthModule[] = [];
  let current: InglesMonthModule | null = null;

  for (const line of lines) {
    if (line.includes("Trilha de Estudos")) {
      title = line.replace(/^📌\s*/, "").trim();
      continue;
    }

    if (/^(🗓️\s*)?Mês\s+\d+/i.test(line)) {
      if (current) {
        months.push(current);
      }
      const cleanTitle = line.replace(/^🗓️\s*/, "").trim();
      current = {
        id: `ingles-m-${months.length + 1}`,
        title: cleanTitle,
        focus: "",
        topics: [],
        practice: "",
      };
      continue;
    }

    if (!current) continue;

    if (/^Foco:/i.test(line)) {
      current.focus = line.replace(/^Foco:\s*/i, "").trim();
    } else if (/^(🎯\s*)?Prática/i.test(line)) {
      current.practice = line.replace(/^🎯\s*/, "").trim();
    } else if (line.startsWith("* ")) {
      current.topics.push(line.slice(2).trim());
    }
  }

  if (current) {
    months.push(current);
  }

  return { title, months };
}

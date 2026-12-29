import type { GegChecklistItem, GegEventInput, GegEventPage } from "@/types/geg";
import { scheduleTabSync } from "./sheets-client-sync";

export const GEG_CHECKLIST_STORAGE_KEY = "metas2027:geg-checklist:v1";
export const GEG_EVENTS_STORAGE_KEY = "metas2027:geg-events:v1";

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

/** Returns the 7 official Certified GEG Leader onboarding steps. */
export function createDefaultGegChecklist(): GegChecklistItem[] {
  return [
    {
      id: "geg-step-certificate",
      title: "1. Ver e baixar certificado de Líder GEG Certificado",
      description:
        "Acesse o portal de inscrições com o mesmo e-mail usado na sua inscrição para visualizar e baixar seu certificado.",
      url: "https://www.gfe-applications.com/geg-leader-certificate",
      urlLabel: "Abrir portal do certificado",
      completed: false,
      notes: "",
      isCustom: false,
    },
    {
      id: "geg-step-nda",
      title: "2. Assinar / confirmar NDA (Acordo de Confidencialidade)",
      description:
        "Necessário para entrar no Champions Hub e no Activity App. Se ainda não assinou um NDA com o Google, aguarde o envio em até 7 dias úteis após a aprovação.",
      completed: false,
      notes: "",
      isCustom: false,
    },
    {
      id: "geg-step-champions-hub",
      title: "3. Cadastrar-se no Community Hub (Certified GEG Leader Hub)",
      description:
        "Cadastre-se no Community Hub e clique em Certified GEG Leader Hub para solicitar sua participação e se conectar com líderes do mundo todo.",
      url: "https://www.googleforeducommunity.com/",
      urlLabel: "Acessar Community Hub",
      completed: false,
      notes: "",
      isCustom: false,
    },
    {
      id: "geg-step-leader-portal",
      title: "4. Acessar o Portal dos Líderes GEG",
      description:
        "O acesso é liberado nos primeiros dias após o e-mail de boas-vindas (avise se não conseguir acessar após 1 semana).",
      url: "https://sites.google.com/google.com/gegleaderportal/home",
      urlLabel: "Abrir Portal dos Líderes",
      completed: false,
      notes: "",
      isCustom: false,
    },
    {
      id: "geg-step-brand-badges",
      title: "5. Criar logotipo e selos do GEG seguindo as diretrizes da marca",
      description:
        "Faça uma cópia dos modelos de logotipo e selos para o seu GEG. Não altere o tamanho, o tipo ou a cor da fonte do texto no logotipo.",
      url: "https://sites.google.com/google.com/gegleaderportal/getting-started/brand-guidelines",
      urlLabel: "Ver modelos e diretrizes de marca",
      completed: false,
      notes: "",
      isCustom: false,
    },
    {
      id: "geg-step-site-form",
      title: "6. Solicitar o site oficial e selos digitais do GEG",
      description:
        "Se o seu GEG ainda não tiver um site, preencha o formulário oficial para receber a URL, o modelo do site e os selos digitais.",
      url: "https://docs.google.com/forms/d/e/1FAIpQLSdG7n9WUmbubx1Cza-fegv4CyEoLKaJ72pG_OQMgpGH6fHZHw/viewform?usp=header",
      urlLabel: "Abrir formulário de solicitação",
      completed: false,
      notes: "",
      isCustom: false,
    },
    {
      id: "geg-step-global-move-in",
      title: "7. Preparar Move-In Sheet do grupo no GEG Global",
      description:
        "Crie uma cópia da Move-In Sheet para organizar seus primeiros recursos e publicações de boas-vindas enquanto aguarda contato de Sabina Hussaini.",
      url: "https://docs.google.com/document/d/15R9nX_NsVqV2ccJ7Y2blM70rZ-s-l68xQMNIdZ4teB0/copy",
      urlLabel: "Criar cópia da Move-In Sheet",
      completed: false,
      notes: "",
      isCustom: false,
    },
  ];
}

export function loadGegChecklist(): GegChecklistItem[] {
  if (typeof window === "undefined") {
    return createDefaultGegChecklist();
  }

  try {
    const raw = window.localStorage.getItem(GEG_CHECKLIST_STORAGE_KEY);
    if (!raw) {
      return createDefaultGegChecklist();
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return createDefaultGegChecklist();
    }
    return parsed as GegChecklistItem[];
  } catch {
    return createDefaultGegChecklist();
  }
}

export function saveGegChecklist(items: GegChecklistItem[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GEG_CHECKLIST_STORAGE_KEY, JSON.stringify(items));
    scheduleTabSync("GEG_Onboarding", items);
  } catch {
    // Ignore storage quota errors safely
  }
}

export function loadGegEvents(): GegEventPage[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(GEG_EVENTS_STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as GegEventPage[]) : [];
  } catch {
    return [];
  }
}

export function saveGegEvents(events: GegEventPage[]): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GEG_EVENTS_STORAGE_KEY, JSON.stringify(events));
    scheduleTabSync("GEG_Eventos", events);
  } catch {
    // Ignore storage quota errors safely
  }
}

export function upsertGegEvent(
  events: GegEventPage[],
  input: GegEventInput,
  existingId?: string
): { nextEvents: GegEventPage[]; savedEvent: GegEventPage } {
  const now = new Date().toISOString();
  const normalized: GegEventInput = {
    ...input,
    title: input.title.trim(),
    locationOrLink: input.locationOrLink.trim(),
  };

  let savedEvent: GegEventPage;
  let nextEvents: GegEventPage[];

  if (existingId && events.some((ev) => ev.id === existingId)) {
    savedEvent = { id: existingId, ...normalized, updatedAt: now };
    nextEvents = events.map((ev) => (ev.id === existingId ? savedEvent : ev));
  } else {
    savedEvent = { id: createId("geg-ev"), ...normalized, updatedAt: now };
    nextEvents = [savedEvent, ...events];
  }

  saveGegEvents(nextEvents);
  return { nextEvents, savedEvent };
}

export function deleteGegEvent(events: GegEventPage[], id: string): GegEventPage[] {
  const nextEvents = events.filter((ev) => ev.id !== id);
  saveGegEvents(nextEvents);
  return nextEvents;
}

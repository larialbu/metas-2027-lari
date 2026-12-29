import type {
  AutomacaoDmState,
  DmAutomationRule,
  DmAutomationRuleInput,
  DmLogEntry,
} from "@/types/automacao-dm";
import { scheduleTabSync } from "./sheets-client-sync";

export const AUTOMACAO_DM_STORAGE_KEY = "metas2027:automacao-dm:v1";

function createId(prefix: string): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return `${prefix}-${crypto.randomUUID()}`;
  }
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export function createDefaultAutomacaoDmState(): AutomacaoDmState {
  const now = new Date().toISOString();
  return {
    rules: [
      {
        id: "dm-rule-lari-recursos",
        name: "Links de mensagens diretas automáticas — lari-recursos",
        triggerType: "comment_post_reel",
        matchMode: "keywords",
        keywords: ["link", "recursos", "eu quero", "roadmap"],
        postScope: "all",
        postUrlOrId: "",
        dmMessage:
          "Ei! 👋 Muito obrigada pelo interesse. Toque abaixo para pegar o link ✨",
        buttonLabel: "Envie-me o link",
        buttonUrl: "https://larialbu.github.io/lari-recursos/",
        status: "ao_vivo",
        executions: 11,
        ctrPercent: 36.4,
        createdAt: now,
        updatedAt: now,
      },
    ],
    logs: [
      {
        id: "dm-log-sample-1",
        ruleId: "dm-rule-lari-recursos",
        ruleName: "Links de mensagens diretas automáticas — lari-recursos",
        username: "@emillyscsantos",
        commentText: "quero o link!",
        sentMessage:
          "Ei! 👋 Muito obrigada pelo interesse. Toque abaixo para pegar o link ✨",
        buttonUrl: "https://larialbu.github.io/lari-recursos/",
        mode: "simulacao",
        deliveryStatus: "enviado",
        createdAt: now,
      },
    ],
  };
}

export function loadAutomacaoDmState(): AutomacaoDmState {
  if (typeof window === "undefined") {
    return createDefaultAutomacaoDmState();
  }
  try {
    const raw = window.localStorage.getItem(AUTOMACAO_DM_STORAGE_KEY);
    if (!raw) {
      return createDefaultAutomacaoDmState();
    }
    const parsed = JSON.parse(raw) as Partial<AutomacaoDmState>;
    if (!Array.isArray(parsed.rules)) {
      return createDefaultAutomacaoDmState();
    }
    return {
      rules: parsed.rules,
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
    };
  } catch {
    return createDefaultAutomacaoDmState();
  }
}

export function saveAutomacaoDmState(state: AutomacaoDmState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(AUTOMACAO_DM_STORAGE_KEY, JSON.stringify(state));
    scheduleTabSync("Automacoes_DM", state);
  } catch {
    // Ignore storage quota errors
  }
}

export function upsertDmRule(
  state: AutomacaoDmState,
  input: DmAutomationRuleInput,
  existingId?: string
): AutomacaoDmState {
  const now = new Date().toISOString();
  const normalizedKeywords = input.keywords
    .map((k) => k.trim())
    .filter(Boolean);

  let nextRules: DmAutomationRule[];
  if (existingId) {
    nextRules = state.rules.map((rule) =>
      rule.id === existingId
        ? {
            ...rule,
            ...input,
            keywords: normalizedKeywords,
            updatedAt: now,
          }
        : rule
    );
  } else {
    const newRule: DmAutomationRule = {
      id: createId("dm-rule"),
      ...input,
      keywords: normalizedKeywords,
      executions: 0,
      ctrPercent: 0,
      createdAt: now,
      updatedAt: now,
    };
    nextRules = [newRule, ...state.rules];
  }

  const nextState = { ...state, rules: nextRules };
  saveAutomacaoDmState(nextState);
  return nextState;
}

export function toggleDmRuleStatus(
  state: AutomacaoDmState,
  ruleId: string
): AutomacaoDmState {
  const now = new Date().toISOString();
  const nextState: AutomacaoDmState = {
    ...state,
    rules: state.rules.map((rule) =>
      rule.id === ruleId
        ? {
            ...rule,
            status: rule.status === "ao_vivo" ? "pausada" : "ao_vivo",
            updatedAt: now,
          }
        : rule
    ),
  };
  saveAutomacaoDmState(nextState);
  return nextState;
}

export function deleteDmRule(
  state: AutomacaoDmState,
  ruleId: string
): AutomacaoDmState {
  const nextState: AutomacaoDmState = {
    ...state,
    rules: state.rules.filter((rule) => rule.id !== ruleId),
  };
  saveAutomacaoDmState(nextState);
  return nextState;
}

/** Finds the first live rule matching a comment text and optional media ID. */
export function findMatchingRule(
  rules: readonly DmAutomationRule[],
  commentText: string,
  mediaId?: string
): DmAutomationRule | null {
  const normalizedText = commentText.trim().toLowerCase();
  if (!normalizedText) return null;

  for (const rule of rules) {
    if (rule.status !== "ao_vivo") continue;

    if (
      rule.postScope === "specific" &&
      rule.postUrlOrId.trim() &&
      mediaId &&
      !mediaId.includes(rule.postUrlOrId.trim()) &&
      !rule.postUrlOrId.includes(mediaId)
    ) {
      continue;
    }

    if (rule.matchMode === "any") {
      return rule;
    }

    const hasKeyword = rule.keywords.some((kw) => {
      const target = kw.trim().toLowerCase();
      return target.length > 0 && normalizedText.includes(target);
    });

    if (hasKeyword) {
      return rule;
    }
  }

  return null;
}

/** Interpolates {{username}} and {{link}} placeholders in a DM message. */
export function formatDmMessage(
  rule: Pick<DmAutomationRule, "dmMessage" | "buttonLabel" | "buttonUrl">,
  username: string
): string {
  const cleanHandle = username.trim().startsWith("@")
    ? username.trim()
    : `@${username.trim() || "visitante"}`;
  let text = rule.dmMessage
    .replace(/\{\{username\}\}/gi, cleanHandle)
    .replace(/\{\{link\}\}/gi, rule.buttonUrl || "");

  if (rule.buttonUrl && !rule.dmMessage.toLowerCase().includes("{{link}}")) {
    text = `${text}\n\n${rule.buttonLabel || "Acessar"}: ${rule.buttonUrl}`;
  }
  return text.trim();
}

export function simulateDmTrigger(
  state: AutomacaoDmState,
  username: string,
  commentText: string
): { nextState: AutomacaoDmState; matchedRule: DmAutomationRule | null } {
  const matched = findMatchingRule(state.rules, commentText);
  if (!matched) {
    return { nextState: state, matchedRule: null };
  }

  const now = new Date().toISOString();
  const cleanHandle = username.trim().startsWith("@")
    ? username.trim()
    : `@${username.trim() || "visitante"}`;

  const log: DmLogEntry = {
    id: createId("dm-log"),
    ruleId: matched.id,
    ruleName: matched.name,
    username: cleanHandle,
    commentText: commentText.trim(),
    sentMessage: formatDmMessage(matched, cleanHandle),
    buttonUrl: matched.buttonUrl,
    mode: "simulacao",
    deliveryStatus: "enviado",
    createdAt: now,
  };

  const nextState: AutomacaoDmState = {
    rules: state.rules.map((r) =>
      r.id === matched.id
        ? { ...r, executions: r.executions + 1, updatedAt: now }
        : r
    ),
    logs: [log, ...state.logs],
  };

  saveAutomacaoDmState(nextState);
  return { nextState, matchedRule: matched };
}

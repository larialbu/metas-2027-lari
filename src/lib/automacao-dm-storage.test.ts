import { beforeEach, describe, expect, it } from "vitest";
import {
  createDefaultAutomacaoDmState,
  findMatchingRule,
  simulateDmTrigger,
  toggleDmRuleStatus,
  upsertDmRule,
} from "./automacao-dm-storage";

describe("automacao-dm-storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("TU-01: encontra regra ao vivo por palavra-chave case-insensitive e ignora pausadas", () => {
    const state = createDefaultAutomacaoDmState();
    const matched = findMatchingRule(state.rules, "EU QUERO esse LINK!");
    expect(matched?.id).toBe("dm-rule-lari-recursos");

    const paused = toggleDmRuleStatus(state, "dm-rule-lari-recursos");
    expect(findMatchingRule(paused.rules, "quero o link")).toBeNull();
  });

  it("TU-02: cria automação, simula disparo e incrementa execuções + histórico", () => {
    const initial = createDefaultAutomacaoDmState();
    const created = upsertDmRule(initial, {
      name: "Enviar roadmap IA",
      triggerType: "comment_post_reel",
      matchMode: "keywords",
      keywords: ["ia", "roadmap"],
      postScope: "all",
      postUrlOrId: "",
      dmMessage: "Aqui está o roadmap de IA!",
      buttonLabel: "Abrir roadmap",
      buttonUrl: "https://www.laricode.com/",
      status: "ao_vivo",
    });

    expect(created.rules).toHaveLength(2);
    const { nextState, matchedRule } = simulateDmTrigger(created, "dev_teste", "manda ia");
    expect(matchedRule?.name).toBe("Enviar roadmap IA");
    expect(nextState.logs[0]?.username).toBe("@dev_teste");
    expect(nextState.rules[0]?.executions).toBe(1);
  });
});

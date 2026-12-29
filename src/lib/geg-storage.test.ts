import { beforeEach, describe, expect, it } from "vitest";
import {
  deleteGegEvent,
  loadGegChecklist,
  loadGegEvents,
  saveGegChecklist,
  upsertGegEvent,
} from "./geg-storage";

describe("geg-storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("TU-13: loadGegChecklist carrega os 7 passos oficiais e persiste alterações", () => {
    const checklist = loadGegChecklist();
    expect(checklist).toHaveLength(7);
    expect(checklist[0].url).toBe("https://www.gfe-applications.com/geg-leader-certificate");

    const updated = checklist.map((item, idx) =>
      idx === 0 ? { ...item, completed: true, notes: "Baixado!" } : item
    );
    saveGegChecklist(updated);

    const reloaded = loadGegChecklist();
    expect(reloaded[0].completed).toBe(true);
    expect(reloaded[0].notes).toBe("Baixado!");
  });

  it("TU-14: upsertGegEvent e deleteGegEvent persistem eventos com subtarefas", () => {
    const { nextEvents, savedEvent } = upsertGegEvent([], {
      title: "Encontro Inaugural GEG",
      dateTime: "2027-02-10T19:00",
      format: "online",
      status: "planejando",
      locationOrLink: "https://meet.google.com/abc",
      subtasks: [{ id: "st-1", text: "Criar arte de divulgação", done: false }],
      notes: "Pauta: boas-vindas e IA na educação.",
    });

    expect(nextEvents).toHaveLength(1);
    expect(loadGegEvents()[0].title).toBe("Encontro Inaugural GEG");

    const afterDelete = deleteGegEvent(nextEvents, savedEvent.id);
    expect(afterDelete).toHaveLength(0);
    expect(loadGegEvents()).toHaveLength(0);
  });
});

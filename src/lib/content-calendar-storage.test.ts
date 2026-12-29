import { loadFinanceiroYear } from "./financeiro-storage";
import {
  CONTENT_CALENDAR_STORAGE_KEY,
  closeMonthRecord,
  computeMonthSummary,
  deleteContentItem,
  generateInglesSchedule2027,
  groupItemsByDate,
  loadContentItems,
  loadMonthClosures,
  moveContentItemToDate,
  moveUnfinishedItemsToNextMonth,
  reopenMonthRecord,
  upsertContentItem,
} from "./content-calendar-storage";

describe("content-calendar-storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("TU-03: loadContentItems trata ausência e JSON inválido sem erro", () => {
    expect(loadContentItems()).toEqual([]);

    window.localStorage.setItem(CONTENT_CALENDAR_STORAGE_KEY, "{json-invalido");
    expect(loadContentItems()).toEqual([]);

    window.localStorage.setItem(CONTENT_CALENDAR_STORAGE_KEY, JSON.stringify({ nope: true }));
    expect(loadContentItems()).toEqual([]);
  });

  it("TU-04: upsertContentItem e deleteContentItem persistem múltiplos itens no storage", () => {
    let items = loadContentItems();

    items = upsertContentItem(items, {
      date: "2027-01-10",
      title: "Reels rotina 2027",
      description: "Bastidores do planejamento",
      supportingText: "Hook + CTA",
      platforms: ["Instagram (Reels / Carrossel / Stories)"],
      status: "pendente",
    });

    items = upsertContentItem(items, {
      date: "2027-01-10",
      title: "Post LinkedIn",
      description: "Resumo da semana",
      supportingText: "Texto de apoio",
      platforms: ["LinkedIn / Threads / X"],
      status: "em_andamento",
    });

    expect(items).toHaveLength(2);
    expect(loadContentItems()).toHaveLength(2);

    const grouped = groupItemsByDate(loadContentItems());
    expect(grouped["2027-01-10"]).toHaveLength(2);

    const firstId = items[0].id;
    items = upsertContentItem(
      items,
      {
        date: "2027-01-10",
        title: "Reels rotina 2027 (atualizado)",
        description: "Bastidores do planejamento",
        supportingText: "Hook + CTA final",
        platforms: ["Instagram (Reels / Carrossel / Stories)", "TikTok"],
        status: "postado",
      },
      firstId
    );

    expect(items[0].title).toBe("Reels rotina 2027 (atualizado)");
    expect(items[0].status).toBe("postado");

    items = deleteContentItem(items, firstId);
    expect(items).toHaveLength(1);
    expect(loadContentItems()).toHaveLength(1);
  });

  it("TU-06 e TU-07: computeMonthSummary e moveUnfinishedItemsToNextMonth funcionam corretamente", () => {
    let items = loadContentItems();
    items = upsertContentItem(items, {
      date: "2027-01-05",
      title: "Publi fechada",
      description: "",
      supportingText: "",
      platforms: ["Instagram (Reels / Carrossel / Stories)"],
      status: "postado",
      value: 1200,
    });
    items = upsertContentItem(items, {
      date: "2027-01-12",
      title: "Roteiro pendente",
      description: "",
      supportingText: "",
      platforms: ["TikTok"],
      status: "pendente",
      value: 300,
    });
    items = upsertContentItem(items, {
      date: "2027-01-20",
      title: "Edição em andamento",
      description: "",
      supportingText: "",
      platforms: ["YouTube / Shorts"],
      status: "em_andamento",
      value: 500,
    });

    const summary = computeMonthSummary(items, "2027-01");
    expect(summary).toEqual({
      totalItems: 3,
      postedCount: 1,
      inProgressCount: 1,
      pendingCount: 1,
      totalValue: 2000,
      postedValue: 1200,
    });

    const { nextItems, movedCount } = moveUnfinishedItemsToNextMonth(
      items,
      "2027-01",
      "2027-02-01"
    );
    expect(movedCount).toBe(2);
    expect(nextItems.filter((i) => i.date === "2027-02-01")).toHaveLength(2);
    expect(nextItems.filter((i) => i.date.startsWith("2027-01-"))).toHaveLength(1);
  });

  it("TU-08: closeMonthRecord e reopenMonthRecord persistem fechamentos", () => {
    let closures = loadMonthClosures();
    closures = closeMonthRecord(closures, {
      monthKey: "2027-01",
      closedAt: "2027-01-31T20:00:00.000Z",
      notes: "Ótimo mês",
      movedPendingCount: 1,
      summary: {
        totalItems: 2,
        postedCount: 2,
        inProgressCount: 0,
        pendingCount: 0,
        totalValue: 1000,
        postedValue: 1000,
      },
    });

    expect(loadMonthClosures()["2027-01"]).toBeDefined();
    expect(loadMonthClosures()["2027-01"].notes).toBe("Ótimo mês");

    closures = reopenMonthRecord(closures, "2027-01");
    expect(closures["2027-01"]).toBeUndefined();
    expect(loadMonthClosures()["2027-01"]).toBeUndefined();
  });

  it("sincroniza automaticamente publis postadas com valor para Parcerias no Financeiro", () => {
    upsertContentItem([], {
      date: "2027-01-15",
      title: "Publi Marca A",
      description: "",
      supportingText: "",
      platforms: ["Instagram (Reels / Carrossel / Stories)"],
      status: "postado",
      value: 1500,
    });

    const fin2027 = loadFinanceiroYear(2027);
    const parcerias = fin2027.rows.find((r) => r.label.toLowerCase().includes("parcerias"));
    expect(parcerias?.months[0]).toBe(1500);
  });

  it("gera inglês 3x por semana (Ter/Qua/Qui) até 31/12/2027 e move item para outro dia", () => {
    const schedule = generateInglesSchedule2027(new Date(2027, 11, 20)); // Seg 20/12/2027
    // 21(Ter), 22(Qua), 23(Qui), 28(Ter), 29(Qua), 30(Qui) = 6 dias
    expect(schedule).toHaveLength(6);
    expect(schedule.map((i) => i.date)).toEqual([
      "2027-12-21",
      "2027-12-22",
      "2027-12-23",
      "2027-12-28",
      "2027-12-29",
      "2027-12-30",
    ]);

    const moved = moveContentItemToDate(schedule, schedule[0].id, "2027-12-25");
    expect(moved[0].date).toBe("2027-12-25");
  });
});

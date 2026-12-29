import { beforeEach, describe, expect, it } from "vitest";
import { deleteTrip, loadTrips, upsertTrip } from "./viagens-storage";

describe("viagens-storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("cria, atualiza e remove viagens programadas no localStorage", () => {
    let trips = upsertTrip([], {
      destination: "São Paulo — Evento Tech",
      startDate: "2027-04-10",
      endDate: "2027-04-13",
      status: "confirmada",
      budget: 2400,
      transportAndStay: "Voo Azul + Hotel Paulista",
      checklist: [{ id: "c1", text: "Comprar passagem", done: true }],
      notes: "Levar notebook",
    });

    expect(trips).toHaveLength(1);
    expect(loadTrips()[0].destination).toBe("São Paulo — Evento Tech");
    expect(loadTrips()[0].budget).toBe(2400);

    const id = trips[0].id;
    trips = deleteTrip(trips, id);
    expect(trips).toHaveLength(0);
    expect(loadTrips()).toHaveLength(0);
  });
});

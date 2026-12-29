import { describe, expect, it } from "vitest";
import { getAllAreas, getAreaBySlug } from "./areas";

describe("areas catalog", () => {
  it("TU-01: contém exatamente 11 áreas com slugs únicos na ordem definida", () => {
    const areas = getAllAreas();

    expect(areas).toHaveLength(11);
    expect(areas.map((area) => area.slug)).toEqual([
      "criar-conteudo-grana",
      "automacao-dm",
      "mestrado",
      "pos-ia-projetos",
      "rfec",
      "projeto-prefeitura",
      "viagens",
      "bbts",
      "ingles",
      "apt-setup",
      "geg",
    ]);

    const uniqueSlugs = new Set(areas.map((area) => area.slug));
    expect(uniqueSlugs.size).toBe(11);
  });

  it("TU-02: busca por slug retorna área válida ou undefined para slug inválido", () => {
    const rfec = getAreaBySlug("rfec");

    expect(rfec).toBeDefined();
    expect(rfec?.slug).toBe("rfec");
    expect(rfec?.title).toBe("RFEC (investir tempo — retomada julho)");
    expect(getAreaBySlug("inexistente")).toBeUndefined();
  });
});

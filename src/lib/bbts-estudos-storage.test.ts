import { beforeEach, describe, expect, it } from "vitest";
import {
  loadBbtsProjects,
  loadStudyProjects,
  loadStudyTracks,
  saveBbtsProjects,
  saveStudyProjects,
  saveStudyTracks,
} from "./bbts-estudos-storage";

describe("bbts-estudos-storage", () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it("TU-15: loadBbtsProjects inicia com IA Hub e SIGOV e persiste anotações", () => {
    const projects = loadBbtsProjects();
    expect(projects.map((p) => p.name)).toEqual(["IA Hub", "SIGOV"]);

    const updated = projects.map((p) =>
      p.id === "bbts-ia-hub" ? { ...p, notes: "Alinhar arquitetura MCP" } : p
    );
    saveBbtsProjects(updated);

    expect(loadBbtsProjects()[0].notes).toBe("Alinhar arquitetura MCP");
  });

  it("TU-16: loadStudyTracks e loadStudyProjects carregam roadmap laricode e sugestões", () => {
    const tracks = loadStudyTracks();
    expect(tracks.filter((t) => t.track === "ia")).toHaveLength(4);
    expect(tracks.filter((t) => t.track === "fullstack")).toHaveLength(4);

    const updatedTracks = tracks.map((t, i) =>
      i === 0 ? { ...t, notes: "Revisar Harness" } : t
    );
    saveStudyTracks(updatedTracks);
    expect(loadStudyTracks()[0].notes).toBe("Revisar Harness");

    const studyProjects = loadStudyProjects();
    expect(studyProjects.length).toBeGreaterThanOrEqual(4);
    saveStudyProjects([...studyProjects.slice(0, 1)]);
    expect(loadStudyProjects()).toHaveLength(1);
  });
});

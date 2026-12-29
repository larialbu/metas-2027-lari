"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Check, Plus, Trash2 } from "lucide-react";
import type { AreaMeta2027 } from "@/config/areas";
import {
  createDefaultBbtsProjects,
  loadBbtsProjects,
  saveBbtsProjects,
} from "@/lib/bbts-estudos-storage";
import type { BbtsProject } from "@/types/bbts-estudos";
import { AreaIcon } from "../AreaIcon";

interface BbtsWorkspaceProps {
  area: AreaMeta2027;
}

/** Workspace for BBTS active projects (IA Hub, SIGOV, and custom project tabs). */
export function BbtsWorkspace({ area }: BbtsWorkspaceProps) {
  const [projects, setProjects] = useState<BbtsProject[]>(() => createDefaultBbtsProjects());
  const [activeId, setActiveId] = useState<string>("bbts-ia-hub");
  const [isAddingTab, setIsAddingTab] = useState(false);
  const [newProjectName, setNewProjectName] = useState("");
  const [newStepText, setNewStepText] = useState("");

  useEffect(() => {
    const loaded = loadBbtsProjects();
    setProjects(loaded);
    if (loaded.length > 0 && !loaded.some((p) => p.id === activeId)) {
      setActiveId(loaded[0].id);
    }
  }, [activeId]);

  const activeProject = useMemo(
    () => projects.find((p) => p.id === activeId) ?? projects[0],
    [projects, activeId]
  );

  function updateAndSave(next: BbtsProject[]) {
    setProjects(next);
    saveBbtsProjects(next);
  }

  function handleAddProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const trimmed = newProjectName.trim();
    if (!trimmed) return;

    const created: BbtsProject = {
      id: `bbts-custom-${Date.now()}`,
      name: trimmed,
      notes: "",
      nextSteps: [],
      isCustom: true,
    };
    updateAndSave([...projects, created]);
    setActiveId(created.id);
    setNewProjectName("");
    setIsAddingTab(false);
  }

  function handleDeleteProject(id: string) {
    const next = projects.filter((p) => p.id !== id);
    updateAndSave(next);
    if (activeId === id && next.length > 0) {
      setActiveId(next[0].id);
    }
  }

  function updateActiveNotes(notes: string) {
    if (!activeProject) return;
    updateAndSave(
      projects.map((p) => (p.id === activeProject.id ? { ...p, notes } : p))
    );
  }

  function handleAddStep() {
    if (!activeProject) return;
    const trimmed = newStepText.trim();
    if (!trimmed) return;

    updateAndSave(
      projects.map((p) =>
        p.id === activeProject.id
          ? {
              ...p,
              nextSteps: [
                ...p.nextSteps,
                { id: `step-${Date.now()}`, text: trimmed, done: false },
              ],
            }
          : p
      )
    );
    setNewStepText("");
  }

  function handleToggleStep(stepId: string) {
    if (!activeProject) return;
    updateAndSave(
      projects.map((p) =>
        p.id === activeProject.id
          ? {
              ...p,
              nextSteps: p.nextSteps.map((st) =>
                st.id === stepId ? { ...st, done: !st.done } : st
              ),
            }
          : p
      )
    );
  }

  function handleRemoveStep(stepId: string) {
    if (!activeProject) return;
    updateAndSave(
      projects.map((p) =>
        p.id === activeProject.id
          ? {
              ...p,
              nextSteps: p.nextSteps.filter((st) => st.id !== stepId),
            }
          : p
      )
    );
  }

  return (
    <section className="space-y-6">
      <header className="space-y-3 border-b border-[#e4dfd4] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#2455ff]/25 bg-[#2455ff]/10 text-[#2455ff]">
              <AreaIcon name={area.icon} className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#141923] sm:text-3xl">
                {area.title}
              </h1>
              <p className="text-sm text-[#525a69]">
                Projetos em andamento na BBTS e espaço de anotações por frente.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1 font-mono text-[11px] font-medium text-[#525a69]">
            ia hub · sigov
          </span>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#e4dfd4] pb-3">
        <div role="tablist" aria-label="Projetos BBTS" className="flex flex-wrap items-center gap-2">
          {projects.map((project) => {
            const isSelected = project.id === activeProject?.id;
            return (
              <div key={project.id} className="inline-flex items-center gap-1">
                <button
                  type="button"
                  role="tab"
                  aria-selected={isSelected}
                  onClick={() => setActiveId(project.id)}
                  className={`rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
                    isSelected
                      ? "bg-[#141923] text-white"
                      : "bg-[#faf8f4] text-[#525a69] hover:bg-[#f2efe8] hover:text-[#141923]"
                  }`}
                >
                  {project.name}
                </button>
                {project.isCustom ? (
                  <button
                    type="button"
                    onClick={() => handleDeleteProject(project.id)}
                    aria-label={`Remover projeto ${project.name}`}
                    className="rounded p-1 text-[#9b9b97] hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                ) : null}
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setIsAddingTab((prev) => !prev)}
          className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs font-medium text-[#141923] hover:bg-[#faf8f4]"
        >
          <Plus className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Novo projeto</span>
        </button>
      </div>

      {isAddingTab ? (
        <form
          onSubmit={handleAddProject}
          className="flex flex-wrap items-center gap-2 rounded-xl border border-[#e4dfd4] bg-[#faf8f4] p-3"
        >
          <input
            type="text"
            value={newProjectName}
            onChange={(e) => setNewProjectName(e.target.value)}
            placeholder="Nome do projeto na BBTS..."
            aria-label="Nome do novo projeto BBTS"
            className="flex-1 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
          />
          <button
            type="submit"
            className="rounded-full bg-[#141923] px-3 py-1.5 text-xs font-medium text-white"
          >
            Criar aba
          </button>
        </form>
      ) : null}

      {activeProject ? (
        <div className="space-y-5 rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-5">
          <div>
            <label
              htmlFor="bbts-project-notes"
              className="block text-xs font-semibold uppercase tracking-wide text-[#525a69]"
            >
              Anotações — {activeProject.name}
            </label>
            <textarea
              id="bbts-project-notes"
              rows={7}
              value={activeProject.notes}
              onChange={(e) => updateActiveNotes(e.target.value)}
              placeholder={`Anote demandas, decisões técnicas, links, reuniões e contexto de ${activeProject.name}...`}
              className="mt-2 w-full rounded-lg border border-[#e4dfd4] bg-[#faf8f4] p-3.5 text-sm leading-relaxed text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="space-y-2 border-t border-[#e4dfd4] pt-4">
            <h2 className="text-xs font-semibold uppercase tracking-wide text-[#525a69]">
              Próximos passos / Lembretes
            </h2>

            {activeProject.nextSteps.length > 0 ? (
              <ul className="space-y-1.5">
                {activeProject.nextSteps.map((step) => (
                  <li key={step.id} className="flex items-center justify-between gap-2 text-xs">
                    <button
                      type="button"
                      onClick={() => handleToggleStep(step.id)}
                      className="flex items-center gap-2 text-left"
                    >
                      <span
                        className={`inline-flex h-4 w-4 items-center justify-center rounded border ${
                          step.done
                            ? "border-[#2455ff] bg-[#141923] text-white"
                            : "border-[#cfcfcb] bg-white"
                        }`}
                      >
                        {step.done ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                      </span>
                      <span className={step.done ? "text-[#78808f] line-through" : "text-[#141923]"}>
                        {step.text}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => handleRemoveStep(step.id)}
                      aria-label={`Remover lembrete ${step.text}`}
                      className="text-[#9b9b97] hover:text-red-600"
                    >
                      <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : null}

            <div className="flex gap-2 pt-1">
              <input
                type="text"
                value={newStepText}
                onChange={(e) => setNewStepText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddStep();
                  }
                }}
                placeholder="Adicionar próximo passo..."
                aria-label="Novo próximo passo BBTS"
                className="flex-1 rounded-md border border-[#e4dfd4] px-3 py-1.5 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
              />
              <button
                type="button"
                onClick={handleAddStep}
                className="rounded-md border border-[#e4dfd4] bg-[#faf8f4] px-3 py-1.5 text-xs font-medium text-[#141923] hover:bg-[#f1f1ef]"
              >
                Adicionar
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </section>
  );
}

"use client";

import { useEffect, useState, type FormEvent } from "react";
import { BookOpen, Check, Cpu, ExternalLink, FolderKanban, Layers, Plus, Trash2 } from "lucide-react";
import type { AreaMeta2027 } from "@/config/areas";
import {
  createDefaultStudyProjects,
  createDefaultStudyTracks,
  loadStudyProjects,
  loadStudyTracks,
  saveStudyProjects,
  saveStudyTracks,
} from "@/lib/bbts-estudos-storage";
import type {
  StudyProjectItem,
  StudyProjectStatus,
  StudyTrackPhase,
} from "@/types/bbts-estudos";
import { AreaIcon } from "../AreaIcon";

interface EstudosWorkspaceProps {
  area: AreaMeta2027;
}

const PROJECT_STATUS_META: Record<StudyProjectStatus, { label: string; className: string }> = {
  ideia: { label: "Ideia", className: "border-zinc-200 bg-zinc-50 text-zinc-700" },
  fazendo: { label: "Fazendo", className: "border-sky-200 bg-sky-50 text-sky-800" },
  pausado: { label: "Pausado", className: "border-amber-200 bg-amber-50 text-amber-800" },
  pronto: { label: "Pronto", className: "border-emerald-200 bg-emerald-50 text-emerald-800" },
};

/** Workspace for Estudos with IA track, Full Stack track (from laricode.com), and Projects list. */
export function EstudosWorkspace({ area }: EstudosWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<"ia" | "fullstack" | "projetos">("ia");
  const [tracks, setTracks] = useState<StudyTrackPhase[]>(() => createDefaultStudyTracks());
  const [projects, setProjects] = useState<StudyProjectItem[]>(() =>
    createDefaultStudyProjects()
  );

  const [newProjTitle, setNewProjTitle] = useState("");
  const [newProjDesc, setNewProjDesc] = useState("");
  const [newProjStack, setNewProjStack] = useState("");
  const [newTopicInputs, setNewTopicInputs] = useState<Record<string, string>>({});

  useEffect(() => {
    setTracks(loadStudyTracks());
    setProjects(loadStudyProjects());
  }, []);

  function updateTrackNotes(phaseId: string, notes: string) {
    const next = tracks.map((phase) =>
      phase.id === phaseId ? { ...phase, notes } : phase
    );
    setTracks(next);
    saveStudyTracks(next);
  }

  function toggleTopic(phaseId: string, topicId: string) {
    const next = tracks.map((phase) =>
      phase.id === phaseId
        ? {
            ...phase,
            topics: phase.topics.map((t) =>
              t.id === topicId ? { ...t, done: !t.done } : t
            ),
          }
        : phase
    );
    setTracks(next);
    saveStudyTracks(next);
  }

  function addTopicToPhase(phaseId: string) {
    const text = (newTopicInputs[phaseId] ?? "").trim();
    if (!text) return;
    const next = tracks.map((phase) =>
      phase.id === phaseId
        ? {
            ...phase,
            topics: [
              ...phase.topics,
              { id: `${phaseId}-custom-${Date.now()}`, text, done: false },
            ],
          }
        : phase
    );
    setTracks(next);
    saveStudyTracks(next);
    setNewTopicInputs((prev) => ({ ...prev, [phaseId]: "" }));
  }

  function handleAddProject(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const title = newProjTitle.trim();
    if (!title) return;

    const created: StudyProjectItem = {
      id: `proj-${Date.now()}`,
      title,
      description: newProjDesc.trim(),
      stack: newProjStack.trim() || "IA · Full Stack",
      status: "ideia",
      notes: "",
    };
    const next = [created, ...projects];
    setProjects(next);
    saveStudyProjects(next);
    setNewProjTitle("");
    setNewProjDesc("");
    setNewProjStack("");
  }

  function updateProject(id: string, patch: Partial<StudyProjectItem>) {
    const next = projects.map((p) => (p.id === id ? { ...p, ...patch } : p));
    setProjects(next);
    saveStudyProjects(next);
  }

  function deleteProject(id: string) {
    const next = projects.filter((p) => p.id !== id);
    setProjects(next);
    saveStudyProjects(next);
  }

  const visiblePhases = tracks.filter((phase) => phase.track === activeTab);

  return (
    <section className="space-y-6">
      <header className="space-y-3 border-b border-[#e4dfd4] pb-5">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#f7b924]/40 bg-[#f7b924]/15 text-[#a16207]">
              <AreaIcon name={area.icon} className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#141923] sm:text-3xl">
                Estudos
              </h1>
              <p className="text-sm text-[#525a69]">
                Trilhas de IA e Full Stack quebradas a partir do seu roadmap + ideias de projetos práticos.
              </p>
            </div>
          </div>

          <a
            href="https://www.laricode.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-xs font-medium text-[#141923] transition-colors hover:bg-[#faf8f4]"
          >
            <span>Roadmap em laricode.com</span>
            <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
          </a>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Abas de Estudos"
        className="flex flex-wrap items-center gap-2 border-b border-[#e4dfd4] pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "ia"}
          onClick={() => setActiveTab("ia")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "ia"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <Cpu className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Estudos IA</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "fullstack"}
          onClick={() => setActiveTab("fullstack")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "fullstack"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <Layers className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Estudos Full Stack</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "projetos"}
          onClick={() => setActiveTab("projetos")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "projetos"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <FolderKanban className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Projetos ({projects.length})</span>
        </button>
      </div>

      {activeTab === "ia" || activeTab === "fullstack" ? (
        <div className="space-y-4">
          {visiblePhases.map((phase) => (
            <article
              key={phase.id}
              className="space-y-3 rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-5"
            >
              <div className="space-y-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#faf8f4] px-2.5 py-0.5 text-[11px] font-medium text-[#555552]">
                  <BookOpen className="h-3 w-3" aria-hidden="true" />
                  <span>{phase.phase}</span>
                </span>
                <h2 className="text-base font-semibold text-[#141923]">{phase.title}</h2>
                <p className="text-xs leading-relaxed text-[#525a69]">{phase.description}</p>
              </div>

              <ul className="space-y-2 pl-1">
                {phase.topics.map((topic) => (
                  <li key={topic.id}>
                    <button
                      type="button"
                      role="checkbox"
                      aria-checked={topic.done}
                      onClick={() => toggleTopic(phase.id, topic.id)}
                      className="flex items-start gap-2.5 text-left text-xs"
                    >
                      <span
                        className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                          topic.done
                            ? "border-[#2455ff] bg-[#141923] text-white"
                            : "border-[#cfcfcb] bg-white hover:border-[#2455ff]"
                        }`}
                      >
                        {topic.done ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                      </span>
                      <span
                        className={
                          topic.done ? "text-[#78808f] line-through" : "text-[#141923]"
                        }
                      >
                        {topic.text}
                      </span>
                    </button>
                  </li>
                ))}
              </ul>

              <div className="flex gap-2 pt-1">
                <input
                  type="text"
                  value={newTopicInputs[phase.id] ?? ""}
                  onChange={(e) =>
                    setNewTopicInputs((prev) => ({ ...prev, [phase.id]: e.target.value }))
                  }
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      addTopicToPhase(phase.id);
                    }
                  }}
                  placeholder="Adicionar tópico nesta fase..."
                  aria-label={`Adicionar tópico em ${phase.title}`}
                  className="flex-1 rounded-md border border-[#ecece9] bg-[#faf8f4] px-2.5 py-1.5 text-xs text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:bg-white focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => addTopicToPhase(phase.id)}
                  className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1 text-xs font-medium text-[#141923] hover:bg-[#faf8f4]"
                >
                  Adicionar
                </button>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {phase.stack.map((tech) => (
                  <span
                    key={tech}
                    className="rounded bg-[#faf8f4] px-2 py-0.5 text-[11px] font-medium text-[#525a69]"
                  >
                    {tech}
                  </span>
                ))}
              </div>

              <div className="border-t border-[#f2efe8] pt-3">
                <textarea
                  rows={2}
                  value={phase.notes}
                  onChange={(e) => updateTrackNotes(phase.id, e.target.value)}
                  placeholder="Anotações de estudo, links ou resumos desta fase..."
                  aria-label={`Anotações para ${phase.title}`}
                  className="w-full rounded-md border border-[#ecece9] bg-[#faf8f4] p-2.5 text-xs text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:bg-white focus:outline-none"
                />
              </div>
            </article>
          ))}
        </div>
      ) : (
        <div className="space-y-5">
          <form
            onSubmit={handleAddProject}
            className="space-y-3 rounded-xl border border-dashed border-[#e4dfd4] bg-[#faf8f4] p-4"
          >
            <p className="text-xs font-semibold text-[#141923]">
              Adicionar novo projeto para praticar
            </p>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <input
                type="text"
                value={newProjTitle}
                onChange={(e) => setNewProjTitle(e.target.value)}
                placeholder="Nome do projeto..."
                aria-label="Nome do projeto de estudo"
                className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
              />
              <input
                type="text"
                value={newProjStack}
                onChange={(e) => setNewProjStack(e.target.value)}
                placeholder="Stack (ex.: Next.js · NestJS · RAG)"
                aria-label="Stack do projeto"
                className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
              />
            </div>
            <div className="flex flex-wrap gap-2">
              <input
                type="text"
                value={newProjDesc}
                onChange={(e) => setNewProjDesc(e.target.value)}
                placeholder="Objetivo / resumo do que construir..."
                aria-label="Descrição do projeto"
                className="min-w-[220px] flex-1 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
              />
              <button
                type="submit"
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3.5 py-1.5 text-xs font-medium text-white hover:bg-[#2455ff]"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Adicionar projeto</span>
              </button>
            </div>
          </form>

          <ul className="space-y-3">
            {projects.map((proj) => {
              const statusMeta = PROJECT_STATUS_META[proj.status];
              return (
                <li
                  key={proj.id}
                  className="space-y-3 rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4"
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="text-sm font-semibold text-[#141923]">{proj.title}</h3>
                        <span
                          className={`inline-flex rounded-full border px-2 py-0.5 text-[10px] font-medium ${statusMeta.className}`}
                        >
                          {statusMeta.label}
                        </span>
                      </div>
                      {proj.description ? (
                        <p className="text-xs text-[#525a69]">{proj.description}</p>
                      ) : null}
                      <p className="text-[11px] font-medium text-[#78808f]">{proj.stack}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <select
                        aria-label={`Status de ${proj.title}`}
                        value={proj.status}
                        onChange={(e) =>
                          updateProject(proj.id, {
                            status: e.target.value as StudyProjectStatus,
                          })
                        }
                        className="rounded-md border border-[#e4dfd4] bg-[#faf8f4] px-2 py-1 text-xs text-[#141923]"
                      >
                        <option value="ideia">Ideia</option>
                        <option value="fazendo">Fazendo</option>
                        <option value="pausado">Pausado</option>
                        <option value="pronto">Pronto</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => deleteProject(proj.id)}
                        aria-label={`Excluir projeto ${proj.title}`}
                        className="rounded p-1 text-[#9b9b97] hover:bg-red-50 hover:text-red-600"
                      >
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </button>
                    </div>
                  </div>

                  <input
                    type="text"
                    value={proj.notes}
                    onChange={(e) => updateProject(proj.id, { notes: e.target.value })}
                    placeholder="Anotações ou link do repositório..."
                    aria-label={`Anotações do projeto ${proj.title}`}
                    className="w-full rounded-md border border-[#ecece9] bg-[#faf8f4] px-2.5 py-1.5 text-xs text-[#141923] placeholder:text-[#9b9b97] focus:border-[#2455ff] focus:bg-white focus:outline-none"
                  />
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </section>
  );
}

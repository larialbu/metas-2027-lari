"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import {
  BookOpen,
  Check,
  Copy,
  ExternalLink,
  GraduationCap,
  NotebookPen,
  RefreshCw,
  Target,
} from "lucide-react";
import type { AreaMeta2027 } from "@/config/areas";
import {
  INGLES_DOC_URL,
  createDefaultInglesState,
  loadInglesState,
  saveInglesState,
} from "@/lib/ingles-storage";
import type { InglesDocSnapshot, InglesState } from "@/types/ingles";
import { AreaIcon } from "../AreaIcon";

interface InglesWorkspaceProps {
  area: AreaMeta2027;
}

/** Workspace for English studies synced with the user's Google Doc study track. */
export function InglesWorkspace({ area }: InglesWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<"trilha" | "curso" | "caderno">("trilha");
  const [state, setState] = useState<InglesState>(() => createDefaultInglesState());
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [copiedCode, setCopiedCode] = useState(false);
  const [copiedLogin, setCopiedLogin] = useState(false);
  const [copiedPassword, setCopiedPassword] = useState(false);

  const syncFromDocs = useCallback(async (currentState: InglesState) => {
    setIsSyncing(true);
    setSyncError(null);
    try {
      const response = await fetch("/api/ingles/doc");
      const payload = (await response.json()) as InglesDocSnapshot & { error?: string };

      if (!response.ok || !payload.months) {
        setSyncError(payload.error ?? "Não foi possível carregar a trilha de inglês.");
        return;
      }

      const next: InglesState = { ...currentState, docSnapshot: payload };
      setState(next);
      saveInglesState(next);
    } catch {
      setSyncError("Erro de conexão ao consultar o Google Docs.");
    } finally {
      setIsSyncing(false);
    }
  }, []);

  useEffect(() => {
    const loaded = loadInglesState();
    setState(loaded);
    if (!loaded.docSnapshot) {
      void syncFromDocs(loaded);
    }
  }, [syncFromDocs]);

  function updateAndSave(patch: Partial<InglesState>) {
    const next: InglesState = { ...state, ...patch };
    setState(next);
    saveInglesState(next);
  }

  function toggleTopic(topicKey: string) {
    updateAndSave({
      completedTopics: {
        ...state.completedTopics,
        [topicKey]: !state.completedTopics[topicKey],
      },
    });
  }

  const doc = state.docSnapshot;
  const totalTopics = useMemo(
    () => (doc ? doc.months.reduce((sum, m) => sum + m.topics.length, 0) : 0),
    [doc]
  );
  const completedCount = useMemo(() => {
    if (!doc) return 0;
    let count = 0;
    for (const month of doc.months) {
      month.topics.forEach((_, idx) => {
        if (state.completedTopics[`${month.id}-${idx}`]) count += 1;
      });
    }
    return count;
  }, [doc, state.completedTopics]);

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
                {area.title}
              </h1>
              <p className="text-sm text-[#525a69]">
                {doc?.title ?? area.summary}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => void syncFromDocs(state)}
              disabled={isSyncing}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2455ff] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{isSyncing ? "Puxando..." : "Atualizar do Google Docs"}</span>
            </button>

            <a
              href={INGLES_DOC_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-xs font-medium text-[#141923] transition-colors hover:bg-[#faf8f4]"
            >
              <span>Abrir no Docs</span>
              <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
            </a>
          </div>
        </div>
      </header>

      {syncError ? (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900"
        >
          {syncError}
        </div>
      ) : null}

      <div
        role="tablist"
        aria-label="Seções de Inglês"
        className="flex flex-wrap items-center gap-2 border-b border-[#e4dfd4] pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "trilha"}
          onClick={() => setActiveTab("trilha")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "trilha"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <BookOpen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Trilha de Estudos</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "curso"}
          onClick={() => setActiveTab("curso")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "curso"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <GraduationCap className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Start Idiomas</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "caderno"}
          onClick={() => setActiveTab("caderno")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "caderno"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <NotebookPen className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Caderno &amp; Vocabulário</span>
        </button>
      </div>

      {activeTab === "trilha" ? (
        <div className="space-y-4">
          {doc && totalTopics > 0 ? (
            <div className="rounded-xl border border-[#e4dfd4] bg-[#faf8f4] p-4">
              <div className="flex items-center justify-between text-xs font-medium text-[#141923]">
                <span>Progresso na trilha ({doc.months.length} módulos)</span>
                <span>
                  {completedCount} de {totalTopics} tópicos
                </span>
              </div>
              <div className="mt-2 h-2 w-full overflow-hidden rounded-full bg-[#e4dfd4]">
                <div
                  className="h-full rounded-full bg-[#141923] transition-all duration-300"
                  style={{
                    width: `${totalTopics > 0 ? Math.round((completedCount / totalTopics) * 100) : 0}%`,
                  }}
                />
              </div>
            </div>
          ) : null}

          {!doc ? (
            <div className="rounded-xl border border-dashed border-[#e4dfd4] bg-[#faf8f4] p-8 text-center">
              <BookOpen className="mx-auto h-7 w-7 text-[#9b9b97]" aria-hidden="true" />
              <p className="mt-2 text-sm font-medium text-[#141923]">
                {isSyncing
                  ? "Carregando trilha do Google Docs..."
                  : "Clique em Atualizar do Google Docs para carregar seus módulos"}
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {doc.months.map((month) => (
                <article
                  key={month.id}
                  className="space-y-3 rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-5"
                >
                  <div>
                    <h2 className="text-base font-semibold text-[#141923]">{month.title}</h2>
                    {month.focus ? (
                      <p className="mt-1 text-xs text-[#525a69]">
                        <strong>Foco:</strong> {month.focus}
                      </p>
                    ) : null}
                  </div>

                  <ul className="space-y-2 pl-1">
                    {month.topics.map((topic, idx) => {
                      const topicKey = `${month.id}-${idx}`;
                      const checked = Boolean(state.completedTopics[topicKey]);
                      return (
                        <li key={topicKey}>
                          <button
                            type="button"
                            role="checkbox"
                            aria-checked={checked}
                            onClick={() => toggleTopic(topicKey)}
                            className="flex items-start gap-2.5 text-left text-xs"
                          >
                            <span
                              className={`mt-0.5 inline-flex h-4 w-4 shrink-0 items-center justify-center rounded border transition-colors ${
                                checked
                                  ? "border-[#2455ff] bg-[#141923] text-white"
                                  : "border-[#cfcfcb] bg-white hover:border-[#2455ff]"
                              }`}
                            >
                              {checked ? <Check className="h-3 w-3" aria-hidden="true" /> : null}
                            </span>
                            <span
                              className={
                                checked ? "text-[#78808f] line-through" : "text-[#141923]"
                              }
                            >
                              {topic}
                            </span>
                          </button>
                        </li>
                      );
                    })}
                  </ul>

                  {month.practice ? (
                    <div className="flex items-start gap-2 rounded-lg border border-[#f2efe8] bg-[#faf8f4] p-3 text-xs text-[#444440]">
                      <Target className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#141923]" aria-hidden="true" />
                      <span>{month.practice}</span>
                    </div>
                  ) : null}
                </article>
              ))}
            </div>
          )}
        </div>
      ) : activeTab === "curso" ? (
        <div className="space-y-4">
          <div className="rounded-xl border border-[#e4dfd4] bg-[#faf8f4] p-5">
            <h2 className="text-base font-semibold text-[#141923]">
              Start Idiomas — Acessos e Informações do Curso
            </h2>
            <p className="mt-1 text-xs leading-relaxed text-[#525a69]">
              Central com plataforma de estudos, Google Classroom, aulas ao vivo, gravações,
              aplicativos e suporte pedagógico (Julciel Rocha).
            </p>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-3 rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#141923]">Plataforma de Estudos</h3>
                <a
                  href="https://ead.fenglish.com.br/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-[#141923] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2455ff]"
                >
                  <span>Acessar plataforma</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>

              <ol className="list-decimal space-y-1 pl-4 text-xs text-[#525a69]">
                <li>Entre em ead.fenglish.com.br e informe seu login e senha.</li>
                <li>Consulte a área de arquivos e os materiais disponibilizados pela escola.</li>
              </ol>

              <div className="space-y-2 rounded-lg border border-[#e4dfd4] bg-[#faf8f4] p-3">
                <div className="flex items-center gap-2">
                  <label htmlFor="ingles-course-login" className="w-12 shrink-0 text-xs text-[#525a69]">
                    Login
                  </label>
                  <input
                    id="ingles-course-login"
                    type="text"
                    value={state.courseLogin}
                    onChange={(e) => updateAndSave({ courseLogin: e.target.value })}
                    placeholder="Seu login (salvo localmente)"
                    className="min-w-0 flex-1 rounded border border-[#e4dfd4] bg-white px-2 py-1 text-xs text-[#141923]"
                  />
                  <button
                    type="button"
                    disabled={!state.courseLogin}
                    onClick={() => {
                      void navigator.clipboard?.writeText(state.courseLogin);
                      setCopiedLogin(true);
                      setTimeout(() => setCopiedLogin(false), 2000);
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded border border-[#e4dfd4] bg-white px-2 py-1 text-[11px] font-medium text-[#141923] hover:bg-[#faf8f4] disabled:opacity-40"
                  >
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>{copiedLogin ? "Copiado!" : "Copiar"}</span>
                  </button>
                </div>

                <div className="flex items-center gap-2">
                  <label htmlFor="ingles-course-pass" className="w-12 shrink-0 text-xs text-[#525a69]">
                    Senha
                  </label>
                  <input
                    id="ingles-course-pass"
                    type="password"
                    value={state.coursePassword}
                    onChange={(e) => updateAndSave({ coursePassword: e.target.value })}
                    placeholder="Sua senha (salva localmente)"
                    className="min-w-0 flex-1 rounded border border-[#e4dfd4] bg-white px-2 py-1 text-xs text-[#141923]"
                  />
                  <button
                    type="button"
                    disabled={!state.coursePassword}
                    onClick={() => {
                      void navigator.clipboard?.writeText(state.coursePassword);
                      setCopiedPassword(true);
                      setTimeout(() => setCopiedPassword(false), 2000);
                    }}
                    className="inline-flex shrink-0 items-center gap-1 rounded border border-[#e4dfd4] bg-white px-2 py-1 text-[11px] font-medium text-[#141923] hover:bg-[#faf8f4] disabled:opacity-40"
                  >
                    <Copy className="h-3 w-3" aria-hidden="true" />
                    <span>{copiedPassword ? "Copiado!" : "Copiar"}</span>
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap gap-2 pt-1">
                <a
                  href="https://apps.apple.com/br/app/meu-app-de-cursos/id1581898914"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-[#e4dfd4] bg-[#faf8f4] px-2.5 py-1 text-xs font-medium text-[#141923] hover:bg-[#f1f1ef]"
                >
                  <span>App iOS (iPhone)</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
                <a
                  href="https://play.google.com/store/apps/details?id=br.com.om.app"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-md border border-[#e4dfd4] bg-[#faf8f4] px-2.5 py-1 text-xs font-medium text-[#141923] hover:bg-[#f1f1ef]"
                >
                  <span>App Android</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>
            </div>

            <div className="space-y-3 rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-5">
              <div className="flex items-center justify-between gap-2">
                <h3 className="text-sm font-semibold text-[#141923]">
                  Google Classroom (Aulas ao vivo &amp; Materiais)
                </h3>
                <a
                  href="https://classroom.google.com/c/ODg3MTI3ODY1OTM1?cjc=454awaeu"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 rounded-full bg-[#141923] px-3 py-1.5 text-xs font-medium text-white hover:bg-[#2455ff]"
                >
                  <span>Abrir Classroom</span>
                  <ExternalLink className="h-3 w-3" aria-hidden="true" />
                </a>
              </div>

              <div className="flex items-center justify-between gap-2 rounded-lg border border-[#e4dfd4] bg-[#faf8f4] px-3 py-2">
                <div className="text-xs">
                  <span className="text-[#525a69]">Código da turma: </span>
                  <strong className="font-mono text-[#141923]">454awaeu</strong>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    void navigator.clipboard?.writeText("454awaeu");
                    setCopiedCode(true);
                    setTimeout(() => setCopiedCode(false), 2000);
                  }}
                  className="inline-flex items-center gap-1 rounded border border-[#e4dfd4] bg-white px-2 py-1 text-[11px] font-medium text-[#141923] hover:bg-[#faf8f4]"
                >
                  <Copy className="h-3 w-3" aria-hidden="true" />
                  <span>{copiedCode ? "Copiado!" : "Copiar"}</span>
                </button>
              </div>

              <p className="text-xs leading-relaxed text-[#525a69]">
                Acompanhe publicações, gravações e cronograma atualizado direto no Classroom (não é
                necessário procurar links antigos de Google Meet).
              </p>

              <a
                href="https://classroom.google.com/c/ODg3MTI3ODY1OTM1?cjc=iirnyktl"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-medium text-[#141923] underline"
              >
                <span>Link alternativo da turma</span>
                <ExternalLink className="h-3 w-3" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
            <div className="space-y-2 rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-5">
              <h3 className="text-sm font-semibold text-[#141923]">Suporte Pedagógico (WhatsApp)</h3>
              <p className="text-xs text-[#525a69]">
                <strong>Start Idiomas · Julciel Rocha</strong> — dúvidas sobre plataforma, Classroom,
                cronograma ou aulas.
              </p>
              <p className="text-xs text-[#525a69]">
                Segunda a sexta: <strong>8h às 22h</strong> · Sábados: <strong>9h às 12h</strong>
              </p>
            </div>

            <div className="space-y-2 rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-5">
              <label
                htmlFor="ingles-course-access"
                className="block text-sm font-semibold text-[#141923]"
              >
                Meus dados de acesso &amp; anotações (local)
              </label>
              <textarea
                id="ingles-course-access"
                rows={3}
                value={state.courseAccessNotes}
                onChange={(e) => updateAndSave({ courseAccessNotes: e.target.value })}
                placeholder="Anote aqui seu login, senha pessoal, horários das aulas ao vivo..."
                className="w-full rounded-lg border border-[#ecece9] bg-[#faf8f4] p-2.5 text-xs text-[#141923] focus:border-[#2455ff] focus:bg-white focus:outline-none"
              />
            </div>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
            <label
              htmlFor="ingles-notes"
              className="block text-xs font-semibold uppercase tracking-wide text-[#525a69]"
            >
              Caderno de frases &amp; gramática
            </label>
            <textarea
              id="ingles-notes"
              rows={9}
              value={state.notes}
              onChange={(e) => updateAndSave({ notes: e.target.value })}
              placeholder="Escreva aqui frases completas, exemplos de uso e resumos..."
              className="mt-2 w-full rounded-lg border border-[#ecece9] bg-[#faf8f4] p-3 text-xs leading-relaxed text-[#141923] focus:border-[#2455ff] focus:bg-white focus:outline-none"
            />
          </div>

          <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
            <label
              htmlFor="ingles-vocab"
              className="block text-xs font-semibold uppercase tracking-wide text-[#525a69]"
            >
              Vocabulário &amp; expressões
            </label>
            <textarea
              id="ingles-vocab"
              rows={9}
              value={state.vocabularyNotes}
              onChange={(e) => updateAndSave({ vocabularyNotes: e.target.value })}
              placeholder="Anote palavras novas, phrasal verbs e expressões do dia a dia..."
              className="mt-2 w-full rounded-lg border border-[#ecece9] bg-[#faf8f4] p-3 text-xs leading-relaxed text-[#141923] focus:border-[#2455ff] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      )}
    </section>
  );
}

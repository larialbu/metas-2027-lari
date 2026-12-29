"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  Check,
  Copy,
  Film,
  Inbox,
  Link2,
  MessageSquareText,
  Pause,
  Pencil,
  Play,
  Plus,
  RefreshCw,
  Search,
  Send,
  Trash2,
  Webhook,
  X,
  Zap,
} from "lucide-react";
import type { InstagramMediaItem } from "@/app/api/instagram/media/route";
import type { AreaMeta2027 } from "@/config/areas";
import {
  deleteDmRule,
  loadAutomacaoDmState,
  simulateDmTrigger,
  toggleDmRuleStatus,
  upsertDmRule,
} from "@/lib/automacao-dm-storage";
import { SHEETS_SYNCED_EVENT } from "@/lib/sheets-client-sync";
import type {
  AutomacaoDmState,
  DmAutomationRule,
  DmAutomationRuleInput,
  DmMatchMode,
  DmRuleStatus,
  DmTriggerType,
} from "@/types/automacao-dm";
import { AreaIcon } from "../AreaIcon";

interface AutomacaoDmWorkspaceProps {
  area: AreaMeta2027;
}

interface DmConnectionStatus {
  configured: boolean;
  hasAccessToken: boolean;
  hasVerifyToken: boolean;
  hasIgUserId: boolean;
}

const TRIGGER_LABELS: Record<DmTriggerType, string> = {
  comment_post_reel: "Comentário em Post ou Reel",
  story_reply: "Resposta em Story",
};

const EMPTY_FORM: DmAutomationRuleInput = {
  name: "",
  triggerType: "comment_post_reel",
  matchMode: "keywords",
  keywords: [],
  postScope: "all",
  postUrlOrId: "",
  dmMessage: "Ei! 👋 Muito obrigada pelo interesse. Toque abaixo para pegar o link ✨",
  buttonLabel: "Envie-me o link",
  buttonUrl: "https://larialbu.github.io/lari-recursos/",
  status: "ao_vivo",
};

export function AutomacaoDmWorkspace({ area }: AutomacaoDmWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<"automacoes" | "inbox" | "conexao">(
    "automacoes"
  );
  const [state, setState] = useState<AutomacaoDmState>({ rules: [], logs: [] });
  const [searchQuery, setSearchQuery] = useState("");
  const [triggerFilter, setTriggerFilter] = useState<"all" | DmTriggerType>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | DmRuleStatus>("all");

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRuleId, setEditingRuleId] = useState<string | undefined>(undefined);
  const [formState, setFormState] = useState<DmAutomationRuleInput>(EMPTY_FORM);
  const [keywordsText, setKeywordsText] = useState("link, recursos");
  const [formError, setFormError] = useState<string | null>(null);

  // Inbox state
  const [selectedLogId, setSelectedLogId] = useState<string | null>(null);
  const [inboxSearch, setInboxSearch] = useState("");
  const [inboxFilter, setInboxFilter] = useState<"all" | "simulacao" | "meta_api">("all");

  // Simulator & connection state
  const [connectionStatus, setConnectionStatus] = useState<DmConnectionStatus | null>(null);
  const [simUsername, setSimUsername] = useState("@visitante");
  const [simComment, setSimComment] = useState("quero o link!");
  const [simFeedback, setSimFeedback] = useState<string | null>(null);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  // Instagram media picker state
  const [igMedia, setIgMedia] = useState<InstagramMediaItem[]>([]);
  const [isLoadingMedia, setIsLoadingMedia] = useState(false);
  const [mediaError, setMediaError] = useState<string | null>(null);
  const [showMediaPicker, setShowMediaPicker] = useState(false);

  useEffect(() => {
    const loaded = loadAutomacaoDmState();
    setState(loaded);
    if (loaded.logs[0]) {
      setSelectedLogId(loaded.logs[0].id);
    }

    if (process.env.NODE_ENV !== "test") {
      void fetch("/api/instagram/dm-status")
        .then((res) => (res.ok ? res.json() : null))
        .then((data: DmConnectionStatus | null) => {
          if (data) setConnectionStatus(data);
        })
        .catch(() => {
          // Ignore network errors on status check
        });
    }
    const handleSynced = () => {
      setState(loadAutomacaoDmState());
    };
    window.addEventListener(SHEETS_SYNCED_EVENT, handleSynced);
    return () => {
      window.removeEventListener(SHEETS_SYNCED_EVENT, handleSynced);
    };
  }, []);

  const filteredRules = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return state.rules.filter((rule) => {
      if (triggerFilter !== "all" && rule.triggerType !== triggerFilter) return false;
      if (statusFilter !== "all" && rule.status !== statusFilter) return false;
      if (!q) return true;
      return (
        rule.name.toLowerCase().includes(q) ||
        rule.keywords.some((k) => k.toLowerCase().includes(q)) ||
        rule.buttonUrl.toLowerCase().includes(q)
      );
    });
  }, [state.rules, searchQuery, triggerFilter, statusFilter]);

  const filteredLogs = useMemo(() => {
    const q = inboxSearch.trim().toLowerCase();
    return state.logs.filter((log) => {
      if (inboxFilter !== "all" && log.mode !== inboxFilter) return false;
      if (!q) return true;
      return (
        log.username.toLowerCase().includes(q) ||
        log.commentText.toLowerCase().includes(q) ||
        log.sentMessage.toLowerCase().includes(q)
      );
    });
  }, [state.logs, inboxSearch, inboxFilter]);

  const selectedLog =
    filteredLogs.find((l) => l.id === selectedLogId) ?? filteredLogs[0] ?? null;

  const webhookUrl =
    typeof window !== "undefined"
      ? `${window.location.origin}/api/instagram/webhook`
      : "https://metas-2027-lari.vercel.app/api/instagram/webhook";

  async function loadInstagramMedia() {
    if (process.env.NODE_ENV === "test") return;
    setIsLoadingMedia(true);
    setMediaError(null);
    try {
      const res = await fetch("/api/instagram/media", { cache: "no-store" });
      const data = (await res.json()) as {
        items?: InstagramMediaItem[];
        error?: string;
      };
      if (Array.isArray(data.items)) {
        setIgMedia(data.items);
      }
      if (data.error) {
        setMediaError(data.error);
      }
    } catch {
      setMediaError("Não foi possível carregar os posts do Instagram.");
    } finally {
      setIsLoadingMedia(false);
    }
  }

  function openNewModal() {
    setEditingRuleId(undefined);
    setFormState(EMPTY_FORM);
    setKeywordsText("link, recursos, eu quero");
    setFormError(null);
    setShowMediaPicker(false);
    setIsModalOpen(true);
    void loadInstagramMedia();
  }

  function openEditModal(rule: DmAutomationRule) {
    setEditingRuleId(rule.id);
    setFormState({
      name: rule.name,
      triggerType: rule.triggerType,
      matchMode: rule.matchMode,
      keywords: rule.keywords,
      postScope: rule.postScope,
      postUrlOrId: rule.postUrlOrId,
      postCaption: rule.postCaption,
      postThumbnailUrl: rule.postThumbnailUrl,
      dmMessage: rule.dmMessage,
      buttonLabel: rule.buttonLabel,
      buttonUrl: rule.buttonUrl,
      status: rule.status,
    });
    setKeywordsText(rule.keywords.join(", "));
    setFormError(null);
    setShowMediaPicker(false);
    setIsModalOpen(true);
    void loadInstagramMedia();
  }

  function handleSaveRule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!formState.name.trim()) {
      setFormError("Informe um nome para a automação.");
      return;
    }
    const parsedKeywords = keywordsText
      .split(",")
      .map((k) => k.trim())
      .filter(Boolean);

    if (formState.matchMode === "keywords" && parsedKeywords.length === 0) {
      setFormError("Adicione pelo menos uma palavra-chave ou escolha 'Qualquer comentário'.");
      return;
    }
    if (!formState.dmMessage.trim()) {
      setFormError("Informe a mensagem da DM que será enviada.");
      return;
    }

    const next = upsertDmRule(
      state,
      {
        ...formState,
        name: formState.name.trim(),
        keywords: parsedKeywords,
        dmMessage: formState.dmMessage.trim(),
        buttonLabel: formState.buttonLabel.trim(),
        buttonUrl: formState.buttonUrl.trim(),
      },
      editingRuleId
    );
    setState(next);
    setIsModalOpen(false);
  }

  function handleToggleStatus(ruleId: string) {
    setState((prev) => toggleDmRuleStatus(prev, ruleId));
  }

  function handleDeleteRule(ruleId: string) {
    setState((prev) => deleteDmRule(prev, ruleId));
  }

  function handleRunSimulation(commentOverride?: string) {
    const commentToTest = commentOverride ?? simComment;
    const { nextState, matchedRule } = simulateDmTrigger(
      state,
      simUsername,
      commentToTest
    );
    setState(nextState);
    if (matchedRule) {
      const latestLog = nextState.logs[0];
      if (latestLog) setSelectedLogId(latestLog.id);
      setSimFeedback(`DM enviada para ${simUsername} pela regra "${matchedRule.name}".`);
    } else {
      setSimFeedback("Nenhuma automação Ao Vivo correspondeu a esse comentário.");
    }
  }

  async function handleCopyWebhook() {
    try {
      await navigator.clipboard.writeText(webhookUrl);
      setCopiedWebhook(true);
      setTimeout(() => setCopiedWebhook(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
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
              <p className="text-sm text-[#525a69]">{area.summary}</p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <span className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1 font-mono text-[11px] font-medium text-[#525a69]">
              @lari.devcode · instagram
            </span>
            <button
              type="button"
              onClick={openNewModal}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-4 py-2 text-xs font-semibold text-white shadow-[0_2px_8px_rgba(20,25,35,0.16)] transition-all duration-150 hover:-translate-y-0.5 hover:bg-[#2455ff]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Nova automação</span>
            </button>
          </div>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Seções de Automação DM"
        className="flex flex-wrap items-center gap-2 border-b border-[#e4dfd4] pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "automacoes"}
          onClick={() => setActiveTab("automacoes")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "automacoes"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#f2efe8] hover:text-[#141923]"
          }`}
        >
          <Zap className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Automações ({state.rules.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "inbox"}
          onClick={() => setActiveTab("inbox")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "inbox"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#f2efe8] hover:text-[#141923]"
          }`}
        >
          <Inbox className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Caixa de entrada ({state.logs.length})</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "conexao"}
          onClick={() => setActiveTab("conexao")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "conexao"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#f2efe8] hover:text-[#141923]"
          }`}
        >
          <Webhook className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Conexão &amp; Webhook</span>
        </button>
      </div>

      {activeTab === "automacoes" ? (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="relative min-w-[220px] flex-1">
              <Search
                className="pointer-events-none absolute top-1/2 left-3.5 h-3.5 w-3.5 -translate-y-1/2 text-[#78808f]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Pesquisar todas as automações ou palavras-chave..."
                className="w-full rounded-full border border-[#e4dfd4] bg-white py-2 pr-4 pl-9 text-xs text-[#141923] placeholder:text-[#78808f] focus:border-[#2455ff] focus:outline-none"
              />
            </div>

            <select
              aria-label="Filtrar por gatilho"
              value={triggerFilter}
              onChange={(e) => setTriggerFilter(e.target.value as "all" | DmTriggerType)}
              className="rounded-full border border-[#e4dfd4] bg-white px-3.5 py-2 text-xs font-medium text-[#141923] focus:border-[#2455ff] focus:outline-none"
            >
              <option value="all">Qualquer gatilho</option>
              <option value="comment_post_reel">Comentário em Post ou Reel</option>
              <option value="story_reply">Resposta em Story</option>
            </select>

            <select
              aria-label="Filtrar por status"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as "all" | DmRuleStatus)}
              className="rounded-full border border-[#e4dfd4] bg-white px-3.5 py-2 text-xs font-medium text-[#141923] focus:border-[#2455ff] focus:outline-none"
            >
              <option value="all">Qualquer status</option>
              <option value="ao_vivo">Ao Vivo</option>
              <option value="pausada">Pausada</option>
            </select>
          </div>

          {filteredRules.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#cfc8b9] bg-white/80 p-8 text-center">
              <p className="text-sm font-medium text-[#141923]">
                Nenhuma automação encontrada.
              </p>
              <p className="mt-1 text-xs text-[#525a69]">
                Crie uma nova regra para responder comentários automaticamente por DM.
              </p>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredRules.map((rule) => {
                const isLive = rule.status === "ao_vivo";
                return (
                  <article
                    key={rule.id}
                    className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[#e4dfd4] bg-white p-4 shadow-[0_4px_20px_rgba(20,25,35,0.04)] transition-colors hover:border-[#cfc8b9]"
                  >
                    <div className="min-w-0 flex-1 space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold uppercase ${
                            isLive
                              ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                              : "bg-[#f2efe8] text-[#525a69] border border-[#e4dfd4]"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isLive ? "bg-emerald-600" : "bg-[#78808f]"
                            }`}
                            aria-hidden="true"
                          />
                          {isLive ? "Ao Vivo" : "Pausada"}
                        </span>

                        <h2 className="truncate text-sm font-bold text-[#141923]">
                          {rule.name}
                        </h2>
                      </div>

                      <p className="text-xs text-[#525a69]">
                        {TRIGGER_LABELS[rule.triggerType]} ·{" "}
                        {rule.matchMode === "any"
                          ? "Qualquer comentário"
                          : `Palavras-chave: ${rule.keywords.join(", ")}`}
                      </p>

                      {rule.buttonUrl ? (
                        <p className="inline-flex items-center gap-1 font-mono text-[11px] text-[#2455ff]">
                          <Link2 className="h-3 w-3" aria-hidden="true" />
                          <span className="truncate">{rule.buttonUrl}</span>
                        </p>
                      ) : null}
                    </div>

                    <div className="flex flex-wrap items-center gap-4">
                      <div className="flex items-center gap-5 font-mono text-xs tabular-nums">
                        <div className="text-right">
                          <p className="text-[10px] uppercase text-[#78808f]">Executa</p>
                          <p className="font-semibold text-[#141923]">{rule.executions}</p>
                        </div>
                        <div className="text-right">
                          <p className="text-[10px] uppercase text-[#78808f]">CTR</p>
                          <p className="font-semibold text-[#141923]">
                            {rule.ctrPercent.toFixed(1).replace(".", ",")}%
                          </p>
                        </div>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleToggleStatus(rule.id)}
                          aria-label={isLive ? `Pausar ${rule.name}` : `Ativar ${rule.name}`}
                          className="inline-flex items-center gap-1 rounded-full border border-[#e4dfd4] bg-[#faf8f4] px-3 py-1.5 text-xs font-semibold text-[#141923] transition-colors hover:border-[#2455ff] hover:text-[#2455ff]"
                        >
                          {isLive ? (
                            <>
                              <Pause className="h-3 w-3" aria-hidden="true" />
                              <span>Pausar</span>
                            </>
                          ) : (
                            <>
                              <Play className="h-3 w-3" aria-hidden="true" />
                              <span>Ativar</span>
                            </>
                          )}
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            const sampleKw = rule.keywords[0] ?? "quero";
                            handleRunSimulation(sampleKw);
                            setActiveTab("inbox");
                          }}
                          className="inline-flex items-center gap-1 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs font-semibold text-[#141923] transition-colors hover:border-[#2455ff] hover:text-[#2455ff]"
                        >
                          <Send className="h-3 w-3" aria-hidden="true" />
                          <span>Simular</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => openEditModal(rule)}
                          aria-label={`Editar ${rule.name}`}
                          className="rounded-full p-2 text-[#525a69] transition-colors hover:bg-[#f2efe8] hover:text-[#141923]"
                        >
                          <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteRule(rule.id)}
                          aria-label={`Excluir ${rule.name}`}
                          className="rounded-full p-2 text-[#525a69] transition-colors hover:bg-red-50 hover:text-[#d93b26]"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      ) : activeTab === "inbox" ? (
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-12">
          <div className="space-y-3 rounded-2xl border border-[#e4dfd4] bg-white p-4 shadow-[0_4px_20px_rgba(20,25,35,0.04)] lg:col-span-5">
            <div className="relative">
              <Search
                className="pointer-events-none absolute top-1/2 left-3 h-3.5 w-3.5 -translate-y-1/2 text-[#78808f]"
                aria-hidden="true"
              />
              <input
                type="search"
                value={inboxSearch}
                onChange={(e) => setInboxSearch(e.target.value)}
                placeholder="Pesquisar conversas..."
                className="w-full rounded-full border border-[#e4dfd4] bg-[#faf8f4] py-1.5 pr-3 pl-8 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
              />
            </div>

            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  { id: "all", label: "Todos" },
                  { id: "simulacao", label: "Simulados" },
                  { id: "meta_api", label: "Meta API" },
                ] as const
              ).map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setInboxFilter(tab.id)}
                  className={`rounded-full px-3 py-1 text-[11px] font-semibold transition-colors ${
                    inboxFilter === tab.id
                      ? "bg-[#141923] text-white"
                      : "bg-[#f2efe8] text-[#525a69] hover:text-[#141923]"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            <ul className="divide-y divide-[#f2efe8]">
              {filteredLogs.length === 0 ? (
                <li className="py-8 text-center text-xs text-[#78808f]">
                  Nenhuma DM enviada ainda.
                </li>
              ) : (
                filteredLogs.map((log) => {
                  const isSelected = selectedLog?.id === log.id;
                  return (
                    <li key={log.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedLogId(log.id)}
                        className={`w-full rounded-xl px-3 py-2.5 text-left transition-colors ${
                          isSelected ? "bg-[#f2efe8]" : "hover:bg-[#faf8f4]"
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-[#141923]">
                            {log.username}
                          </span>
                          <span className="font-mono text-[10px] text-[#78808f]">
                            {log.mode === "meta_api" ? "Meta API" : "Simulação"}
                          </span>
                        </div>
                        <p className="mt-0.5 truncate text-xs text-[#525a69]">
                          {log.sentMessage}
                        </p>
                      </button>
                    </li>
                  );
                })
              )}
            </ul>
          </div>

          <div className="flex flex-col justify-between rounded-2xl border border-[#e4dfd4] bg-white p-5 shadow-[0_4px_20px_rgba(20,25,35,0.04)] lg:col-span-7">
            {selectedLog ? (
              <div className="space-y-5">
                <div className="flex items-center justify-between border-b border-[#f2efe8] pb-3">
                  <div>
                    <p className="text-sm font-bold text-[#141923]">
                      {selectedLog.username}
                    </p>
                    <p className="font-mono text-[11px] text-[#78808f]">
                      Regra: {selectedLog.ruleName}
                    </p>
                  </div>
                  <span className="rounded-full border border-[#e4dfd4] bg-[#faf8f4] px-2.5 py-0.5 font-mono text-[10px] text-[#525a69]">
                    {selectedLog.deliveryStatus}
                  </span>
                </div>

                <div className="space-y-3">
                  <div className="max-w-md rounded-2xl rounded-tl-sm bg-[#f2efe8] px-4 py-2.5 text-xs text-[#141923]">
                    <p className="mb-1 font-mono text-[10px] text-[#78808f]">
                      Comentário gatilho
                    </p>
                    <p>{selectedLog.commentText}</p>
                  </div>

                  <div className="ml-auto max-w-md space-y-2 rounded-2xl rounded-tr-sm bg-[#2455ff] px-4 py-3 text-xs text-white">
                    <p className="leading-relaxed">{selectedLog.sentMessage}</p>
                    {selectedLog.buttonUrl ? (
                      <a
                        href={selectedLog.buttonUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-white/15 px-3 py-2 font-semibold text-white transition-colors hover:bg-white/25"
                      >
                        <Link2 className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>{selectedLog.buttonUrl}</span>
                      </a>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : (
              <div className="my-auto py-12 text-center text-xs text-[#78808f]">
                <MessageSquareText className="mx-auto mb-2 h-6 w-6" aria-hidden="true" />
                Selecione uma conversa para visualizar a DM enviada.
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-12">
          <div className="space-y-4 rounded-2xl border border-[#e4dfd4] bg-white p-5 shadow-[0_4px_20px_rgba(20,25,35,0.04)] lg:col-span-7">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-bold text-[#141923]">
                Webhook &amp; Meta Graph API
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 font-mono text-[10px] font-semibold ${
                  connectionStatus?.configured
                    ? "bg-emerald-50 text-emerald-700 border border-emerald-200"
                    : "bg-amber-50 text-amber-800 border border-amber-200"
                }`}
              >
                {connectionStatus?.configured ? "Conectado à Meta" : "Modo simulação local"}
              </span>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-medium text-[#525a69]">
                URL de Callback do Webhook (cole no Meta for Developers)
              </p>
              <div className="flex items-center gap-2">
                <code className="flex-1 truncate rounded-xl border border-[#e4dfd4] bg-[#faf8f4] px-3 py-2 font-mono text-xs text-[#141923]">
                  {webhookUrl}
                </code>
                <button
                  type="button"
                  onClick={() => void handleCopyWebhook()}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-white px-3.5 py-2 text-xs font-semibold text-[#141923] transition-colors hover:border-[#2455ff] hover:text-[#2455ff]"
                >
                  {copiedWebhook ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-700" aria-hidden="true" />
                      <span>Copiado</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Copiar</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="space-y-2 rounded-xl bg-[#faf8f4] p-4 text-xs text-[#525a69]">
              <p className="font-semibold text-[#141923]">
                Variáveis necessárias na Vercel para disparo real:
              </p>
              <ul className="space-y-1 font-mono text-[11px]">
                <li>
                  • INSTAGRAM_ACCESS_TOKEN{" "}
                  {connectionStatus?.hasAccessToken ? "(ok)" : "(pendente)"}
                </li>
                <li>
                  • INSTAGRAM_IG_USER_ID{" "}
                  {connectionStatus?.hasIgUserId ? "(ok)" : "(pendente)"}
                </li>
                <li>
                  • META_VERIFY_TOKEN{" "}
                  {connectionStatus?.hasVerifyToken ? "(ok)" : "(pendente)"}
                </li>
              </ul>
              <p className="pt-1 text-[11px]">
                Permissões no App Meta: <code className="font-mono">instagram_basic</code>,{" "}
                <code className="font-mono">instagram_manage_comments</code> e{" "}
                <code className="font-mono">instagram_manage_messages</code>.
              </p>
            </div>
          </div>

          <div className="space-y-4 rounded-2xl border border-[#e4dfd4] bg-white p-5 shadow-[0_4px_20px_rgba(20,25,35,0.04)] lg:col-span-5">
            <h2 className="text-base font-bold text-[#141923]">
              Simulador de Comentário → DM
            </h2>
            <p className="text-xs text-[#525a69]">
              Teste agora se o comentário dispara a regra ativa e registra na Caixa de entrada.
            </p>

            <div className="space-y-3">
              <div>
                <label
                  htmlFor="sim-username"
                  className="block text-xs font-medium text-[#141923]"
                >
                  @ do usuário
                </label>
                <input
                  id="sim-username"
                  type="text"
                  value={simUsername}
                  onChange={(e) => setSimUsername(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#e4dfd4] bg-[#faf8f4] px-3 py-2 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
                />
              </div>

              <div>
                <label
                  htmlFor="sim-comment"
                  className="block text-xs font-medium text-[#141923]"
                >
                  Comentário simulado
                </label>
                <input
                  id="sim-comment"
                  type="text"
                  value={simComment}
                  onChange={(e) => setSimComment(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-[#e4dfd4] bg-[#faf8f4] px-3 py-2 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => handleRunSimulation()}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#141923] px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-[#2455ff]"
              >
                <Send className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Simular disparo de DM</span>
              </button>

              {simFeedback ? (
                <p className="rounded-xl bg-[#f2efe8] px-3 py-2 text-xs text-[#141923]">
                  {simFeedback}
                </p>
              ) : null}
            </div>
          </div>
        </div>
      )}

      {isModalOpen ? (
        <div
          role="dialog"
          aria-modal="true"
          aria-labelledby="dm-modal-title"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 p-4 backdrop-blur-[1px]"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-[#e4dfd4] bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 id="dm-modal-title" className="text-lg font-bold text-[#141923]">
                {editingRuleId ? "Editar automação" : "Nova automação de DM"}
              </h2>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                aria-label="Fechar modal"
                className="rounded-full p-1.5 text-[#525a69] hover:bg-[#f2efe8] hover:text-[#141923]"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            <form onSubmit={handleSaveRule} className="space-y-5">
              <div>
                <label htmlFor="dm-name" className="block text-xs font-medium text-[#141923]">
                  Nome da automação
                </label>
                <input
                  id="dm-name"
                  type="text"
                  required
                  value={formState.name}
                  onChange={(e) => setFormState({ ...formState, name: e.target.value })}
                  placeholder="Ex.: Enviar link do lari-recursos"
                  className="mt-1 w-full rounded-xl border border-[#e4dfd4] bg-[#faf8f4] px-3 py-2 text-sm text-[#141923] focus:border-[#2455ff] focus:outline-none"
                />
              </div>

              {/* Etapa 1: Quando alguém comenta sobre */}
              <div className="space-y-3 rounded-2xl border border-[#e4dfd4] bg-[#faf8f4] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#141923]">
                    <span className="mr-1.5 font-mono text-[#2455ff]">Etapa 1</span>
                    Quando alguém comenta sobre
                  </p>
                  <select
                    id="dm-trigger"
                    aria-label="Gatilho"
                    value={formState.triggerType}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        triggerType: e.target.value as DmTriggerType,
                      })
                    }
                    className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1 text-[11px] font-medium text-[#141923] focus:border-[#2455ff] focus:outline-none"
                  >
                    <option value="comment_post_reel">Post ou Reel</option>
                    <option value="story_reply">Story</option>
                  </select>
                </div>

                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFormState({ ...formState, postScope: "specific" });
                      setShowMediaPicker(true);
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      formState.postScope === "specific"
                        ? "bg-[#141923] text-white"
                        : "border border-[#e4dfd4] bg-white text-[#525a69] hover:text-[#141923]"
                    }`}
                  >
                    Um Post ou Reel específico
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormState({ ...formState, postScope: "all" });
                      setShowMediaPicker(false);
                    }}
                    className={`rounded-full px-3 py-1.5 text-xs font-semibold transition-colors ${
                      formState.postScope === "all"
                        ? "bg-[#141923] text-white"
                        : "border border-[#e4dfd4] bg-white text-[#525a69] hover:text-[#141923]"
                    }`}
                  >
                    Qualquer Post ou Reel
                  </button>
                </div>

                {formState.postScope === "specific" ? (
                  <div className="space-y-2.5">
                    {formState.postUrlOrId ? (
                      <div className="flex items-center justify-between gap-3 rounded-xl border border-[#2455ff]/30 bg-white p-2.5">
                        <div className="flex min-w-0 items-center gap-2.5">
                          {formState.postThumbnailUrl ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                              src={formState.postThumbnailUrl}
                              alt=""
                              className="h-11 w-11 shrink-0 rounded-lg object-cover"
                            />
                          ) : (
                            <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#f2efe8] text-[#525a69]">
                              <Film className="h-4 w-4" aria-hidden="true" />
                            </span>
                          )}
                          <div className="min-w-0">
                            <p className="truncate text-xs font-semibold text-[#141923]">
                              {formState.postCaption || "Publicação selecionada"}
                            </p>
                            <p className="truncate font-mono text-[10px] text-[#78808f]">
                              ID: {formState.postUrlOrId}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => setShowMediaPicker((prev) => !prev)}
                          className="shrink-0 rounded-full border border-[#e4dfd4] bg-[#faf8f4] px-3 py-1 text-[11px] font-semibold text-[#2455ff] hover:border-[#2455ff]"
                        >
                          {showMediaPicker ? "Fechar" : "Alterar"}
                        </button>
                      </div>
                    ) : null}

                    {showMediaPicker || !formState.postUrlOrId ? (
                      <div className="space-y-2 rounded-xl border border-[#e4dfd4] bg-white p-3">
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[11px] font-semibold text-[#525a69]">
                            Escolha um Reel ou Post de @lari.devcode:
                          </span>
                          <button
                            type="button"
                            onClick={() => void loadInstagramMedia()}
                            disabled={isLoadingMedia}
                            className="inline-flex items-center gap-1 font-mono text-[10px] text-[#2455ff] hover:underline disabled:opacity-50"
                          >
                            <RefreshCw
                              className={`h-3 w-3 ${isLoadingMedia ? "animate-spin" : ""}`}
                              aria-hidden="true"
                            />
                            <span>{isLoadingMedia ? "Carregando..." : "Atualizar"}</span>
                          </button>
                        </div>

                        {mediaError ? (
                          <p className="text-[11px] text-[#78808f]">{mediaError}</p>
                        ) : null}

                        {igMedia.length > 0 ? (
                          <div className="grid max-h-48 grid-cols-2 gap-2 overflow-y-auto sm:grid-cols-3">
                            {igMedia.map((item) => {
                              const isSelected = formState.postUrlOrId === item.id;
                              return (
                                <button
                                  key={item.id}
                                  type="button"
                                  onClick={() => {
                                    setFormState({
                                      ...formState,
                                      postScope: "specific",
                                      postUrlOrId: item.id,
                                      postCaption: item.caption,
                                      postThumbnailUrl: item.thumbnailUrl,
                                    });
                                    setShowMediaPicker(false);
                                  }}
                                  className={`flex flex-col overflow-hidden rounded-xl border text-left transition-all ${
                                    isSelected
                                      ? "border-[#2455ff] ring-2 ring-[#2455ff]/20"
                                      : "border-[#e4dfd4] hover:border-[#cfc8b9]"
                                  }`}
                                >
                                  {item.thumbnailUrl ? (
                                    // eslint-disable-next-line @next/next/no-img-element
                                    <img
                                      src={item.thumbnailUrl}
                                      alt={item.caption}
                                      className="h-20 w-full object-cover"
                                    />
                                  ) : (
                                    <div className="flex h-20 w-full items-center justify-center bg-[#f2efe8] text-[#78808f]">
                                      <Film className="h-5 w-5" aria-hidden="true" />
                                    </div>
                                  )}
                                  <p className="line-clamp-2 p-1.5 text-[10px] leading-tight text-[#141923]">
                                    {item.caption}
                                  </p>
                                </button>
                              );
                            })}
                          </div>
                        ) : !isLoadingMedia ? (
                          <p className="text-[11px] text-[#78808f]">
                            Ou cole abaixo o ID / link do post manualmente:
                          </p>
                        ) : null}

                        <input
                          type="text"
                          aria-label="ID ou link do Post/Reel"
                          value={formState.postUrlOrId}
                          onChange={(e) =>
                            setFormState({
                              ...formState,
                              postUrlOrId: e.target.value,
                            })
                          }
                          placeholder="ID da mídia (ex.: 179...) ou link do Reel"
                          className="w-full rounded-xl border border-[#e4dfd4] bg-[#faf8f4] px-3 py-1.5 font-mono text-[11px] text-[#141923] focus:border-[#2455ff] focus:outline-none"
                        />
                      </div>
                    ) : null}
                  </div>
                ) : null}
              </div>

              {/* Etapa 2: E este comentário tem */}
              <div className="space-y-3 rounded-2xl border border-[#e4dfd4] bg-[#faf8f4] p-4">
                <div className="flex items-center justify-between gap-2">
                  <p className="text-xs font-bold text-[#141923]">
                    <span className="mr-1.5 font-mono text-[#2455ff]">Etapa 2</span>
                    E este comentário tem
                  </p>
                  <select
                    id="dm-match-mode"
                    aria-label="Condição"
                    value={formState.matchMode}
                    onChange={(e) =>
                      setFormState({
                        ...formState,
                        matchMode: e.target.value as DmMatchMode,
                      })
                    }
                    className="rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1 text-[11px] font-medium text-[#141923] focus:border-[#2455ff] focus:outline-none"
                  >
                    <option value="keywords">Palavras-chave</option>
                    <option value="any">Qualquer comentário</option>
                  </select>
                </div>

                {formState.matchMode === "keywords" ? (
                  <div>
                    <label
                      htmlFor="dm-keywords"
                      className="block text-[11px] font-medium text-[#525a69]"
                    >
                      Palavras-chave (separadas por vírgula)
                    </label>
                    <input
                      id="dm-keywords"
                      type="text"
                      value={keywordsText}
                      onChange={(e) => setKeywordsText(e.target.value)}
                      placeholder="IA, link, recursos, eu quero"
                      className="mt-1 w-full rounded-xl border border-[#e4dfd4] bg-white px-3 py-2 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
                    />
                  </div>
                ) : null}
              </div>

              {/* Etapa 3: Eles receberão */}
              <div className="space-y-3 rounded-2xl border border-[#e4dfd4] bg-[#faf8f4] p-4">
                <p className="text-xs font-bold text-[#141923]">
                  <span className="mr-1.5 font-mono text-[#2455ff]">Etapa 3</span>
                  Eles receberão uma DM
                </p>

                <div>
                  <label htmlFor="dm-message" className="block text-[11px] font-medium text-[#525a69]">
                    Mensagem da DM
                  </label>
                  <p className="mt-0.5 font-mono text-[10px] text-[#78808f]">
                    Você pode usar {"{{username}}"} e {"{{link}}"} no texto.
                  </p>
                  <textarea
                    id="dm-message"
                    rows={3}
                    required
                    value={formState.dmMessage}
                    onChange={(e) => setFormState({ ...formState, dmMessage: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-[#e4dfd4] bg-white px-3 py-2 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
                  />
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="dm-btn-label"
                      className="block text-[11px] font-medium text-[#525a69]"
                    >
                      Texto do botão
                    </label>
                    <input
                      id="dm-btn-label"
                      type="text"
                      value={formState.buttonLabel}
                      onChange={(e) =>
                        setFormState({ ...formState, buttonLabel: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-[#e4dfd4] bg-white px-3 py-2 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
                    />
                  </div>

                  <div>
                    <label
                      htmlFor="dm-btn-url"
                      className="block text-[11px] font-medium text-[#525a69]"
                    >
                      URL do link
                    </label>
                    <input
                      id="dm-btn-url"
                      type="url"
                      value={formState.buttonUrl}
                      onChange={(e) =>
                        setFormState({ ...formState, buttonUrl: e.target.value })
                      }
                      placeholder="https://..."
                      className="mt-1 w-full rounded-xl border border-[#e4dfd4] bg-white px-3 py-2 text-xs text-[#141923] focus:border-[#2455ff] focus:outline-none"
                    />
                  </div>
                </div>
              </div>

              {formError ? (
                <p role="alert" className="text-xs font-medium text-[#d93b26]">
                  {formError}
                </p>
              ) : null}

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="rounded-full border border-[#e4dfd4] bg-white px-4 py-2 text-xs font-semibold text-[#525a69] hover:text-[#141923]"
                >
                  Cancelar
                </button>
                <button
                  type="submit"
                  className="rounded-full bg-[#141923] px-5 py-2 text-xs font-semibold text-white hover:bg-[#2455ff]"
                >
                  Salvar automação
                </button>
              </div>
            </form>
          </div>
        </div>
      ) : null}
    </section>
  );
}

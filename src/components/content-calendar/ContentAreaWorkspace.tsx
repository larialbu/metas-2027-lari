"use client";

import { useState } from "react";
import { BarChart3, CalendarDays, Lightbulb } from "lucide-react";
import type { AreaMeta2027 } from "@/config/areas";
import { AreaIcon } from "../AreaIcon";
import { ContentCalendarView } from "./ContentCalendarView";
import { ContentIdeasView } from "./ContentIdeasView";
import { InstagramDashboardView } from "./InstagramDashboardView";

interface ContentAreaWorkspaceProps {
  area: AreaMeta2027;
}

/** Workspace for the "Criar conteúdo" area featuring Calendar, Ideas, and Instagram Dashboard. */
export function ContentAreaWorkspace({ area }: ContentAreaWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<"calendario" | "ideias" | "instagram">(
    "calendario"
  );

  return (
    <section className="space-y-6">
      <header className="space-y-3 border-b border-[#e4dfd4] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#2455ff]/25 bg-[#2455ff]/10 text-[#2455ff]">
              <AreaIcon name={area.icon} className="h-5 w-5" />
            </span>
            <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#141923] sm:text-3xl">
              {area.title}
            </h1>
          </div>
          <span className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1 font-mono text-[11px] font-medium text-[#525a69]">
            @lari.devcode
          </span>
        </div>
        <p className="max-w-2xl text-sm leading-relaxed text-[#525a69]">{area.summary}</p>
      </header>

      <div
        role="tablist"
        aria-label="Abas de Conteúdo"
        className="flex flex-wrap items-center gap-2 border-b border-[#e4dfd4] pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "calendario"}
          onClick={() => setActiveTab("calendario")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "calendario"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Calendário de conteúdo</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "ideias"}
          onClick={() => setActiveTab("ideias")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "ideias"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <Lightbulb className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Ideias de Vídeos &amp; Posts</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "instagram"}
          onClick={() => setActiveTab("instagram")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "instagram"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <BarChart3 className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Painel Instagram</span>
        </button>
      </div>

      {activeTab === "calendario" ? (
        <ContentCalendarView />
      ) : activeTab === "ideias" ? (
        <ContentIdeasView />
      ) : (
        <InstagramDashboardView />
      )}
    </section>
  );
}

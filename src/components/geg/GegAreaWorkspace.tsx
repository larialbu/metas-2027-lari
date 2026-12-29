"use client";

import { useState } from "react";
import { CalendarDays, CheckSquare } from "lucide-react";
import type { AreaMeta2027 } from "@/config/areas";
import { AreaIcon } from "../AreaIcon";
import { GegChecklistView } from "./GegChecklistView";
import { GegEventsView } from "./GegEventsView";

interface GegAreaWorkspaceProps {
  area: AreaMeta2027;
}

/** Workspace for the GEG area with Onboarding Checklist and Events Mini Notion. */
export function GegAreaWorkspace({ area }: GegAreaWorkspaceProps) {
  const [activeTab, setActiveTab] = useState<"checklist" | "events">("checklist");

  return (
    <section className="space-y-6">
      <header className="space-y-3 border-b border-[#e4dfd4] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#f04e37]/25 bg-[#f04e37]/10 text-[#d93b26]">
              <AreaIcon name={area.icon} className="h-5 w-5" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#141923] sm:text-3xl">
                {area.title} — Líder GEG Certificado
              </h1>
              <p className="text-sm text-[#525a69]">{area.summary}</p>
            </div>
          </div>
          <span className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1 font-mono text-[11px] font-medium text-[#525a69]">
            comunidade google
          </span>
        </div>
      </header>

      <div
        role="tablist"
        aria-label="Seções do GEG"
        className="flex flex-wrap items-center gap-2 border-b border-[#e4dfd4] pb-3"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "checklist"}
          onClick={() => setActiveTab("checklist")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "checklist"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <CheckSquare className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Primeiros passos (Checklist)</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "events"}
          onClick={() => setActiveTab("events")}
          className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition-colors ${
            activeTab === "events"
              ? "bg-[#141923] text-white"
              : "text-[#525a69] hover:bg-[#faf8f4] hover:text-[#141923]"
          }`}
        >
          <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Eventos (Mini Notion)</span>
        </button>
      </div>

      {activeTab === "checklist" ? <GegChecklistView /> : <GegEventsView />}
    </section>
  );
}

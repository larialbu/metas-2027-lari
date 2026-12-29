"use client";

import { useEffect, useState, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { Menu, RefreshCw } from "lucide-react";
import { getAllAreas } from "@/config/areas";
import {
  pullAllTabsFromSheet,
  SHEETS_SYNC_STATUS_EVENT,
} from "@/lib/sheets-client-sync";
import { Sidebar } from "./Sidebar";

interface AppShellProps {
  children: ReactNode;
}

/** Main application shell coordinating the responsive sidebar and content area. */
export function AppShell({ children }: AppShellProps) {
  const pathname = usePathname();
  const [isOpenMobile, setIsOpenMobile] = useState(false);
  const [syncBadge, setSyncBadge] = useState<string | null>(null);
  const [isRefreshingAll, setIsRefreshingAll] = useState(false);
  const areas = getAllAreas();

  async function handleGlobalRefreshFromSheet() {
    setIsRefreshingAll(true);
    setSyncBadge("puxando da planilha...");
    const ok = await pullAllTabsFromSheet();
    setSyncBadge(ok ? "planilha atualizada" : "erro ao puxar");
    setIsRefreshingAll(false);
    if (ok) {
      setTimeout(() => setSyncBadge(null), 2500);
    }
  }

  useEffect(() => {
    if (pathname === "/login") return;
    void pullAllTabsFromSheet();

    const handleSyncStatus = (event: Event) => {
      const custom = event as CustomEvent<{ status?: string; message?: string }>;
      if (custom.detail?.status === "saving") {
        setSyncBadge("salvando na planilha...");
      } else if (custom.detail?.status === "saved") {
        setSyncBadge("salvo na planilha");
        setTimeout(() => setSyncBadge(null), 2500);
      } else if (custom.detail?.status === "error") {
        setSyncBadge(custom.detail.message ?? "erro ao salvar na planilha");
      }
    };

    window.addEventListener(SHEETS_SYNC_STATUS_EVENT, handleSyncStatus);
    return () => {
      window.removeEventListener(SHEETS_SYNC_STATUS_EVENT, handleSyncStatus);
    };
  }, [pathname]);

  if (pathname === "/login") {
    return <>{children}</>;
  }

  return (
    <div className="flex min-h-screen bg-[#faf8f4] text-[#141923] md:h-screen md:overflow-hidden">
      <Sidebar
        areas={areas}
        isOpenMobile={isOpenMobile}
        onCloseMobile={() => setIsOpenMobile(false)}
      />

      <div className="relative flex min-w-0 flex-1 flex-col md:h-screen md:overflow-y-auto">
        {/* Subtle laricode dopamine ambient glows + architectural dot grid */}
        <div
          aria-hidden="true"
          className="pointer-events-none fixed inset-0 z-0 overflow-hidden"
        >
          <div
            className="absolute inset-0 opacity-35"
            style={{
              backgroundImage: "radial-gradient(#cfc8b9 1px, transparent 1px)",
              backgroundSize: "24px 24px",
            }}
          />
          <div className="absolute -top-28 right-[-8%] h-80 w-80 rounded-full bg-[#2455ff]/[0.05] blur-3xl" />
          <div className="absolute bottom-[-10%] left-[18%] h-72 w-72 rounded-full bg-[#f7b924]/[0.065] blur-3xl" />
          <div className="absolute top-[42%] right-[12%] h-56 w-56 rounded-full bg-[#f04e37]/[0.04] blur-3xl" />
        </div>

        <header className="sticky top-0 z-20 flex items-center gap-3 border-b border-[#e4dfd4] bg-[#faf8f4]/90 px-4 py-3 backdrop-blur-sm md:hidden">
          <button
            type="button"
            onClick={() => setIsOpenMobile(true)}
            aria-label="Abrir menu"
            aria-expanded={isOpenMobile}
            className="rounded-full border border-[#e4dfd4] bg-white p-1.5 text-[#141923] transition-colors hover:border-[#2455ff] hover:text-[#2455ff]"
          >
            <Menu className="h-5 w-5" aria-hidden="true" />
          </button>
          <div className="flex flex-1 items-center justify-between gap-2">
            <div className="flex items-center gap-2 text-sm font-semibold tracking-[-0.02em]">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-[#141923] font-mono text-[10px] font-bold text-white">
                LA
              </span>
              <span>Metas 2027</span>
              <span className="font-mono text-[10px] font-normal text-[#78808f]">
                metas.laricode
              </span>
            </div>

            <button
              type="button"
              onClick={() => void handleGlobalRefreshFromSheet()}
              disabled={isRefreshingAll}
              className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1 text-[11px] font-semibold text-[#141923] transition-colors hover:border-[#2455ff] hover:text-[#2455ff] disabled:opacity-50"
            >
              <RefreshCw
                className={`h-3 w-3 text-[#2455ff] ${isRefreshingAll ? "animate-spin" : ""}`}
                aria-hidden="true"
              />
              <span>{isRefreshingAll ? "Atualizando..." : "Atualizar"}</span>
            </button>
          </div>
        </header>

        <main className="relative z-10 flex flex-1 flex-col px-5 py-7 sm:px-10 md:py-10">
          <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col">
            <div className="mb-6 hidden items-center justify-between border-b border-[#e4dfd4]/70 pb-3 font-mono text-[11px] text-[#78808f] md:flex">
              <div className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-[#2455ff]" aria-hidden="true" />
                <span className="h-2 w-2 rounded-full bg-[#f7b924]" aria-hidden="true" />
                <span className="h-2 w-2 rounded-full bg-[#f04e37]" aria-hidden="true" />
                <span className="ml-1.5 text-[#525a69]">laricode.com</span>
                <span>/ espaço 2027</span>
              </div>
              <div className="flex items-center gap-2">
                {syncBadge ? (
                  <span className="rounded-full border border-[#e4dfd4] bg-white/90 px-2.5 py-0.5 text-[10px] text-[#525a69]">
                    {syncBadge}
                  </span>
                ) : null}
                <button
                  type="button"
                  onClick={() => void handleGlobalRefreshFromSheet()}
                  disabled={isRefreshingAll}
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-white px-3 py-1 text-[11px] font-semibold text-[#141923] shadow-[0_1px_2px_rgba(20,25,35,0.03)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#2455ff] hover:text-[#2455ff] disabled:opacity-50"
                >
                  <RefreshCw
                    className={`h-3 w-3 text-[#2455ff] ${isRefreshingAll ? "animate-spin" : ""}`}
                    aria-hidden="true"
                  />
                  <span>
                    {isRefreshingAll ? "Atualizando..." : "Atualizar da planilha"}
                  </span>
                </button>
                <span className="rounded-full border border-[#e4dfd4] bg-white/80 px-2.5 py-0.5 text-[10px] text-[#525a69]">
                  {pathname === "/" ? "~/visao-geral" : `~${pathname}`}
                </span>
              </div>
            </div>

            <div className="flex-1">{children}</div>

            <footer className="mt-14 flex flex-wrap items-center justify-between gap-2 border-t border-[#e4dfd4]/70 pt-4 font-mono text-[11px] text-[#78808f]">
              <span>feito para lari · metas.laricode</span>
              <span className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-[#2455ff]" aria-hidden="true" />
                <span>build amazing things · 2027</span>
              </span>
            </footer>
          </div>
        </main>
      </div>
    </div>
  );
}

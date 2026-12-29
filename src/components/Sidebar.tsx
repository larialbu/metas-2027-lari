"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { LayoutDashboard, LogOut, RefreshCw, Wallet, X } from "lucide-react";
import { getNavigationSubgroups, type AreaMeta2027 } from "@/config/areas";
import type { SheetTabName } from "@/lib/google-sheets-server";
import {
  applyPulledCalendarioItems,
  applyPulledTabsData,
} from "@/lib/sheets-client-sync";
import type { ContentItem } from "@/types/content-calendar";
import { AreaIcon } from "./AreaIcon";

export interface SidebarProps {
  areas: readonly AreaMeta2027[];
  isOpenMobile: boolean;
  onCloseMobile: () => void;
}

const GROUP_DOT_COLOR: Record<string, string> = {
  "trabalho-projetos": "bg-[#2455ff]",
  "estudos-formacao": "bg-[#f7b924]",
  pessoal: "bg-[#15803d]",
  "comunidades-eventos": "bg-[#f04e37]",
};

/** Persistent desktop sidebar and slide-over mobile navigation drawer. */
export function Sidebar({ isOpenMobile, onCloseMobile }: SidebarProps) {
  const pathname = usePathname();
  const isOverviewActive = pathname === "/";
  const subgroups = getNavigationSubgroups();
  const [isSyncingSheet, setIsSyncingSheet] = useState(false);
  const [syncStatusText, setSyncStatusText] = useState<string | null>(null);

  async function handleSyncSpreadsheet() {
    setIsSyncingSheet(true);
    setSyncStatusText(null);
    try {
      const res = await fetch("/api/sheets/sync", { cache: "no-store" });
      if (res.ok) {
        const data = (await res.json()) as {
          tabsData?: Partial<Record<SheetTabName, unknown>>;
          calendario?: ContentItem[];
        };
        if (data.tabsData) {
          applyPulledTabsData(data.tabsData);
        } else if (Array.isArray(data.calendario) && data.calendario.length > 0) {
          applyPulledCalendarioItems(data.calendario);
        }
        setSyncStatusText("Planilha sincronizada!");
      } else {
        setSyncStatusText("Erro ao sincronizar");
      }
    } catch {
      setSyncStatusText("Erro de conexão");
    } finally {
      setIsSyncingSheet(false);
    }
  }

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.href = "/login";
  }

  return (
    <>
      {isOpenMobile && (
        <div
          className="fixed inset-0 z-30 bg-black/25 md:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      <aside
        aria-label="Navegação principal"
        className={`fixed inset-y-0 left-0 z-40 flex w-68 flex-col border-r border-[#e4dfd4] bg-[#f4f1ea] transition-transform duration-200 md:static md:translate-x-0 ${isOpenMobile ? "translate-x-0" : "-translate-x-full"
          }`}
      >
        <div className="flex items-center justify-between border-b border-[#e4dfd4] px-4 py-4">
          <Link
            href="/"
            onClick={onCloseMobile}
            className="group flex items-center gap-2.5 text-sm font-semibold tracking-[-0.02em] text-[#141923]"
          >
            <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#141923] font-mono text-xs font-bold text-white transition-all duration-200 group-hover:scale-105 group-hover:bg-[#2455ff]">
              LA
            </span>
            <span className="flex flex-col leading-tight">
              <span>Metas 2027</span>
              <span className="font-mono text-[10px] font-medium text-[#78808f]">
                metas.laricode
              </span>
            </span>
          </Link>

          <button
            type="button"
            onClick={onCloseMobile}
            aria-label="Fechar menu"
            className="rounded-full p-1.5 text-[#525a69] transition-colors hover:bg-[#e8e3d9] hover:text-[#141923] md:hidden"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        <nav className="flex-1 space-y-4 overflow-y-auto px-3 py-3">
          <Link
            href="/"
            onClick={onCloseMobile}
            aria-current={isOverviewActive ? "page" : undefined}
            className={`flex items-center gap-2.5 rounded-full px-3.5 py-2 text-sm transition-all duration-150 ${isOverviewActive
                ? "bg-[#141923] font-semibold text-white shadow-[0_2px_8px_rgba(20,25,35,0.16)]"
                : "text-[#525a69] hover:bg-[#e8e3d9]/70 hover:text-[#141923]"
              }`}
          >
            <LayoutDashboard className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span>Visão Geral 2027</span>
          </Link>

          {subgroups.map((group) => (
            <div key={group.id}>
              <p className="mb-1.5 flex items-center gap-2 px-3 font-mono text-[10px] font-semibold uppercase tracking-wider text-[#78808f]">
                <span
                  className={`h-1.5 w-1.5 rounded-full ${GROUP_DOT_COLOR[group.id] ?? "bg-[#2455ff]"}`}
                  aria-hidden="true"
                />
                <span>{group.title}</span>
              </p>

              <ul className="space-y-0.5">
                {group.items.map((item) => {
                  const isActive = pathname === item.href;

                  if (!item.enabled) {
                    return (
                      <li key={item.id}>
                        <span
                          aria-disabled="true"
                          className="flex cursor-not-allowed items-center justify-between gap-2 rounded-full px-3.5 py-2 text-sm text-[#78808f]/65"
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            {item.icon === "wallet" ? (
                              <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
                            ) : (
                              <AreaIcon name={item.icon} />
                            )}
                            <span className="truncate">{item.shortLabel}</span>
                          </span>
                          <span className="shrink-0 font-mono text-[10px] text-[#78808f]/70">
                            em breve
                          </span>
                        </span>
                      </li>
                    );
                  }

                  return (
                    <li key={item.id}>
                      <Link
                        href={item.href}
                        onClick={onCloseMobile}
                        aria-current={isActive ? "page" : undefined}
                        className={`flex items-center gap-2.5 rounded-full px-3.5 py-2 text-sm transition-all duration-150 ${isActive
                            ? "bg-[#141923] font-semibold text-white shadow-[0_2px_8px_rgba(20,25,35,0.16)]"
                            : "text-[#525a69] hover:bg-[#e8e3d9]/70 hover:text-[#141923]"
                          }`}
                      >
                        {item.icon === "wallet" ? (
                          <Wallet className="h-4 w-4 shrink-0" aria-hidden="true" />
                        ) : (
                          <AreaIcon name={item.icon} />
                        )}
                        <span className="truncate">{item.shortLabel}</span>
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>

        <div className="space-y-2 border-t border-[#e4dfd4] p-3 pb-5">
          <button
            type="button"
            onClick={() => void handleSyncSpreadsheet()}
            disabled={isSyncingSheet}
            className="flex w-full items-center justify-center gap-2 rounded-full border border-[#e4dfd4] bg-white px-3.5 py-2 text-xs font-semibold text-[#141923] shadow-[0_1px_2px_rgba(20,25,35,0.04)] transition-all duration-150 hover:-translate-y-0.5 hover:border-[#2455ff] hover:text-[#2455ff] disabled:opacity-50"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 text-[#2455ff] ${isSyncingSheet ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            <span>{isSyncingSheet ? "Sincronizando..." : "Sincronizar Planilha"}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex w-full items-center justify-center gap-2 rounded-full px-3 py-1.5 text-xs font-medium text-[#525a69] transition-colors hover:bg-[#e8e3d9]/70 hover:text-[#141923]"
          >
            <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Sair</span>
          </button>

          {syncStatusText ? (
            <p className="mt-1 text-center text-[11px] text-[#525a69]">{syncStatusText}</p>
          ) : null}
        </div>
      </aside>
    </>
  );
}

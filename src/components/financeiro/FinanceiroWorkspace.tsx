"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ExternalLink,
  HardDrive,
  Plus,
  RefreshCw,
  Trash2,
  Wallet,
} from "lucide-react";
import { formatCurrencyBrl } from "@/lib/calendar-utils";
import {
  FINANCEIRO_GROUPS,
  FINANCEIRO_MONTH_LABELS,
  computeYearBalance,
  createDefaultFinanceiroRows,
  sumGroupByMonth,
  sumRowAnnual,
} from "@/lib/financeiro-calc";
import { loadFinanceiroYear, saveFinanceiroYear } from "@/lib/financeiro-storage";
import { SHEETS_SYNCED_EVENT } from "@/lib/sheets-client-sync";
import {
  FINANCEIRO_YEARS,
  type FinanceiroGroupKey,
  type FinanceiroRow,
  type FinanceiroYear,
  type FinanceiroYearData,
} from "@/types/financeiro";

const EXTERNAL_SHEET_LINKS: Partial<Record<FinanceiroYear, string>> = {
  2024: "https://docs.google.com/spreadsheets/d/1_idw_2UCTuS5E1kM8en3ejcLB8JumI6uUv56pKrOrf4/edit?gid=1830215706#gid=1830215706",
  2025: "https://docs.google.com/spreadsheets/d/1V7_QEddeikAl10pa1uDx1j73HqjwSGDVEe2vjAz3o58/edit?gid=0#gid=0",
  2026: "https://docs.google.com/spreadsheets/d/1o1M9ee-L_LZ5jOYfKW0vOKT_9SdEKCyBjlZev3yb440/edit?gid=838739326#gid=838739326",
};

/** Interactive financial matrix workspace mirroring the 2026 spreadsheet formulas. */
export function FinanceiroWorkspace() {
  const [selectedYear, setSelectedYear] = useState<FinanceiroYear>(2026);
  const [yearData, setYearData] = useState<FinanceiroYearData>(() => ({
    year: 2026,
    rows: createDefaultFinanceiroRows(),
    lastSyncedAt: null,
  }));
  const [isSyncing, setIsSyncing] = useState(false);
  const [syncError, setSyncError] = useState<string | null>(null);
  const [newRowGroup, setNewRowGroup] = useState<FinanceiroGroupKey | null>(null);
  const [newRowLabel, setNewRowLabel] = useState("");

  useEffect(() => {
    setSyncError(null);
    setYearData(loadFinanceiroYear(selectedYear));

    const handleSynced = () => {
      setYearData(loadFinanceiroYear(selectedYear));
    };
    window.addEventListener(SHEETS_SYNCED_EVENT, handleSynced);
    return () => {
      window.removeEventListener(SHEETS_SYNCED_EVENT, handleSynced);
    };
  }, [selectedYear]);

  const balance = useMemo(() => computeYearBalance(yearData.rows), [yearData.rows]);

  function updateAndPersist(nextRows: FinanceiroRow[], lastSyncedAt = yearData.lastSyncedAt) {
    const nextData: FinanceiroYearData = {
      year: selectedYear,
      rows: nextRows,
      lastSyncedAt,
    };
    setYearData(nextData);
    saveFinanceiroYear(selectedYear, nextData);
  }

  function handleCellChange(rowId: string, monthIndex: number, rawValue: string) {
    const parsed = rawValue.trim() === "" ? 0 : Number(rawValue);
    const safeValue = Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;

    const nextRows = yearData.rows.map((row) => {
      if (row.id !== rowId) return row;
      const nextMonths = [...row.months];
      nextMonths[monthIndex] = safeValue;
      return { ...row, months: nextMonths };
    });
    updateAndPersist(nextRows);
  }

  function handleAddRow(group: FinanceiroGroupKey) {
    const trimmed = newRowLabel.trim();
    if (!trimmed) return;

    const created: FinanceiroRow = {
      id: `custom-${group}-${Date.now()}`,
      group,
      label: trimmed,
      months: Array.from({ length: 12 }, () => 0),
    };
    updateAndPersist([...yearData.rows, created]);
    setNewRowLabel("");
    setNewRowGroup(null);
  }

  function handleDeleteRow(rowId: string) {
    updateAndPersist(yearData.rows.filter((r) => r.id !== rowId));
  }

  async function handleSyncFromSheet() {
    if (selectedYear === 2027) return;
    setIsSyncing(true);
    setSyncError(null);

    try {
      const response = await fetch(`/api/financeiro/sheet?year=${selectedYear}`);
      const payload = (await response.json()) as {
        rows?: FinanceiroRow[];
        syncedAt?: string;
        error?: string;
      };

      if (!response.ok || !payload.rows) {
        setSyncError(payload.error ?? "Não foi possível atualizar os dados da planilha.");
        return;
      }

      updateAndPersist(payload.rows, payload.syncedAt ?? new Date().toISOString());
    } catch {
      setSyncError("Erro de conexão ao consultar a planilha.");
    } finally {
      setIsSyncing(false);
    }
  }

  const externalSheetUrl = EXTERNAL_SHEET_LINKS[selectedYear];

  return (
    <section className="space-y-6">
      <header className="space-y-3 border-b border-[#e4dfd4] pb-5">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-[#15803d]/25 bg-[#15803d]/10 text-[#15803d]">
              <Wallet className="h-5 w-5" aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-2xl font-bold tracking-[-0.03em] text-[#141923] sm:text-3xl">
                Financeiro
              </h1>
              <p className="text-sm text-[#525a69]">
                Controle anual com receitas, despesas fixas, parcelas, cartões, investimentos e sobra do mês.
              </p>
            </div>
          </div>
          <span className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1 font-mono text-[11px] font-medium text-[#525a69]">
            balanço anual
          </span>
        </div>
      </header>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div role="tablist" aria-label="Selecionar ano financeiro" className="inline-flex rounded-full border border-[#e4dfd4] bg-white p-1 shadow-[0_1px_2px_rgba(20,25,35,0.03)]">
          {FINANCEIRO_YEARS.map((year) => {
            const isActive = selectedYear === year;
            return (
              <button
                key={year}
                type="button"
                role="tab"
                aria-selected={isActive}
                onClick={() => setSelectedYear(year)}
                className={`rounded-full px-3.5 py-1.5 font-mono text-xs font-semibold transition-colors ${
                  isActive
                    ? "bg-[#141923] text-white"
                    : "text-[#525a69] hover:text-[#141923]"
                }`}
              >
                {year}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {selectedYear === 2027 ? (
            <span
              data-testid="financeiro-2027-notice"
              className="inline-flex items-center gap-1.5 rounded-md border border-[#e4dfd4] bg-[#faf8f4] px-3 py-1.5 text-xs text-[#555552]"
            >
              <HardDrive className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Armazenamento local temporário (aguardando banco ou planilha)</span>
            </span>
          ) : (
            <>
              <button
                type="button"
                onClick={handleSyncFromSheet}
                disabled={isSyncing}
                className="inline-flex items-center gap-1.5 rounded-full bg-[#141923] px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-[#2455ff] disabled:opacity-50"
              >
                <RefreshCw
                  className={`h-3.5 w-3.5 ${isSyncing ? "animate-spin" : ""}`}
                  aria-hidden="true"
                />
                <span>{isSyncing ? "Atualizando..." : "Atualizar da planilha"}</span>
              </button>

              {externalSheetUrl ? (
                <a
                  href={externalSheetUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-full border border-[#e4dfd4] bg-white px-3 py-2 text-xs font-medium text-[#141923] transition-colors hover:bg-[#faf8f4]"
                >
                  <span>Abrir planilha {selectedYear}</span>
                  <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
                </a>
              ) : null}
            </>
          )}
        </div>
      </div>

      {syncError ? (
        <div
          role="alert"
          className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900"
        >
          {syncError}
        </div>
      ) : null}

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
          <p className="text-xs text-[#525a69]">Receitas ({selectedYear})</p>
          <p className="mt-1 text-lg font-semibold text-emerald-700" data-testid="card-annual-receitas">
            {formatCurrencyBrl(balance.annualReceitas)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
          <p className="text-xs text-[#525a69]">Despesas ({selectedYear})</p>
          <p className="mt-1 text-lg font-semibold text-rose-700" data-testid="card-annual-despesas">
            {formatCurrencyBrl(balance.annualDespesas)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
          <p className="text-xs text-[#525a69]">Investimentos ({selectedYear})</p>
          <p className="mt-1 text-lg font-semibold text-sky-700" data-testid="card-annual-invest">
            {formatCurrencyBrl(balance.annualInvestimentos)}
          </p>
        </div>
        <div className="rounded-2xl border border-[#e4dfd4] bg-white shadow-[0_4px_20px_rgba(20,25,35,0.04)] p-4">
          <p className="text-xs text-[#525a69]">Sobra do Ano ({selectedYear})</p>
          <p className="mt-1 text-lg font-semibold text-[#141923]" data-testid="card-annual-sobra">
            {formatCurrencyBrl(balance.annualSobra)}
          </p>
        </div>
      </div>

      <div className="space-y-6">
        {FINANCEIRO_GROUPS.map((group) => {
          const groupRows = yearData.rows.filter((r) => r.group === group.key);
          const groupMonthlyTotals = sumGroupByMonth(yearData.rows, group.key);
          const groupAnnualTotal = groupMonthlyTotals.reduce((a, b) => a + b, 0);

          return (
            <div
              key={group.key}
              className="overflow-hidden rounded-xl border border-[#e4dfd4] bg-white"
            >
              <div className="flex items-center justify-between border-b border-[#e4dfd4] bg-[#faf8f4] px-4 py-3">
                <h2 className="text-sm font-semibold text-[#141923]">{group.title}</h2>
                <button
                  type="button"
                  onClick={() => {
                    setNewRowGroup(group.key);
                    setNewRowLabel("");
                  }}
                  className="inline-flex items-center gap-1 rounded-full border border-[#e4dfd4] bg-white px-2.5 py-1 text-xs font-medium text-[#141923] hover:bg-[#faf8f4]"
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Adicionar linha</span>
                </button>
              </div>

              {newRowGroup === group.key ? (
                <div className="flex flex-wrap items-center gap-2 border-b border-[#e4dfd4] bg-[#faf8f4] px-4 py-2.5">
                  <input
                    type="text"
                    value={newRowLabel}
                    onChange={(e) => setNewRowLabel(e.target.value)}
                    placeholder={`Nova categoria em ${group.title}...`}
                    aria-label={`Nova categoria em ${group.title}`}
                    className="flex-1 rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
                  />
                  <button
                    type="button"
                    onClick={() => handleAddRow(group.key)}
                    className="rounded-full bg-[#141923] px-3 py-1.5 text-xs font-medium text-white"
                  >
                    Salvar linha
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewRowGroup(null)}
                    className="rounded-full border border-[#e4dfd4] bg-white px-3 py-1.5 text-xs text-[#141923]"
                  >
                    Cancelar
                  </button>
                </div>
              ) : null}

              <div className="overflow-x-auto">
                <table className="w-full min-w-[980px] border-collapse text-left text-xs">
                  <thead>
                    <tr className="border-b border-[#e4dfd4] text-[#525a69]">
                      <th className="sticky left-0 z-10 min-w-[200px] bg-white px-3 py-2 font-medium">
                        Categoria
                      </th>
                      {FINANCEIRO_MONTH_LABELS.map((m) => (
                        <th key={m} className="min-w-[82px] px-2 py-2 text-right font-medium">
                          {m}
                        </th>
                      ))}
                      <th className="min-w-[110px] px-3 py-2 text-right font-semibold text-[#141923]">
                        Total Anual
                      </th>
                      <th className="w-9 px-2 py-2" />
                    </tr>
                  </thead>
                  <tbody>
                    {groupRows.map((row) => (
                      <tr key={row.id} className="border-b border-[#f2efe8] hover:bg-[#faf8f4]">
                        <td className="sticky left-0 z-10 bg-white px-3 py-1.5 font-medium text-[#141923]">
                          {row.label}
                        </td>
                        {row.months.map((val, monthIdx) => (
                          <td key={monthIdx} className="px-1 py-1">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              aria-label={`${row.label} ${FINANCEIRO_MONTH_LABELS[monthIdx]}`}
                              value={val === 0 ? "" : val}
                              placeholder="0"
                              onChange={(e) => handleCellChange(row.id, monthIdx, e.target.value)}
                              className="w-full rounded border border-transparent bg-transparent px-1.5 py-1 text-right text-xs text-[#141923] hover:border-[#e4dfd4] focus:border-[#2455ff] focus:bg-white focus:outline-none"
                            />
                          </td>
                        ))}
                        <td className="px-3 py-1.5 text-right font-medium text-[#141923]">
                          {formatCurrencyBrl(sumRowAnnual(row))}
                        </td>
                        <td className="px-1 py-1 text-center">
                          <button
                            type="button"
                            onClick={() => handleDeleteRow(row.id)}
                            aria-label={`Remover ${row.label}`}
                            className="rounded p-1 text-[#9b9b97] hover:bg-red-50 hover:text-red-600"
                          >
                            <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                  <tfoot>
                    <tr className="bg-[#faf8f4] font-semibold text-[#141923]">
                      <td className="sticky left-0 z-10 bg-[#faf8f4] px-3 py-2">
                        {group.subtotalLabel}
                      </td>
                      {groupMonthlyTotals.map((total, idx) => (
                        <td key={idx} className="px-2 py-2 text-right">
                          {formatCurrencyBrl(total)}
                        </td>
                      ))}
                      <td className="px-3 py-2 text-right">
                        {formatCurrencyBrl(groupAnnualTotal)}
                      </td>
                      <td />
                    </tr>
                  </tfoot>
                </table>
              </div>
            </div>
          );
        })}

        <div className="overflow-hidden rounded-xl border border-[#2455ff]/20 bg-white">
          <div className="border-b border-[#e4dfd4] bg-[#141923] px-4 py-3 text-white">
            <h2 className="text-sm font-semibold">Balanço Total ({selectedYear})</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-[#e4dfd4] text-[#525a69]">
                  <th className="sticky left-0 z-10 min-w-[200px] bg-white px-3 py-2 font-medium">
                    Indicador
                  </th>
                  {FINANCEIRO_MONTH_LABELS.map((m) => (
                    <th key={m} className="min-w-[82px] px-2 py-2 text-right font-medium">
                      {m}
                    </th>
                  ))}
                  <th className="min-w-[110px] px-3 py-2 text-right font-semibold text-[#141923]">
                    Total Anual
                  </th>
                </tr>
              </thead>
              <tbody>
                <tr className="border-b border-[#f2efe8]">
                  <td className="sticky left-0 bg-white px-3 py-2 font-medium text-emerald-700">
                    Total em Receitas
                  </td>
                  {balance.receitasByMonth.map((v, i) => (
                    <td key={i} className="px-2 py-2 text-right text-emerald-700">
                      {formatCurrencyBrl(v)}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-right font-semibold text-emerald-700">
                    {formatCurrencyBrl(balance.annualReceitas)}
                  </td>
                </tr>
                <tr className="border-b border-[#f2efe8]">
                  <td className="sticky left-0 bg-white px-3 py-2 font-medium text-rose-700">
                    Total em Despesas
                  </td>
                  {balance.despesasByMonth.map((v, i) => (
                    <td key={i} className="px-2 py-2 text-right text-rose-700">
                      {formatCurrencyBrl(v)}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-right font-semibold text-rose-700">
                    {formatCurrencyBrl(balance.annualDespesas)}
                  </td>
                </tr>
                <tr className="border-b border-[#f2efe8]">
                  <td className="sticky left-0 bg-white px-3 py-2 font-medium text-sky-700">
                    Total em Investimentos
                  </td>
                  {balance.investByMonth.map((v, i) => (
                    <td key={i} className="px-2 py-2 text-right text-sky-700">
                      {formatCurrencyBrl(v)}
                    </td>
                  ))}
                  <td className="px-3 py-2 text-right font-semibold text-sky-700">
                    {formatCurrencyBrl(balance.annualInvestimentos)}
                  </td>
                </tr>
                <tr className="bg-[#faf8f4] font-semibold text-[#141923]">
                  <td className="sticky left-0 bg-[#faf8f4] px-3 py-2.5">Sobra do Mês</td>
                  {balance.sobraByMonth.map((v, i) => (
                    <td
                      key={i}
                      className={`px-2 py-2.5 text-right ${
                        v < 0 ? "text-rose-700" : "text-[#141923]"
                      }`}
                    >
                      {formatCurrencyBrl(v)}
                    </td>
                  ))}
                  <td className="px-3 py-2.5 text-right">
                    {formatCurrencyBrl(balance.annualSobra)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </section>
  );
}

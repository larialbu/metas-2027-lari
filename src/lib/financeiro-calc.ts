import type {
  FinanceiroBalance,
  FinanceiroGroupKey,
  FinanceiroRow,
  FinanceiroYear,
} from "@/types/financeiro";

export const FINANCEIRO_MONTH_LABELS = [
  "Jan",
  "Fev",
  "Mar",
  "Abr",
  "Mai",
  "Jun",
  "Jul",
  "Ago",
  "Set",
  "Out",
  "Nov",
  "Dez",
] as const;

export const FINANCEIRO_GROUPS: readonly {
  key: FinanceiroGroupKey;
  title: string;
  subtotalLabel: string;
}[] = [
  { key: "receitas", title: "Receitas", subtotalLabel: "Receita Total" },
  {
    key: "despesas_fixas",
    title: "Despesas Fixas",
    subtotalLabel: "Despesas Essenciais",
  },
  {
    key: "financiamento",
    title: "Financiamento e Parcelas",
    subtotalLabel: "Dívidas",
  },
  { key: "cartoes", title: "Cartões de Crédito", subtotalLabel: "Cartão de Crédito" },
  {
    key: "investimentos",
    title: "Investimentos",
    subtotalLabel: "Total em Investimentos",
  },
];

function emptyMonths(): number[] {
  return Array.from({ length: 12 }, () => 0);
}

/** Creates the default category matrix matching the 2026 spreadsheet structure (single card row for 2027). */
export function createDefaultFinanceiroRows(year: FinanceiroYear = 2026): FinanceiroRow[] {
  const cartoesRows: Array<{ group: FinanceiroGroupKey; label: string }> =
    year === 2027
      ? [{ group: "cartoes", label: "Cartão de Crédito (Total)" }]
      : [
          { group: "cartoes", label: "Netflix" },
          { group: "cartoes", label: "Spotify" },
          { group: "cartoes", label: "Google One" },
          { group: "cartoes", label: "Apple" },
          { group: "cartoes", label: "Comida Fora de Casa, Uber" },
          { group: "cartoes", label: "Parceladas" },
        ];

  const template: Array<{ group: FinanceiroGroupKey; label: string }> = [
    { group: "receitas", label: "💵 Salário" },
    { group: "receitas", label: "💳 Externos (BS, Pref)" },
    { group: "receitas", label: "💳 Cartão de Benefícios (Alimentação)" },
    { group: "receitas", label: "💳 Imposto de renda" },
    { group: "receitas", label: "💳 Parcerias" },
    { group: "receitas", label: "💳 Cartão de Benefícios (Transporte)" },
    { group: "receitas", label: "💵 Transferências (Bolsas)" },
    { group: "receitas", label: "💵 Transferências (SENAC)" },

    { group: "despesas_fixas", label: "🥗 Feira" },
    { group: "despesas_fixas", label: "⛽ Gasolina" },
    { group: "despesas_fixas", label: "Mãe fixo" },
    { group: "despesas_fixas", label: "📕 Educação e Estudos" },
    { group: "despesas_fixas", label: "🏋️ Academia" },
    { group: "despesas_fixas", label: "☀️ Energia" },
    { group: "despesas_fixas", label: "🌐 Internet" },
    { group: "despesas_fixas", label: "📞 Plano de Telefone" },
    { group: "despesas_fixas", label: "💧 Água" },
    { group: "despesas_fixas", label: "🏠 Aluguel" },
    { group: "despesas_fixas", label: "🛵 Seguro" },
    { group: "despesas_fixas", label: "🚦 Multas" },

    { group: "financiamento", label: "🛵 Moto" },
    { group: "financiamento", label: "💸 Cheque Especial" },
    { group: "financiamento", label: "Mãe Cartão" },

    ...cartoesRows,

    { group: "investimentos", label: "Aportes / Reserva" },
  ];

  return template.map((entry, index) => ({
    id: `tpl-${entry.group}-${index}`,
    group: entry.group,
    label: entry.label,
    months: emptyMonths(),
  }));
}

/** Parses Brazilian currency strings (e.g. " R$  5.249,00 " or "R$ -") into numbers. */
export function parseBrlNumber(raw: string | undefined | null): number {
  if (!raw) return 0;
  const cleaned = raw
    .replace(/R\$/g, "")
    .replace(/\s+/g, "")
    .replace(/\./g, "")
    .replace(",", ".");
  if (!cleaned || cleaned === "-") return 0;
  const parsed = Number(cleaned);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** Sums the 12 months of a single row. */
export function sumRowAnnual(row: FinanceiroRow): number {
  return row.months.reduce((sum, val) => sum + (Number.isFinite(val) ? val : 0), 0);
}

/** Sums all rows belonging to a group for each of the 12 months. */
export function sumGroupByMonth(
  rows: FinanceiroRow[],
  group: FinanceiroGroupKey
): number[] {
  const totals = emptyMonths();
  for (const row of rows) {
    if (row.group !== group) continue;
    for (let m = 0; m < 12; m += 1) {
      totals[m] += Number.isFinite(row.months[m]) ? row.months[m] : 0;
    }
  }
  return totals;
}

function sumArray(values: number[]): number {
  return values.reduce((acc, v) => acc + v, 0);
}

/** Computes monthly and annual totals matching the 2026 spreadsheet formulas. */
export function computeYearBalance(rows: FinanceiroRow[]): FinanceiroBalance {
  const receitasByMonth = sumGroupByMonth(rows, "receitas");
  const fixasByMonth = sumGroupByMonth(rows, "despesas_fixas");
  const dividasByMonth = sumGroupByMonth(rows, "financiamento");
  const cartoesByMonth = sumGroupByMonth(rows, "cartoes");
  const investByMonth = sumGroupByMonth(rows, "investimentos");

  const despesasByMonth = emptyMonths();
  const sobraByMonth = emptyMonths();

  for (let m = 0; m < 12; m += 1) {
    despesasByMonth[m] = fixasByMonth[m] + dividasByMonth[m] + cartoesByMonth[m];
    sobraByMonth[m] = receitasByMonth[m] - despesasByMonth[m] - investByMonth[m];
  }

  return {
    receitasByMonth,
    fixasByMonth,
    dividasByMonth,
    cartoesByMonth,
    despesasByMonth,
    investByMonth,
    sobraByMonth,
    annualReceitas: sumArray(receitasByMonth),
    annualFixas: sumArray(fixasByMonth),
    annualDividas: sumArray(dividasByMonth),
    annualCartoes: sumArray(cartoesByMonth),
    annualDespesas: sumArray(despesasByMonth),
    annualInvestimentos: sumArray(investByMonth),
    annualSobra: sumArray(sobraByMonth),
  };
}

function splitCsvLine(line: string): string[] {
  const cells: string[] = [];
  let current = "";
  let inQuotes = false;

  for (let i = 0; i < line.length; i += 1) {
    const ch = line[i];
    if (ch === '"') {
      if (inQuotes && line[i + 1] === '"') {
        current += '"';
        i += 1;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === "," && !inQuotes) {
      cells.push(current);
      current = "";
    } else {
      current += ch;
    }
  }
  cells.push(current);
  return cells;
}

const SKIP_LABELS = new Set([
  "receita total",
  "despesas essenciais",
  "dividas",
  "dívidas",
  "cartão de crédito",
  "cartao de credito",
  "total em receitas",
  "total em despesas",
  "sobra do mês",
  "sobra do mes",
]);

/** Parses a Google Sheets CSV matching the 2026 matrix layout into FinanceiroRow[]. */
export function parseGoogleSheetCsv(csvText: string): FinanceiroRow[] {
  const lines = csvText.split(/\r?\n/);
  const rows: FinanceiroRow[] = [];
  let currentGroup: FinanceiroGroupKey | null = null;
  let inBalanceSection = false;
  let rowIndex = 0;

  for (const rawLine of lines) {
    if (!rawLine.trim()) continue;
    const cols = splitCsvLine(rawLine);
    const label = (cols[1] ?? "").trim();
    const normalized = label.toLowerCase();

    if (!label) {
      const monthVals = cols.slice(2, 14).map(parseBrlNumber);
      if (currentGroup && monthVals.some((v) => v !== 0)) {
        rows.push({
          id: `sheet-${currentGroup}-${rowIndex++}`,
          group: currentGroup,
          label: "Outros",
          months: monthVals,
        });
      }
      continue;
    }

    if (normalized.startsWith("receita (r)")) {
      currentGroup = "receitas";
      inBalanceSection = false;
      continue;
    }
    if (normalized.startsWith("despesas fixas")) {
      currentGroup = "despesas_fixas";
      inBalanceSection = false;
      continue;
    }
    if (normalized.startsWith("financiamento")) {
      currentGroup = "financiamento";
      inBalanceSection = false;
      continue;
    }
    if (normalized.startsWith("cartões de crédito") || normalized.startsWith("cartoes de credito")) {
      currentGroup = "cartoes";
      inBalanceSection = false;
      continue;
    }
    if (normalized.startsWith("balanço total") || normalized.startsWith("balanco total")) {
      inBalanceSection = true;
      currentGroup = null;
      continue;
    }

    if (normalized.startsWith("total em investimentos")) {
      const monthVals = cols.slice(2, 14).map(parseBrlNumber);
      rows.push({
        id: `sheet-investimentos-${rowIndex++}`,
        group: "investimentos",
        label: "Aportes / Investimentos",
        months: monthVals,
      });
      continue;
    }

    if (inBalanceSection || SKIP_LABELS.has(normalized)) {
      continue;
    }

    if (currentGroup) {
      const monthVals = cols.slice(2, 14).map(parseBrlNumber);
      rows.push({
        id: `sheet-${currentGroup}-${rowIndex++}`,
        group: currentGroup,
        label,
        months: monthVals,
      });
    }
  }

  return rows;
}

const MONTH_NAME_TO_INDEX: Record<string, number> = {
  janeiro: 0,
  fevereiro: 1,
  marco: 2,
  março: 2,
  abril: 3,
  maio: 4,
  junho: 5,
  julho: 6,
  agosto: 7,
  setembro: 8,
  outubro: 9,
  novembro: 10,
  dezembro: 11,
};

/** Maps a tab name like "JANEIRO" or "DEZEMBRO 2024" to 0..11, or null if not a month tab. */
export function resolveMonthIndexFromTabName(tabName: string, targetYear: number): number | null {
  const normalized = tabName.trim().toLowerCase();
  if (targetYear === 2024 && normalized === "dezembro") {
    return null; // "DEZEMBRO" in 2024 sheet is Dec 2023; Dec 2024 is "DEZEMBRO 2024"
  }
  for (const [key, idx] of Object.entries(MONTH_NAME_TO_INDEX)) {
    if (normalized === key || normalized.startsWith(`${key} `)) {
      return idx;
    }
  }
  return null;
}

/** Parses a single-month layout CSV (used in 2024 and 2025 sheets) into a shared row map. */
export function mergeMonthlyTabCsv(
  csvText: string,
  monthIndex: number,
  rowMap: Map<string, FinanceiroRow>
): void {
  const lines = csvText.split(/\r?\n/);
  let leftGroup: FinanceiroGroupKey | null = null;
  let rightGroup: FinanceiroGroupKey | null = null;

  // Detect column offset: 2024 starts at col 0, 2025 has a leading empty col (starts at col 1)
  const hasLeadingEmptyCol = lines.some((l) => l.startsWith(",RECEBIDOS") || l.startsWith(",CONTROLE"));
  const leftLabelIdx = hasLeadingEmptyCol ? 1 : 0;
  const leftValIdx = leftLabelIdx + 1;
  const rightLabelIdx = leftLabelIdx + 4;
  const rightValIdx = rightLabelIdx + 1;

  function addEntry(group: FinanceiroGroupKey, rawLabel: string, rawVal: string) {
    const label = rawLabel.trim();
    if (!label) return;
    const upper = label.toUpperCase();
    if (
      upper === "TOTAL" ||
      upper === "DESCRIÇÃO" ||
      upper === "SAÍDA" ||
      upper === "SAIDA" ||
      upper === "SALDO" ||
      upper === "GUARDADO"
    ) {
      return;
    }
    const val = parseBrlNumber(rawVal);
    if (val === 0) return;

    const mapKey = `${group}::${label.toLowerCase()}`;
    let existing = rowMap.get(mapKey);
    if (!existing) {
      existing = {
        id: `m-${group}-${rowMap.size}`,
        group,
        label,
        months: emptyMonths(),
      };
      rowMap.set(mapKey, existing);
    }
    existing.months[monthIndex] += val;
  }

  for (const rawLine of lines) {
    if (!rawLine.trim()) continue;
    const cols = splitCsvLine(rawLine);

    const leftLabel = (cols[leftLabelIdx] ?? "").trim();
    const leftUpper = leftLabel.toUpperCase();
    if (leftUpper === "RECEBIDOS") {
      leftGroup = "receitas";
    } else if (leftUpper.includes("CARTÃO") || leftUpper.includes("CATÃO")) {
      leftGroup = "cartoes";
    } else if (leftUpper === "TOTAL") {
      leftGroup = null;
    } else if (leftGroup && leftLabel) {
      addEntry(leftGroup, leftLabel, cols[leftValIdx] ?? "");
    }

    const rightLabel = (cols[rightLabelIdx] ?? "").trim();
    const rightUpper = rightLabel.toUpperCase();
    if (rightUpper.includes("SAÍDAS") || rightUpper === "DESPESAS") {
      rightGroup = "despesas_fixas";
    } else if (rightUpper.includes("PARCELADAS") || rightUpper.includes("MÃE")) {
      rightGroup = "financiamento";
    } else if (rightUpper === "TOTAL") {
      rightGroup = null;
    } else if (rightGroup && rightLabel) {
      addEntry(rightGroup, rightLabel, cols[rightValIdx] ?? "");
    }
  }
}

/**
 * Ensures the master's scholarship (R$ 2.100/mo from Nov 2025 to Oct 2026)
 * is populated in any missing months for 2025 (Nov–Dec) and 2026 (Jan–Oct).
 */
export function ensureMestradoScholarship(
  rows: FinanceiroRow[],
  year: number
): FinanceiroRow[] {
  const missingMonths =
    year === 2025
      ? [10, 11] // Nov, Dez 2025
      : year === 2026
        ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9] // Jan–Out 2026
        : [];

  if (missingMonths.length === 0) {
    return rows;
  }

  const nextRows = rows.map((row) => ({ ...row, months: [...row.months] }));
  let bolsaRow = nextRows.find(
    (row) => row.group === "receitas" && row.label.toLowerCase().includes("bolsa")
  );

  if (!bolsaRow) {
    bolsaRow = {
      id: `bolsa-mestrado-${year}`,
      group: "receitas",
      label: "💵 Bolsa Mestrado",
      months: emptyMonths(),
    };
    nextRows.unshift(bolsaRow);
  }

  for (const monthIdx of missingMonths) {
    if (bolsaRow.months[monthIdx] === 0) {
      bolsaRow.months[monthIdx] = 2100;
    }
  }

  return nextRows;
}

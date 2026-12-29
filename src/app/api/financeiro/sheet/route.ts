import { NextResponse } from "next/server";
import {
  ensureMestradoScholarship,
  mergeMonthlyTabCsv,
  parseGoogleSheetCsv,
  resolveMonthIndexFromTabName,
} from "@/lib/financeiro-calc";
import {
  deserializeTabPayload,
  ensureAllTabsExist,
  getSheetsClient,
  getSpreadsheetId,
  isGoogleSheetsConfigured,
  readTabMatrix,
  serializeTabPayload,
  writeTabMatrix,
  type SheetTabName,
} from "@/lib/google-sheets-server";
import type { FinanceiroRow } from "@/types/financeiro";

const SPREADSHEET_IDS: Record<string, string> = {
  "2024": "1_idw_2UCTuS5E1kM8en3ejcLB8JumI6uUv56pKrOrf4",
  "2025": "1V7_QEddeikAl10pa1uDx1j73HqjwSGDVEe2vjAz3o58",
  "2026": "1o1M9ee-L_LZ5jOYfKW0vOKT_9SdEKCyBjlZev3yb440",
};

const SHEET_2026_GID = "838739326";

function isHtmlLoginResponse(response: Response, bodyText: string): boolean {
  const contentType = response.headers.get("content-type") ?? "";
  return (
    !response.ok ||
    contentType.includes("text/html") ||
    bodyText.trimStart().startsWith("<!DOCTYPE html")
  );
}

async function fetchMultiTabYear(spreadsheetId: string, year: number): Promise<FinanceiroRow[]> {
  const htmlRes = await fetch(
    `https://docs.google.com/spreadsheets/d/${spreadsheetId}/htmlview`,
    { cache: "no-store" }
  );
  const html = await htmlRes.text();

  const tabRegex = /name:\s*"([^"]+)",\s*pageUrl:\s*"[^"]*?gid=(\d+)"/g;
  const tabsToFetch: Array<{ monthIndex: number; gid: string }> = [];
  let match: RegExpExecArray | null;

  while ((match = tabRegex.exec(html)) !== null) {
    const [, tabName, gid] = match;
    const monthIndex = resolveMonthIndexFromTabName(tabName, year);
    if (monthIndex !== null) {
      tabsToFetch.push({ monthIndex, gid });
    }
  }

  if (tabsToFetch.length === 0) {
    throw new Error("PRIVATE_OR_EMPTY");
  }

  const rowMap = new Map<string, FinanceiroRow>();
  await Promise.all(
    tabsToFetch.map(async ({ monthIndex, gid }) => {
      const csvRes = await fetch(
        `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${gid}`,
        { cache: "no-store" }
      );
      const csvText = await csvRes.text();
      if (!isHtmlLoginResponse(csvRes, csvText)) {
        mergeMonthlyTabCsv(csvText, monthIndex, rowMap);
      }
    })
  );

  return Array.from(rowMap.values());
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const yearParam = searchParams.get("year") ?? "";
  const spreadsheetId = SPREADSHEET_IDS[yearParam];

  if (!spreadsheetId) {
    return NextResponse.json(
      { error: "Ano inválido para sincronização com Google Planilhas." },
      { status: 400 }
    );
  }

  const masterTab = `Financeiro_${yearParam}` as SheetTabName;

  // 1. Try reading from the master spreadsheet ("Metas 2027 - Dados") first
  if (isGoogleSheetsConfigured()) {
    try {
      const sheets = getSheetsClient();
      const masterId = getSpreadsheetId();
      const matrix = await readTabMatrix(sheets, masterId, masterTab);
      if (matrix.length > 1) {
        const rows = deserializeTabPayload(masterTab, matrix) as FinanceiroRow[];
        if (rows.length > 0) {
          return NextResponse.json({
            year: Number(yearParam),
            rows: ensureMestradoScholarship(rows, Number(yearParam)),
            source: "master",
            syncedAt: new Date().toISOString(),
          });
        }
      }
    } catch {
      // Fallback to external CSV below
    }
  }

  try {
    let rows: FinanceiroRow[];

    if (yearParam === "2026") {
      const response = await fetch(
        `https://docs.google.com/spreadsheets/d/${spreadsheetId}/export?format=csv&gid=${SHEET_2026_GID}`,
        { cache: "no-store" }
      );
      const bodyText = await response.text();

      if (isHtmlLoginResponse(response, bodyText)) {
        return NextResponse.json(
          {
            error:
              "Planilha privada ou sem permissão de leitura pública. Compartilhe como 'Qualquer pessoa com o link (Leitor)'.",
          },
          { status: 403 }
        );
      }

      rows = ensureMestradoScholarship(parseGoogleSheetCsv(bodyText), 2026);
    } else {
      const yearNumber = Number(yearParam);
      rows = ensureMestradoScholarship(
        await fetchMultiTabYear(spreadsheetId, yearNumber),
        yearNumber
      );
    }

    // Cache into the master spreadsheet ("Metas 2027 - Dados") if configured
    if (isGoogleSheetsConfigured() && rows.length > 0) {
      try {
        const sheets = getSheetsClient();
        const masterId = getSpreadsheetId();
        await ensureAllTabsExist(sheets, masterId);
        const matrix = serializeTabPayload(masterTab, rows);
        await writeTabMatrix(sheets, masterId, masterTab, matrix);
      } catch {
        // Non-blocking cache write
      }
    }

    return NextResponse.json({
      year: Number(yearParam),
      rows,
      source: "external",
      syncedAt: new Date().toISOString(),
    });
  } catch (err) {
    if (err instanceof Error && err.message === "PRIVATE_OR_EMPTY") {
      return NextResponse.json(
        {
          error:
            "Não foi possível ler as abas mensais. Verifique se a planilha está compartilhada como 'Qualquer pessoa com o link (Leitor)'.",
        },
        { status: 403 }
      );
    }
    return NextResponse.json(
      { error: "Erro de rede ao conectar com o Google Planilhas." },
      { status: 502 }
    );
  }
}

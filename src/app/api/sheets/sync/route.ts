import { NextResponse } from "next/server";
import {
  ALL_SHEET_TABS,
  deserializeTabPayload,
  ensureAllTabsExist,
  getSheetsClient,
  getSpreadsheetId,
  isGoogleSheetsConfigured,
  readTabMatrix,
  seedEmptyTabsInSheet,
  serializeTabPayload,
  writeTabMatrix,
  type SheetTabName,
} from "@/lib/google-sheets-server";

export async function GET(request: Request) {
  if (!isGoogleSheetsConfigured()) {
    return NextResponse.json(
      { configured: false, error: "Google Sheets API não configurada no .env.local." },
      { status: 503 }
    );
  }

  try {
    const { searchParams } = new URL(request.url);
    const requestedTab = searchParams.get("tab") as SheetTabName | null;

    const sheets = getSheetsClient();
    const spreadsheetId = getSpreadsheetId();
    const seededTabs = await seedEmptyTabsInSheet(sheets, spreadsheetId);

    if (requestedTab && ALL_SHEET_TABS.includes(requestedTab)) {
      const matrix = await readTabMatrix(sheets, spreadsheetId, requestedTab);
      const data = deserializeTabPayload(requestedTab, matrix);
      return NextResponse.json({
        configured: true,
        tab: requestedTab,
        data,
        syncedAt: new Date().toISOString(),
      });
    }

    const calendarioMatrix = await readTabMatrix(sheets, spreadsheetId, "Calendario");
    const calendario = deserializeTabPayload("Calendario", calendarioMatrix);

    return NextResponse.json({
      configured: true,
      spreadsheetId,
      tabs: ALL_SHEET_TABS,
      seededTabs,
      calendario,
      syncedAt: new Date().toISOString(),
    });
  } catch (err) {
    return NextResponse.json(
      {
        configured: true,
        error: err instanceof Error ? err.message : "Erro ao sincronizar com Google Planilhas.",
      },
      { status: 502 }
    );
  }
}

export async function POST(request: Request) {
  if (!isGoogleSheetsConfigured()) {
    return NextResponse.json(
      { configured: false, error: "Google Sheets API não configurada no .env.local." },
      { status: 503 }
    );
  }

  try {
    const body = (await request.json()) as {
      tab?: SheetTabName;
      payload?: unknown;
      tabs?: Partial<Record<SheetTabName, unknown>>;
    };

    const sheets = getSheetsClient();
    const spreadsheetId = getSpreadsheetId();
    await ensureAllTabsExist(sheets, spreadsheetId);

    if (body.tab && ALL_SHEET_TABS.includes(body.tab)) {
      const matrix = serializeTabPayload(body.tab, body.payload);
      await writeTabMatrix(sheets, spreadsheetId, body.tab, matrix);
      return NextResponse.json({ ok: true, tab: body.tab, syncedAt: new Date().toISOString() });
    }

    if (body.tabs) {
      const updated: string[] = [];
      for (const tab of ALL_SHEET_TABS) {
        if (body.tabs[tab] !== undefined) {
          const matrix = serializeTabPayload(tab, body.tabs[tab]);
          await writeTabMatrix(sheets, spreadsheetId, tab, matrix);
          updated.push(tab);
        }
      }
      return NextResponse.json({ ok: true, updated, syncedAt: new Date().toISOString() });
    }

    return NextResponse.json({ error: "Payload inválido." }, { status: 400 });
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Erro ao gravar na planilha." },
      { status: 502 }
    );
  }
}

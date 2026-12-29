import { google, type sheets_v4 } from "googleapis";
import { createDefaultStudyProjects, createDefaultStudyTracks } from "./bbts-estudos-storage";
import { generateInglesSchedule2027 } from "./content-calendar-storage";
import { createDefaultContentIdeas } from "./content-ideas-storage";
import { createDefaultFinanceiroRows } from "./financeiro-calc";
import { createDefaultGegChecklist } from "./geg-storage";
import { createDefaultInstagramState } from "./instagram-storage";
import { createDefaultMestradoState } from "./mestrado-storage";

export const ALL_SHEET_TABS = [
  "Calendario",
  "Fechamentos_Mes",
  "Ideias_Conteudo",
  "Instagram_Painel",
  "Automacoes_DM",
  "Financeiro_2027",
  "Projetos_Vendas",
  "GEG_Onboarding",
  "GEG_Eventos",
  "Estudos_Trilhas",
  "Estudos_Projetos",
  "Mestrado",
  "Ingles",
  "Viagens",
  "Apt_Setup",
] as const;

export type SheetTabName = (typeof ALL_SHEET_TABS)[number];

export function isGoogleSheetsConfigured(): boolean {
  return Boolean(
    process.env.GOOGLE_SHEETS_SPREADSHEET_ID &&
      process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL &&
      process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY
  );
}

export function getSpreadsheetId(): string {
  const id = process.env.GOOGLE_SHEETS_SPREADSHEET_ID;
  if (!id) throw new Error("GOOGLE_SHEETS_SPREADSHEET_ID not configured");
  return id;
}

export function getSheetsClient(): sheets_v4.Sheets {
  const email = process.env.GOOGLE_SERVICE_ACCOUNT_EMAIL;
  const rawKey = process.env.GOOGLE_SERVICE_ACCOUNT_PRIVATE_KEY;

  if (!email || !rawKey) {
    throw new Error("Google Service Account credentials not configured");
  }

  const privateKey = rawKey.replace(/\\n/g, "\n");
  const auth = new google.auth.JWT({
    email,
    key: privateKey,
    scopes: ["https://www.googleapis.com/auth/spreadsheets"],
  });

  return google.sheets({ version: "v4", auth });
}

/** Ensures all 14 tabs exist in the master spreadsheet. */
export async function ensureAllTabsExist(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string
): Promise<void> {
  const meta = await sheets.spreadsheets.get({
    spreadsheetId,
    fields: "sheets.properties.title",
  });

  const existingTitles = new Set(
    (meta.data.sheets ?? [])
      .map((s) => s.properties?.title)
      .filter((t): t is string => Boolean(t))
  );

  const missing = ALL_SHEET_TABS.filter((tab) => !existingTitles.has(tab));
  if (missing.length === 0) return;

  await sheets.spreadsheets.batchUpdate({
    spreadsheetId,
    requestBody: {
      requests: missing.map((title) => ({
        addSheet: { properties: { title } },
      })),
    },
  });
}

/** Writes a 2D array (header + rows) to a tab, replacing existing content. */
export async function writeTabMatrix(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string,
  tab: SheetTabName,
  values: (string | number | boolean)[][]
): Promise<void> {
  await sheets.spreadsheets.values.clear({
    spreadsheetId,
    range: `'${tab}'!A:Z`,
  });

  if (values.length === 0) return;

  await sheets.spreadsheets.values.update({
    spreadsheetId,
    range: `'${tab}'!A1`,
    valueInputOption: "RAW",
    requestBody: { values },
  });
}

/** Reads all rows from a tab as string[][]. */
export async function readTabMatrix(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string,
  tab: SheetTabName
): Promise<string[][]> {
  const res = await sheets.spreadsheets.values.get({
    spreadsheetId,
    range: `'${tab}'!A:Z`,
  });
  return (res.data.values as string[][] | undefined) ?? [];
}

/** Serializes a tab's domain payload into a 2D spreadsheet matrix. */
export function serializeTabPayload(
  tab: SheetTabName,
  payload: unknown
): (string | number | boolean)[][] {
  switch (tab) {
    case "Calendario": {
      const items = Array.isArray(payload) ? payload : [];
      return [
        [
          "id",
          "date",
          "type",
          "time",
          "title",
          "description",
          "supportingText",
          "platforms",
          "status",
          "value",
          "createdAt",
          "updatedAt",
        ],
        ...items.map((i) => [
          i.id ?? "",
          i.date ?? "",
          i.type ?? "conteudo",
          i.time ?? "",
          i.title ?? "",
          i.description ?? "",
          i.supportingText ?? "",
          JSON.stringify(i.platforms ?? []),
          i.status ?? "pendente",
          i.value ?? "",
          i.createdAt ?? "",
          i.updatedAt ?? "",
        ]),
      ];
    }
    case "Fechamentos_Mes": {
      const map = (payload && typeof payload === "object" ? payload : {}) as Record<
        string,
        Record<string, unknown>
      >;
      return [
        ["monthKey", "closedAt", "notes", "movedPendingCount", "summaryJson"],
        ...Object.values(map).map((r) => [
          String(r.monthKey ?? ""),
          String(r.closedAt ?? ""),
          String(r.notes ?? ""),
          Number(r.movedPendingCount ?? 0),
          JSON.stringify(r.summary ?? {}),
        ]),
      ];
    }
    case "Ideias_Conteudo": {
      const items = Array.isArray(payload) ? payload : [];
      return [
        ["id", "title", "category", "url", "status", "notes", "updatedAt"],
        ...items.map((i) => [
          i.id ?? "",
          i.title ?? "",
          i.category ?? "video",
          i.url ?? "",
          i.status ?? "ideia",
          i.notes ?? "",
          i.updatedAt ?? "",
        ]),
      ];
    }
    case "Financeiro_2027": {
      const rows = Array.isArray(payload) ? payload : [];
      return [
        [
          "id",
          "group",
          "label",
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
        ],
        ...rows.map((r) => [
          r.id ?? "",
          r.group ?? "",
          r.label ?? "",
          ...(Array.isArray(r.months) ? r.months.slice(0, 12) : Array(12).fill(0)),
        ]),
      ];
    }
    case "Projetos_Vendas": {
      const items = Array.isArray(payload) ? payload : [];
      return [
        ["id", "title", "client", "date", "value", "status", "notes", "updatedAt"],
        ...items.map((i) => [
          i.id ?? "",
          i.title ?? "",
          i.client ?? "",
          i.date ?? "",
          i.value ?? 0,
          i.status ?? "concluido",
          i.notes ?? "",
          i.updatedAt ?? "",
        ]),
      ];
    }
    case "GEG_Onboarding": {
      const items = Array.isArray(payload) ? payload : [];
      return [
        ["id", "title", "description", "url", "urlLabel", "completed", "notes", "isCustom"],
        ...items.map((i) => [
          i.id ?? "",
          i.title ?? "",
          i.description ?? "",
          i.url ?? "",
          i.urlLabel ?? "",
          Boolean(i.completed),
          i.notes ?? "",
          Boolean(i.isCustom),
        ]),
      ];
    }
    case "GEG_Eventos": {
      const items = Array.isArray(payload) ? payload : [];
      return [
        [
          "id",
          "title",
          "dateTime",
          "format",
          "status",
          "locationOrLink",
          "subtasksJson",
          "notes",
          "updatedAt",
        ],
        ...items.map((i) => [
          i.id ?? "",
          i.title ?? "",
          i.dateTime ?? "",
          i.format ?? "online",
          i.status ?? "ideia",
          i.locationOrLink ?? "",
          JSON.stringify(i.subtasks ?? []),
          i.notes ?? "",
          i.updatedAt ?? "",
        ]),
      ];
    }
    case "Estudos_Trilhas": {
      const items = Array.isArray(payload) ? payload : [];
      return [
        ["id", "track", "phase", "title", "description", "topicsJson", "stackJson", "notes"],
        ...items.map((i) => [
          i.id ?? "",
          i.track ?? "ia",
          i.phase ?? "",
          i.title ?? "",
          i.description ?? "",
          JSON.stringify(i.topics ?? []),
          JSON.stringify(i.stack ?? []),
          i.notes ?? "",
        ]),
      ];
    }
    case "Estudos_Projetos": {
      const items = Array.isArray(payload) ? payload : [];
      return [
        ["id", "title", "description", "stack", "status", "notes"],
        ...items.map((i) => [
          i.id ?? "",
          i.title ?? "",
          i.description ?? "",
          i.stack ?? "",
          i.status ?? "ideia",
          i.notes ?? "",
        ]),
      ];
    }
    case "Viagens": {
      const items = Array.isArray(payload) ? payload : [];
      return [
        [
          "id",
          "destination",
          "startDate",
          "endDate",
          "status",
          "budget",
          "transportAndStay",
          "checklistJson",
          "notes",
          "updatedAt",
        ],
        ...items.map((i) => [
          i.id ?? "",
          i.destination ?? "",
          i.startDate ?? "",
          i.endDate ?? "",
          i.status ?? "planejando",
          i.budget ?? "",
          i.transportAndStay ?? "",
          JSON.stringify(i.checklist ?? []),
          i.notes ?? "",
          i.updatedAt ?? "",
        ]),
      ];
    }
    case "Apt_Setup": {
      const items = Array.isArray(payload) ? payload : [];
      return [
        ["id", "category", "name", "price", "priority", "url", "notes", "purchased", "updatedAt"],
        ...items.map((i) => [
          i.id ?? "",
          i.category ?? "apt",
          i.name ?? "",
          i.price ?? "",
          i.priority ?? "media",
          i.url ?? "",
          i.notes ?? "",
          Boolean(i.purchased),
          i.updatedAt ?? "",
        ]),
      ];
    }
    case "Instagram_Painel":
    case "Mestrado":
    case "Ingles":
    case "Automacoes_DM": {
      return [
        ["key", "payloadJson"],
        ["state", JSON.stringify(payload ?? {})],
      ];
    }
  }
}

/** Seeds any empty tabs in the master spreadsheet with the initial mocked/default data. */
export async function seedEmptyTabsInSheet(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string
): Promise<string[]> {
  await ensureAllTabsExist(sheets, spreadsheetId);
  const seededTabs: string[] = [];

  const defaultPayloads: Record<SheetTabName, unknown> = {
    Calendario: generateInglesSchedule2027(),
    Fechamentos_Mes: {},
    Ideias_Conteudo: createDefaultContentIdeas(),
    Instagram_Painel: createDefaultInstagramState(),
    Automacoes_DM: { rules: [], logs: [] },
    Financeiro_2027: createDefaultFinanceiroRows(2027),
    Projetos_Vendas: [],
    GEG_Onboarding: createDefaultGegChecklist(),
    GEG_Eventos: [],
    Estudos_Trilhas: createDefaultStudyTracks(),
    Estudos_Projetos: createDefaultStudyProjects(),
    Mestrado: createDefaultMestradoState(),
    Ingles: { completedTopics: {}, notes: "", vocabularyNotes: "", courseAccessNotes: "" },
    Viagens: [],
    Apt_Setup: [],
  };

  for (const tab of ALL_SHEET_TABS) {
    const existing = await readTabMatrix(sheets, spreadsheetId, tab);
    if (existing.length <= 1) {
      const matrix = serializeTabPayload(tab, defaultPayloads[tab]);
      await writeTabMatrix(sheets, spreadsheetId, tab, matrix);
      seededTabs.push(tab);
    }
  }

  return seededTabs;
}

function normalizeSheetDate(raw: string): string {
  const trimmed = raw.trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(trimmed)) return trimmed;
  const brMatch = trimmed.match(/^(\d{2})\/(\d{2})\/(\d{4})$/);
  if (brMatch) {
    return `${brMatch[3]}-${brMatch[2]}-${brMatch[1]}`;
  }
  return trimmed;
}

function parsePlatformsCell(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(trimmed);
      if (Array.isArray(parsed)) {
        return parsed.map((p) => String(p).trim()).filter(Boolean);
      }
    } catch {
      // fallback to comma-split below
    }
  }
  return trimmed
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Deserializes a 2D spreadsheet matrix back into domain payload for supported tabs. */
export function deserializeTabPayload(tab: SheetTabName, matrix: string[][]): unknown {
  if (matrix.length <= 1) return [];

  if (tab === "Calendario") {
    const nowIso = new Date().toISOString();
    const validTypes = new Set(["conteudo", "rotina", "evento", "outro"]);
    const validStatuses = new Set(["pendente", "em_andamento", "postado"]);

    return matrix
      .slice(1)
      .map((row, idx) => {
        const [
          rawId = "",
          rawDate = "",
          rawType = "",
          rawTime = "",
          rawTitle = "",
          rawDescription = "",
          rawSupporting = "",
          rawPlatforms = "",
          rawStatus = "",
          rawValue = "",
          rawCreatedAt = "",
          rawUpdatedAt = "",
        ] = row;

        const date = normalizeSheetDate(rawDate);
        const title = rawTitle.trim();
        if (!date || !title) return null;

        const type = validTypes.has(rawType.trim()) ? rawType.trim() : "conteudo";
        const status = validStatuses.has(rawStatus.trim()) ? rawStatus.trim() : "pendente";
        const parsedValue = Number(String(rawValue).replace(",", ".").trim());

        return {
          id: rawId.trim() || `sheet-cal-${idx}-${date}`,
          date,
          type,
          time: rawTime.trim() || undefined,
          title,
          description: rawDescription.trim(),
          supportingText: rawSupporting.trim(),
          platforms: parsePlatformsCell(rawPlatforms),
          status,
          value: rawValue.trim() && Number.isFinite(parsedValue) ? parsedValue : undefined,
          createdAt: rawCreatedAt.trim() || nowIso,
          updatedAt: rawUpdatedAt.trim() || nowIso,
        };
      })
      .filter((item): item is NonNullable<typeof item> => item !== null);
  }

  return [];
}

import { google, type sheets_v4 } from "googleapis";
import { createDefaultAutomacaoDmState } from "./automacao-dm-storage";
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
  "Financeiro_2024",
  "Financeiro_2025",
  "Financeiro_2026",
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
    case "Financeiro_2024":
    case "Financeiro_2025":
    case "Financeiro_2026":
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
    Automacoes_DM: createDefaultAutomacaoDmState(),
    Financeiro_2024: [],
    Financeiro_2025: [],
    Financeiro_2026: [],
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

  const batchRes = await sheets.spreadsheets.values.batchGet({
    spreadsheetId,
    ranges: ALL_SHEET_TABS.map((tab) => `'${tab}'!A:Z`),
  });
  const valueRanges = batchRes.data.valueRanges ?? [];

  for (let i = 0; i < ALL_SHEET_TABS.length; i++) {
    const tab = ALL_SHEET_TABS[i];
    const existing = (valueRanges[i]?.values as string[][] | undefined) ?? [];
    if (existing.length <= 1) {
      const matrix = serializeTabPayload(tab, defaultPayloads[tab]);
      await writeTabMatrix(sheets, spreadsheetId, tab, matrix);
      seededTabs.push(tab);
    }
  }

  return seededTabs;
}

/** Reads and deserializes all 15 tabs in a single batchGet API call. */
export async function readAllTabsFromSheet(
  sheets: sheets_v4.Sheets,
  spreadsheetId: string
): Promise<Partial<Record<SheetTabName, unknown>>> {
  const batchRes = await sheets.spreadsheets.values.batchGet({
    spreadsheetId,
    ranges: ALL_SHEET_TABS.map((tab) => `'${tab}'!A:Z`),
  });
  const valueRanges = batchRes.data.valueRanges ?? [];
  const result: Partial<Record<SheetTabName, unknown>> = {};

  for (let i = 0; i < ALL_SHEET_TABS.length; i++) {
    const tab = ALL_SHEET_TABS[i];
    const matrix = (valueRanges[i]?.values as string[][] | undefined) ?? [];
    if (matrix.length > 1) {
      result[tab] = deserializeTabPayload(tab, matrix);
    }
  }

  return result;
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

function parseJsonSafe<T>(raw: string, fallback: T): T {
  const trimmed = raw.trim();
  if (!trimmed) return fallback;
  try {
    return JSON.parse(trimmed) as T;
  } catch {
    return fallback;
  }
}

function parseBooleanCell(raw: string): boolean {
  const norm = raw.trim().toLowerCase();
  return norm === "true" || norm === "verdadeiro" || norm === "1" || norm === "sim";
}

function parsePlatformsCell(raw: string): string[] {
  const trimmed = raw.trim();
  if (!trimmed) return [];
  if (trimmed.startsWith("[")) {
    const parsed = parseJsonSafe<unknown>(trimmed, null);
    if (Array.isArray(parsed)) {
      return parsed.map((p) => String(p).trim()).filter(Boolean);
    }
  }
  return trimmed
    .split(",")
    .map((p) => p.trim())
    .filter(Boolean);
}

/** Deserializes a 2D spreadsheet matrix back into domain payload for all tabs. */
export function deserializeTabPayload(tab: SheetTabName, matrix: string[][]): unknown {
  if (matrix.length <= 1) {
    if (
      tab === "Fechamentos_Mes" ||
      tab === "Instagram_Painel" ||
      tab === "Mestrado" ||
      tab === "Ingles" ||
      tab === "Automacoes_DM"
    ) {
      return {};
    }
    return [];
  }

  const rows = matrix.slice(1);
  const nowIso = new Date().toISOString();

  switch (tab) {
    case "Calendario": {
      const validTypes = new Set(["conteudo", "rotina", "evento", "outro"]);
      const validStatuses = new Set(["pendente", "em_andamento", "postado"]);
      return rows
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

          const parsedValue = Number(String(rawValue).replace(",", ".").trim());
          return {
            id: rawId.trim() || `sheet-cal-${idx}-${date}`,
            date,
            type: validTypes.has(rawType.trim()) ? rawType.trim() : "conteudo",
            time: rawTime.trim() || undefined,
            title,
            description: rawDescription.trim(),
            supportingText: rawSupporting.trim(),
            platforms: parsePlatformsCell(rawPlatforms),
            status: validStatuses.has(rawStatus.trim()) ? rawStatus.trim() : "pendente",
            value: rawValue.trim() && Number.isFinite(parsedValue) ? parsedValue : undefined,
            createdAt: rawCreatedAt.trim() || nowIso,
            updatedAt: rawUpdatedAt.trim() || nowIso,
          };
        })
        .filter((item): item is NonNullable<typeof item> => item !== null);
    }

    case "Fechamentos_Mes": {
      const map: Record<string, unknown> = {};
      for (const row of rows) {
        const [monthKey = "", closedAt = "", notes = "", movedPendingCount = "0", summaryJson = "{}"] = row;
        if (!monthKey.trim()) continue;
        map[monthKey.trim()] = {
          monthKey: monthKey.trim(),
          closedAt: closedAt.trim() || nowIso,
          notes: notes.trim(),
          movedPendingCount: Number(movedPendingCount) || 0,
          summary: parseJsonSafe(summaryJson, {}),
        };
      }
      return map;
    }

    case "Ideias_Conteudo": {
      return rows
        .map((row, idx) => {
          const [id = "", title = "", category = "video", url = "", status = "ideia", notes = "", updatedAt = ""] = row;
          if (!title.trim()) return null;
          return {
            id: id.trim() || `idea-${idx}`,
            title: title.trim(),
            category: category.trim() || "video",
            url: url.trim(),
            status: status.trim() || "ideia",
            notes: notes.trim(),
            updatedAt: updatedAt.trim() || nowIso,
          };
        })
        .filter(Boolean);
    }

    case "Financeiro_2024":
    case "Financeiro_2025":
    case "Financeiro_2026":
    case "Financeiro_2027": {
      return rows
        .map((row, idx) => {
          const [id = "", group = "", label = "", ...monthCells] = row;
          if (!label.trim()) return null;
          const months = Array.from({ length: 12 }, (_, mIdx) => {
            const val = Number(String(monthCells[mIdx] ?? "0").replace(",", ".").trim());
            return Number.isFinite(val) ? val : 0;
          });
          return {
            id: id.trim() || `fin-row-${idx}`,
            group: group.trim() || "entradas",
            label: label.trim(),
            months,
          };
        })
        .filter(Boolean);
    }

    case "Projetos_Vendas": {
      return rows
        .map((row, idx) => {
          const [id = "", title = "", client = "", date = "", value = "0", status = "concluido", notes = "", updatedAt = ""] = row;
          if (!title.trim()) return null;
          const numVal = Number(String(value).replace(",", ".").trim());
          return {
            id: id.trim() || `pv-${idx}`,
            title: title.trim(),
            client: client.trim(),
            date: normalizeSheetDate(date),
            value: Number.isFinite(numVal) ? numVal : 0,
            status: status.trim() || "concluido",
            notes: notes.trim(),
            updatedAt: updatedAt.trim() || nowIso,
          };
        })
        .filter(Boolean);
    }

    case "GEG_Onboarding": {
      return rows
        .map((row, idx) => {
          const [id = "", title = "", description = "", url = "", urlLabel = "", completed = "false", notes = "", isCustom = "false"] = row;
          if (!title.trim()) return null;
          return {
            id: id.trim() || `geg-onb-${idx}`,
            title: title.trim(),
            description: description.trim(),
            url: url.trim() || undefined,
            urlLabel: urlLabel.trim() || undefined,
            completed: parseBooleanCell(completed),
            notes: notes.trim(),
            isCustom: parseBooleanCell(isCustom),
          };
        })
        .filter(Boolean);
    }

    case "GEG_Eventos": {
      return rows
        .map((row, idx) => {
          const [id = "", title = "", dateTime = "", format = "online", status = "ideia", locationOrLink = "", subtasksJson = "[]", notes = "", updatedAt = ""] = row;
          if (!title.trim()) return null;
          return {
            id: id.trim() || `geg-ev-${idx}`,
            title: title.trim(),
            dateTime: dateTime.trim(),
            format: format.trim() || "online",
            status: status.trim() || "ideia",
            locationOrLink: locationOrLink.trim(),
            subtasks: parseJsonSafe(subtasksJson, []),
            notes: notes.trim(),
            updatedAt: updatedAt.trim() || nowIso,
          };
        })
        .filter(Boolean);
    }

    case "Estudos_Trilhas": {
      return rows
        .map((row, idx) => {
          const [id = "", track = "ia", phase = "", title = "", description = "", topicsJson = "[]", stackJson = "[]", notes = ""] = row;
          if (!title.trim()) return null;
          return {
            id: id.trim() || `study-track-${idx}`,
            track: track.trim() || "ia",
            phase: phase.trim(),
            title: title.trim(),
            description: description.trim(),
            topics: parseJsonSafe(topicsJson, []),
            stack: parseJsonSafe(stackJson, []),
            notes: notes.trim(),
          };
        })
        .filter(Boolean);
    }

    case "Estudos_Projetos": {
      return rows
        .map((row, idx) => {
          const [id = "", title = "", description = "", stack = "", status = "ideia", notes = ""] = row;
          if (!title.trim()) return null;
          return {
            id: id.trim() || `study-proj-${idx}`,
            title: title.trim(),
            description: description.trim(),
            stack: stack.trim(),
            status: status.trim() || "ideia",
            notes: notes.trim(),
          };
        })
        .filter(Boolean);
    }

    case "Viagens": {
      return rows
        .map((row, idx) => {
          const [id = "", destination = "", startDate = "", endDate = "", status = "planejando", budget = "", transportAndStay = "", checklistJson = "[]", notes = "", updatedAt = ""] = row;
          if (!destination.trim()) return null;
          const parsedBudget = Number(String(budget).replace(",", ".").trim());
          return {
            id: id.trim() || `trip-${idx}`,
            destination: destination.trim(),
            startDate: normalizeSheetDate(startDate),
            endDate: normalizeSheetDate(endDate),
            status: status.trim() || "planejando",
            budget: budget.trim() && Number.isFinite(parsedBudget) ? parsedBudget : undefined,
            transportAndStay: transportAndStay.trim(),
            checklist: parseJsonSafe(checklistJson, []),
            notes: notes.trim(),
            updatedAt: updatedAt.trim() || nowIso,
          };
        })
        .filter(Boolean);
    }

    case "Apt_Setup": {
      return rows
        .map((row, idx) => {
          const [id = "", category = "apt", name = "", price = "", priority = "media", url = "", notes = "", purchased = "false", updatedAt = ""] = row;
          if (!name.trim()) return null;
          const parsedPrice = Number(String(price).replace(",", ".").trim());
          return {
            id: id.trim() || `apt-${idx}`,
            category: category.trim() || "apt",
            name: name.trim(),
            price: price.trim() && Number.isFinite(parsedPrice) ? parsedPrice : undefined,
            priority: priority.trim() || "media",
            url: url.trim(),
            notes: notes.trim(),
            purchased: parseBooleanCell(purchased),
            updatedAt: updatedAt.trim() || nowIso,
          };
        })
        .filter(Boolean);
    }

    case "Instagram_Painel":
    case "Mestrado":
    case "Ingles":
    case "Automacoes_DM": {
      return parseJsonSafe(rows[0]?.[1] ?? "{}", {});
    }
  }
}

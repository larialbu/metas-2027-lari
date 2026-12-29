import { NextResponse } from "next/server";
import { findMatchingRule, formatDmMessage } from "@/lib/automacao-dm-storage";
import {
  getSheetsClient,
  getSpreadsheetId,
  isGoogleSheetsConfigured,
  readTabMatrix,
  serializeTabPayload,
  writeTabMatrix,
} from "@/lib/google-sheets-server";
import type { AutomacaoDmState, DmAutomationRule, DmLogEntry } from "@/types/automacao-dm";

/** Meta Webhook verification endpoint (hub.challenge). */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const mode = searchParams.get("hub.mode");
  const token = searchParams.get("hub.verify_token");
  const challenge = searchParams.get("hub.challenge");
  const expectedToken = process.env.META_VERIFY_TOKEN;

  if (mode === "subscribe" && expectedToken && token === expectedToken && challenge) {
    return new NextResponse(challenge, {
      status: 200,
      headers: { "Content-Type": "text/plain" },
    });
  }

  return NextResponse.json({ error: "Forbidden" }, { status: 403 });
}

interface MetaCommentChangeValue {
  id?: string;
  text?: string;
  from?: { id?: string; username?: string };
  media?: { id?: string };
}

interface MetaWebhookBody {
  entry?: Array<{
    changes?: Array<{
      field?: string;
      value?: MetaCommentChangeValue;
    }>;
  }>;
}

async function loadDmStateFromSheets(): Promise<AutomacaoDmState> {
  if (!isGoogleSheetsConfigured()) return { rules: [], logs: [] };
  try {
    const sheets = getSheetsClient();
    const spreadsheetId = getSpreadsheetId();
    const matrix = await readTabMatrix(sheets, spreadsheetId, "Automacoes_DM");
    const rawJson = matrix[1]?.[1];
    if (!rawJson) return { rules: [], logs: [] };
    const parsed = JSON.parse(rawJson) as Partial<AutomacaoDmState>;
    return {
      rules: Array.isArray(parsed.rules) ? parsed.rules : [],
      logs: Array.isArray(parsed.logs) ? parsed.logs : [],
    };
  } catch {
    return { rules: [], logs: [] };
  }
}

async function saveDmStateToSheets(state: AutomacaoDmState): Promise<void> {
  if (!isGoogleSheetsConfigured()) return;
  try {
    const sheets = getSheetsClient();
    const spreadsheetId = getSpreadsheetId();
    await writeTabMatrix(
      sheets,
      spreadsheetId,
      "Automacoes_DM",
      serializeTabPayload("Automacoes_DM", state)
    );
  } catch {
    // Non-blocking log persistence
  }
}

async function sendInstagramPrivateReply(
  commentId: string,
  rule: DmAutomationRule,
  username: string
): Promise<{ ok: boolean; sentText: string }> {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const igUserId = process.env.INSTAGRAM_IG_USER_ID || "me";
  const sentText = formatDmMessage(rule, username);
  if (!accessToken) return { ok: false, sentText };

  const response = await fetch(
    `https://graph.instagram.com/v21.0/${encodeURIComponent(igUserId)}/messages`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        recipient: { comment_id: commentId },
        message: { text: sentText },
      }),
    }
  );

  return { ok: response.ok, sentText };
}

async function resolveMediaPermalink(mediaId: string): Promise<string | undefined> {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  if (!accessToken || !mediaId) return undefined;
  try {
    const res = await fetch(
      `https://graph.instagram.com/v21.0/${encodeURIComponent(mediaId)}?fields=id,permalink`,
      { headers: { Authorization: `Bearer ${accessToken}` }, cache: "no-store" }
    );
    if (!res.ok) return undefined;
    const data = (await res.json()) as { permalink?: string };
    return data.permalink;
  } catch {
    return undefined;
  }
}

function extractShortcode(urlOrId: string): string | null {
  const match = urlOrId.match(/instagram\.com\/(?:p|reel|reels)\/([A-Za-z0-9_-]+)/i);
  return match ? match[1] : null;
}

/** Receives Instagram comment webhook events and dispatches automatic DMs. */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as MetaWebhookBody;
    const state = await loadDmStateFromSheets();
    let processed = 0;
    let updatedState = state;

    for (const entry of body.entry ?? []) {
      for (const change of entry.changes ?? []) {
        if (change.field !== "comments") continue;
        const commentId = change.value?.id;
        const commentText = change.value?.text ?? "";
        const mediaId = change.value?.media?.id;
        const username = change.value?.from?.username ?? "visitante";
        if (!commentId || !commentText) continue;

        let matched = findMatchingRule(updatedState.rules, commentText, mediaId);
        if (!matched && mediaId) {
          const permalink = await resolveMediaPermalink(mediaId);
          const shortcode = permalink ? extractShortcode(permalink) : null;
          if (shortcode) {
            matched = findMatchingRule(updatedState.rules, commentText, shortcode);
          }
        }
        if (!matched) continue;

        const { ok, sentText } = await sendInstagramPrivateReply(
          commentId,
          matched,
          username
        );

        const now = new Date().toISOString();
        const logEntry: DmLogEntry = {
          id: `dm-log-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          ruleId: matched.id,
          ruleName: matched.name,
          username: username.startsWith("@") ? username : `@${username}`,
          commentText,
          sentMessage: sentText,
          buttonUrl: matched.buttonUrl,
          mode: "meta_api",
          deliveryStatus: ok ? "enviado" : "erro",
          createdAt: now,
        };

        updatedState = {
          rules: updatedState.rules.map((r) =>
            r.id === matched.id && ok
              ? { ...r, executions: r.executions + 1, updatedAt: now }
              : r
          ),
          logs: [logEntry, ...updatedState.logs],
        };

        if (ok) processed += 1;
      }
    }

    if (updatedState !== state) {
      await saveDmStateToSheets(updatedState);
    }

    return NextResponse.json({ ok: true, processed });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

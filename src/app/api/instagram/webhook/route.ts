import { NextResponse } from "next/server";
import { findMatchingRule } from "@/lib/automacao-dm-storage";
import {
  getSheetsClient,
  getSpreadsheetId,
  isGoogleSheetsConfigured,
  readTabMatrix,
} from "@/lib/google-sheets-server";
import type { AutomacaoDmState, DmAutomationRule } from "@/types/automacao-dm";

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

async function loadActiveRulesFromSheets(): Promise<DmAutomationRule[]> {
  if (!isGoogleSheetsConfigured()) return [];
  try {
    const sheets = getSheetsClient();
    const spreadsheetId = getSpreadsheetId();
    const matrix = await readTabMatrix(sheets, spreadsheetId, "Automacoes_DM");
    const rawJson = matrix[1]?.[1];
    if (!rawJson) return [];
    const parsed = JSON.parse(rawJson) as Partial<AutomacaoDmState>;
    return Array.isArray(parsed.rules) ? parsed.rules : [];
  } catch {
    return [];
  }
}

async function sendInstagramPrivateReply(
  commentId: string,
  rule: DmAutomationRule
): Promise<boolean> {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const igUserId = process.env.INSTAGRAM_IG_USER_ID || "me";
  if (!accessToken) return false;

  const fullText = rule.buttonUrl
    ? `${rule.dmMessage}\n\n${rule.buttonLabel || "Acessar"}: ${rule.buttonUrl}`
    : rule.dmMessage;

  const response = await fetch(
    `https://graph.facebook.com/v21.0/${encodeURIComponent(igUserId)}/messages`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${accessToken}`,
      },
      body: JSON.stringify({
        recipient: { comment_id: commentId },
        message: { text: fullText },
      }),
    }
  );

  return response.ok;
}

/** Receives Instagram comment webhook events and dispatches automatic DMs. */
export async function POST(request: Request) {
  try {
    const body = (await request.json()) as MetaWebhookBody;
    const rules = await loadActiveRulesFromSheets();
    let processed = 0;

    for (const entry of body.entry ?? []) {
      for (const change of entry.changes ?? []) {
        if (change.field !== "comments") continue;
        const commentId = change.value?.id;
        const commentText = change.value?.text ?? "";
        const mediaId = change.value?.media?.id;
        if (!commentId || !commentText) continue;

        const matched = findMatchingRule(rules, commentText, mediaId);
        if (!matched) continue;

        const sent = await sendInstagramPrivateReply(commentId, matched);
        if (sent) processed += 1;
      }
    }

    return NextResponse.json({ ok: true, processed });
  } catch {
    return NextResponse.json({ ok: false }, { status: 400 });
  }
}

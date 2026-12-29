import { NextResponse } from "next/server";

export interface InstagramMediaItem {
  id: string;
  caption: string;
  mediaType: string;
  thumbnailUrl: string;
  permalink: string;
  timestamp: string;
}

interface GraphMediaNode {
  id?: string;
  caption?: string;
  media_type?: string;
  media_url?: string;
  thumbnail_url?: string;
  permalink?: string;
  timestamp?: string;
}

export async function GET() {
  const accessToken = process.env.INSTAGRAM_ACCESS_TOKEN;
  const igUserId = process.env.INSTAGRAM_IG_USER_ID || "me";

  if (!accessToken) {
    return NextResponse.json(
      {
        configured: false,
        items: [],
        error: "INSTAGRAM_ACCESS_TOKEN não configurado na Vercel.",
      },
      { status: 200 }
    );
  }

  try {
    const url =
      `https://graph.instagram.com/v21.0/${encodeURIComponent(igUserId)}/media` +
      `?fields=id,caption,media_type,media_url,thumbnail_url,permalink,timestamp&limit=18`;

    const res = await fetch(url, {
      headers: { Authorization: `Bearer ${accessToken}` },
      cache: "no-store",
    });

    const payload = (await res.json()) as {
      data?: GraphMediaNode[];
      error?: { message?: string };
    };

    if (!res.ok) {
      return NextResponse.json(
        {
          configured: true,
          items: [],
          error: payload.error?.message ?? "Erro ao listar posts do Instagram.",
        },
        { status: 502 }
      );
    }

    const items: InstagramMediaItem[] = (payload.data ?? [])
      .filter((m): m is GraphMediaNode & { id: string } => Boolean(m.id))
      .map((m) => ({
        id: m.id,
        caption: m.caption ?? "Publicação sem legenda",
        mediaType: m.media_type ?? "IMAGE",
        thumbnailUrl: m.thumbnail_url ?? m.media_url ?? "",
        permalink: m.permalink ?? "",
        timestamp: m.timestamp ?? "",
      }));

    return NextResponse.json({
      configured: true,
      items,
    });
  } catch {
    return NextResponse.json(
      { configured: true, items: [], error: "Erro de conexão com a API do Instagram." },
      { status: 502 }
    );
  }
}

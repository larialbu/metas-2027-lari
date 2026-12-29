import { NextResponse } from "next/server";
import type { InstagramPostFormat, InstagramPostMetric } from "@/types/instagram-dashboard";

interface GraphProfile {
  id?: string;
  username?: string;
  followers_count?: number;
  media_count?: number;
}

interface GraphMediaNode {
  id?: string;
  caption?: string;
  media_type?: string;
  like_count?: number;
  comments_count?: number;
  timestamp?: string;
}

function mapMediaFormat(mediaType?: string): InstagramPostFormat {
  if (mediaType === "VIDEO" || mediaType === "REELS") return "Reels";
  if (mediaType === "CAROUSEL_ALBUM") return "Carrossel";
  return "Post";
}

export async function GET() {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const igUserId =
    process.env.INSTAGRAM_IG_USER_ID || process.env.INSTAGRAM_USER_ID || "me";

  if (!token) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "API do Instagram ainda não configurada (INSTAGRAM_ACCESS_TOKEN). Adicione a variável na Vercel ou no .env.local.",
      },
      { status: 503 }
    );
  }

  try {
    const profileRes = await fetch(
      `https://graph.instagram.com/v21.0/${encodeURIComponent(igUserId)}?fields=id,username,followers_count,media_count`,
      {
        headers: { Authorization: `Bearer ${token}` },
        cache: "no-store",
      }
    );

    if (!profileRes.ok) {
      const errBody = (await profileRes.json().catch(() => ({}))) as {
        error?: { message?: string };
      };
      return NextResponse.json(
        {
          configured: true,
          error:
            errBody.error?.message ??
            "Não foi possível consultar a Instagram Graph API. Verifique o token.",
        },
        { status: 502 }
      );
    }

    const profile = (await profileRes.json()) as GraphProfile;

    let posts: InstagramPostMetric[] = [];
    try {
      const mediaRes = await fetch(
        `https://graph.instagram.com/v21.0/${encodeURIComponent(igUserId)}/media?fields=id,caption,media_type,like_count,comments_count,timestamp&limit=12`,
        {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        }
      );
      if (mediaRes.ok) {
        const mediaJson = (await mediaRes.json()) as { data?: GraphMediaNode[] };
        posts = (mediaJson.data ?? [])
          .filter((m): m is GraphMediaNode & { id: string } => Boolean(m.id))
          .map((m) => ({
            id: m.id,
            title: (m.caption ?? "Publicação sem legenda").split("\n")[0].slice(0, 80),
            format: mapMediaFormat(m.media_type),
            date: m.timestamp ? m.timestamp.slice(0, 10) : new Date().toISOString().slice(0, 10),
            reach: 0,
            likes: m.like_count ?? 0,
            comments: m.comments_count ?? 0,
            saves: 0,
            shares: 0,
          }));
      }
    } catch {
      // Keep profile data even if media list fails
    }

    return NextResponse.json({
      configured: true,
      handle: profile.username ? `@${profile.username}` : "@lari.devcode",
      followers: profile.followers_count ?? 0,
      mediaCount: profile.media_count ?? 0,
      posts,
      syncedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { configured: true, error: "Erro de conexão com a Instagram Graph API." },
      { status: 502 }
    );
  }
}

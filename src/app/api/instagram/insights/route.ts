import { NextResponse } from "next/server";

export async function GET() {
  const token = process.env.INSTAGRAM_ACCESS_TOKEN;
  const igUserId = process.env.INSTAGRAM_USER_ID;

  if (!token || !igUserId) {
    return NextResponse.json(
      {
        configured: false,
        error:
          "API do Instagram ainda não configurada no .env.local (INSTAGRAM_ACCESS_TOKEN e INSTAGRAM_USER_ID). Siga o passo a passo salvo na tela quando quiser ativar.",
      },
      { status: 503 }
    );
  }

  try {
    const profileRes = await fetch(
      `https://graph.facebook.com/v21.0/${igUserId}?fields=username,followers_count,media_count&access_token=${encodeURIComponent(token)}`,
      { cache: "no-store" }
    );

    if (!profileRes.ok) {
      return NextResponse.json(
        {
          configured: true,
          error: "Não foi possível consultar a Graph API da Meta. Verifique o token e permissões.",
        },
        { status: 502 }
      );
    }

    const profile = (await profileRes.json()) as {
      username?: string;
      followers_count?: number;
      media_count?: number;
    };

    return NextResponse.json({
      configured: true,
      handle: profile.username ? `@${profile.username}` : "@lari.devcode",
      followers: profile.followers_count ?? 0,
      mediaCount: profile.media_count ?? 0,
      syncedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { configured: true, error: "Erro de conexão com a Graph API da Meta." },
      { status: 502 }
    );
  }
}

import { NextResponse } from "next/server";

export async function GET() {
  const hasAccessToken = Boolean(process.env.INSTAGRAM_ACCESS_TOKEN);
  const hasVerifyToken = Boolean(process.env.META_VERIFY_TOKEN);
  const hasIgUserId = Boolean(process.env.INSTAGRAM_IG_USER_ID);

  return NextResponse.json({
    configured: hasAccessToken && hasVerifyToken,
    hasAccessToken,
    hasVerifyToken,
    hasIgUserId,
  });
}

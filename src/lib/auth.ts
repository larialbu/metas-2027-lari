export const SESSION_COOKIE_NAME = "metas2027_session";

export function isAuthEnabled(): boolean {
  return Boolean(process.env.APP_AUTH_USER && process.env.APP_AUTH_PASSWORD);
}

export function verifyCredentials(username: string, password: string): boolean {
  const expectedUser = process.env.APP_AUTH_USER ?? "";
  const expectedPass = process.env.APP_AUTH_PASSWORD ?? "";
  if (!expectedUser || !expectedPass) return false;
  return username.trim() === expectedUser && password === expectedPass;
}

function getSecret(): string {
  return process.env.APP_AUTH_SECRET || "metas2027-fallback-dev-secret";
}

async function hmacSha256Hex(payload: string, secret: string): Promise<string> {
  const enc = new TextEncoder();
  const key = await crypto.subtle.importKey(
    "raw",
    enc.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(payload));
  return Array.from(new Uint8Array(sig))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
}

/** Creates a signed session token for the authenticated user. */
export async function createSessionToken(username: string): Promise<string> {
  const exp = Date.now() + 1000 * 60 * 60 * 24 * 30; // 30 days
  const payload = `${username}:${exp}`;
  const sig = await hmacSha256Hex(payload, getSecret());
  return `${payload}:${sig}`;
}

/** Validates a signed session token and checks expiration. */
export async function verifySessionToken(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const parts = token.split(":");
  if (parts.length !== 3) return false;

  const [username, expStr, providedSig] = parts;
  const exp = Number(expStr);
  if (!username || !Number.isFinite(exp) || Date.now() > exp) {
    return false;
  }

  const expectedSig = await hmacSha256Hex(`${username}:${expStr}`, getSecret());
  if (providedSig.length !== expectedSig.length) return false;

  let diff = 0;
  for (let i = 0; i < expectedSig.length; i += 1) {
    diff |= providedSig.charCodeAt(i) ^ expectedSig.charCodeAt(i);
  }
  return diff === 0;
}

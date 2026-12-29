import { afterEach, beforeEach, describe, expect, it } from "vitest";
import {
  createSessionToken,
  isAuthEnabled,
  verifyCredentials,
  verifySessionToken,
} from "./auth";

describe("auth", () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    process.env.APP_AUTH_USER = "testuser";
    process.env.APP_AUTH_PASSWORD = "testpassword";
    process.env.APP_AUTH_SECRET = "test-secret-key";
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  it("valida credenciais corretamente e assina/verifica token de sessão", async () => {
    expect(isAuthEnabled()).toBe(true);
    expect(verifyCredentials("testuser", "testpassword")).toBe(true);
    expect(verifyCredentials("testuser", "wrong")).toBe(false);
    expect(verifyCredentials("other", "testpassword")).toBe(false);

    const token = await createSessionToken("testuser");
    expect(await verifySessionToken(token)).toBe(true);
    expect(await verifySessionToken(`${token}tampered`)).toBe(false);
    expect(await verifySessionToken(undefined)).toBe(false);
  });
});

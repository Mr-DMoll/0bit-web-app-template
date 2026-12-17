import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/** URL-safe random token with `bytes` of entropy. */
export const randomToken = (bytes = 32): string => randomBytes(bytes).toString("base64url");

export const sha256 = (value: string): string =>
  createHash("sha256").update(value).digest("hex");

export const safeEqual = (a: string, b: string): boolean => {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
};

// ── Signed, expiring values (Google sign-in state) ───────────────────────────
// Format: base64url(json) + "." + base64url(hmac). `purpose` is part of the
// signed payload so a value issued for one flow cannot be replayed in another.

export function signValue(
  secret: string, purpose: string, data: Record<string, unknown>, ttlMs: number,
): string {
  const body = Buffer.from(
    JSON.stringify({ ...data, p: purpose, exp: Date.now() + ttlMs }),
  ).toString("base64url");
  const mac = createHmac("sha256", secret).update(body).digest("base64url");
  return `${body}.${mac}`;
}

export function verifyValue<T extends Record<string, unknown>>(
  secret: string, purpose: string, token: string | undefined,
): T | null {
  if (!token || typeof token !== "string") return null;
  const [body, mac] = token.split(".");
  if (!body || !mac) return null;
  const expected = createHmac("sha256", secret).update(body).digest("base64url");
  if (!safeEqual(mac, expected)) return null;
  try {
    const data = JSON.parse(Buffer.from(body, "base64url").toString("utf8"));
    if (data.p !== purpose || typeof data.exp !== "number" || data.exp < Date.now()) return null;
    return data as T;
  } catch {
    return null;
  }
}

// ── PKCE (OAuth) ─────────────────────────────────────────────────────────────

export const pkceChallenge = (verifier: string): string =>
  createHash("sha256").update(verifier).digest("base64url");

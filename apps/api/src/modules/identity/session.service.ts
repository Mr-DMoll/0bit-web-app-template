import type { Request, Response, CookieOptions } from "express";
import { prisma } from "@repo/database";
import { Role, UserStatus } from "@repo/types";
import env from "../../config/env.config.js";
import { SESSION_POLICY, SESSION_TOUCH_INTERVAL } from "../../config/security.config.js";
import { randomToken, sha256 } from "../../lib/crypto.js";

/**
 * In production the `__Host-` prefix makes the browser enforce Secure,
 * Path=/ and no Domain, so a sibling subdomain cannot set or read it.
 */
export const SESSION_COOKIE = env.isProduction ? "__Host-app_session" : "app_session";

const cookieOptions: CookieOptions = {
  httpOnly: true,
  secure:   env.isProduction,
  // Same-site because the web app proxies /api to this server (one origin).
  // Lax (not Strict) so the cookie survives the redirect back from Google.
  sameSite: "lax",
  path:     "/",
  // No maxAge: a browser-session cookie, gone when the browser closes.
  // Real expiry is enforced server-side from SESSION_POLICY.
};

export async function createSession(
  req: Request, res: Response,
  user: { id: string; role: Role }, provider: "PASSWORD" | "GOOGLE",
) {
  const token = randomToken(32);
  const policy = SESSION_POLICY[user.role];
  await prisma.session.create({
    data: {
      tokenHash: sha256(token),
      userId:    user.id,
      provider,
      expiresAt: new Date(Date.now() + policy.absolute),
      ip:        req.ip ?? null,
      userAgent: req.get("user-agent")?.slice(0, 300) ?? null,
    },
  });
  await prisma.user.update({
    where: { id: user.id },
    data:  { lastLoginAt: new Date(), failedLoginCount: 0, lockedUntil: null },
  });
  res.cookie(SESSION_COOKIE, token, cookieOptions);
}

export function clearSessionCookie(res: Response) {
  res.clearCookie(SESSION_COOKIE, cookieOptions);
}

/** Returns the live session for the request's cookie, or null. Enforces idle + absolute expiry. */
export async function resolveSession(token: string | undefined) {
  if (!token || token.length > 100) return null;
  const session = await prisma.session.findUnique({
    where:   { tokenHash: sha256(token) },
    include: { user: { select: { id: true, role: true, status: true } } },
  });
  if (!session || session.revokedAt) return null;

  const now = Date.now();
  const policy = SESSION_POLICY[session.user.role as Role];
  const idleExpired = now - session.lastSeenAt.getTime() > policy.idle;
  if (session.expiresAt.getTime() < now || idleExpired || session.user.status !== UserStatus.ACTIVE) {
    await prisma.session.update({ where: { id: session.id }, data: { revokedAt: new Date() } });
    return null;
  }

  if (now - session.lastSeenAt.getTime() > SESSION_TOUCH_INTERVAL) {
    await prisma.session.update({ where: { id: session.id }, data: { lastSeenAt: new Date() } });
  }
  return {
    sessionId: session.id,
    user: { id: session.user.id, role: session.user.role as Role, status: session.user.status as UserStatus },
    idleTimeoutMs: policy.idle,
    expiresAt: session.expiresAt,
  };
}

export const revokeSession = (sessionId: string) =>
  prisma.session.updateMany({ where: { id: sessionId, revokedAt: null }, data: { revokedAt: new Date() } });

/** Signs a user out everywhere (used on deactivation). */
export const revokeAllSessions = (userId: string) =>
  prisma.session.updateMany({ where: { userId, revokedAt: null }, data: { revokedAt: new Date() } });

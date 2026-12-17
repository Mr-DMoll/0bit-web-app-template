/**
 * Google sign-in (OAuth 2.0 authorisation code + PKCE + state + nonce).
 * One button on the main sign-in page, for everyone except the Super Admin.
 * The account decides where the user lands, not the button.
 *
 * - Admins (added by the Super Admin) and Managers (added by an Admin): the
 *   Google account's VERIFIED email must match. First sign-in activates them.
 * - Anyone else: an unknown Google account becomes a new end-user account.
 * - The Super Admin can never sign in with Google (username + password only).
 *
 * The session cookie is set on the callback response itself; no token ever
 * appears in a URL.
 */
import type { Request, Response } from "express";
import { prisma } from "@repo/database";
import { AuditAction, HOME_BY_ROLE, Role, UserStatus } from "@repo/types";
import env from "../../config/env.config.js";
import { OAUTH_STATE_TTL } from "../../config/security.config.js";
import { pkceChallenge, randomToken, safeEqual, signValue, verifyValue } from "../../lib/crypto.js";
import { recordAudit } from "../audit/audit.service.js";
import { createSession } from "./session.service.js";

const STATE_COOKIE = env.isProduction ? "__Host-app_oauth" : "app_oauth";
const AUTH_URL     = "https://accounts.google.com/o/oauth2/v2/auth";
const TOKEN_URL    = "https://oauth2.googleapis.com/token";
const USERINFO_URL = "https://openidconnect.googleapis.com/v1/userinfo";

const redirectUri = () => `${env.FRONTEND_ORIGIN}/api/v1/auth/google/callback`;

interface OAuthState { state: string; verifier: string; nonce: string }

export function startGoogle(req: Request, res: Response) {
  const state = randomToken(24);
  const verifier = randomToken(48);
  const nonce = randomToken(24);

  res.cookie(
    STATE_COOKIE,
    signValue(env.AUTH_SECRET, "oauth", { state, verifier, nonce }, OAUTH_STATE_TTL),
    { httpOnly: true, secure: env.isProduction, sameSite: "lax", path: "/", maxAge: OAUTH_STATE_TTL },
  );

  const params = new URLSearchParams({
    client_id:             env.GOOGLE_CLIENT_ID!,
    redirect_uri:          redirectUri(),
    response_type:         "code",
    scope:                 "openid email profile",
    state,
    nonce,
    code_challenge:        pkceChallenge(verifier),
    code_challenge_method: "S256",
    prompt:                "select_account",
  });
  res.redirect(`${AUTH_URL}?${params.toString()}`);
}

/** Where to send the browser when sign-in fails. Reason codes are shown as friendly text by the web app. */
export const failUrl = (reason: string) => `${env.FRONTEND_ORIGIN}/login?error=${encodeURIComponent(reason)}`;

export async function finishGoogle(req: Request, res: Response) {
  const stored = verifyValue<OAuthState & Record<string, unknown>>(env.AUTH_SECRET, "oauth", req.cookies?.[STATE_COOKIE]);
  res.clearCookie(STATE_COOKIE, { httpOnly: true, secure: env.isProduction, sameSite: "lax", path: "/" });

  const { code, state, error } = req.query as Record<string, string | undefined>;

  if (error) return res.redirect(failUrl("google_cancelled"));
  if (!stored || !state || !code || !safeEqual(state, stored.state)) {
    return res.redirect(failUrl("google_state"));
  }

  let profile: { sub: string; email?: string; email_verified?: boolean; given_name?: string; family_name?: string; picture?: string };
  try {
    const tokenRes = await fetch(TOKEN_URL, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        code,
        client_id:     env.GOOGLE_CLIENT_ID!,
        client_secret: env.GOOGLE_CLIENT_SECRET!,
        redirect_uri:  redirectUri(),
        grant_type:    "authorization_code",
        code_verifier: stored.verifier,
      }),
    });
    if (!tokenRes.ok) throw new Error(`token exchange ${tokenRes.status}`);
    const tokens = (await tokenRes.json()) as { access_token: string; id_token?: string };

    // The id_token came straight from Google over TLS (not via the browser), so
    // reading its claims without signature verification is acceptable here.
    // We only use it to confirm the nonce we sent.
    if (tokens.id_token) {
      const claims = JSON.parse(Buffer.from(tokens.id_token.split(".")[1] ?? "", "base64url").toString("utf8"));
      if (claims.nonce !== stored.nonce || claims.aud !== env.GOOGLE_CLIENT_ID) throw new Error("id_token mismatch");
    }

    const infoRes = await fetch(USERINFO_URL, { headers: { Authorization: `Bearer ${tokens.access_token}` } });
    if (!infoRes.ok) throw new Error(`userinfo ${infoRes.status}`);
    profile = (await infoRes.json()) as typeof profile;
  } catch (err) {
    console.error("[google] sign-in failed:", err instanceof Error ? err.message : err);
    return res.redirect(failUrl("google_failed"));
  }

  const email = profile.email?.trim().toLowerCase();
  if (!email || profile.email_verified !== true) return res.redirect(failUrl("google_unverified"));

  const refuse = async (reason: string, userId?: string) => {
    await recordAudit({
      action: AuditAction.LOGIN_REFUSED, actorId: userId ?? null, targetType: "user", targetId: userId,
      after: { reason, provider: "google" }, req,
    });
    return res.redirect(failUrl(reason));
  };

  let user = await prisma.user.findUnique({ where: { googleId: profile.sub } })
          ?? await prisma.user.findUnique({ where: { email } });

  // ── Existing account ──────────────────────────────────────────────────────
  if (user) {
    if (user.role === Role.SUPER_ADMIN) return refuse("super_admin_password_only", user.id);
    if (user.googleId && user.googleId !== profile.sub) return refuse("google_account_mismatch", user.id);
    if (user.status === UserStatus.DEACTIVATED) return refuse("deactivated", user.id);

    if (user.status === UserStatus.INVITED) {
      // Added by the Super Admin (Admin) or an Admin (Manager): first Google sign-in activates the account.
      user = await prisma.user.update({
        where: { id: user.id },
        data: {
          status: UserStatus.ACTIVE, googleId: profile.sub,
          avatarUrl: profile.picture ?? null,
          firstName: user.firstName ?? profile.given_name ?? null,
          lastName:  user.lastName ?? profile.family_name ?? null,
        },
      });
      const activated = user.role === Role.MANAGER ? AuditAction.MANAGER_ACTIVATED : AuditAction.ADMIN_ACTIVATED;
      await recordAudit({ action: activated, actorId: user.id, targetType: "user", targetId: user.id, req });
    } else if (!user.googleId) {
      user = await prisma.user.update({ where: { id: user.id }, data: { googleId: profile.sub } });
    }
  } else {
    // ── New account: only end users self-register; staff are always added ──
    const firstName = profile.given_name?.trim() || null;
    user = await prisma.user.create({
      data: {
        role: Role.USER, status: UserStatus.ACTIVE,
        email, googleId: profile.sub, firstName,
        lastName:  profile.family_name?.trim() || null,
        avatarUrl: profile.picture ?? null,
      },
    });
    await recordAudit({ action: AuditAction.USER_REGISTERED, actorId: user.id, targetType: "user", targetId: user.id, after: { provider: "google" }, req });
  }

  await createSession(req, res, user, "GOOGLE");
  await recordAudit({ action: AuditAction.LOGIN_GOOGLE, actorId: user.id, targetType: "user", targetId: user.id, req });
  return res.redirect(`${env.FRONTEND_ORIGIN}${HOME_BY_ROLE[user.role as Role]}`);
}

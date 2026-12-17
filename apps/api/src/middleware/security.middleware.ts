import type { Request, Response, NextFunction } from "express";
import rateLimit from "express-rate-limit";
import env from "../config/env.config.js";
import { HttpStatus } from "@repo/types";

const SAFE_METHODS = new Set(["GET", "HEAD", "OPTIONS"]);

/**
 * CSRF defence. Session cookies are SameSite=Lax, and on top of that every
 * state-changing request must come from our own web origin. Browsers always
 * send `Origin` on cross-site POSTs, so a request without a matching Origin
 * (or, failing that, Referer) is refused.
 */
export function requireSameOrigin(req: Request, res: Response, next: NextFunction) {
  if (SAFE_METHODS.has(req.method)) return next();
  const origin = req.get("origin") ?? originOf(req.get("referer"));
  if (origin === env.FRONTEND_ORIGIN) return next();
  return res.status(HttpStatus.FORBIDDEN).json({ status: "fail", message: "Request origin not allowed" });
}

function originOf(url: string | undefined): string | undefined {
  if (!url) return undefined;
  try { return new URL(url).origin; } catch { return undefined; }
}

const limiter = (windowMs: number, limit: number, message: string) =>
  rateLimit({
    windowMs, limit,
    standardHeaders: "draft-7",
    legacyHeaders:   false,
    skip: () => env.isTest,
    message: { status: "fail", message },
  });

/** Whole API: generous, stops scripted floods. */
export const globalLimiter = limiter(15 * 60 * 1000, 1500, "Too many requests. Please slow down.");

/**
 * End-user sign-in / register. Many people can share one public IP (a school,
 * an office), so this is per IP but loose; brute force is stopped by the
 * per-account lockout. Tune it to your expected traffic.
 */
export const userAuthLimiter = limiter(15 * 60 * 1000, 150, "Too many sign-in attempts from this network. Try again in a few minutes.");

/** Super Admin sign-in: tight. */
export const staffAuthLimiter = limiter(15 * 60 * 1000, 20, "Too many sign-in attempts. Try again in 15 minutes.");

/** Actions that send email (adding Admins and Managers). */
export const inviteLimiter = limiter(60 * 60 * 1000, 30, "Too many invitations sent. Try again later.");

/** No caching of authenticated API responses (shared computers, proxies). */
export function noStore(_req: Request, res: Response, next: NextFunction) {
  res.setHeader("Cache-Control", "no-store");
  next();
}

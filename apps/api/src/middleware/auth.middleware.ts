import type { Request, Response, NextFunction } from "express";
import type { Permission } from "@repo/types";
import { can } from "../modules/identity/permission.service.js";
import { SESSION_COOKIE, resolveSession, clearSessionCookie } from "../modules/identity/session.service.js";
import { catchAsync } from "../utils/catchAsync.js";
import { HttpStatus } from "@repo/types";

/** Attaches `req.auth` when the session cookie is valid. Never rejects on its own. */
export const loadSession = catchAsync(async (req: Request, res: Response, next: NextFunction) => {
  const token = req.cookies?.[SESSION_COOKIE];
  if (token) {
    const session = await resolveSession(token);
    if (session) {
      req.auth = { sessionId: session.sessionId, user: session.user };
    } else {
      clearSessionCookie(res);
    }
  }
  next();
});

export function requireAuth(req: Request, res: Response, next: NextFunction) {
  if (!req.auth) return res.status(HttpStatus.UNAUTHORIZED).json({ status: "fail", message: "Please sign in", code: "unauthenticated" });
  next();
}

/** Route guard built on the single permission service. */
export const requirePermission = (permission: Permission) =>
  (req: Request, res: Response, next: NextFunction) => {
    if (!req.auth) return res.status(HttpStatus.UNAUTHORIZED).json({ status: "fail", message: "Please sign in", code: "unauthenticated" });
    if (!can(req.auth.user, permission)) {
      return res.status(HttpStatus.FORBIDDEN).json({ status: "fail", message: "You do not have access to this", code: "forbidden" });
    }
    next();
  };

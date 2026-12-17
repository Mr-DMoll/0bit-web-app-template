import { Router } from "express";
import {
  HOME_BY_ROLE, Role,
  userLoginSchema, registerSchema, staffLoginSchema,
  HttpStatus,
} from "@repo/types";
import env from "../../config/env.config.js";
import { requireAuth } from "../../middleware/auth.middleware.js";
import { userAuthLimiter, staffAuthLimiter } from "../../middleware/security.middleware.js";
import { catchAsync } from "../../utils/catchAsync.js";
import { recordAudit } from "../audit/audit.service.js";
import { AuditAction } from "@repo/types";
import {
  getSessionUser, loginUser, loginSuperAdmin, registerUser,
} from "./auth.service.js";
import { failUrl, finishGoogle, startGoogle } from "./google.service.js";
import { clearSessionCookie, createSession, revokeAllSessions, revokeSession } from "./session.service.js";
import { SESSION_POLICY } from "../../config/security.config.js";

const router = Router();

/** What the web app needs to decide which sign-in options to show. */
router.get("/config", (_req, res) => {
  res.json({ google: env.googleEnabled });
});

// ── End users: username + password ───────────────────────────────────────────

router.post("/register", userAuthLimiter, catchAsync(async (req, res) => {
  const input = registerSchema.parse(req.body);
  const user = await registerUser(input, req);
  await createSession(req, res, user, "PASSWORD");
  res.status(HttpStatus.CREATED).json({ redirectTo: HOME_BY_ROLE[Role.USER] });
}));

router.post("/login", userAuthLimiter, catchAsync(async (req, res) => {
  const input = userLoginSchema.parse(req.body);
  const user = await loginUser(input, req);
  await createSession(req, res, user, "PASSWORD");
  res.json({ redirectTo: HOME_BY_ROLE[Role.USER] });
}));

// ── Super Admin (username + password, /staff only) ──────────────────────────

router.post("/staff/login", staffAuthLimiter, catchAsync(async (req, res) => {
  const input = staffLoginSchema.parse(req.body);
  const user = await loginSuperAdmin(input, req);
  await createSession(req, res, user, "PASSWORD");
  res.json({ redirectTo: HOME_BY_ROLE[Role.SUPER_ADMIN] });
}));

// ── Google ───────────────────────────────────────────────────────────────────

// End-user limit: many people can share one IP (a school, an office).
router.get("/google", userAuthLimiter, (req, res) => {
  if (!env.googleEnabled) return res.redirect(failUrl("google_unavailable"));
  startGoogle(req, res);
});

router.get("/google/callback", catchAsync(finishGoogle));

// ── Session ──────────────────────────────────────────────────────────────────

router.get("/me", requireAuth, catchAsync(async (req, res) => {
  const user = await getSessionUser(req.auth!.user.id);
  if (!user) return res.status(HttpStatus.UNAUTHORIZED).json({ status: "fail", message: "Please sign in", code: "unauthenticated" });
  res.json({ user, idleTimeoutMs: SESSION_POLICY[user.role].idle });
}));

/** Ends every session this user has (all browsers and devices), including this one. */
router.post("/logout-all", requireAuth, catchAsync(async (req, res) => {
  const user = req.auth!.user;
  await revokeAllSessions(user.id);
  await recordAudit({ action: AuditAction.LOGOUT_ALL, actorId: user.id, targetType: "user", targetId: user.id, req });
  clearSessionCookie(res);
  res.status(HttpStatus.NO_CONTENT).end();
}));

router.post("/logout", catchAsync(async (req, res) => {
  if (req.auth) {
    await revokeSession(req.auth.sessionId);
    await recordAudit({ action: AuditAction.LOGOUT, actorId: req.auth.user.id, targetType: "user", targetId: req.auth.user.id, req });
  }
  clearSessionCookie(res);
  res.status(HttpStatus.NO_CONTENT).end();
}));

export default router;

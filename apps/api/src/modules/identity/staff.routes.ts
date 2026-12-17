/**
 * Staff accounts managed by the role above them. One builder, two uses:
 *   - Super Admin → Admins   (/super/admins,   permission admin.manage)
 *   - Admin       → Managers (/admin/managers, permission manager.manage)
 *
 * Adding someone creates the account at once (status INVITED = added, not
 * signed in yet). There is no expiry; their first Google sign-in with the same
 * verified email activates them. The email is only a notification.
 * Accounts are deactivated, never deleted (the activity log refers to them).
 */
import { Router } from "express";
import { z } from "zod";
import { prisma } from "@repo/database";
import {
  AuditAction, HttpStatus, Role, UserStatus, inviteStaffSchema,
  type AuditActionType, type Permission, type StaffSummary,
} from "@repo/types";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { inviteLimiter } from "../../middleware/security.middleware.js";
import { sendStaffInviteEmail } from "../../services/mail.service.js";
import { AppError } from "../../utils/appError.js";
import { catchAsync } from "../../utils/catchAsync.js";
import { recordAudit } from "../audit/audit.service.js";
import { revokeAllSessions } from "./session.service.js";

interface StaffRouteConfig {
  role:       typeof Role.ADMIN | typeof Role.MANAGER;
  label:      string; // "Admin" / "Manager", used in messages and the email
  permission: Permission;
  audit: { invited: AuditActionType; resent: AuditActionType; deactivated: AuditActionType; reactivated: AuditActionType };
}

const idParam = z.object({ id: z.string().uuid() });

export const toStaffSummary = (u: {
  id: string; email: string | null; firstName: string | null; lastName: string | null; status: string;
  invitedAt: Date | null; lastLoginAt: Date | null; deactivatedAt: Date | null; createdAt: Date;
}): StaffSummary => ({
  id: u.id, email: u.email, firstName: u.firstName, lastName: u.lastName,
  status: u.status as UserStatus,
  invitedAt: u.invitedAt?.toISOString() ?? null,
  lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
  deactivatedAt: u.deactivatedAt?.toISOString() ?? null,
  createdAt: u.createdAt.toISOString(),
});

export function staffRoutes(cfg: StaffRouteConfig) {
  const router = Router();
  router.use(requirePermission(cfg.permission));

  const notify = (u: { email: string | null; firstName: string | null }) =>
    sendStaffInviteEmail(u.email!, u.firstName ?? "there", cfg.label);

  async function findStaff(id: string) {
    const user = await prisma.user.findUnique({ where: { id } });
    if (!user || user.role !== cfg.role) throw new AppError(`${cfg.label} not found`, HttpStatus.NOT_FOUND, "not_found");
    return user;
  }

  router.get("/overview", catchAsync(async (_req, res) => {
    const grouped = await prisma.user.groupBy({ by: ["status"], where: { role: cfg.role }, _count: true });
    const count = (s: UserStatus) => grouped.find((g) => g.status === s)?._count ?? 0;
    const since = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const [failedSignIns, lockouts] = await Promise.all([
      prisma.auditLog.count({ where: { action: AuditAction.LOGIN_FAILED, createdAt: { gte: since } } }),
      prisma.auditLog.count({ where: { action: { in: [AuditAction.LOGIN_LOCKED, AuditAction.LOGIN_REFUSED] }, createdAt: { gte: since } } }),
    ]);
    res.json({
      counts: { active: count(UserStatus.ACTIVE), invited: count(UserStatus.INVITED), deactivated: count(UserStatus.DEACTIVATED) },
      last7Days: { failedSignIns, lockoutsOrRefusals: lockouts },
    });
  }));

  router.get("/", catchAsync(async (_req, res) => {
    const items = await prisma.user.findMany({ where: { role: cfg.role }, orderBy: { createdAt: "desc" } });
    res.json({ items: items.map(toStaffSummary) });
  }));

  router.post("/", inviteLimiter, catchAsync(async (req, res) => {
    const input = inviteStaffSchema.parse(req.body);
    const existing = await prisma.user.findUnique({ where: { email: input.email }, select: { role: true } });
    if (existing) {
      throw new AppError(
        existing.role === cfg.role ? `This person is already ${cfg.label === "Admin" ? "an" : "a"} ${cfg.label}.` : "This email already belongs to another account.",
        HttpStatus.CONFLICT, "email_in_use",
      );
    }

    const created = await prisma.$transaction(async (tx) => {
      const u = await tx.user.create({
        data: {
          role: cfg.role, status: UserStatus.INVITED, email: input.email,
          firstName: input.firstName, lastName: input.lastName || null,
          invitedById: req.auth!.user.id, invitedAt: new Date(),
        },
      });
      await recordAudit({
        action: cfg.audit.invited, actorId: req.auth!.user.id, targetType: "user", targetId: u.id,
        after: { email: u.email, firstName: u.firstName, lastName: u.lastName }, req,
      }, tx);
      return u;
    });

    const emailSent = await notify(created);
    res.status(HttpStatus.CREATED).json({ staff: toStaffSummary(created), emailSent });
  }));

  router.post("/:id/resend", inviteLimiter, catchAsync(async (req, res) => {
    const { id } = idParam.parse(req.params);
    const user = await findStaff(id);
    if (user.status !== UserStatus.INVITED) throw new AppError(`This ${cfg.label} has already signed in.`, HttpStatus.CONFLICT, "not_invited");

    await recordAudit({ action: cfg.audit.resent, actorId: req.auth!.user.id, targetType: "user", targetId: id, req });
    const emailSent = await notify(user);
    res.json({ staff: toStaffSummary(user), emailSent });
  }));

  router.post("/:id/deactivate", catchAsync(async (req, res) => {
    const { id } = idParam.parse(req.params);
    const user = await findStaff(id);
    if (user.status === UserStatus.DEACTIVATED) throw new AppError(`This ${cfg.label} is already deactivated.`, HttpStatus.CONFLICT, "already_deactivated");

    const updated = await prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id },
        data: { status: UserStatus.DEACTIVATED, deactivatedAt: new Date(), deactivatedById: req.auth!.user.id },
      });
      await recordAudit({
        action: cfg.audit.deactivated, actorId: req.auth!.user.id, targetType: "user", targetId: id,
        before: { status: user.status }, after: { status: u.status }, req,
      }, tx);
      return u;
    });
    await revokeAllSessions(id); // signed out everywhere, immediately
    res.json({ staff: toStaffSummary(updated) });
  }));

  /** Back to ACTIVE if they had signed in before, otherwise back to INVITED with a new notification. */
  router.post("/:id/reactivate", inviteLimiter, catchAsync(async (req, res) => {
    const { id } = idParam.parse(req.params);
    const user = await findStaff(id);
    if (user.status !== UserStatus.DEACTIVATED) throw new AppError(`This ${cfg.label} is not deactivated.`, HttpStatus.CONFLICT, "not_deactivated");

    const hadSignedIn = Boolean(user.googleId);
    const updated = await prisma.$transaction(async (tx) => {
      const u = await tx.user.update({
        where: { id },
        data: {
          status: hadSignedIn ? UserStatus.ACTIVE : UserStatus.INVITED,
          deactivatedAt: null, deactivatedById: null,
          ...(hadSignedIn ? {} : { invitedAt: new Date() }),
        },
      });
      await recordAudit({
        action: cfg.audit.reactivated, actorId: req.auth!.user.id, targetType: "user", targetId: id,
        before: { status: user.status }, after: { status: u.status }, req,
      }, tx);
      return u;
    });

    const emailSent = hadSignedIn ? null : await notify(updated);
    res.json({ staff: toStaffSummary(updated), emailSent });
  }));

  return router;
}

/**
 * End users (role USER) as Admins and Managers see them.
 *   - list / view:            user.view   (Admin, Manager). Viewing one person is audited.
 *   - deactivate / reactivate: user.manage (Admin only). Deactivating signs them out everywhere.
 * Users are deactivated, never deleted.
 */
import { Router } from "express";
import { z } from "zod";
import { prisma, type Prisma } from "@repo/database";
import { AuditAction, HttpStatus, PERMISSIONS, Role, UserStatus, type UserSummary } from "@repo/types";
import { requirePermission } from "../../middleware/auth.middleware.js";
import { AppError } from "../../utils/appError.js";
import { catchAsync } from "../../utils/catchAsync.js";
import { recordAudit } from "../audit/audit.service.js";
import { revokeAllSessions } from "./session.service.js";

const router = Router();

const idParam = z.object({ id: z.string().uuid() });
const listQuery = z.object({
  take:   z.coerce.number().int().min(1).max(100).default(50),
  cursor: z.string().uuid().optional(),
  q:      z.string().trim().max(100).optional(),
  status: z.enum([UserStatus.ACTIVE, UserStatus.DEACTIVATED]).optional(),
});

const toSummary = (u: {
  id: string; firstName: string | null; lastName: string | null; email: string | null; username: string | null;
  status: string; googleId: string | null; passwordHash: string | null; lastLoginAt: Date | null; createdAt: Date;
}): UserSummary => ({
  id: u.id, firstName: u.firstName, lastName: u.lastName, email: u.email, username: u.username,
  status: u.status as UserStatus,
  signIn: [...(u.googleId ? ["google" as const] : []), ...(u.passwordHash ? ["password" as const] : [])],
  lastLoginAt: u.lastLoginAt?.toISOString() ?? null,
  createdAt: u.createdAt.toISOString(),
});

async function findUser(id: string) {
  const user = await prisma.user.findUnique({ where: { id } });
  if (!user || user.role !== Role.USER) throw new AppError("User not found", HttpStatus.NOT_FOUND, "not_found");
  return user;
}

router.get("/", requirePermission(PERMISSIONS.USER_VIEW), catchAsync(async (req, res) => {
  const { take, cursor, q, status } = listQuery.parse(req.query);
  const where: Prisma.UserWhereInput = {
    role: Role.USER,
    ...(status ? { status } : {}),
    ...(q ? {
      OR: [
        { firstName: { contains: q, mode: "insensitive" } },
        { lastName:  { contains: q, mode: "insensitive" } },
        { email:     { contains: q, mode: "insensitive" } },
        { username:  { contains: q, mode: "insensitive" } },
      ],
    } : {}),
  };
  const [rows, total] = await Promise.all([
    prisma.user.findMany({
      where, orderBy: [{ createdAt: "desc" }, { id: "desc" }], take: take + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    }),
    prisma.user.count({ where }),
  ]);
  const page = rows.slice(0, take);
  res.json({ items: page.map(toSummary), total, nextCursor: rows.length > take ? page[page.length - 1]!.id : null });
}));

router.get("/:id", requirePermission(PERMISSIONS.USER_VIEW), catchAsync(async (req, res) => {
  const { id } = idParam.parse(req.params);
  const user = await findUser(id);
  // Every look at one person's record is written to the activity log.
  await recordAudit({ action: AuditAction.USER_VIEWED, actorId: req.auth!.user.id, targetType: "user", targetId: id, req });
  res.json({ user: toSummary(user) });
}));

router.post("/:id/deactivate", requirePermission(PERMISSIONS.USER_MANAGE), catchAsync(async (req, res) => {
  const { id } = idParam.parse(req.params);
  const user = await findUser(id);
  if (user.status === UserStatus.DEACTIVATED) throw new AppError("This account is already deactivated.", HttpStatus.CONFLICT, "already_deactivated");

  const updated = await prisma.$transaction(async (tx) => {
    const u = await tx.user.update({
      where: { id },
      data: { status: UserStatus.DEACTIVATED, deactivatedAt: new Date(), deactivatedById: req.auth!.user.id },
    });
    await recordAudit({
      action: AuditAction.USER_DEACTIVATED, actorId: req.auth!.user.id, targetType: "user", targetId: id,
      before: { status: user.status }, after: { status: u.status }, req,
    }, tx);
    return u;
  });
  await revokeAllSessions(id);
  res.json({ user: toSummary(updated) });
}));

router.post("/:id/reactivate", requirePermission(PERMISSIONS.USER_MANAGE), catchAsync(async (req, res) => {
  const { id } = idParam.parse(req.params);
  const user = await findUser(id);
  if (user.status !== UserStatus.DEACTIVATED) throw new AppError("This account is not deactivated.", HttpStatus.CONFLICT, "not_deactivated");

  const updated = await prisma.$transaction(async (tx) => {
    const u = await tx.user.update({
      where: { id },
      data: { status: UserStatus.ACTIVE, deactivatedAt: null, deactivatedById: null },
    });
    await recordAudit({
      action: AuditAction.USER_REACTIVATED, actorId: req.auth!.user.id, targetType: "user", targetId: id,
      before: { status: user.status }, after: { status: u.status }, req,
    }, tx);
    return u;
  });
  res.json({ user: toSummary(updated) });
}));

export default router;

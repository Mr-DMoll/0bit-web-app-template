import type { Request } from "express";
import { prisma } from "@repo/database";
import {
  AuditAction, Role, UserStatus,
  type RegisterInput, type UserLoginInput, type StaffLoginInput,
  type SessionUser,
  HttpStatus,
} from "@repo/types";
import { LOCKOUT } from "../../config/security.config.js";
import { hashPassword, verifyPassword } from "../../lib/password.js";
import { AppError } from "../../utils/appError.js";
import { recordAudit } from "../audit/audit.service.js";

const INVALID_LOGIN = "Incorrect username or password";
const INVALID_STAFF_LOGIN = "Incorrect username or password";

type LockableUser = { id: string; failedLoginCount: number; lockedUntil: Date | null };

function assertNotLocked(user: LockableUser | null) {
  if (user?.lockedUntil && user.lockedUntil.getTime() > Date.now()) {
    const minutes = Math.ceil((user.lockedUntil.getTime() - Date.now()) / 60_000);
    throw new AppError(`Too many failed attempts. Try again in ${minutes} minute${minutes === 1 ? "" : "s"}.`, HttpStatus.TOO_MANY_REQUESTS, "locked");
  }
}

async function registerFailure(user: LockableUser, policy: { maxFailures: number; lockFor: number }, req: Request) {
  const failures = user.failedLoginCount + 1;
  const lock = failures >= policy.maxFailures;
  await prisma.user.update({
    where: { id: user.id },
    data: {
      failedLoginCount: lock ? 0 : failures,
      lockedUntil: lock ? new Date(Date.now() + policy.lockFor) : null,
    },
  });
  await recordAudit({
    action: lock ? AuditAction.LOGIN_LOCKED : AuditAction.LOGIN_FAILED,
    actorId: user.id, targetType: "user", targetId: user.id, req,
  });
}

// ── End users: username + password, no email or phone needed ────────────────

export async function registerUser(input: RegisterInput, req: Request) {
  const exists = await prisma.user.findUnique({ where: { username: input.username }, select: { id: true } });
  if (exists) throw new AppError("That username is taken. Try another one.", HttpStatus.CONFLICT, "username_taken");

  const passwordHash = await hashPassword(input.password);
  const user = await prisma.$transaction(async (tx) => {
    const u = await tx.user.create({
      data: {
        role: Role.USER, status: UserStatus.ACTIVE,
        username: input.username, passwordHash, firstName: input.firstName,
      },
    });
    await recordAudit({ action: AuditAction.USER_REGISTERED, actorId: u.id, targetType: "user", targetId: u.id, req }, tx);
    return u;
  });
  return user;
}

export async function loginUser(input: UserLoginInput, req: Request) {
  const user = await prisma.user.findUnique({ where: { username: input.username } });
  assertNotLocked(user);

  const ok = await verifyPassword(input.password, user?.passwordHash);
  if (!user || user.role !== Role.USER) throw new AppError(INVALID_LOGIN, HttpStatus.UNAUTHORIZED, "invalid_credentials");
  if (!ok) {
    await registerFailure(user, LOCKOUT.user, req);
    throw new AppError(INVALID_LOGIN, HttpStatus.UNAUTHORIZED, "invalid_credentials");
  }
  if (user.status !== UserStatus.ACTIVE) throw new AppError("This account is not active.", HttpStatus.FORBIDDEN, "inactive");

  await recordAudit({ action: AuditAction.LOGIN_PASSWORD, actorId: user.id, targetType: "user", targetId: user.id, req });
  return user;
}

// ── Super Admin: username + password ────────────────────────────────────────

/**
 * The one Super Admin account, used only to add and manage Admins.
 * Signs in at /staff with a username (or the seeded email) and password.
 * Protected by per-account lockout, a tight IP rate limit, a 15-minute idle
 * timeout and the audit log. No second factor: one person, used only to add Admins.
 */
export async function loginSuperAdmin(input: StaffLoginInput, req: Request) {
  const user = await prisma.user.findFirst({
    where: { role: Role.SUPER_ADMIN, OR: [{ username: input.username }, { email: input.username }] },
  });
  assertNotLocked(user);

  const ok = await verifyPassword(input.password, user?.passwordHash);
  if (!user) throw new AppError(INVALID_STAFF_LOGIN, HttpStatus.UNAUTHORIZED, "invalid_credentials");
  if (!ok) {
    await registerFailure(user, LOCKOUT.staff, req);
    throw new AppError(INVALID_STAFF_LOGIN, HttpStatus.UNAUTHORIZED, "invalid_credentials");
  }
  if (user.status !== UserStatus.ACTIVE) throw new AppError("This account is not active.", HttpStatus.FORBIDDEN, "inactive");

  await recordAudit({ action: AuditAction.LOGIN_PASSWORD, actorId: user.id, targetType: "user", targetId: user.id, req });
  return user;
}

// ── Current user ─────────────────────────────────────────────────────────────

export async function getSessionUser(userId: string): Promise<SessionUser | null> {
  const u = await prisma.user.findUnique({ where: { id: userId } });
  if (!u) return null;
  return {
    id: u.id, role: u.role as Role, status: u.status as UserStatus,
    firstName: u.firstName, lastName: u.lastName,
    email: u.email, username: u.username, avatarUrl: u.avatarUrl,
  };
}

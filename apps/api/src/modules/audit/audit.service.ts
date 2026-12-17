import type { Request } from "express";
import { prisma, Prisma } from "@repo/database";
import type { AuditActionType, AuditEntry } from "@repo/types";

interface AuditInput {
  action:      AuditActionType;
  actorId?:    string | null;
  targetType?: string;
  targetId?:   string;
  before?:     Prisma.InputJsonValue;
  after?:      Prisma.InputJsonValue;
  req?:        Request;
}

/**
 * Writes one audit entry. The table is append-only at the database level.
 * Never put passwords, tokens, codes or secrets in `before` / `after`.
 */
export async function recordAudit(input: AuditInput, tx: Prisma.TransactionClient = prisma) {
  await tx.auditLog.create({
    data: {
      action:     input.action,
      actorId:    input.actorId ?? null,
      targetType: input.targetType ?? null,
      targetId:   input.targetId ?? null,
      before:     input.before,
      after:      input.after,
      ip:         input.req?.ip ?? null,
      userAgent:  input.req?.get("user-agent")?.slice(0, 300) ?? null,
    },
  });
}

export async function listAudit(opts: { take: number; cursor?: string; action?: string; actorId?: string }) {
  const rows = await prisma.auditLog.findMany({
    where: {
      ...(opts.action  ? { action: opts.action } : {}),
      ...(opts.actorId ? { actorId: opts.actorId } : {}),
    },
    orderBy: [{ createdAt: "desc" }, { id: "desc" }],
    take: opts.take + 1,
    ...(opts.cursor ? { cursor: { id: opts.cursor }, skip: 1 } : {}),
    include: { actor: { select: { id: true, firstName: true, lastName: true, email: true, username: true } } },
  });

  const hasMore = rows.length > opts.take;
  const items: AuditEntry[] = rows.slice(0, opts.take).map((r) => ({
    id:         r.id,
    action:     r.action,
    actor:      r.actor
      ? { id: r.actor.id, name: [r.actor.firstName, r.actor.lastName].filter(Boolean).join(" ") || r.actor.email || r.actor.username || "Unknown" }
      : null,
    targetType: r.targetType,
    targetId:   r.targetId,
    ip:         r.ip,
    createdAt:  r.createdAt.toISOString(),
  }));
  return { items, nextCursor: hasMore ? items[items.length - 1]?.id ?? null : null };
}

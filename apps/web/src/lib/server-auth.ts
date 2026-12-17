import "server-only";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { HOME_BY_ROLE, type Role, type SessionUser } from "@repo/types";

const API_ORIGIN = process.env.API_ORIGIN || "http://localhost:3001";

export interface ServerSession {
  user: SessionUser;
  idleTimeoutMs: number;
}

/** Asks the API who the cookie belongs to. Runs on the server for every protected page. */
export async function getServerSession(): Promise<ServerSession | null> {
  const cookie = (await headers()).get("cookie");
  if (!cookie) return null;
  try {
    const res = await fetch(`${API_ORIGIN}/api/v1/auth/me`, {
      headers: { cookie },
      cache: "no-store",
    });
    if (!res.ok) return null;
    return (await res.json()) as ServerSession;
  } catch {
    return null;
  }
}

/**
 * Server-side page guard. Signed out → sign-in page. Wrong role → that
 * user's own home. Nothing protected is rendered before this passes.
 */
export async function requireRole(allowed: Role[], signInPath: "/login" | "/staff"): Promise<ServerSession> {
  const session = await getServerSession();
  if (!session) redirect(signInPath);
  if (!allowed.includes(session.user.role)) redirect(HOME_BY_ROLE[session.user.role]);
  return session;
}

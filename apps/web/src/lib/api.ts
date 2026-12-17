/**
 * Browser-side API client. Same-origin (`/api/v1`, proxied by Next.js), so
 * the httpOnly session cookie travels automatically. Nothing is stored in
 * localStorage or sessionStorage (shared computers; CLAUDE.md §4).
 */
import { HttpStatus } from "@repo/types";

export class ApiError extends Error {
  constructor(message: string, public status: number, public code?: string, public fields?: Record<string, string[]>) {
    super(message);
  }
}

export async function api<T = unknown>(path: string, init: { method?: string; body?: unknown } = {}): Promise<T> {
  const res = await fetch(`/api/v1${path}`, {
    method: init.method ?? (init.body ? "POST" : "GET"),
    headers: init.body ? { "Content-Type": "application/json" } : undefined,
    body: init.body ? JSON.stringify(init.body) : undefined,
    credentials: "same-origin",
    cache: "no-store",
  });
  if (res.status === HttpStatus.NO_CONTENT) return undefined as T;
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new ApiError(data.message ?? "Something went wrong. Please try again.", res.status, data.code, data.fields);
  }
  return data as T;
}

/** Friendly text for the reason codes the API puts on sign-in redirects. */
export const SIGN_IN_ERRORS: Record<string, string> = {
  google_cancelled:          "Google sign-in was cancelled.",
  google_state:              "That sign-in link expired. Please try again.",
  google_failed:             "We could not sign you in with Google. Please try again.",
  google_unverified:         "Your Google email address is not verified.",
  google_unavailable:        "Google sign-in is not set up yet.",
  google_account_mismatch:   "This email is linked to a different Google account.",
  super_admin_password_only: "This account cannot sign in with Google.",
  deactivated:               "This account has been deactivated.",
};

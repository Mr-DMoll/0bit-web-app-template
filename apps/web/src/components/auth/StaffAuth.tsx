"use client";

import { useState } from "react";
import { staffLoginSchema } from "@repo/types";
import { api, ApiError } from "@/lib/api";

/**
 * Super Admin sign-in only (everyone else uses /login).
 * Username (or the seeded email) and password. The account exists only to
 * add and manage Admins.
 */
export function StaffAuth({ initialError }: { initialError?: string }) {
  const [error, setError] = useState<string | undefined>(initialError);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(undefined);
    const parsed = staffLoginSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }
    setBusy(true);
    try {
      const { redirectTo } = await api<{ redirectTo: string }>("/auth/staff/login", { body: parsed.data });
      window.location.replace(redirectTo);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return (
    <form className="stack" onSubmit={submit} noValidate>
      <h1>Super Admin sign in</h1>
      {error && <div className="alert alert-error" role="alert">{error}</div>}
      <div className="field">
        <label htmlFor="username">Username</label>
        <input id="username" name="username" className="input" autoComplete="username"
          autoCapitalize="none" spellCheck={false} required autoFocus maxLength={254} />
      </div>
      <div className="field">
        <label htmlFor="password">Password</label>
        <input id="password" name="password" type="password" className="input" autoComplete="current-password" required maxLength={128} />
      </div>
      <button type="submit" className="btn btn-primary btn-block" disabled={busy}>{busy ? "Signing in…" : "Sign in"}</button>
    </form>
  );
}

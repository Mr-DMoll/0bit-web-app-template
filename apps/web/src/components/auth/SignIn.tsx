"use client";

import { useState } from "react";
import { userLoginSchema, registerSchema } from "@repo/types";
import { api, ApiError } from "@/lib/api";
import { GoogleButton } from "../GoogleButton";

type Mode = "signin" | "register";

/**
 * The one sign-in page for everyone except the Super Admin.
 * - Google: Admins and Managers (added by someone above them) and end users
 *   with a Google account. The account decides where they land.
 * - Username + password: end users without email or phone.
 */
export function SignIn({ initialError, googleEnabled }: { initialError?: string; googleEnabled: boolean }) {
  const [mode, setMode] = useState<Mode>("signin");
  const [error, setError] = useState<string | undefined>(initialError);
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(undefined);
    const form = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;

    if (mode === "register" && form.password !== form.confirm) {
      setError("The passwords do not match.");
      return;
    }
    const parsed = mode === "register" ? registerSchema.safeParse(form) : userLoginSchema.safeParse(form);
    if (!parsed.success) {
      setError(parsed.error.issues[0]?.message);
      return;
    }

    setBusy(true);
    try {
      const { redirectTo } = await api<{ redirectTo: string }>(
        mode === "register" ? "/auth/register" : "/auth/login",
        { body: parsed.data },
      );
      window.location.replace(redirectTo);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
      setBusy(false);
    }
  }

  return (
    <div className="stack" style={{ ["--gap" as string]: "20px" }}>
      <div className="stack" style={{ ["--gap" as string]: "6px" }}>
        <h1>{mode === "signin" ? "Sign in" : "Create your account"}</h1>
        <p className="muted small">
          {mode === "signin" ? "Welcome back." : "Use Google, or just a username and password. No email or phone number needed."}
        </p>
      </div>

      {error && <div className="alert alert-error" role="alert">{error}</div>}

      <GoogleButton enabled={googleEnabled} />
      {!googleEnabled && <p className="small muted" style={{ marginTop: -12 }}>Google sign-in is not set up yet.</p>}

      <div className="divider">or with a username</div>

      <div className="seg" role="tablist" aria-label="Sign in or create account">
        <button type="button" role="tab" aria-selected={mode === "signin"} onClick={() => { setMode("signin"); setError(undefined); }}>Sign in</button>
        <button type="button" role="tab" aria-selected={mode === "register"} onClick={() => { setMode("register"); setError(undefined); }}>Create account</button>
      </div>

      <form className="stack" onSubmit={submit} noValidate key={mode}>
        {mode === "register" && (
          <div className="field">
            <label htmlFor="firstName">First name</label>
            <input id="firstName" name="firstName" className="input" autoComplete="given-name" required maxLength={50} />
          </div>
        )}
        <div className="field">
          <label htmlFor="username">Username</label>
          <input id="username" name="username" className="input" autoComplete="username" autoCapitalize="none" spellCheck={false} required maxLength={30} />
          {mode === "register" && <span className="hint">3–30 characters: letters, numbers, dots, dashes or underscores.</span>}
        </div>
        <div className="field">
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" className="input"
            autoComplete={mode === "register" ? "new-password" : "current-password"} required maxLength={128} />
          {mode === "register" && <span className="hint">At least 8 characters. A short sentence you will remember works well.</span>}
        </div>
        {mode === "register" && (
          <div className="field">
            <label htmlFor="confirm">Confirm password</label>
            <input id="confirm" name="confirm" type="password" className="input" autoComplete="new-password" required maxLength={128} />
          </div>
        )}
        <button type="submit" className="btn btn-primary btn-block" disabled={busy}>
          {busy ? "Please wait…" : mode === "signin" ? "Sign in" : "Create account"}
        </button>
      </form>

      <p className="small muted">
        {/* Username accounts have no email, so there is no self-service reset. Add an
            Admin "reset password" action per project if your users need one. */}
        Forgot your password? Contact the team that runs this site.
      </p>
    </div>
  );
}

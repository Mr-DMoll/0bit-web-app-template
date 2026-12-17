"use client";

import { useCallback, useEffect, useState } from "react";
import { UserPlus } from "lucide-react";
import { inviteStaffSchema, type StaffSummary } from "@repo/types";
import { api, ApiError } from "@/lib/api";

const fmt = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" }) : "—";

function StatusBadge({ a }: { a: StaffSummary }) {
  if (a.status === "ACTIVE") return <span className="badge badge-success">Active</span>;
  if (a.status === "DEACTIVATED") return <span className="badge">Deactivated</span>;
  return <span className="badge badge-warning">Not signed in yet</span>;
}

/**
 * Add / deactivate / reactivate staff accounts managed by the role above them:
 * the Super Admin's Admins (/super/admins) and an Admin's Managers (/admin/managers).
 */
export interface StaffManagerProps {
  /** API path, e.g. "/super/admins" or "/admin/managers". */
  endpoint: string;
  /** "Admin" or "Manager". */
  label: string;
  /** One line under the heading explaining what this role can do. */
  intro: string;
}

const withArticle = (w: string) => (/^[aeiou]/i.test(w) ? `an ${w}` : `a ${w}`);

export function StaffManager({ endpoint, label, intro }: StaffManagerProps) {
  const [admins, setAdmins] = useState<StaffSummary[] | null>(null);
  const [notice, setNotice] = useState<{ kind: "success" | "error" | "warning"; text: string }>();
  const [inviting, setInviting] = useState(false);
  const [confirm, setConfirm] = useState<StaffSummary | null>(null);
  const [busyId, setBusyId] = useState<string>();

  const load = useCallback(async () => {
    try { setAdmins((await api<{ items: StaffSummary[] }>(endpoint)).items); }
    catch (e) { setNotice({ kind: "error", text: (e as Error).message }); }
  }, [endpoint]);
  useEffect(() => { load(); }, [load]);

  const act = async (a: StaffSummary, action: "resend" | "deactivate" | "reactivate") => {
    setBusyId(a.id); setNotice(undefined);
    try {
      const res = await api<{ emailSent?: boolean | null }>(`${endpoint}/${a.id}/${action}`, { method: "POST" });
      const who = a.firstName ?? a.email;
      const text = {
        resend: `Notification emailed again to ${a.email}.`,
        deactivate: `${who} has been deactivated and signed out everywhere.`,
        reactivate: `${who} has been reactivated.`,
      }[action];
      setNotice(res.emailSent === false
        ? { kind: "warning", text: `${text} The email could not be sent, but they can still sign in with Google on the sign-in page.` }
        : { kind: "success", text });
      await load();
    } catch (e) { setNotice({ kind: "error", text: (e as Error).message }); }
    finally { setBusyId(undefined); setConfirm(null); }
  };

  return (
    <>
      <div className="row">
        <p className="muted small spacer">{intro}</p>
        <button type="button" className="btn btn-primary" onClick={() => setInviting(true)}><UserPlus size={16} /> Add {withArticle(label)}</button>
      </div>

      {notice && <div className={`alert alert-${notice.kind}`} role="status">{notice.text}</div>}

      <div className="card table-wrap">
        {admins === null ? <div className="empty">Loading…</div> : admins.length === 0 ? (
          <div className="empty">No {label}s yet. Add the first one.</div>
        ) : (
          <table className="table">
            <thead><tr><th>Name</th><th>Email</th><th>Status</th><th>Last sign-in</th><th><span className="sr-only">Actions</span></th></tr></thead>
            <tbody>
              {admins.map((a) => (
                <tr key={a.id}>
                  <td>{[a.firstName, a.lastName].filter(Boolean).join(" ") || "—"}</td>
                  <td>{a.email}</td>
                  <td><StatusBadge a={a} /></td>
                  <td className="muted">{fmt(a.lastLoginAt)}</td>
                  <td style={{ textAlign: "right" }}>
                    <div className="row" style={{ justifyContent: "flex-end", ["--gap" as string]: "6px" }}>
                      {a.status === "INVITED" && (
                        <button className="btn btn-sm" disabled={busyId === a.id} onClick={() => act(a, "resend")}>Email again</button>
                      )}
                      {a.status !== "DEACTIVATED" ? (
                        <button className="btn btn-sm btn-danger" disabled={busyId === a.id} onClick={() => setConfirm(a)}>Deactivate</button>
                      ) : (
                        <button className="btn btn-sm" disabled={busyId === a.id} onClick={() => act(a, "reactivate")}>Reactivate</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      <p className="small muted">
        {label}s are never deleted, so the activity log stays complete. They sign in with Google and use
        Google’s own two-step verification.
      </p>

      {inviting && (
        <InviteDialog
          endpoint={endpoint} label={label}
          onClose={() => setInviting(false)}
          onDone={async (text, warn) => { setInviting(false); setNotice({ kind: warn ? "warning" : "success", text }); await load(); }}
        />
      )}

      {confirm && (
        <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
          <div className="card dialog stack">
            <h2 id="confirm-title" style={{ fontSize: 18 }}>Deactivate {confirm.firstName ?? confirm.email}?</h2>
            <p className="muted small">They are signed out everywhere straight away and can no longer sign in. Their history stays in the activity log. You can reactivate them later.</p>
            <div className="row" style={{ justifyContent: "flex-end" }}>
              <button className="btn" onClick={() => setConfirm(null)}>Cancel</button>
              <button className="btn btn-primary" disabled={busyId === confirm.id} onClick={() => act(confirm, "deactivate")}>Deactivate</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function InviteDialog({ endpoint, label, onClose, onDone }: {
  endpoint: string; label: string; onClose: () => void; onDone: (text: string, warn?: boolean) => void;
}) {
  const [error, setError] = useState<string>();
  const [busy, setBusy] = useState(false);

  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(undefined);
    const parsed = inviteStaffSchema.safeParse(Object.fromEntries(new FormData(e.currentTarget)));
    if (!parsed.success) { setError(parsed.error.issues[0]?.message); return; }
    setBusy(true);
    try {
      const res = await api<{ staff: StaffSummary; emailSent: boolean }>(endpoint, { body: parsed.data });
      onDone(
        res.emailSent
          ? `Invitation sent to ${res.staff.email}. They can now sign in with Google.`
          : `${res.staff.email} was added, but the email could not be sent. They can still sign in now: send them the sign-in page link and ask them to use Continue with Google.`,
        !res.emailSent,
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong.");
      setBusy(false);
    }
  }

  return (
    <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="invite-title" onKeyDown={(e) => e.key === "Escape" && onClose()}>
      <form className="card dialog stack" onSubmit={submit} noValidate>
        <h2 id="invite-title" style={{ fontSize: 18 }}>Add {withArticle(label)}</h2>
        <p className="muted small">They become {withArticle(label)} straight away and get an email to let them know. They sign in with Google on the main sign-in page using this address.</p>
        {error && <div className="alert alert-error" role="alert">{error}</div>}
        <div className="row" style={{ alignItems: "flex-start" }}>
          <div className="field" style={{ flex: 1 }}>
            <label htmlFor="firstName">First name</label>
            <input id="firstName" name="firstName" className="input" required maxLength={50} autoFocus />
          </div>
          <div className="field" style={{ flex: 1 }}>
            <label htmlFor="lastName">Last name</label>
            <input id="lastName" name="lastName" className="input" maxLength={50} />
          </div>
        </div>
        <div className="field">
          <label htmlFor="email">Google email</label>
          <input id="email" name="email" type="email" className="input" required />
        </div>
        <div className="row" style={{ justifyContent: "flex-end" }}>
          <button type="button" className="btn" onClick={onClose}>Cancel</button>
          <button type="submit" className="btn btn-primary" disabled={busy}>{busy ? "Sending…" : "Send invitation"}</button>
        </div>
      </form>
    </div>
  );
}

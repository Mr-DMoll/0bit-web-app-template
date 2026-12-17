"use client";

import { useCallback, useEffect, useState } from "react";
import { APP, AuditAction, type AuditEntry } from "@repo/types";
import { api } from "@/lib/api";

const LABELS: Record<string, string> = {
  [AuditAction.LOGIN_PASSWORD]:      "Signed in (password)",
  [AuditAction.LOGIN_GOOGLE]:        "Signed in (Google)",
  [AuditAction.LOGIN_FAILED]:        "Failed sign-in",
  [AuditAction.LOGIN_LOCKED]:        "Account locked after failed sign-ins",
  [AuditAction.LOGIN_REFUSED]:       "Sign-in refused",
  [AuditAction.LOGOUT]:              "Signed out",
  [AuditAction.LOGOUT_ALL]:          "Signed out of all devices",
  [AuditAction.USER_REGISTERED]:     `${APP.userLabel} created an account`,
  [AuditAction.ADMIN_INVITED]:       "Added an Admin",
  [AuditAction.ADMIN_INVITE_RESENT]: "Emailed an Admin again",
  [AuditAction.ADMIN_ACTIVATED]:     "Admin signed in for the first time",
  [AuditAction.ADMIN_DEACTIVATED]:   "Deactivated an Admin",
  [AuditAction.ADMIN_REACTIVATED]:   "Reactivated an Admin",
  [AuditAction.MANAGER_INVITED]:       "Added a Manager",
  [AuditAction.MANAGER_INVITE_RESENT]: "Emailed a Manager again",
  [AuditAction.MANAGER_ACTIVATED]:     "Manager signed in for the first time",
  [AuditAction.MANAGER_DEACTIVATED]:   "Deactivated a Manager",
  [AuditAction.MANAGER_REACTIVATED]:   "Reactivated a Manager",
  [AuditAction.USER_VIEWED]:           `Viewed a ${APP.userLabel.toLowerCase()}'s record`,
  [AuditAction.USER_DEACTIVATED]:      `Deactivated a ${APP.userLabel.toLowerCase()}`,
  [AuditAction.USER_REACTIVATED]:      `Reactivated a ${APP.userLabel.toLowerCase()}`,
};

const WARN = new Set<string>([AuditAction.LOGIN_FAILED, AuditAction.LOGIN_LOCKED, AuditAction.LOGIN_REFUSED]);

export function ActivityLog() {
  const [items, setItems] = useState<AuditEntry[]>([]);
  const [cursor, setCursor] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [action, setAction] = useState("");
  const [error, setError] = useState<string>();

  const load = useCallback(async (reset: boolean, from?: string | null) => {
    setLoading(true);
    try {
      const qs = new URLSearchParams({ take: "50" });
      if (action) qs.set("action", action);
      if (!reset && from) qs.set("cursor", from);
      const res = await api<{ items: AuditEntry[]; nextCursor: string | null }>(`/activity?${qs}`);
      setItems((prev) => (reset ? res.items : [...prev, ...res.items]));
      setCursor(res.nextCursor);
    } catch (e) { setError((e as Error).message); }
    finally { setLoading(false); }
  }, [action]);

  useEffect(() => { load(true); }, [load]);

  return (
    <>
      <div className="row">
        <label htmlFor="action-filter" className="small muted">Show</label>
        <select id="action-filter" className="input" style={{ width: "auto", height: 36 }} value={action} onChange={(e) => setAction(e.target.value)}>
          <option value="">All activity</option>
          {Object.entries(LABELS).map(([k, v]) => <option key={k} value={k}>{v}</option>)}
        </select>
        {/* TODO: filter by person and date, export for audits. */}
      </div>
      {error && <div className="alert alert-error">{error}</div>}
      <div className="card table-wrap">
        {items.length === 0 && !loading ? <div className="empty">No activity yet.</div> : (
          <table className="table">
            <thead><tr><th>When</th><th>Who</th><th>What</th><th>IP</th></tr></thead>
            <tbody>
              {items.map((r) => (
                <tr key={r.id}>
                  <td className="muted" style={{ whiteSpace: "nowrap" }}>{new Date(r.createdAt).toLocaleString("en-ZA")}</td>
                  <td>{r.actor?.name ?? <span className="muted">Unknown</span>}</td>
                  <td>{WARN.has(r.action) ? <span className="badge badge-warning">{LABELS[r.action] ?? r.action}</span> : (LABELS[r.action] ?? r.action)}</td>
                  <td className="muted small">{r.ip ?? "—"}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
      {cursor && <button className="btn" disabled={loading} onClick={() => load(false, cursor)} style={{ alignSelf: "flex-start" }}>{loading ? "Loading…" : "Load more"}</button>}
    </>
  );
}

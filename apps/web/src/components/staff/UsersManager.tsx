"use client";

import { useCallback, useEffect, useState } from "react";
import { Search } from "lucide-react";
import { APP, type UserSummary } from "@repo/types";
import { api } from "@/lib/api";

const fmt = (iso: string | null) =>
  iso ? new Date(iso).toLocaleDateString("en-ZA", { day: "numeric", month: "short", year: "numeric" }) : "—";

const name = (u: UserSummary) => [u.firstName, u.lastName].filter(Boolean).join(" ") || "—";

interface Page { items: UserSummary[]; total: number; nextCursor: string | null }

/**
 * End users (role USER). Admins and Managers can list and search them;
 * only Admins (`user.manage`) can deactivate or reactivate.
 * Opening one person's details is written to the activity log by the API.
 */
export function UsersManager({ canManage }: { canManage: boolean }) {
  const [page, setPage] = useState<Page | null>(null);
  const [q, setQ] = useState("");
  const [status, setStatus] = useState("");
  const [notice, setNotice] = useState<{ kind: "success" | "error"; text: string }>();
  const [busyId, setBusyId] = useState<string>();
  const [confirm, setConfirm] = useState<UserSummary | null>(null);
  const [loadingMore, setLoadingMore] = useState(false);

  const query = useCallback((cursor?: string) => {
    const p = new URLSearchParams();
    if (q.trim()) p.set("q", q.trim());
    if (status) p.set("status", status);
    if (cursor) p.set("cursor", cursor);
    return api<Page>(`/admin/users?${p}`);
  }, [q, status]);

  const load = useCallback(async () => {
    try { setPage(await query()); }
    catch (e) { setNotice({ kind: "error", text: (e as Error).message }); }
  }, [query]);

  // Debounced search.
  useEffect(() => { const t = setTimeout(load, 250); return () => clearTimeout(t); }, [load]);

  const more = async () => {
    if (!page?.nextCursor) return;
    setLoadingMore(true);
    try {
      const next = await query(page.nextCursor);
      setPage({ ...next, items: [...page.items, ...next.items] });
    } catch (e) { setNotice({ kind: "error", text: (e as Error).message }); }
    finally { setLoadingMore(false); }
  };

  const act = async (u: UserSummary, action: "deactivate" | "reactivate") => {
    setBusyId(u.id); setNotice(undefined);
    try {
      await api(`/admin/users/${u.id}/${action}`, { method: "POST" });
      setNotice({ kind: "success", text: action === "deactivate" ? `${name(u)} has been deactivated and signed out everywhere.` : `${name(u)} has been reactivated.` });
      await load();
    } catch (e) { setNotice({ kind: "error", text: (e as Error).message }); }
    finally { setBusyId(undefined); setConfirm(null); }
  };

  const label = APP.userLabelPlural.toLowerCase();

  return (
    <>
      <div className="row">
        <label className="field spacer" style={{ maxWidth: 360 }}>
          <span className="sr-only">Search {label}</span>
          <span className="input-icon">
            <Search size={16} aria-hidden />
            <input className="input" type="search" placeholder="Search by name, email or username" value={q} onChange={(e) => setQ(e.target.value)} maxLength={100} />
          </span>
        </label>
        <label className="field">
          <span className="sr-only">Status</span>
          <select className="input" value={status} onChange={(e) => setStatus(e.target.value)}>
            <option value="">All</option>
            <option value="ACTIVE">Active</option>
            <option value="DEACTIVATED">Deactivated</option>
          </select>
        </label>
      </div>

      {notice && <div className={`alert alert-${notice.kind}`} role="status">{notice.text}</div>}

      <div className="card table-wrap">
        {page === null ? <div className="empty">Loading…</div> : page.items.length === 0 ? (
          <div className="empty">{q || status ? `No ${label} match.` : `No ${label} yet. They appear here when they create an account.`}</div>
        ) : (
          <table className="table">
            <thead><tr><th>Name</th><th>Email or username</th><th>Signs in with</th><th>Status</th><th>Joined</th><th>Last sign-in</th>{canManage && <th><span className="sr-only">Actions</span></th>}</tr></thead>
            <tbody>
              {page.items.map((u) => (
                <tr key={u.id}>
                  <td>{name(u)}</td>
                  <td>{u.email ?? u.username ?? "—"}</td>
                  <td className="muted">{u.signIn.map((s) => (s === "google" ? "Google" : "Password")).join(", ") || "—"}</td>
                  <td>{u.status === "ACTIVE" ? <span className="badge badge-success">Active</span> : <span className="badge">Deactivated</span>}</td>
                  <td className="muted">{fmt(u.createdAt)}</td>
                  <td className="muted">{fmt(u.lastLoginAt)}</td>
                  {canManage && (
                    <td style={{ textAlign: "right" }}>
                      {u.status === "ACTIVE" ? (
                        <button className="btn btn-sm btn-danger" disabled={busyId === u.id} onClick={() => setConfirm(u)}>Deactivate</button>
                      ) : (
                        <button className="btn btn-sm" disabled={busyId === u.id} onClick={() => act(u, "reactivate")}>Reactivate</button>
                      )}
                    </td>
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {page && (
        <div className="row">
          <span className="muted small spacer">Showing {page.items.length} of {page.total}</span>
          {page.nextCursor && <button className="btn" disabled={loadingMore} onClick={more}>{loadingMore ? "Loading…" : "Load more"}</button>}
        </div>
      )}

      {confirm && (
        <div className="dialog-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-user-title">
          <div className="card dialog stack">
            <h2 id="confirm-user-title" style={{ fontSize: 18 }}>Deactivate {name(confirm)}?</h2>
            <p className="muted small">They are signed out everywhere straight away and can no longer sign in. Nothing is deleted. You can reactivate them later.</p>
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

"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface OverviewData {
  counts: { active: number; invited: number; deactivated: number };
  last7Days: { failedSignIns: number; lockoutsOrRefusals: number };
}

/** Real counts and sign-in alerts for the staff role this person manages. */
export function StaffOverview({ endpoint, label, manageHref, activityHref }: {
  endpoint: string; label: string; manageHref: string; activityHref: string;
}) {
  const [data, setData] = useState<OverviewData | null>(null);
  const [error, setError] = useState<string>();

  useEffect(() => {
    api<OverviewData>(`${endpoint}/overview`).then(setData).catch((e) => setError(e.message));
  }, [endpoint]);

  if (error) return <div className="alert alert-error">{error}</div>;
  const v = (n: number | undefined) => (data ? n : "–");
  const alerts = (data?.last7Days.failedSignIns ?? 0) + (data?.last7Days.lockoutsOrRefusals ?? 0);
  return (
    <>
      <div className="kpis">
        <div className="card stat"><div className="l">Active {label}s</div><div className="v">{v(data?.counts.active)}</div><div className="d">signed in at least once</div></div>
        <div className="card stat"><div className="l">Not signed in yet</div><div className="v">{v(data?.counts.invited)}</div><div className="d">added, waiting for first Google sign-in</div></div>
        <div className="card stat"><div className="l">Deactivated</div><div className="v">{v(data?.counts.deactivated)}</div><div className="d">kept for history, cannot sign in</div></div>
        <div className="card card-ink stat">
          <div className="l">Sign-in alerts · 7 days</div>
          <div className="v">{data ? alerts : "–"}</div>
          <div className="d">{v(data?.last7Days.failedSignIns)} failed · {v(data?.last7Days.lockoutsOrRefusals)} lockouts or refusals</div>
        </div>
      </div>
      <div className="row">
        <Link href={manageHref} className="btn btn-primary btn-lg">Manage {label}s</Link>
        <Link href={activityHref} className="btn btn-outline btn-lg">View activity log</Link>
      </div>
    </>
  );
}

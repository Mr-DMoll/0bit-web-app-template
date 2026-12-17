"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { api } from "@/lib/api";

interface OverviewData {
  counts: { active: number; invited: number; deactivated: number };
  last7Days: { failedSignIns: number; lockoutsOrRefusals: number };
}

/** Counts and sign-in alerts for the staff role this person manages. */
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
  const stats = [
    { l: `Active ${label}s`, v: v(data?.counts.active) },
    { l: "Not signed in yet", v: v(data?.counts.invited) },
    { l: "Deactivated", v: v(data?.counts.deactivated) },
    { l: "Failed sign-ins (7 days)", v: v(data?.last7Days.failedSignIns) },
    { l: "Lockouts and refusals (7 days)", v: v(data?.last7Days.lockoutsOrRefusals) },
  ];
  return (
    <>
      <div className="grid-3">
        {stats.map((s) => (
          <div key={s.l} className="card stat"><div className="v">{s.v}</div><div className="l">{s.l}</div></div>
        ))}
      </div>
      <div className="row">
        <Link href={manageHref} className="btn btn-primary">Manage {label}s</Link>
        <Link href={activityHref} className="btn">View activity log</Link>
      </div>
    </>
  );
}

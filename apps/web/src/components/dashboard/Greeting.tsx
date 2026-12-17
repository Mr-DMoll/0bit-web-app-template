"use client";

import { useEffect, useState } from "react";

/**
 * "THURSDAY, 17 DECEMBER" + "Good afternoon, Ama." in the reader's own time
 * zone (the server runs in UTC, so this is worked out in the browser).
 */
export function Greeting({ firstName, children, aside }: { firstName?: string | null; children?: React.ReactNode; aside?: React.ReactNode }) {
  const [now, setNow] = useState<Date | null>(null);
  useEffect(() => setNow(new Date()), []);
  const hour = now?.getHours() ?? 12;
  const part = hour < 12 ? "morning" : hour < 18 ? "afternoon" : "evening";
  const date = now?.toLocaleDateString("en-GB", { weekday: "long", day: "numeric", month: "long" }).replace(/^(\w+) /, "$1, ");
  return (
    <div className="page-head">
      <div>
        <div className="eyebrow" style={{ minHeight: 17 }}>{date ?? " "}</div>
        <h1 style={{ marginTop: 8 }}>Good {part}{firstName ? `, ${firstName}` : ""}.</h1>
        {children && <p>{children}</p>}
      </div>
      {aside}
    </div>
  );
}

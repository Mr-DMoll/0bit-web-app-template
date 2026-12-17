"use client";

import { useState } from "react";
import { signOutEverywhere } from "./SignOutButton";

/** Ends every session this user has. Asks once before doing it. */
export function SignOutEverywhere({ signInPath }: { signInPath: string }) {
  const [confirming, setConfirming] = useState(false);
  const [busy, setBusy] = useState(false);
  if (!confirming) {
    return <button type="button" className="btn btn-sm" onClick={() => setConfirming(true)}>Sign out of all devices</button>;
  }
  return (
    <div className="row" style={{ flexWrap: "wrap" }}>
      <span className="small">This signs you out here and on every other device.</span>
      <button type="button" className="btn btn-sm btn-danger" disabled={busy}
        onClick={() => { setBusy(true); void signOutEverywhere(signInPath); }}>
        {busy ? "Signing out…" : "Sign out everywhere"}
      </button>
      <button type="button" className="btn btn-sm btn-ghost" onClick={() => setConfirming(false)}>Cancel</button>
    </div>
  );
}

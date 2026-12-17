"use client";

import Link from "next/link";
import { useState } from "react";
import { PRICING } from "@/content/landing";

/** Pricing cards with the Monthly / Yearly switch. */
export function PricingPlans() {
  const [yearly, setYearly] = useState(true);
  const period = yearly ? "yearly" : "monthly";
  return (
    <>
      <div className="k-section-head" style={{ marginBottom: 40 }}>
        <h2 className="k-h2">{PRICING.title}</h2>
        <div className="seg seg-auto" role="radiogroup" aria-label="Billing period">
          <button type="button" role="radio" aria-checked={!yearly} aria-selected={!yearly} onClick={() => setYearly(false)}>Monthly</button>
          <button type="button" role="radio" aria-checked={yearly} aria-selected={yearly} onClick={() => setYearly(true)}>
            Yearly <span className="mono" style={{ fontSize: 11 }}>−20%</span>
          </button>
        </div>
      </div>
      <div className="k-plans">
        {PRICING.plans.map((p) => (
          <div key={p.id} className={`k-plan${p.featured ? " is-ink" : ""}`}>
            <div className="row" style={{ justifyContent: "space-between" }}>
              <span className="mono" style={{ fontSize: 12, letterSpacing: 1 }}>{p.name}</span>
              {p.badge && <span className="badge badge-accent" style={{ borderRadius: 999 }}>{p.badge}</span>}
            </div>
            <div>
              <span className="price">{p.price[period]}</span>
              {p.per && <span className="per" style={{ color: "var(--on-ink-3)" }}>{p.per}</span>}
            </div>
            <p>{p.note[period]}</p>
            <ul>{p.features.map((f) => <li key={f}>— {f}</li>)}</ul>
            <Link href="/login" className={`btn btn-lg ${p.featured ? "btn-primary" : "btn-outline"}`}>{p.cta}</Link>
          </div>
        ))}
      </div>
    </>
  );
}

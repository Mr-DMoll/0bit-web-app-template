"use client";

import Link from "next/link";
import { useState } from "react";
import {
  BY_CHANNEL, HEADLINE, IN_REVIEW, KPIS, RANGES, RECENT_RELEASES, SEGMENTS, VERSIONS, WIDGET,
  type Range, type Segment,
} from "@/content/dashboard-demo";
import { Greeting } from "./Greeting";

const TONE_BADGE = { ink: "badge-ink", danger: "badge-danger", "": "" } as const;
const avg = (a: readonly number[]) => Math.round(a.reduce((s, x) => s + x, 0) / a.length);

/**
 * The Kiln Admin overview: the template's demo dashboard. Every number comes
 * from src/content/dashboard-demo.ts (sample data). Replace this component
 * with your product's own overview once its API exists.
 */
export function AdminOverview({ firstName }: { firstName?: string | null }) {
  const [range, setRange] = useState<Range>("30 days");
  const [seg, setSeg] = useState<Segment>("All users");
  const k = KPIS[range];
  const vals = SEGMENTS[seg];
  const last = vals.length - 1;

  return (
    <>
      <Greeting
        firstName={firstName}
        aside={
          <div className="seg seg-auto" role="radiogroup" aria-label="Date range">
            {RANGES.map((r) => (
              <button key={r} type="button" role="radio" aria-checked={r === range} aria-selected={r === range} onClick={() => setRange(r)}>{r}</button>
            ))}
          </div>
        }
      >
        {HEADLINE.before}<Link href="/admin/content" className="link">{HEADLINE.link}</Link>{HEADLINE.after}
      </Greeting>

      <p className="demo-note">SAMPLE DATA · replace src/content/dashboard-demo.ts with your product&apos;s numbers</p>

      <div className="kpis">
        <div className="card stat"><div className="l">Readers</div><div className="v">{k.readers}</div><div className="d"><span className="up">▲ {k.readersDelta}</span> vs previous</div></div>
        <div className="card stat"><div className="l">Avg. reach</div><div className="v">{avg(vals)}%</div><div className="d"><span className="up">▲ {k.reachDelta}</span> vs previous</div></div>
        <div className="card stat"><div className="l">Releases shipped</div><div className="v">{k.shipped}</div><div className="d">about 1 per week</div></div>
        <div className="card card-ink stat"><div className="l">Median time to publish</div><div className="v">{k.publish}</div><div className="d">from merge to live notes</div></div>
      </div>

      <div className="panels">
        <section className="card card-pad wide">
          <div className="row" style={{ justifyContent: "space-between", alignItems: "flex-start" }}>
            <div>
              <h2 className="panel-title">Reach per release</h2>
              <p className="small" style={{ marginTop: 4, color: "var(--text-3)" }}>Share of active users who opened each release, last 12</p>
            </div>
            <div className="chips" role="group" aria-label="Segment">
              {(Object.keys(SEGMENTS) as Segment[]).map((s) => (
                <button key={s} type="button" className="chip" aria-pressed={s === seg} onClick={() => setSeg(s)}>{s}</button>
              ))}
            </div>
          </div>
          <div className="chart" role="img" aria-label={`Bar chart of reach per release for ${seg}`}>
            {[0, 25, 50, 75, 100].map((g) => (
              <div key={g} className="chart-grid" style={{ bottom: `${g}%` }}><span>{g}%</span></div>
            ))}
            <div className="chart-bars">
              {vals.map((v, i) => (
                <div key={i} className="chart-bar">
                  <b>{i >= last - 1 ? `${v}%` : ""}</b>
                  <i className={i === last ? "is-last" : i === last - 1 ? "is-prev" : ""} style={{ height: `${v}%` }} />
                </div>
              ))}
            </div>
          </div>
          <div className="chart-x" aria-hidden>{VERSIONS.map((v) => <span key={v}>{v}</span>)}</div>
        </section>

        <section className="card card-pad narrow stack" style={{ ["--gap" as string]: "14px" }}>
          <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline" }}>
            <h2 className="panel-title">In review</h2>
            <Link href="/admin/content" className="small">View all</Link>
          </div>
          {IN_REVIEW.map((r, i) => (
            <div key={r.title} className={`review-item${i === 0 ? " is-raised" : ""}`}>
              <div className="row" style={{ justifyContent: "space-between" }}>
                <span className="mono" style={{ fontSize: 11, color: "var(--text-3)" }}>{r.meta}</span>
                <span className={`badge ${TONE_BADGE[r.tone]}`}>{r.status}</span>
              </div>
              <div className="t" style={i === 0 ? { fontSize: 16 } : undefined}>{r.title}</div>
              {"progress" in r && <div className="progress" style={{ height: 4 }}><span style={{ width: `${r.progress}%` }} /></div>}
              {"people" in r && (
                <div className="row" style={{ justifyContent: "space-between" }}>
                  <span className="stacked-avatars">{r.people.map((p) => <span key={p} className="avatar">{p}</span>)}</span>
                  <Link href="/admin/content" className="btn btn-primary btn-sm">{r.action}</Link>
                </div>
              )}
            </div>
          ))}
        </section>
      </div>

      <div className="panels">
        <section className="card wide" style={{ overflow: "hidden" }}>
          <div className="row" style={{ justifyContent: "space-between", alignItems: "baseline", padding: "22px 24px 14px" }}>
            <h2 className="panel-title">Recent releases</h2>
            <Link href="/admin/content?tab=published" className="small">All 38 →</Link>
          </div>
          <div className="table-wrap">
            <table className="table" style={{ minWidth: 620 }}>
              <thead>
                <tr><th scope="col">Version</th><th scope="col">Release</th><th scope="col">Published</th><th scope="col">Channels</th><th scope="col" style={{ width: "24%" }}>Reach</th></tr>
              </thead>
              <tbody>
                {RECENT_RELEASES.map((r, i) => (
                  <tr key={r.version}>
                    <th scope="row" className="num" style={{ background: "none", color: "var(--text)", fontWeight: 500, letterSpacing: 0, textTransform: "none", fontSize: 13, borderBottom: i === RECENT_RELEASES.length - 1 ? 0 : undefined }}>{r.version}</th>
                    <td>{r.title}</td>
                    <td style={{ color: "var(--text-3)" }}>{r.date}</td>
                    <td className="mono" style={{ fontSize: 12, color: "var(--text-3)" }}>{r.channels}</td>
                    <td>
                      <div className="row" style={{ ["--gap" as string]: "10px", flexWrap: "nowrap" }}>
                        <div className="progress" style={{ flex: 1 }}><span className={i === 0 ? "is-accent" : ""} style={{ width: `${r.reach}%` }} /></div>
                        <span className="mono" style={{ fontSize: 12 }}>{r.reach}%</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="narrow stack" style={{ ["--gap" as string]: "14px" }}>
          <div className="card card-accent card-pad stack">
            <h2 className="panel-title" style={{ lineHeight: 1 }}>By channel</h2>
            <div className="channel-list">
              {BY_CHANNEL.map((c) => <div key={c.name}><span>{c.name}</span><span className="mono" style={{ fontWeight: 500 }}>{c.value}</span></div>)}
            </div>
          </div>
          <div className="card card-ink card-pad stack" style={{ ["--gap" as string]: "14px", flex: 1 }}>
            <div className="eyebrow" style={{ color: "var(--on-ink-3)" }}>Widget preview</div>
            <div className="widget-card">
              <div className="row" style={{ ["--gap" as string]: "8px", fontSize: 13, fontWeight: 600 }}><span className="dot" />{WIDGET.title}</div>
              <div className="small muted" style={{ lineHeight: 1.45 }}>{WIDGET.body}</div>
            </div>
            <Link href="/admin/settings" className="small" style={{ color: "var(--on-ink)", marginTop: "auto", alignSelf: "flex-start", borderBottom: "1px solid var(--text-2)", paddingBottom: 2 }}>Edit widget theme →</Link>
          </div>
        </section>
      </div>
    </>
  );
}

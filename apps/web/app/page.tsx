import Link from "next/link";
import { APP } from "@repo/types";
import { BrandMark } from "@/components/Brand";
import { ThemeToggle } from "@/components/ThemeToggle";
import { PricingPlans } from "@/components/landing/PricingPlans";
import { CHANGELOG, CTA, FEATURES, FOOTER, HERO, LOGOS_LABEL, MOCK, NAV_LINKS } from "@/content/landing";

// The Kiln landing page (the template's demo design). Copy lives in
// src/content/landing.ts; styles are the `k-` classes in app/globals.css.
// Every call to action goes to /login, where people sign in or sign up.

const TAG_BADGE = { NEW: "badge-ink", IMPROVED: "", FIXED: "badge-success" } as const;

export default function LandingPage() {
  return (
    <div id="top">
      <header className="k-nav-bar">
        <nav className="k-wrap k-nav" aria-label="Main">
          <Link href="/" className="brand" aria-label={`${APP.name} home`}>
            <BrandMark />
            <span className="brand-name">{APP.name}</span>
          </Link>
          <div className="k-nav-links">
            {NAV_LINKS.map((l) => <a key={l.label} href={l.href}>{l.label}</a>)}
          </div>
          <div className="k-nav-actions">
            <ThemeToggle />
            <Link href="/login" className="signin">Sign in</Link>
            <Link href="/login" className="btn btn-dark btn-lg">Start shipping</Link>
          </div>
        </nav>
      </header>

      <main>
        {/* Hero */}
        <section className="k-hero grain">
          <div className="k-wrap">
            <a href="#changelog" className="k-pill">
              <span className="dot k-live" />{HERO.pill} <span aria-hidden>→</span>
            </a>
            <div className="k-hero-row">
              <h1 className="k-display">{HERO.before}<em>{HERO.emphasis}</em>{HERO.after}</h1>
              <div className="k-hero-side">
                <p className="k-lede">{HERO.lede}</p>
                <div className="row" style={{ ["--gap" as string]: "10px" }}>
                  <Link href="/login" className="btn btn-primary btn-lg">{HERO.primary}</Link>
                  <a href="#product" className="btn btn-outline btn-lg">{HERO.secondary}</a>
                </div>
              </div>
            </div>

            {/* Product mock */}
            <div id="product" className="k-mock" aria-label="Product preview">
              <div className="k-mock-bar">
                <i /><i /><i />
                <span className="mono" style={{ marginLeft: 16, fontSize: 12, color: "var(--text-3)" }}>{MOCK.url}</span>
              </div>
              <div className="k-mock-body">
                <aside className="k-mock-side">
                  <div className="eyebrow" style={{ padding: "0 10px 8px" }}>Workspace</div>
                  {MOCK.side.map((s) => (
                    <div key={s.label} className={`item${s.on ? " is-on" : ""}`}>
                      {s.label}
                      {s.count && <span className="mono" style={{ fontSize: 12, opacity: s.on ? .7 : 1, color: s.accent ? "var(--accent-ink)" : undefined }}>{s.count}</span>}
                    </div>
                  ))}
                  <div className="eyebrow" style={{ padding: "20px 10px 8px" }}>Sources</div>
                  {MOCK.sources.map((s) => (
                    <div key={s} className="item" style={{ justifyContent: "flex-start" }}>
                      <span className="dot" style={{ width: 6, height: 6, background: "var(--success-dot)" }} />{s}
                    </div>
                  ))}
                </aside>
                <div className="k-mock-main">
                  <div className="row" style={{ justifyContent: "space-between" }}>
                    <span className="mono" style={{ fontSize: 12, color: "var(--text-3)" }}>{MOCK.draftLine}</span>
                    <span className="btn btn-primary btn-sm" aria-hidden>{MOCK.publish}</span>
                  </div>
                  <h2>{MOCK.title}</h2>
                  <p className="muted" style={{ marginBottom: 22, lineHeight: 1.5 }}>{MOCK.summary}</p>
                  <div style={{ borderTop: "1px solid var(--border-soft)" }}>
                    {MOCK.entries.map((e) => (
                      <div key={e.pr} className="k-entry">
                        <span className={`badge ${TAG_BADGE[e.tag]}`}>{e.tag}</span>
                        <span style={{ flex: 1, lineHeight: 1.45 }}>{e.text}</span>
                        <span className="mono small" style={{ color: "var(--text-3)" }}>{e.pr}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <aside className="k-mock-panel">
                  <div>
                    <div className="eyebrow">Last release · reach</div>
                    <div className="serif" style={{ fontSize: 48, lineHeight: 1, marginTop: 8 }}>{MOCK.reach.value}</div>
                    <div className="small muted" style={{ marginTop: 4 }}>{MOCK.reach.note}</div>
                    <div className="k-mini-bars" aria-hidden>
                      {MOCK.reach.bars.map((h, i) => (
                        <i key={i} className={i === MOCK.reach.bars.length - 1 ? "is-last" : ""} style={{ height: `${h}%` }} />
                      ))}
                    </div>
                  </div>
                  <div className="stack" style={{ ["--gap" as string]: "10px" }}>
                    <div className="eyebrow">Deliver to</div>
                    {MOCK.channels.map((c) => (
                      <div key={c.name} className="k-toggle-row">
                        <span>{c.name}</span><span className={`k-switch${c.on ? " is-on" : ""}`} aria-label={c.on ? "On" : "Off"} role="img" />
                      </div>
                    ))}
                  </div>
                </aside>
              </div>
            </div>
          </div>
        </section>

        {/* Logos */}
        <section className="k-ink k-logos" aria-label="Customers">
          <div className="k-wrap">
            <span className="mono" style={{ fontSize: 12, letterSpacing: 1, color: "var(--on-ink-3)" }}>{LOGOS_LABEL}</span>
            <span className="serif" style={{ fontSize: 28, fontStyle: "italic" }}>Northwind</span>
            <span style={{ fontSize: 20, fontWeight: 600, letterSpacing: 3 }}>HALCYON</span>
            <span className="mono" style={{ fontSize: 18 }}>parcel&amp;co</span>
            <span className="serif" style={{ fontSize: 26 }}>Oxbow</span>
            <span style={{ fontSize: 20, fontWeight: 500, letterSpacing: -0.5 }}>brightline<span style={{ color: "var(--accent)" }}>.</span></span>
            <span style={{ fontSize: 18, fontWeight: 600 }}>MERIDIAN&nbsp;LABS</span>
          </div>
        </section>

        {/* Features */}
        <section className="k-section">
          <div className="k-wrap">
            <div className="k-section-head">
              <h2 className="k-h2">{FEATURES.before}<em>{FEATURES.em1}</em>{FEATURES.middle}<em>{FEATURES.em2}</em>{FEATURES.after}</h2>
              <p>{FEATURES.side}</p>
            </div>
            <div className="k-bento">
              <div className="k-card is-wide">
                <div style={{ flex: "1 1 260px" }} className="stack">
                  <div className="k-num">{FEATURES.draft.num}</div>
                  <h3 style={{ fontSize: 36 }}>{FEATURES.draft.title}</h3>
                  <p>{FEATURES.draft.body}</p>
                </div>
                <div className="stack" style={{ flex: "1 1 320px", ["--gap" as string]: "8px" }}>
                  {FEATURES.draft.prs.map((p) => <div key={p} className="k-pr">{p}</div>)}
                  <div className="mono" style={{ textAlign: "center", color: "var(--accent-ink)" }} aria-hidden>↓</div>
                  <div className="k-pr is-out">{FEATURES.draft.out}</div>
                </div>
              </div>
              <div className="k-card is-accent">
                <div className="k-num">{FEATURES.deliver.num}</div>
                <div className="k-big">{FEATURES.deliver.big}</div>
                <p>{FEATURES.deliver.body}</p>
              </div>
              <div className="k-card is-ink">
                <div className="k-num">{FEATURES.measure.num}</div>
                <h3>{FEATURES.measure.title}</h3>
                <div className="stack" style={{ marginTop: "auto", ["--gap" as string]: "10px", fontSize: 13 }}>
                  {FEATURES.measure.segments.map((s) => (
                    <div key={s.name} className="stack" style={{ ["--gap" as string]: "5px" }}>
                      <div className="row" style={{ justifyContent: "space-between" }}><span>{s.name}</span><span className="mono">{s.v}%</span></div>
                      <div className="k-seg-bar"><span style={{ width: `${s.v}%` }} /></div>
                    </div>
                  ))}
                </div>
              </div>
              <div className="k-card">
                <div className="k-num">{FEATURES.brand.num}</div>
                <h3>{FEATURES.brand.title}</h3>
                <div className="widget-card" style={{ marginTop: "auto", background: "var(--surface-3)", border: "1px solid var(--border)", boxShadow: "0 12px 30px -18px rgba(23,19,15,.4)" }}>
                  <div className="row" style={{ ["--gap" as string]: "8px", fontSize: 13, fontWeight: 600 }}><span className="dot" />{FEATURES.brand.widgetTitle}</div>
                  <div className="small muted">{FEATURES.brand.widgetBody}</div>
                </div>
              </div>
              <div className="k-card">
                <div className="k-num">{FEATURES.connect.num}</div>
                <h3>{FEATURES.connect.title}</h3>
                <div className="k-tags">{FEATURES.connect.tools.map((t) => <span key={t}>{t}</span>)}</div>
              </div>
            </div>
          </div>
        </section>

        {/* Changelog */}
        <section id="changelog" className="k-changelog">
          <div className="k-wrap">
            <div style={{ flex: "1 1 320px" }}>
              <div className="mono" style={{ fontSize: 12, color: "var(--accent-ink)" }}>{CHANGELOG.eyebrow}</div>
              <h2 className="k-h2" style={{ margin: "12px 0 16px", fontSize: "clamp(44px,5vw,64px)" }}>{CHANGELOG.title}</h2>
              <p className="muted" style={{ fontSize: 17, lineHeight: 1.55, maxWidth: 380, marginBottom: 24 }}>{CHANGELOG.body}</p>
              <a href="#changelog" style={{ fontWeight: 500, borderBottom: "1.5px solid var(--text)", paddingBottom: 3 }}>{CHANGELOG.more}</a>
            </div>
            <ol className="k-timeline">
              {CHANGELOG.releases.map((r) => (
                <li key={r.version}>
                  <div className="mono small" style={{ color: "var(--text-3)" }}>{r.date} · {r.version}</div>
                  <h3>{r.title}</h3>
                  <p>{r.body}</p>
                </li>
              ))}
            </ol>
          </div>
        </section>

        {/* Pricing */}
        <section id="pricing" className="k-pricing">
          <div className="k-wrap"><PricingPlans /></div>
        </section>

        {/* Call to action */}
        <section className="k-ink k-cta">
          <div className="k-wrap stack" style={{ ["--gap" as string]: "32px", alignItems: "flex-start" }}>
            <h2>{CTA.before}<em>{CTA.emphasis}</em></h2>
            <div className="row">
              <Link href="/login" className="btn btn-primary btn-lg">{CTA.primary}</Link>
              <a href="#product" className="btn btn-lg ghost" style={{ background: "transparent" }}>{CTA.secondary}</a>
            </div>
          </div>
          <svg className="k-cta-mark" width="520" height="520" viewBox="0 0 28 28" aria-hidden>
            <path d="M4 26V13a10 10 0 0 1 20 0v13" fill="none" stroke="var(--on-ink)" strokeWidth="1.2" />
          </svg>
        </section>
      </main>

      <footer className="k-ink k-footer">
        <div className="k-wrap">
          <div className="stack" style={{ ["--gap" as string]: "10px", maxWidth: 280 }}>
            <span className="serif" style={{ fontSize: 28, color: "var(--on-ink)" }}>{APP.name}</span>
            <span>{FOOTER.tagline}</span>
            <span className="mono" style={{ fontSize: 12 }}>© {new Date().getFullYear()} {FOOTER.owner}</span>
          </div>
          <div className="k-footer-cols">
            {FOOTER.columns.map((c) => (
              <div key={c.title}>
                <span className="eyebrow">{c.title}</span>
                {c.links.map((l) => <a key={l.label} href={l.href}>{l.label}</a>)}
              </div>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}

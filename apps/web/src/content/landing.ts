/**
 * Landing page copy for Kiln, the template's fictional demo product.
 * A new project replaces this file (and the matching sections in
 * app/page.tsx if its story needs a different shape). No logic lives here.
 */

export const NAV_LINKS = [
  { label: "Product", href: "#product" },
  { label: "Changelog", href: "#changelog" },
  { label: "Pricing", href: "#pricing" },
  { label: "Docs", href: "/api/v1/docs" },
];

export const HERO = {
  pill: "v4.2 — Kiln Pulse is live",
  before: "Release notes people ",
  emphasis: "actually",
  after: " read.",
  lede: "Kiln turns merged pull requests into clear, on-brand changelogs — then delivers them in-app, by email and in Slack. Your users finally notice what you shipped.",
  primary: "Start free — no card",
  secondary: "Watch 2‑min tour",
};

export const MOCK = {
  url: "app.kiln.so / northwind / releases / v2.14",
  draftLine: "DRAFT · generated from 14 merged PRs · 2 min ago",
  publish: "Publish v2.14",
  title: "Exports, but 6× faster",
  summary: "CSV and PDF exports now run in the background, so you can keep working while big reports build.",
  side: [
    { label: "Releases", count: "38", on: true },
    { label: "Drafts", count: "3", accent: true },
    { label: "Audiences" },
    { label: "Channels" },
    { label: "Widget theme" },
  ],
  sources: ["northwind/web", "northwind/api"],
  entries: [
    { tag: "NEW", text: "Exports run in the background with a ready notification", pr: "#2291" },
    { tag: "NEW", text: "Schedule recurring PDF reports to any channel", pr: "#2287" },
    { tag: "IMPROVED", text: "Large tables load 3× faster on first paint", pr: "#2279" },
    { tag: "FIXED", text: "Scheduled reports respect your workspace time zone", pr: "#2294" },
  ] as { tag: "NEW" | "IMPROVED" | "FIXED"; text: string; pr: string }[],
  reach: { value: "71%", note: "of active users saw v2.13", bars: [38, 52, 44, 61, 58, 66, 49, 72, 63, 70, 68, 71] },
  channels: [
    { name: "In‑app widget", on: true },
    { name: "Email digest", on: true },
    { name: "Slack #product", on: false },
  ],
};

export const LOGOS_LABEL = "TEAMS THAT SHIP WEEKLY";

export const FEATURES = {
  before: "From ",
  em1: "merged",
  middle: " to ",
  em2: "noticed",
  after: " in one afternoon.",
  side: "No more copy‑pasting commit messages into a Notion page nobody opens.",
  draft: {
    num: "01 — DRAFT",
    title: "Your PRs, rewritten for humans.",
    body: "Kiln reads titles, labels and diffs, groups them by impact, and drafts plain‑language notes in your team's voice.",
    prs: ["#2291 feat(export): move csv job to worker queue", "#2294 fix: tz offset on scheduled reports"],
    out: "Big exports now build in the background — keep working, we'll ping you when it's ready.",
  },
  deliver: { num: "02 — DELIVER", big: "1→4", body: "Write once. Publish to an in‑app widget, email digest, Slack and a public changelog page." },
  measure: {
    num: "03 — MEASURE",
    title: "See who read what — per segment.",
    segments: [{ name: "Admins", v: 84 }, { name: "Power users", v: 77 }, { name: "New this month", v: 52 }],
  },
  brand: { num: "04 — BRAND", title: "Looks like your app, not ours.", widgetTitle: "What's new", widgetBody: "Exports, but 6× faster. Tap to read →" },
  connect: { num: "05 — CONNECT", title: "Plugs into the tools you already use.", tools: ["GitHub", "GitLab", "Linear", "Slack", "Segment", "Webhooks"] },
};

export const CHANGELOG = {
  eyebrow: "WE USE KILN ON KILN",
  title: "Our own changelog, live.",
  body: "The best demo is the real thing. Every entry below was drafted by Kiln from our own pull requests.",
  more: "See all 212 releases →",
  releases: [
    { date: "Dec 12, 2026", version: "v4.2", title: "Kiln Pulse: reach analytics by segment", body: "See which audiences opened each release, and nudge the ones who missed it with a follow-up digest." },
    { date: "Nov 28, 2026", version: "v4.1", title: "Drafts from Linear cycles", body: "Close a cycle in Linear and Kiln drafts the notes, grouped by project, before your standup ends." },
    { date: "Nov 07, 2026", version: "v4.0", title: "A widget that matches your app", body: "Fonts, radius, colors and position — the in-app widget now takes its theme straight from your CSS variables." },
  ],
};

export const PRICING = {
  title: "Simple, per‑workspace pricing.",
  plans: [
    { id: "spark", name: "SPARK", price: { monthly: "$0", yearly: "$0" }, note: { monthly: "For side projects and first launches.", yearly: "For side projects and first launches." },
      features: ["1 source repo", "Public changelog page", "500 monthly readers"], cta: "Start free" },
    { id: "studio", name: "STUDIO", badge: "MOST TEAMS", featured: true, price: { monthly: "$29", yearly: "$24" }, per: " / month",
      note: { monthly: "Billed monthly. For product teams shipping every week.", yearly: "Billed $288 yearly. For product teams shipping every week." },
      features: ["Unlimited repos & drafts", "In‑app widget, email & Slack", "Reach analytics by segment", "Custom domain & theme"], cta: "Start 14‑day trial" },
    { id: "foundry", name: "FOUNDRY", price: { monthly: "Let's talk", yearly: "Let's talk" },
      note: { monthly: "For companies with many products and strict review.", yearly: "For companies with many products and strict review." },
      features: ["SSO & audit log", "Approval workflows", "Multi‑product workspaces"], cta: "Contact sales" },
  ],
};

export const CTA = { before: "Your next release deserves a ", emphasis: "better sentence.", primary: "Start shipping — free", secondary: "Book a demo" };

export const FOOTER = {
  tagline: "Release notes, fired and ready.",
  owner: "Kiln Labs",
  columns: [
    { title: "PRODUCT", links: [{ label: "Editor", href: "#product" }, { label: "Widget", href: "#product" }, { label: "Pricing", href: "#pricing" }] },
    { title: "COMPANY", links: [{ label: "About", href: "#top" }, { label: "Changelog", href: "#changelog" }, { label: "Sign in", href: "/login" }] },
    { title: "RESOURCES", links: [{ label: "API docs", href: "/api/v1/docs" }, { label: "OpenAPI spec", href: "/api/v1/openapi.json" }, { label: "Status", href: "/api/v1/health" }] },
  ],
};

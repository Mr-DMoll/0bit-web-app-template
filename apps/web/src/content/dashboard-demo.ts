/**
 * Sample data for the Admin overview of Kiln, the template's demo product.
 * Nothing here comes from the database. A real project replaces this file
 * (and AdminOverview) with numbers from its own API.
 */

export const RANGES = ["7 days", "30 days", "90 days"] as const;
export type Range = (typeof RANGES)[number];

export const KPIS: Record<Range, { readers: string; readersDelta: string; shipped: string; publish: string; reachDelta: string }> = {
  "7 days":  { readers: "4,960",  readersDelta: "9%",  shipped: "2",  publish: "1.6 d", reachDelta: "4.1 pts" },
  "30 days": { readers: "18,420", readersDelta: "12%", shipped: "5",  publish: "1.9 d", reachDelta: "3.2 pts" },
  "90 days": { readers: "51,300", readersDelta: "27%", shipped: "13", publish: "2.3 d", reachDelta: "6.8 pts" },
};

export const SEGMENTS = {
  "All users":   [52, 58, 49, 61, 55, 64, 66, 49, 70, 63, 71, 68],
  "Admins":      [70, 74, 68, 77, 72, 80, 83, 69, 86, 79, 84, 82],
  "Power users": [61, 66, 57, 70, 64, 71, 75, 58, 77, 72, 77, 74],
  "New":         [31, 38, 29, 42, 36, 44, 47, 30, 50, 45, 52, 49],
} as const;
export type Segment = keyof typeof SEGMENTS;

export const VERSIONS = ["v2.03", "v2.04", "v2.05", "v2.06", "v2.07", "v2.08", "v2.09", "v2.10", "v2.11", "v2.12", "v2.13", "v2.14"];

export const HEADLINE = { before: "v2.14 is ready for review — ", link: "14 merged PRs drafted", after: " while you were away." };

export const IN_REVIEW = [
  { meta: "v2.14 · 14 PRs", status: "READY", tone: "ink", title: "Exports, but 6× faster", people: ["AM", "JK"], action: "Review & publish" },
  { meta: "v2.15 · 6 PRs", status: "DRAFTING", tone: "", title: "Saved filters for every table", progress: 45 },
  { meta: "hotfix · 1 PR", status: "NEEDS COPY", tone: "danger", title: "Login loop on Safari 17" },
] as const;

export const RECENT_RELEASES = [
  { version: "v2.13", title: "Scheduled PDF reports",          date: "Dec 10", channels: "App · Mail · Slack", reach: 71 },
  { version: "v2.12", title: "Bulk edit for invoices",         date: "Dec 03", channels: "App · Mail",         reach: 63 },
  { version: "v2.11", title: "Dark mode, finally",             date: "Nov 26", channels: "App · Mail · Slack", reach: 70 },
  { version: "v2.10", title: "Faster search across workspaces", date: "Nov 19", channels: "App",               reach: 49 },
  { version: "v2.09", title: "Two-factor sign-in for admins",  date: "Nov 12", channels: "App · Mail",         reach: 66 },
];

export const BY_CHANNEL = [
  { name: "In‑app widget", value: "74% seen" },
  { name: "Email digest", value: "41% opened" },
  { name: "Slack #product", value: "1.2k clicks" },
];

export const WIDGET = { title: "What's new at Northwind", body: "Scheduled PDF reports are here — set it once, get it every Monday." };

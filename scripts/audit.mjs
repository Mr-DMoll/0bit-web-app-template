// Fails when a production dependency has a high or critical advisory that is
// not in scripts/audit-allowlist.json. Allowlisted entries past their review
// date fail too, so accepted risks get looked at again.
import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";

const allow = JSON.parse(readFileSync(new URL("./audit-allowlist.json", import.meta.url), "utf8")).advisories;

let raw;
try {
  raw = execSync("pnpm audit --prod --json", { encoding: "utf8", maxBuffer: 64 * 1024 * 1024, stdio: ["ignore", "pipe", "ignore"] });
} catch (err) {
  raw = err.stdout; // pnpm exits non-zero when it finds anything
}
const report = JSON.parse(raw);

const today = new Date().toISOString().slice(0, 10);
const problems = [];
for (const adv of Object.values(report.advisories ?? {})) {
  if (!["high", "critical"].includes(adv.severity)) continue;
  const entry = allow[adv.github_advisory_id];
  if (!entry) problems.push(`${adv.severity.toUpperCase()} ${adv.module_name}: ${adv.title} (${adv.url})`);
  else if (entry.review < today) problems.push(`REVIEW DUE ${adv.module_name} ${adv.github_advisory_id}: allowlisted until ${entry.review}`);
}

if (problems.length) {
  console.error("Production dependency audit failed:\n  " + problems.join("\n  "));
  process.exit(1);
}
console.log("Production dependency audit passed (no unaccepted high/critical advisories).");

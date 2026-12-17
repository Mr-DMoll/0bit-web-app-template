/**
 * House rule: HTTP status codes are written by name (`HttpStatus.NOT_FOUND`
 * from @repo/types), never as bare numbers. This test fails if a bare status
 * number appears where a status is set, thrown or compared.
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { describe, expect, it } from "vitest";

const ROOT = join(__dirname, "..", "..", "..");
const SCAN = ["apps/api/src", "apps/api/test", "apps/web/src", "apps/web/app", "apps/web/proxy.ts"];

const PATTERNS: RegExp[] = [
  /\.status\(\s*\d{3}\s*\)/,              // res.status(404)
  /sendStatus\(\s*\d{3}\s*\)/,            // res.sendStatus(204)
  /new AppError\([^)]*,\s*\d{3}\s*[,)]/,  // new AppError("…", 409, …)
  /status(Code)?\s*[!=]==?\s*\d{3}\b/,    // res.status === 204
  /\.toBe\(\s*\d{3}\s*\)/,                // expect(res.status).toBe(401)
  /redirect\(\s*\d{3}\s*,/,               // res.redirect(302, …)
];

function files(path: string): string[] {
  const full = join(ROOT, path);
  if (statSync(full).isFile()) return [full];
  return readdirSync(full).flatMap((name) => {
    if (name === "node_modules" || name === "dist" || name === ".next") return [];
    return files(join(path, name));
  });
}

describe("HTTP status codes are named", () => {
  it("has no bare status numbers in API, web or tests", () => {
    const offenders: string[] = [];
    for (const file of SCAN.flatMap(files).filter((f) => /\.(ts|tsx)$/.test(f) && f !== __filename)) {
      readFileSync(file, "utf8").split("\n").forEach((line, i) => {
        if (line.trim().startsWith("//") || line.trim().startsWith("*")) return;
        if (PATTERNS.some((p) => p.test(line))) offenders.push(`${relative(ROOT, file)}:${i + 1}: ${line.trim()}`);
      });
    }
    expect(offenders, "Use HttpStatus.* from @repo/types instead of a number").toEqual([]);
  });
});

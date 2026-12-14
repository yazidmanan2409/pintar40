#!/usr/bin/env node
/**
 * W1 non-site hunk check (Sharon's condition 2): every changed hunk under src/ that lies outside the converted site lines.
 *   node scripts/w1/hunks.mjs <base-ref> <head-ref> <sites.json of the BASE tree>
 * A hunk is excused when (a) every added and removed line in it is an import line, or (b) its old-side range overlaps the
 * line span of a site (or other use) of the base tree. Everything else is listed; the expected count is zero, and each one
 * listed is reviewed by name. Files the unit adds or removes are listed whole.
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";

const [base, head, sitesFile] = process.argv.slice(2);
if (!base || !head || !sitesFile) {
  console.error("usage: hunks.mjs <base-ref> <head-ref> <sites.json>");
  process.exit(2);
}
const d = JSON.parse(fs.readFileSync(sitesFile, "utf8"));
const spans = new Map();
const add = (f, a, b) => (spans.get(f) ?? spans.set(f, []).get(f)).push([a, b]);
for (const s of d.sites) add(s.file, Math.min(...s.lines) - 4, Math.max(...s.lines) + 1); // the sentence expression sits just above its first fill
for (const u of d.other) add(u.file, u.line - 3, u.line + 3);
const diff = execFileSync("git", ["diff", "-U0", "--no-color", `${base}..${head}`, "--", "src"], { encoding: "utf8", maxBuffer: 1 << 28 });
const out = [];
let file = null, hunk = null;
const flush = () => {
  if (!hunk) return;
  const body = hunk.lines.filter((l) => /^[+-]/.test(l) && !/^(\+\+\+|---)/.test(l));
  const importOnly = body.length > 0 && body.every((l) => /^[+-]\s*(import\b|\}\s*from\b|export\s+\{[^}]*\}\s*from\b|[A-Za-z_$][\w$]*,?\s*$|type\s)/.test(l) || /^[+-]\s*$/.test(l));
  const [a, n] = hunk.old;
  const lo = a, hi = a + Math.max(n, 1) - 1;
  const inSite = (spans.get(file) ?? []).some(([x, y]) => lo <= y && hi >= x);
  if (!importOnly && !inSite) out.push({ file, old: `${a},${n}`, new: hunk.new.join(","), first: body.slice(0, 3).join(" ⏎ ").slice(0, 160) });
  hunk = null;
};
for (const line of diff.split("\n")) {
  if (line.startsWith("diff --git")) {
    flush();
    file = line.split(" b/")[1];
  } else if (line.startsWith("@@")) {
    flush();
    const m = line.match(/^@@ -(\d+)(?:,(\d+))? \+(\d+)(?:,(\d+))? @@/);
    hunk = { old: [+m[1], m[2] === undefined ? 1 : +m[2]], new: [m[3], m[4] ?? 1], lines: [] };
  } else if (hunk) hunk.lines.push(line);
}
flush();
console.log(JSON.stringify({ base, head, hunksOutsideSites: out.length, hunks: out }, null, 1));
process.exit(out.length ? 1 : 0);

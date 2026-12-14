#!/usr/bin/env node
/**
 * W1 L1, same call, structurally: the extractor run again on the converted tree must give, per file, the same set of
 * (sentence expression, placeholder -> value expression) as step 0 gave on the base tree, whether a site is still a
 * `.replace` chain or is now an `isi(sentence, { ... })` call. A site dropped, added, re-keyed or given another value is a
 * difference; each difference must be in the approved list, with its reason, or the check fails (exit 1).
 *
 *   node scripts/w1/l1.mjs <base sites.json> <now sites.json> [approved.json]
 */
import fs from "node:fs";

const [baseF, nowF, apprF] = process.argv.slice(2);
const base = JSON.parse(fs.readFileSync(baseF, "utf8"));
const now = JSON.parse(fs.readFileSync(nowF, "utf8"));
const approved = apprF && fs.existsSync(apprF) ? JSON.parse(fs.readFileSync(apprF, "utf8")) : [];
const by = (list, f) => list.reduce((m, x) => ((m[x.file] ??= []).push(f(x)), m), {});
const oldBy = by([...base.sites, ...(base.isiCalls ?? [])], (s) => s.sig);
const newBy = by([...now.sites, ...(now.isiCalls ?? [])], (s) => s.sig);
const diffs = [];
for (const file of new Set([...Object.keys(oldBy), ...Object.keys(newBy)])) {
  const o = [...(oldBy[file] ?? [])], n = [...(newBy[file] ?? [])];
  for (const s of [...o]) { const i = n.indexOf(s); if (i >= 0) { n.splice(i, 1); o.splice(o.indexOf(s), 1); } }
  if (o.length || n.length) diffs.push({ file, removed: o, added: n });
}
const ok = (d) => approved.some((a) => a.file === d.file && JSON.stringify(a.removed) === JSON.stringify(d.removed) && JSON.stringify(a.added) === JSON.stringify(d.added));
const bad = diffs.filter((d) => !ok(d));
console.log(JSON.stringify({ baseSites: base.sites.length, nowChains: now.sites.length, nowIsiCalls: (now.isiCalls ?? []).length, filesWithDifferences: diffs.length, unapproved: bad.length, differences: bad }, null, 1));
process.exit(bad.length ? 1 : 0);

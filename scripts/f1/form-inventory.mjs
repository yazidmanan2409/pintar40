// F1 step 0: every file of src/ that holds a <form>, and how it validates today. Read-only; prints markdown.
// usage: node scripts/f1/form-inventory.mjs <root>
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, relative } from "node:path";
const root = process.argv[2] || ".";
const files = [];
(function walk(d) { for (const n of readdirSync(d)) { const p = join(d, n); const s = statSync(p); if (s.isDirectory()) walk(p); else if (/\.tsx$/.test(n)) files.push(p); } })(join(root, "src"));
// the sign-in and recovery forms Sharon keeps separate (ARFGH-CONSOLIDATION-VIEW §1: L-76, L-78)
const KECUALI = /(\/masuk\/|\/aktifkan\/|\/aktivasi\/|LayarMasuk|LupaPassword|MintaKode|Pemulihan|pulih|kartu)/i;
const rows = [];
for (const f of files) {
  const s = readFileSync(f, "utf8");
  const forms = (s.match(/<form\b/g) || []).length;
  if (!forms) continue;
  const rel = relative(root, f).split("\\").join("/");
  const nat = [];
  for (const [k, re] of [["required", /\brequired\b/g], ["minLength", /\bminLength=/g], ["maxLength", /\bmaxLength=/g], ["pattern", /\bpattern=/g], ["email", /type="email"/g], ["min", /\bmin=/g], ["max", /\bmax=/g], ["type=number", /type="number"/g]]) { const n = (s.match(re) || []).length; if (n) nat.push(`${k}×${n}`); }
  rows.push({ rel, forms, nat: nat.join(" "), noValidate: (s.match(/noValidate/g) || []).length, baris: /BarisHasil/.test(s), alert: /role="alert"/.test(s), kecuali: KECUALI.test(rel) });
}
rows.sort((a, b) => a.rel.localeCompare(b.rel));
const kelas = (r) => r.kecuali ? "SEPARATE (sign-in/recovery/card)" : r.nat && !r.noValidate && !r.baris && !r.alert ? "BROWSER-ONLY" : r.nat && (r.baris || r.alert) ? "MIXED (native attrs + a PINTAR line)" : r.nat ? "NATIVE + noValidate" : "no native validation";
console.log("| file | <form> | native attributes | noValidate | BarisHasil | role=alert | class |\n|---|---|---|---|---|---|---|");
for (const r of rows) console.log(`| ${r.rel} | ${r.forms} | ${r.nat || "—"} | ${r.noValidate} | ${r.baris ? "yes" : "—"} | ${r.alert ? "yes" : "—"} | ${kelas(r)} |`);
const tally = {}; for (const r of rows) tally[kelas(r)] = (tally[kelas(r)] || 0) + 1;
console.log("\n" + Object.entries(tally).map(([k, v]) => `- ${k}: ${v}`).join("\n") + `\n- files with a <form>: ${rows.length}`);

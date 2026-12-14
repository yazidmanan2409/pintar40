// H1 step 0 (records only): every place src/ draws a pin-pill, with its tone and whether the element itself carries text.
// Run from the repository root: node scripts/h1/pill-sites.mjs   (prints a table and a summary; reads, writes nothing)
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
const sites = [];
(function walk(d) {
  for (const n of readdirSync(d)) {
    const p = join(d, n);
    if (statSync(p).isDirectory()) walk(p);
    else if (/\.tsx$/.test(n)) {
      readFileSync(p, "utf8").split("\n").forEach((l, i) => {
        if (!l.includes("pin-pill")) return;
        const tones = [...new Set([...l.matchAll(/pin-(ok|info|neutral|attention|blocked)\b/g)].map((m) => m[1]))];
        const elemen = /<(span|strong|dd)\b[^>]*pin-pill/.test(l);
        const teks = elemen ? /pin-pill[^>]*>\s*(<Ikon[^>]*\/>)?\s*\{[^}]*\}|pin-pill[^>]*>\s*\{[^}]*\}/.test(l) : null;
        sites.push({ berkas: p, baris: i + 1, tones: tones.join("/") || (elemen ? "(none)" : "(map)"), bentuk: elemen ? "element" : "class map/constant", teks });
      });
    }
  }
})("src");
for (const s of sites) console.log(`${s.berkas}:${s.baris}\t${s.bentuk}\t${s.tones}\ttext-on-line=${s.teks}`);
const el = sites.filter((s) => s.bentuk === "element");
console.log(`\nsites: ${sites.length}; elements: ${el.length}; class maps/constants: ${sites.length - el.length}`);
console.log(`elements whose text is not on the same line (read by hand): ${el.filter((s) => !s.teks).length}`);

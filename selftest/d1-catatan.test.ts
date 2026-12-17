/**
 * AR-79 · D1 · THE DESIGN-REVIEW ANNOTATIONS STAY OUT OF PRODUCTION (the owner's condition 2, spec §7a, with Daisy's precision of 17 Dec).
 *
 * The «CATATAN» notes and the «BARU» marks exist only in review drawings. The scan is case-sensitive and keyed to the MARKERS, never the bare word:
 *   - the review class names, as whole class tokens: catatan, nomor, catatan-kolom, catatan-peninjau, catatan-baris (the product's own «pin-catatan»,
 *     «pin-tur-catatan» and the route «catatan-masuk» are not them);
 *   - the rendered badge strings: an element whose whole text is CATATAN or BARU, and the tag «Baru» (class «tag» with the text Baru);
 *   - a review attribute (data-design-review, data-review, data-annot…);
 *   - an import from docs/design.
 * A dictionary key name such as hasil.delta.BARU_PEMETAAN and ordinary copy («Baru 1 dari 1 murid…», «Catatan peninjau») never fire it.
 * NOT YET KEYED (the exact strings are not in hand): «Dijawab …» review notes, review-page mock names and reader-pair labels: each is one row of PENANDA and one plant when Pete names its string.
 *
 *   D1-A01  the source under src (one plant for each marker, and the green controls)
 *   D1-A02  the built output (.next/static and .next/server/app), the same scan (requires the build)
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";
import { Checks, compiledBundle, type SelfTest } from "./lib";

const KELAS_ULASAN = new Set(["catatan", "nomor", "catatan-kolom", "catatan-peninjau", "catatan-baris"]);

/** the review markers found in a text, each named */
export function periksaCatatan(teks: string, berkas = "(text)"): string[] {
  const salah: string[] = [];
  for (const m of teks.matchAll(/\bclass(?:Name)?\s*[=:]\s*\{?\s*["'`]([^"'`]*)["'`]/g)) {
    for (const t of m[1]!.split(/\s+/)) if (KELAS_ULASAN.has(t)) salah.push(`${berkas}: the review class «${t}»`);
  }
  if (/>\s*(?:CATATAN|BARU)\s*</.test(teks)) salah.push(`${berkas}: a rendered review badge string (CATATAN or BARU as the whole text of an element)`);
  if (/\bclass(?:Name)?\s*[=:]\s*\{?\s*["']tag["'][^>]*>\s*Baru\s*</.test(teks) || /className:\s*"tag"[^}]*children:\s*"Baru"/.test(teks)) salah.push(`${berkas}: the tag «Baru» (class tag with the text Baru)`);
  if (/\bdata-(?:design-review|review|annot[a-z-]*)\b/.test(teks)) salah.push(`${berkas}: a review attribute (data-design-review, data-review or data-annot…)`);
  if (/(?:from\s+|require\(\s*|import\(\s*)["'][^"']*docs\/design/.test(teks)) salah.push(`${berkas}: an import from docs/design`);
  return salah;
}

function berkasTeks(akar: string, ekstensi: RegExp, hasil: Record<string, string> = {}): Record<string, string> {
  let nama: string[] = [];
  try { nama = readdirSync(akar); } catch { return hasil; }
  for (const n of nama) {
    const p = join(akar, n);
    const st = statSync(p);
    if (st.isDirectory()) berkasTeks(p, ekstensi, hasil);
    else if (ekstensi.test(n) && st.size < 20 << 20) hasil[p] = readFileSync(p, "utf8");
  }
  return hasil;
}

const MERAH: Array<[string, string]> = [
  ["the class «catatan»", `<div className="catatan">x</div>`], ["the class «nomor» among others", `<span className={"a nomor b"}>1</span>`],
  ["the class «catatan-kolom»", `<aside class="catatan-kolom">x</aside>`], ["the class «catatan-peninjau»", `<p className='catatan-peninjau'>x</p>`], ["the class «catatan-baris»", `<li className="catatan-baris">x</li>`],
  ["the tag «Baru» in markup", `<span className="tag">Baru</span>`], ["the tag «Baru» in built JavaScript", `(0,a.jsx)("span",{className:"tag",children:"Baru"})`],
  ["the rendered badge CATATAN", `<b>CATATAN</b>`], ["the rendered badge BARU", `<span class="x">BARU</span>`],
  ["a review attribute", `<section data-design-review="x">a</section>`], ["an import from docs/design", `import konsep from "../../docs/design/ux-elevate/blok/konsep";`],
];
const HIJAU: Array<[string, string]> = [
  ["a dictionary key name BARU_PEMETAAN", `const k = "hasil.delta.BARU_PEMETAAN"; const j = { "hasil.delta.BARU_PENGUASAAN": "x" };`],
  ["ordinary copy «Baru 1 dari 1 murid»", `<p>Baru 1 dari 1 murid sudah mengerjakan.</p>`], ["ordinary copy «Catatan peninjau»", `<h3>Catatan peninjau</h3>`],
  ["the product's own pin-catatan class", `<div className="pin-catatan pin-tur-catatan">x</div>`], ["the route catatan-masuk", `<a href="/konfigurasi/catatan-masuk" className="pin-baris-tautan">x</a>`],
  ["a variable named catatan", `const catatan = props.catatan; return <p data-catatan-bab="">{catatan}</p>;`],
];

function pemeriksaan(c: Checks, ket: string) {
  for (const [kata, kode] of MERAH) { const h = periksaCatatan(kode); c.expect(h.length > 0, `plant not caught: ${kata} (${ket})`); }
  for (const [kata, kode] of HIJAU) { const h = periksaCatatan(kode); c.expect(h.length === 0, `a control that must stay green fired: ${kata}: ${h.join(" | ")}`); }
}

export const d1CatatanTests: SelfTest[] = [
  {
    id: "D1-A01", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const berkas = berkasTeks(join(repoRoot, "src"), /\.(tsx?|css|mdx?)$/);
      c.expect(Object.keys(berkas).length > 300, `the read found only ${Object.keys(berkas).length} files under src`);
      const nyata = Object.entries(berkas).flatMap(([f, t]) => periksaCatatan(t, f.slice(repoRoot.length + 1)));
      c.expect(nyata.length === 0, `design-review annotations in the source: ${nyata.slice(0, 4).join("; ")}`);
      pemeriksaan(c, "source");
      return c.verdict("reads the source of every file under src (more than three hundred): no review class name (catatan, nomor, catatan-kolom, catatan-peninjau, catatan-baris, as whole class tokens), no rendered badge string (CATATAN or BARU as an element's whole text), no tag «Baru», no review attribute and no import from docs/design; eleven plants (one for each marker, the tag in markup and in built JavaScript) are each red and six controls stay green (the dictionary key names hasil.delta.BARU_PEMETAAN and BARU_PENGUASAAN, ordinary copy «Baru 1 dari 1 murid» and «Catatan peninjau», the product's own pin-catatan class, the route catatan-masuk, a variable named catatan)");
    },
  },
  {
    id: "D1-A02", requires: ["build"],
    run: async (ctx) => {
      const c = new Checks();
      const akar = compiledBundle(ctx, "static");
      const berkas = { ...berkasTeks(akar, /\.(js|css)$/), ...berkasTeks(compiledBundle(ctx, "server", "app"), /\.(html|js|rsc)$/) };
      c.expect(Object.keys(berkas).length > 50, `the read found only ${Object.keys(berkas).length} built files`);
      const nyata = Object.entries(berkas).flatMap(([f, t]) => periksaCatatan(t, f.slice(ctx.repoRoot.length + 1)));
      c.expect(nyata.length === 0, `design-review annotations in the built output: ${nyata.slice(0, 4).join("; ")}`);
      // the dictionary key names really are in the built JavaScript (so the control above is a real one, not a vacuous one)
      c.expect(Object.values(berkas).some((t) => /BARU_PEMETAAN/.test(t)), "the key name BARU_PEMETAAN is not in the built output: the control is vacuous, so the scan is not shown to ignore it");
      pemeriksaan(c, "built output");
      return c.verdict("reads the built output (.next/static and .next/server/app, the compiled bundle of the working tree): the same markers, none found, and the dictionary key name BARU_PEMETAAN IS in the built JavaScript and does not fire the scan (the control is a real one); the same eleven plants are red and six controls green");
    },
  },
];

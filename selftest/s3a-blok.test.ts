/**
 * AR-79 · S3a · THE SECTIONS AND ROW-LINKS OF THE TEACHER'S PAGES, AND THE LOWEST BAND'S CONTRAST (spec docs/post-4.1/S3A-SPEC.md rows 3 and 4, S3A-U04 and U08, K01).
 *
 *   S3A-U04  the pages under /mengajar draw their sections through Bagian and their lists of destinations through BarisTautan; no hand-built section heading or whole-row link
 *   S3A-U08  the lowest band carries 3 : 1 without its fill: an ink outline inside its box, on the bar, its legend swatch and its dots (one rule), in the teacher's and the leader's class report alike
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { muat } from "./d1-primitif.test";

const baca = (root: string, rel: string) => readFileSync(join(root, rel), "utf8");
const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);

/** pages that have nothing for the primitives to take (spec 0a): said once here so a test does not ask for what they do not hold */
export const TANPA_UBAHAN = ["src/app/mengajar/[kelas]/langkah/page.tsx", "src/app/mengajar/[kelas]/soal/page.tsx"];
/** the bukti page is WORDS ONLY in S3a (spec row 7: the heaviest page, its educator-only draws stay exactly as they are): it is not moved onto Bagian and is held to nothing here */
export const KATA_SAJA = ["src/app/mengajar/[kelas]/bukti/page.tsx"];
export const HALAMAN_BLOK = [
  "src/app/mengajar/page.tsx", "src/app/mengajar/[kelas]/page.tsx", "src/app/mengajar/[kelas]/murid/[orang]/page.tsx",
  "src/app/mengajar/[kelas]/siapa/page.tsx", "src/app/mengajar/[kelas]/siapkan/page.tsx", "src/app/mengajar/[kelas]/uji-cepat/page.tsx", "src/app/mengajar/[kelas]/uji-cepat/hasil/page.tsx",
  "src/app/mengajar/[kelas]/ulang/page.tsx", "src/app/mengajar/[kelas]/umpan-balik/page.tsx",
];
/** the source without comments, so a word in a comment is not a draw */
const kode = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, (b) => b.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/[^\n]*/g, "$1");

/** a page draws no section of its own (a div.pin-sec with an h2) and no whole-row link of its own (a Link carrying pin-row) */
export function periksaBlok(nama: string, src: string): string[] {
  const k = kode(src);
  const m: string[] = [];
  if (/<div className="pin-sec"/.test(k)) m.push(`source: S3A-U04: ${nama}: a section is built by hand (div.pin-sec), not through Bagian`);
  if (/<Link\b[^>]*className="pin-row"/.test(k) || /<Link\b[^>]*className=\{`pin-row/.test(k)) m.push(`source: S3A-U04: ${nama}: a whole-row link is built by hand (Link.pin-row), not through BarisTautan`);
  // a row of buttons whose members are LINKS to places (a form's own submit and its «back» are an action row, not a list of destinations)
  for (const x of k.matchAll(/<div className="pin-actions">/g)) {
    let i = x.index! + x[0].length, nest = 1;
    for (const t of k.slice(i).matchAll(/<div\b|<\/div>/g)) { nest += t[0] === "</div>" ? -1 : 1; if (nest === 0) { i = x.index! + x[0].length + t.index!; break; } }
    const blok = k.slice(x.index!, i);
    if (/<Link\b[^>]*pin-btn/.test(blok) && !/TombolKirim|type="submit"|<button\b/.test(blok)) m.push(`source: S3A-U04: ${nama}: a list of destinations is built as a button row (div.pin-actions of links), not as BarisTautan row-links under one primary`);
  }
  if (/<section\b[^>]*className="pin-sec"/.test(k)) m.push(`source: S3A-U04: ${nama}: a section is built by hand (section.pin-sec), not through Bagian`);
  if (!/from "@\/components\/blok\/Bagian"/.test(k) && /<Bagian\b/.test(k)) m.push(`source: S3A-U04: ${nama}: Bagian is drawn but not imported from the one primitive`);
  return m;
}
/** the lowest band: ONE rule gives every drawing of it (data-pita="penguatan": the bar, its legend swatch and its dots) an ink outline of the selected-border width, drawn inside its box */
export function periksaCincinPita(css: string, komposisi: string): string[] {
  const m: string[] = [];
  const aturan = /\n\.pin-lk \[data-pita="penguatan"\] \{([^}]*outline[^}]*)\}/.exec(css)?.[1] ?? "";
  if (!aturan) return ["css: S3A-U08: the lowest band has no outline rule (.pin-lk [data-pita=\"penguatan\"] { outline … })"];
  if (!/outline:\s*var\(--border-selected\)\s+solid\s+var\(--ink-1\)/.test(aturan)) m.push("css: S3A-U08: the outline is not an ink outline of the selected-border width");
  if (!/outline-offset:\s*calc\(-1 \* var\(--border-selected\)\)/.test(aturan)) m.push("css: S3A-U08: the outline is not drawn inside the box (it could be clipped or overlap its neighbour)");
  // the drawings of the band all carry data-pita, so the one rule reaches each; one that does not would carry the fill alone
  const gambar = (komposisi.match(/data-pita=\{/g) ?? []).length;
  if (gambar < 3) m.push(`source: S3A-U08: the class report draws ${gambar} bands by data-pita, expected the bar, its legend swatch and its dots`);
  if (/\n\.pin-lk-pita-batang span:first-child[^}]*outline:\s*none/.test(css)) m.push("css: S3A-U08: a rule removes the outline from the bar's first span");
  return m;
}

export const s3aBlokTests: SelfTest[] = [
  {
    // Bob's condition on R3-A2-01 (restated): the check of the primitive's CSS must guard THIS page, not the primitive in isolation
    id: "S3A-U12", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const hal = baca(repoRoot, "src/app/mengajar/[kelas]/uji-cepat/hasil/page.tsx"), globals = baca(repoRoot, "src/app/globals.css");
      // the page passes «Rincian nilai» as the title of a level-2 Bagian with the id the anchors use
      const props = /<Bagian id="(pin-cepat-rincian)" tingkat=\{(\d)\}[^>]*judul=\{<>\{s\("mengajar\.cepat\.hasil\.rincian"\)\}<\/>\}>/.exec(hal);
      if (!c.expect(props !== null, "the Uji Cepat result page does not draw «Rincian nilai» as the title of a Bagian")) return c.verdict("");
      // the REAL primitive, compiled and rendered in a child process with exactly those props: an h2 carrying the id and the class the stylesheet's rule names
      const render = muat(repoRoot, {}, "src/components/blok/Bagian.tsx");
      const html = render({ id: props![1]!, tingkat: Number(props![2]), judul: "Rincian nilai" }, "");
      const kelasJudul = /<h2 id="pin-cepat-rincian"[^>]*class="([^"]*)"[^>]*>Rincian nilai<\/h2>/.exec(html)?.[1] ?? /<h2[^>]*class="([^"]*)"[^>]*id="pin-cepat-rincian"[^>]*>Rincian nilai<\/h2>/.exec(html)?.[1] ?? "";
      c.expect(/\bpin-bagian-judul\b/.test(kelasJudul), `the page's «Rincian nilai» renders as «${html.slice(0, 160)}», not an h2 of class pin-bagian-judul`);
      // and that class is the one the stylesheet sizes as a section heading and does not set as an eyebrow
      const aturan = /\n\.pin-bagian-judul \{([^}]*)\}/.exec(globals)?.[1] ?? "";
      c.expect(/font-size: var\(--type-section\)/.test(aturan) && /color: var\(--ink-1\)/.test(aturan) && !/text-transform: uppercase/.test(aturan), `.pin-bagian-judul is not a section heading: ${aturan}`);
      // plants: the page asks for a level-3 section (an h3), and a primitive whose heading lost its class
      const h3 = render({ id: "pin-cepat-rincian", tingkat: 3, judul: "Rincian nilai" }, "");
      c.expect(!/<h2/.test(h3), "plant not caught: a level-3 section still renders an h2");
      const tanpaKelas = muat(repoRoot, { primitif: (src) => { const y = src.replace('className="pin-bagian-judul"', ""); if (y === src) throw new Error("PLANT_MISSED"); return y; } }, "src/components/blok/Bagian.tsx")({ id: "pin-cepat-rincian", tingkat: 2, judul: "Rincian nilai" }, "");
      c.expect(!/\bpin-bagian-judul\b/.test(tanpaKelas), "plant not caught: the heading without its class still carries it");
      return c.verdict("the real section primitive (src/components/blok/Bagian.tsx, compiled and run in a child process) rendered with the very props the Uji Cepat result page passes for «Rincian nilai» (the id pin-cepat-rincian, level 2) gives an h2 of class pin-bagian-judul, and that class is the one src/app/globals.css sizes as a section heading in ink-1 and does not set as an eyebrow: so R3-A2-01's check of the primitive's rule guards this page; plants: a level-3 section and a heading that lost its class are each red");
    },
  },
  {
    id: "S3A-U04", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const f of HALAMAN_BLOK) { const g = periksaBlok(f, baca(repoRoot, f)); c.expect(g.length === 0, g.join(" | ")); }
      // the two pages with nothing to convert are still educator pages with no hand-built section or row-link (nothing for the primitives to take, so nothing demanded)
      for (const f of TANPA_UBAHAN) { const g = periksaBlok(f, baca(repoRoot, f)); c.expect(g.length === 0, `${f} (no change expected) draws a hand-built section or row-link: ${g.join(" | ")}`); }
      // the class page and the home draw at least one Bagian each (the sections are the primitive's)
      for (const f of ["src/app/mengajar/[kelas]/page.tsx", "src/app/mengajar/page.tsx"]) c.expect(/<Bagian\b/.test(baca(repoRoot, f)), `${f} draws no Bagian`);
      c.expect(/<BarisTautan\b/.test(baca(repoRoot, "src/app/mengajar/[kelas]/page.tsx")), "the class page draws no BarisTautan");
      // plants: one on each
      const kelas = baca(repoRoot, "src/app/mengajar/[kelas]/page.tsx");
      tolak(c, "a hand-built section", periksaBlok("p", kelas + '\n<div className="pin-sec"><h2>x</h2></div>\n'), /built by hand \(div\.pin-sec\)/);
      tolak(c, "a hand-built whole-row link", periksaBlok("p", kelas + '\n<Link className="pin-row" href="/x">x</Link>\n'), /whole-row link/);
      tolak(c, "the button row of destinations back", periksaBlok("p", kelas + '\n<div className="pin-actions"><Link className="pin-btn" href="/x">x</Link></div>\n'), /button row/);
      tolak(c, "a hand-built section element", periksaBlok("p", kelas + '\n<section className="pin-sec" aria-labelledby="a"><h2 id="a">x</h2></section>\n'), /section\.pin-sec/);
      c.expect(periksaBlok("p", kelas + '\n<div className="pin-actions"><TombolKirim className="pin-btn">x</TombolKirim><Link className="pin-btn" href="/x">x</Link></div>\n').length === 0, "a form's submit row with its back link is flagged as a list of destinations");
      return c.verdict("reads the source files of the pages under /mengajar (the home and eight class pages; the bukti page is words only): none builds a section by hand (div.pin-sec or section.pin-sec), a whole-row link by hand (Link.pin-row) or a row of buttons that are links to places (div.pin-actions); the home and the class page draw Bagian and the class page draws BarisTautan; langkah and soal have nothing for the primitives and are held to the same; plants: a hand-built section, a hand-built row-link and the button row are each red");
    },
  },
  {
    id: "S3A-U08", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = baca(repoRoot, "src/app/experience.css"), komp = baca(repoRoot, "src/components/laporan/KomposisiKelas.tsx");
      const g = periksaCincinPita(css, komp);
      c.expect(g.length === 0, g.join(" | "));
      tolak(c, "the fill alone (rule removed)", periksaCincinPita(css.replace(/\n\.pin-lk \[data-pita="penguatan"\] \{[^}]*outline[^}]*\}/, ""), komp), /no outline rule/);
      tolak(c, "an outline that is not ink", periksaCincinPita(css.replace(/outline: var\(--border-selected\) solid var\(--ink-1\)/, "outline: var(--border-selected) solid var(--surface-1)"), komp), /not an ink outline/);
      tolak(c, "an outline drawn outside the box", periksaCincinPita(css.replace(/outline-offset: calc\(-1 \* var\(--border-selected\)\);/, "outline-offset: 0;"), komp), /inside the box/);
      tolak(c, "a drawing of the band without the hook", periksaCincinPita(css, komp.replaceAll("data-pita={", "data-x={")), /expected the bar/);
      return c.verdict("reads the source file src/app/experience.css and src/components/laporan/KomposisiKelas.tsx: the lowest band (data-pita penguatan), whose fill is #86B3A9 on white (about 2.3 : 1), gets one rule giving an ink outline of the selected-border width drawn inside its box, reaching the bar, its legend swatch and its dots in the one class report the teacher and the leader both read; plants: the rule removed (the fill alone), an outline that is not ink, one drawn outside the box, and a drawing of the band without the hook are each red");
    },
  },
];

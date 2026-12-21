/**
 * AR-79 · S3b · THE SECTIONS AND ROW-LINKS OF THE LEARNER'S PAGES (spec docs/post-4.1/S3B-SPEC.md row 5, S3B-U06; Bob's scope ruling of 21 Dec: the FULL conversion list).
 * The pages under src/app/belajar and the three components they draw sections from draw their sections through Bagian and their lists of destinations through BarisTautan; no hand-built section
 * (div or section with pin-sec) and no whole-row link (Link with pin-row). A certificate with no page of its own stays a div row (it is not a link). The pages the spec names «no change»
 * hold nothing hand-built today and are held to that. A single action button (the page's one «Lanjut») is an action, not a list of destinations, and is not asked to move.
 * Committed test-only first: RED on main (the pages are hand-built today); one hand-built list planted on a converted page turns it red again.
 *
 *   S3B-U06  the listed pages and components: no section built by hand, no whole-row link built by hand, Bagian and BarisTautan imported from the one primitive
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, rel: string) => readFileSync(join(root, rel), "utf8");
const tolak = (c: Checks, kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);
const kode = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, (b) => b.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/[^\n]*/g, "$1");

/** pages and components that carry hand-built structure today and are converted by S3b (Bob's list: the full count of the spec's row 5) */
export const KONVERSI = [
  "src/app/belajar/page.tsx", "src/app/belajar/sertifikat/page.tsx", "src/app/belajar/[tugas]/page.tsx", "src/app/belajar/[tugas]/hasil/page.tsx", "src/app/belajar/[tugas]/lanjut/page.tsx",
  "src/app/belajar/umpan-balik/[siklus]/page.tsx",
  "src/components/siklus/HasilBersertifikasi.tsx", "src/components/siklus/PerTujuan.tsx", "src/components/siklus/BlokSaran.tsx",
];
/** the pages the spec names «no change»: nothing hand-built there today, and nothing may be added */
export const TANPA_UBAHAN = [
  "src/app/belajar/[tugas]/peta/page.tsx", "src/app/belajar/[tugas]/pelajaran/[pelajaran]/page.tsx", "src/app/belajar/[tugas]/pemetaan/page.tsx", "src/app/belajar/[tugas]/penguasaan/page.tsx",
  "src/app/belajar/[tugas]/sertifikat/page.tsx", "src/app/belajar/asesmen/[penugasan]/page.tsx", "src/app/belajar/hasil/page.tsx",
];

/** a file builds no section of its own and no whole-row link of its own */
export function periksaBlokBelajar(nama: string, src: string): string[] {
  const k = kode(src);
  const m: string[] = [];
  // THE ONE NAMED EXCEPTION (Bob 21 Dec): the retake block of HasilBersertifikasi (section.pin-ulang-blok, data-ulang) is an ACTION block: one sentence or the «Mulai» button, no content to head and no word
  // that could be a heading; it is not a section of content, so it is not asked to take Bagian (it keeps its markup, and a hand-built section of content still fails here)
  const n = (k.match(/<(?:section|div)\b[^>]*className="pin-sec(?! pin-ulang-blok)[ "]/g) ?? []).length;
  if (n > 0) m.push(`source: S3B-U06: ${nama}: ${n} section${n === 1 ? " is" : "s are"} built by hand (pin-sec), not through Bagian`);
  const r = (k.match(/<Link\b[^>]*className=(?:"pin-row[ "]|\{`pin-row)/g) ?? []).length;
  if (r > 0) m.push(`source: S3B-U06: ${nama}: ${r} whole-row link${r === 1 ? " is" : "s are"} built by hand (Link.pin-row), not through BarisTautan`);
  if (/<Bagian\b/.test(k) && !/from "@\/components\/blok\/Bagian"/.test(k)) m.push(`source: S3B-U06: ${nama}: Bagian is drawn but not imported from the one primitive`);
  if (/<BarisTautan\b/.test(k) && !/from "@\/components\/blok\/BarisTautan"/.test(k)) m.push(`source: S3B-U06: ${nama}: BarisTautan is drawn but not imported from the one primitive`);
  return m;
}


/** Pete's condition (1), Design Rules v1 R4: an h3 is valid only inside a Bagian that is itself an h2, and a result page's h2 sits directly under its h1: the two recommendation blocks take level 3 inside «Peta Anda» (an h2 Bagian) and level 2 where they stand under the page's h1 */
export function periksaTingkatSaran(namaHalaman: string, src: string, harap: 2 | 3): string[] {
  const k = kode(src);
  const m: string[] = [];
  const panggilan = [...k.matchAll(/<Blok(?:Pemetaan|Penguasaan)\b[^>]*?\btingkat=\{(\d)\}/g)];
  if (panggilan.length !== 2) m.push(`source: S3B-U06: ${namaHalaman}: the two recommendation blocks are not both given their heading level (${panggilan.length} found)`);
  for (const x of panggilan) if (Number(x[1]) !== harap) m.push(`source: S3B-U06: ${namaHalaman}: a recommendation block is level ${x[1]}, expected ${harap}`);
  if (harap === 3) {
    const induk = /<Bagian id="pin-peta-bab" tingkat=\{2\}/.exec(k);
    const pertama = k.search(/<Blok(?:Pemetaan|Penguasaan)\b/);
    if (!induk || pertama < induk.index) m.push(`source: S3B-U06: ${namaHalaman}: a level-3 block does not stand inside an h2 Bagian («Peta Anda»)`);
  }
  return m;
}

export const s3bBlokTests: SelfTest[] = [
  {
    id: "S3B-U06", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const f of [...KONVERSI, ...TANPA_UBAHAN]) { const g = periksaBlokBelajar(f, baca(repoRoot, f)); c.expect(g.length === 0, g.join(" | ")); }
      const tg = baca(repoRoot, "src/app/belajar/[tugas]/page.tsx"), pt = baca(repoRoot, "src/app/belajar/[tugas]/peta/page.tsx");
      for (const g of [...periksaTingkatSaran("[tugas]", tg, 3), ...periksaTingkatSaran("[tugas]/peta", pt, 2)]) c.expect(false, g);
      tolak(c, "a level-3 block directly under the h1 (outside «Peta Anda»)", periksaTingkatSaran("x", tg.replace(/<Bagian id="pin-peta-bab" tingkat=\{2\}/, '<Bagian id="pin-peta-bab" tingkat={3}'), 3), /does not stand inside an h2 Bagian/);
      tolak(c, "a level-2 block inside «Peta Anda» (a skipped level the other way)", periksaTingkatSaran("x", tg.replaceAll("tingkat={3} />", "tingkat={2} />"), 3), /is level 2, expected 3/);
      tolak(c, "a block left without its level", periksaTingkatSaran("x", pt.replace(/ tingkat=\{2\} \/>/, " />"), 2), /not both given their heading level/);
      // plants, on a page that holds none today (the «no change» certificate page) and on a clean synthetic source
      const bersih = 'import { Bagian } from "@/components/blok/Bagian";\nexport default function P() { return <Bagian id="a" judul="x">y</Bagian>; }';
      c.expect(periksaBlokBelajar("x", bersih).length === 0, "a clean page is flagged");
      tolak(c, "a section built by hand", periksaBlokBelajar("x", bersih + '\n<section className="pin-sec" aria-labelledby="h"><h2 id="h">x</h2></section>'), /built by hand \(pin-sec\)/);
      tolak(c, "a section with another class beside pin-sec", periksaBlokBelajar("x", bersih + '\n<section className="pin-sec pin-extra" data-x="">x</section>'), /built by hand \(pin-sec\)/);
      tolak(c, "a div section", periksaBlokBelajar("x", bersih + '\n<div className="pin-sec"><h2>x</h2></div>'), /built by hand \(pin-sec\)/);
      tolak(c, "a whole-row link built by hand", periksaBlokBelajar("x", bersih + '\n<Link className="pin-row" href="/belajar/a">x</Link>'), /built by hand \(Link\.pin-row\)/);
      tolak(c, "a whole-row link with a template class", periksaBlokBelajar("x", bersih + '\n<Link className={`pin-row ${k}`} href="/b">x</Link>'), /built by hand \(Link\.pin-row\)/);
      tolak(c, "Bagian drawn without the one primitive", periksaBlokBelajar("x", 'export default function P() { return <Bagian id="a" judul="x">y</Bagian>; }'), /not imported from the one primitive/);
      c.expect(periksaBlokBelajar("x", bersih + '\n<section className="pin-sec pin-ulang-blok" data-ulang="">x</section>').length === 0, "the named action block (the retake block) is flagged");
      tolak(c, "a section of content that borrows the action block's second class only in part", periksaBlokBelajar("x", bersih + '\n<section className="pin-sec pin-ulang" data-baca-lagi="">x</section>'), /built by hand \(pin-sec\)/);
      c.expect(periksaBlokBelajar("x", bersih + '\n<div className="pin-row pin-row-diam">x</div>').length === 0, "a div row of a certificate with no page is flagged (it is not a link)");
      return c.verdict("reads the source files of the learner pages src/app/belajar/page.tsx, sertifikat, [tugas], [tugas]/hasil, [tugas]/lanjut and umpan-balik, and of the components HasilBersertifikasi, PerTujuan and BlokSaran: each draws its sections through Bagian and its lists of destinations through BarisTautan, with no section built by hand (pin-sec) and no whole-row link built by hand (Link.pin-row); the pages the spec names «no change» (peta, pelajaran, pemetaan, penguasaan, the certificate page, asesmen, the results list) hold none; plants: a hand-built section (section, div, with other classes), a hand-built row link, and a primitive drawn without its import are each red, and a div row for a certificate with no page is not");
    },
  },
];

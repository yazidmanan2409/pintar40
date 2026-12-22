/**
 * PINTAR 4.1 · THE LAST PAGE CORRECTIONS (rows run together, the design rules' breaches, the tip after the tour, a few words). Each test names what a reader meets.
 * The components are rendered in a child process from the REAL files with the real words; the stylesheet rules are read from the real stylesheets.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, ...p: string[]) => readFileSync(join(root, ...p), "utf8");
const tanpaKomentar = (src: string) => src.replace(/\/\*[\s\S]*?\*\//g, (b) => b.replace(/[^\n]/g, " ")).replace(/(^|[^:])\/\/[^\n]*/g, "$1");
const gaya = (root: string) => tanpaKomentar(baca(root, "src", "app", "globals.css") + "\n" + baca(root, "src", "app", "experience.css"));

/** every `.tsx` file under src, as repository paths */
function halaman(root: string, dir = "src"): string[] {
  return readdirSync(join(root, dir)).flatMap((n) => {
    const p = `${dir}/${n}`;
    if (statSync(join(root, p)).isDirectory()) return halaman(root, p);
    return p.endsWith(".tsx") ? [p] : [];
  });
}

/** the parts a row-link's text is written in: the class of each element a page hands to <BarisTautan> (or to the `isi` it hands over) */
export function bagianBaris(sumber: string): string[] {
  const isi = [
    ...[...sumber.matchAll(/<BarisTautan\b[^>]*>([\s\S]*?)<\/BarisTautan>/g)].map((m) => m[1]!),
    ...(/<BarisTautan\b[^>]*>\{isi\}<\/BarisTautan>/.test(sumber) ? [...sumber.matchAll(/const isi = \(\s*<>([\s\S]*?)<\/>\s*\);/g)].map((m) => m[1]!) : []),
  ];
  // the outer elements only: a part's own children (the facts of a meta line) belong to the part
  return isi.flatMap((x) => {
    const hasil: string[] = [];
    let dalam = 0;
    for (const m of x.matchAll(/<(\/?)(span|div|p)\b([^>]*?)(\/?)>/g)) {
      if (m[1]) { dalam -= 1; continue; }
      if (dalam === 0) hasil.push(/className=(?:"([^" ]+)|\{`([^` $]+))/.exec(m[3]!)?.slice(1).find(Boolean) ?? "?");
      if (!m[4]) dalam += 1;
    }
    return hasil;
  });
}

/** does the stylesheet give this part of a row-link its own line, whatever page draws the row? */
export function barisSendiri(css: string, kelas: string): boolean {
  return [...css.matchAll(/([^{}]+)\{([^{}]*)\}/g)].some(([, pilih, isi]) =>
    pilih!.split(",").some((x) => x.trim() === `.pin-baris-tautan-isi > .${kelas}`) && /(^|;)\s*display:\s*(block|flex)\s*(;|$)/.test(isi!));
}

export const s4HalamanTests: SelfTest[] = [
  {
    id: "S4H-A01", requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = gaya(repoRoot);
      const bagian = new Map<string, string>();
      for (const f of halaman(repoRoot)) for (const k of bagianBaris(tanpaKomentar(baca(repoRoot, f)))) if (!bagian.has(k)) bagian.set(k, f);
      for (const perlu of ["pin-title", "pin-rowmeta", "pin-pill", "pin-asal", "pin-ml", "pin-mm", "pin-eyebrow"]) {
        c.expect(bagian.has(perlu), `the reading of the pages no longer finds the row part ${perlu}, so this test proves nothing about it`);
      }
      for (const [k, f] of bagian) c.expect(barisSendiri(css, k), `a row part .${k} (${f}) has no line of its own in the shared row link: it runs into the part before it`);
      c.expect(!/\[data-baris-susun\]/.test(css), "a row's stacking still waits for a page to ask for it");
      c.expect(!barisSendiri(css.replace(".pin-baris-tautan-isi > .pin-title", ".x > .pin-title"), "pin-title"), "plant not caught: the title's own line removed");
      c.expect(!barisSendiri("[data-x] .pin-baris-tautan-isi > .pin-title { display: block; }", "pin-title"), "plant not caught: stacking only where a page asks");
      return c.verdict("every part a page hands to the row link (title, eyebrow, meta line, source line, status, the job's two lines) has its own line by the shared stylesheet, for every page: rows no longer run together on screen or in the accessible name");
    },
  },
];

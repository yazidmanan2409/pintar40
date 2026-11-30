/**
 * AR-79 · AR-B (confidentiality boundaries). Sharon's bindings (AUDIT79-L112.md, the pre-review's B1–B9,
 * J12-L155-STAFF-CARD.md, J8-L151-L149-ACCESS.md) and her pre-build answers (ARB-PREBUILD.md, 05:51Z and its addenda);
 * Daisy's ARB-KATA.md (ux-1 a55b1642, 880af347).
 *
 * RED FIRST: every check below states what AR-B must make true, and fails on a1536604 (AR-A's frozen head) before its fix.
 *
 *   ARB-L112-S01  static: the idle clock counts only real input (L-112), the warning lies above the tour (L-114), no
 *                 looping or autoplaying media anywhere in src/, and PenjagaSesi alone sends the heartbeat.
 *                 Its browser half is audit/b8-jalan.mjs L112-K1..K8.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, relative } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, f: string) => { try { return readFileSync(join(root, f), "utf8"); } catch { return ""; } };
const tanpaKomentar = (s: string) => s.replace(/\/\*[\s\S]*?\*\//g, "").replace(/(^|[^:])\/\/[^\n]*/g, "$1");
function berkasSrc(root: string, dir = "src"): string[] {
  const out: string[] = [];
  for (const n of readdirSync(join(root, dir))) {
    const f = join(dir, n);
    if (statSync(join(root, f)).isDirectory()) out.push(...berkasSrc(root, f));
    else if (/\.(tsx?|jsx?|mjs)$/.test(n)) out.push(f);
  }
  return out;
}

/** The checks, given the source; exported so each can be shown to catch its own planted seed. */
export function periksaJaga(jaga: string, css: string, semua: Array<[string, string]>): Checks {
  const c = new Checks();
  const kode = tanpaKomentar(jaga);
  const daftar = kode.match(/const PERISTIWA = \[([^\]]*)\]/)?.[1] ?? "";
  c.expect(daftar.length > 0, "PenjagaSesi has no PERISTIWA list");
  c.expect(!/"scroll"/.test(daftar), `L-112: a scroll counts as activity (PERISTIWA = [${daftar.trim()}])`);
  c.expect(!/"pointermove"/.test(daftar), "L-112: every pointermove counts, moving or not (it must be counted only with movementX or movementY)");
  for (const e of ["keydown", "pointerdown", "touchstart", "wheel"]) c.expect(daftar.includes(`"${e}"`), `L-112: ${e} is not counted`);
  c.expect(/addEventListener\("pointermove"/.test(kode) && /movementX\s*\|\|\s*\w*\.?movementY|movementX !== 0 \|\| \w*\.?movementY !== 0/.test(kode),
    "L-112: pointermove is not counted only when the pointer moved (movementX or movementY)");
  c.expect(/!\s*\w+\.isTrusted/.test(kode), "L-112: an event made up by page code (isTrusted false) is counted");
  // Sharon's M1 (her review of 31d9d6aa): media adds nothing past the last real input, so no media state reaches aktif
  c.expect(!/video|audio|HTMLMediaElement|\.paused\b/.test(kode), "L-112 (M1): a playing video or sound still reaches the activity clock");
  // L-114: the warning lies above the tour's scrim (40) and card (41)
  const r = css.match(/\n\.pin-jaga \{([^}]*)\}/)?.[1] ?? "";
  const z = r.match(/z-index:\s*([^;]+);/)?.[1]?.trim() ?? "";
  const nilai = /^var\(--z-sticky\)$/.test(z) ? 10 : /^\d+$/.test(z) ? Number(z) : /^var\(--z-(nav)\)$/.test(z) ? 20 : /^var\(--z-overlay\)$/.test(z) ? 100 : -1;
  c.expect(nilai > 41 && nilai < 200, `L-114: the warning's z-index (${z || "none"}) is not above the tour (41) and below a modal (200)`);
  // no looping or autoplaying media anywhere in src/** (Sharon's addition), and the heartbeat has one sender
  const putar = semua.filter(([, s]) => /<(video|audio)\b[^>]*\b(loop|autoPlay|autoplay)\b/.test(s) || /\.(loop|autoplay)\s*=\s*true/.test(s)).map(([f]) => f);
  c.expect(putar.length === 0, `L-112: looping or autoplaying media in ${putar.join(", ")}`);
  const detak = semua.filter(([f, s]) => /\/api\/sesi\/detak/.test(tanpaKomentar(s)) && !/src\/components\/PenjagaSesi\.tsx$/.test(f) && !/src\/app\/api\/sesi\/detak\//.test(f)).map(([f]) => f);
  c.expect(detak.length === 0, `L-112: something other than PenjagaSesi sends the heartbeat: ${detak.join(", ")}`);
  return c;
}

export const arbTests: SelfTest[] = [
  {
    id: "ARB-L112-S01",
    run: async ({ repoRoot }) => {
      const jaga = baca(repoRoot, "src/components/PenjagaSesi.tsx");
      const css = baca(repoRoot, "src/app/experience.css");
      const semua = berkasSrc(repoRoot).map((f) => [relative(repoRoot, join(repoRoot, f)), baca(repoRoot, f)] as [string, string]);
      const c = periksaJaga(jaga, css, semua);
      // each check catches its own planted seed (the guard is proven, not assumed)
      const bersih = periksaJaga(jaga, css, semua).verdict("").ok;
      if (bersih) {
        const tanam: Array<[string, string, string, Array<[string, string]>]> = [
          ["scroll restored", jaga.replace(/const PERISTIWA = \[/, 'const PERISTIWA = ["scroll", '), css, semua],
          ["pointermove unguarded", jaga.replace(/const PERISTIWA = \[/, 'const PERISTIWA = ["pointermove", '), css, semua],
          ["a looping video", jaga, css, [...semua, ["src/x.tsx", "<video loop src='a' />"]]],
          ["a second heartbeat", jaga, css, [...semua, ["src/y.ts", 'fetch("/api/sesi/detak")']]],
          ["the media branch restored", jaga.replace("const periksa = () => {", 'const periksa = () => { if (Array.from(document.querySelectorAll("video, audio")).some((x) => !(x as HTMLMediaElement).paused)) aktif();'), css, semua],
          ["the warning under the tour", jaga, css.replace(/(\n\.pin-jaga \{[^}]*z-index:\s*)[^;]+;/, "$1var(--z-sticky);"), semua],
        ];
        for (const [nama, j, k, s] of tanam) c.expect(!periksaJaga(j, k, s).verdict("").ok, `the guard misses its planted seed: ${nama}`);
      }
      return c.verdict("PenjagaSesi counts only keydown, pointerdown, touchstart, wheel and a pointermove that moved, never a scroll or an untrusted event; no playing video or sound counts (M1); the warning lies above the tour (z-index over 41, under a modal); no media in src/ loops or autoplays; PenjagaSesi alone sends /api/sesi/detak (each check catches its planted seed)");
    },
  },
];

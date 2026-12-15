/**
 * AR-79 · H1 · H2, THE PILL DEFINED ONCE, AND ITS TEXT TWIN (WCAG 1.4.1; Sharon's condition 6 on H1 step 0).
 *
 *   H1-PIL        the pill (`.pin-pill`: base, the five tones, the ✓ of success, the form that carries its own icon) is defined in ONE block of
 *                 src/app/experience.css; every other rule that names `.pin-pill` is a component's own place for it (`.pin-row`, `.pin-ganti-banding`),
 *                 which sets layout only. Plants: a tone defined again later, a pill rule moved out of the block, a context rule that sets colour.
 *   H1-PILL-TEKS  every element that draws a pill (a literal `pin-pill` class, or a class taken from a map or helper that returns one) carries text of its own:
 *                 a string or an expression that is read out, so the tone is never the only carrier. Plants: a pill with its text removed.
 *
 * The identity of the pill's computed style before and after the gathering (five tones, both forms, in a row, in a table, at 1280/390/320, light and
 * dark) is shown in Chromium by the records branch's digest (109,980 properties, 0 differences; a plant of 156); these tests hold the text it ran on.
 */
import { readFileSync, readdirSync, statSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const KONTEKS_TATA = /\.pin-(row|ganti-banding)\b/;

/** the rules of experience.css that name .pin-pill: [line, selector, declarations] */
function aturanPil(css: string): Array<{ baris: number; selektor: string; isi: string }> {
  const hasil: Array<{ baris: number; selektor: string; isi: string }> = [];
  const re = /(^|\n)([^{}\n@/][^{}\n]*pin-pill[^{}\n]*)\{([^}]*)\}/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(css))) hasil.push({ baris: css.slice(0, m.index + m[1]!.length).split("\n").length, selektor: m[2]!.trim(), isi: m[3]!.trim() });
  return hasil;
}

export function periksaPil(css: string): string[] {
  const salah: string[] = [];
  const semua = aturanPil(css);
  const milikPil = semua.filter((a) => !KONTEKS_TATA.test(a.selektor));
  const tata = semua.filter((a) => KONTEKS_TATA.test(a.selektor));
  if (milikPil.length < 9) salah.push(`the pill's own rules are fewer than expected (${milikPil.length})`);
  const dari = Math.min(...milikPil.map((a) => a.baris)), sampai = Math.max(...milikPil.map((a) => a.baris));
  if (sampai - dari > 25) salah.push(`the pill's own rules are not in one block (lines ${dari} to ${sampai})`);
  const selektor = milikPil.map((a) => a.selektor);
  for (const t of ["ok", "info", "neutral", "attention", "blocked"]) if (selektor.filter((s) => s === `.pin-pill.pin-${t}`).length !== 1) salah.push(`the tone ${t} is not defined exactly once`);
  for (const wajib of [".pin-pill", ".pin-pill::before", ".pin-pill.pin-ok::before", ".pin-pill.pin-pill-ikon::before", ".pin-pill.pin-pill-ikon .pin-ikon"]) if (selektor.filter((s) => s === wajib).length !== 1) salah.push(`${wajib} is not defined exactly once`);
  for (const a of tata) if (/(^|[;\s])(color|background(-color)?|border(-color)?|font[a-z-]*|height|content)\s*:/.test(a.isi)) salah.push(`a rule that is not the pill's own sets what the pill looks like: ${a.selektor} {${a.isi}}`);
  return salah;
}

function berkasTsx(repoRoot: string): string[] {
  const hasil: string[] = [];
  (function jelajah(d: string) { for (const n of readdirSync(join(repoRoot, d))) { const p = `${d}/${n}`; if (statSync(join(repoRoot, p)).isDirectory()) jelajah(p); else if (n.endsWith(".tsx")) hasil.push(p); } })("src");
  return hasil;
}

/** every element that draws a pill, and whether it carries text of its own */
export function elemenPil(src: string): Array<{ baris: number; teks: boolean }> {
  const hasil: Array<{ baris: number; teks: boolean }> = [];
  const re = /<(span|strong|dd|p|div)\b([^>]*?(?:pin-pill|\.badge\b|\bnada\(|\bnadaMateri\(|\bPILL\[)[^>]*)>/g;
  let m: RegExpExecArray | null;
  while ((m = re.exec(src))) {
    if (/className=/.test(m[2]!) === false) continue;
    const mulai = m.index + m[0].length;
    const tutup = src.indexOf(`</${m[1]}>`, mulai);
    const dalam = tutup < 0 ? "" : src.slice(mulai, tutup).replace(/<Ikon\b[^>]*\/>/g, "").replace(/<svg[\s\S]*?<\/svg>/g, "");
    hasil.push({ baris: src.slice(0, m.index).split("\n").length, teks: /\{[^}]+\}|[A-Za-zÀ-ž]{2,}/.test(dalam.trim()) });
  }
  return hasil;
}

export const h1PilTests: SelfTest[] = [
  {
    id: "H1-PIL",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const css = readFileSync(join(repoRoot, "src/app/experience.css"), "utf8");
      const nyata = periksaPil(css);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, (s: string) => string]> = [
        ["a tone is defined again later", (s) => s + "\n.pin-pill.pin-ok { background: var(--status-ok); }\n"],
        ["a pill rule is moved far from the block", (s) => s.replace(".pin-pill.pin-pill-ikon::before { display: none; }\n", "").replace(".pin-row > .pin-pill {", ".pin-pill.pin-pill-ikon::before { display: none; }\n.pin-row > .pin-pill {" ).replace(/\n@media print/, `\n${"/* pad */\n".repeat(40)}\n.pin-pill.pin-pill-ikon::before { display: none; }\n@media print`)],
        ["a context rule sets the pill's colour", (s) => s.replace(".pin-ganti-banding .pin-pill { margin-left: var(--space-2); }", ".pin-ganti-banding .pin-pill { margin-left: var(--space-2); color: red; }")],
        ["a tone is dropped", (s) => s.replace(".pin-pill.pin-blocked {", ".pin-pil.pin-blocked {")],
      ];
      for (const [kata, ubah] of tanam) {
        const rusak = ubah(css);
        if (rusak === css) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaPil(rusak).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("the pill (base, five tones, the ✓, the icon form) is defined in one block of experience.css, each exactly once, and every other rule that names it is a component's own place for it and sets layout only; four plants (a tone defined again, a rule moved out of the block, a context rule that sets colour, a tone dropped) each turn it red");
    },
  },
  {
    id: "H1-PILL-TEKS",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      let jumlah = 0;
      const tanpa: string[] = [];
      for (const f of berkasTsx(repoRoot)) {
        const src = readFileSync(join(repoRoot, f), "utf8");
        for (const e of elemenPil(src)) { jumlah++; if (!e.teks) tanpa.push(`${f}:${e.baris}`); }
      }
      c.expect(jumlah >= 43, `the scan found ${jumlah} pill elements; 43 are known`);
      c.expect(tanpa.length === 0, `pill elements with no text of their own: ${tanpa.join(", ")}`);
      // plants: a pill whose text is removed is seen; a pill with an icon and no text is seen
      c.expect(elemenPil('<span className="pin-pill pin-ok">{s("a.b")}</span>').every((e) => e.teks), "a pill with an expression was read as empty");
      c.expect(elemenPil('<span className="pin-pill pin-ok"></span>').some((e) => !e.teks), "plant not caught: a pill with no text");
      c.expect(elemenPil('<span className="pin-pill pin-ok pin-pill-ikon"><Ikon nama="check" /></span>').some((e) => !e.teks), "plant not caught: a pill with only an icon");
      c.expect(elemenPil('<span className={KEADAAN[m.k].badge} data-k="x"></span>').some((e) => !e.teks), "plant not caught: a pill taken from a map, with no text");
      return c.verdict(`all ${jumlah} elements that draw a pill carry text of their own (a string or an expression), so no tone stands alone; three plants (no text, an icon alone, a map-taken class with no text) are seen`);
    },
  },
];

/**
 * AR-79 · W1 G1 (Sharon's W1 call-site review, condition 1): THE ONE FILL HELPER, src/lib/isi.ts.
 *
 *   W1-I01  a value is inserted as typed: «$&» «$'» «$`» «$$» «<» «"» «&» and «{x}» in a value; a gap that occurs twice is
 *           filled both times; a gap with no value stays as written; null, undefined, 0 and "" fill as written («» for
 *           null and undefined, never the word «undefined»); a value that holds a gap name is not filled again
 *   W1-I02  isiSambung: the parts in order, text and the given nodes; a text with «<b>» stays text; a gap with no node
 *           stays as written; adaCelah finds a gap by its name only
 *   W1-I03  the plants: the old ways put back (String.replace with a string, sequential split/join, a second pass) are
 *           each caught by the same cases
 */
import { Checks, type SelfTest } from "./lib";
import { isi, isiSambung, adaCelah, tanpaCelah, pecahDiCelah, tanpaCentang, pecahLabel } from "../src/lib/isi";

type Isi = (k: string, n: Record<string, string | number | null | undefined>) => string;

/** the cases every implementation of the fill must pass; the failures, named */
function kasus(f: Isi): string[] {
  const gagal: string[] = [];
  const sama = (nama: string, dapat: string, harap: string) => { if (dapat !== harap) gagal.push(`${nama}: «${dapat}» (expected «${harap}»)`); };
  for (const v of ["$&", "$'", "$`", "$$", "<b>", "\"", "&amp;", "{x}", "a$1b", "$<n>"]) sama(`value ${v}`, f("Halo {nama}.", { nama: v }), `Halo ${v}.`);
  sama("twice", f("{a} dan {a}", { a: "x" }), "x dan x");
  sama("missing", f("{a} dan {b}", { a: "x" }), "x dan {b}");
  sama("null", f("[{a}]", { a: null }), "[]");
  sama("undefined", f("[{a}]", { a: undefined }), "[]");
  sama("zero", f("[{a}]", { a: 0 }), "[0]");
  sama("empty", f("[{a}]", { a: "" }), "[]");
  sama("value holds a gap name, not filled again", f("{a} {b}", { a: "{b}", b: "B" }), "{b} B");
  sama("order does not matter", f("{a}{b}", { b: "2", a: "1" }), "12");
  sama("a person word that holds a gap", f("{nama}: {alasan}", { alasan: "x", nama: "{alasan}" }), "{alasan}: x");
  sama("not a gap", f("{ a } {A} {1x} {}", { a: "1", A: "2" }), "{ a } {A} {1x} {}");
  return gagal;
}

const TANAM: Array<[string, Isi]> = [
  ["String.replace with a string value (P-151-1)", (k, n) => Object.entries(n).reduce((s, [a, v]) => s.replace(`{${a}}`, String(v ?? "")), k)],
  ["sequential split/join (a value is filled again)", (k, n) => Object.entries(n).reduce((s, [a, v]) => s.split(`{${a}}`).join(String(v ?? "")), k)],
  ["undefined written as the word", (k, n) => k.replace(/\{([a-z_0-9]+)\}/g, (g, a: string) => (a in n ? String(n[a]) : g))],
];

export const w1IsiTests: SelfTest[] = [
  {
    id: "W1-I01",
    run: async () => {
      const c = new Checks();
      const gagal = kasus(isi);
      c.expect(gagal.length === 0, `isi fails: ${gagal.join("; ")}`);
      return c.verdict("one pass, a function replacer: values as typed");
    },
  },
  {
    id: "W1-I02",
    run: async () => {
      const c = new Checks();
      const teks = (p: unknown[]) => JSON.stringify(p.map((x) => (typeof x === "string" ? x : "<node>")));
      const p = isiSambung("Terbit {a} oleh {b}.", { a: "A1", b: 7 });
      c.expect(p.length === 5 && typeof p[0] === "string" && p[0] === "Terbit " && p[4] === ".", `parts: ${teks(p)}`);
      const q = isiSambung("<b>x</b> {a} {b}", { a: "A" });
      c.expect(q[0] === "<b>x</b> " && q[q.length - 1] === " {b}", `markup in the sentence stays text, a gap with no node stays: ${teks(q)}`);
      c.expect(isiSambung("tanpa celah", {}).join("") === "tanpa celah", "a sentence with no gap is one text part");
      c.expect(adaCelah("a {n} b", "n") && !adaCelah("a {n} b", "m") && !adaCelah("a { n } b", "n"), "adaCelah finds a gap by its name only");
      c.expect(tanpaCelah("Ditutup sejak {tanggal}.", "tanggal", " sejak ") === "Ditutup.", "tanpaCelah takes the gap and its lead-in out");
      c.expect(tanpaCelah("Ditarik {tanggal}", "tanggal", " ") === "Ditarik" && tanpaCelah("Tanpa celah.", "tanggal", " ") === "Tanpa celah.", "tanpaCelah leaves a sentence without the gap alone");
      c.expect(tanpaCelah("a {x} b {tanggal}", "tanggal", " ") === "a {x} b", "tanpaCelah leaves the other gaps");
      const pc = pecahDiCelah("Pada: {kursus}. Selesai.", "kursus");
      c.expect(pc !== null && pc.sebelum === "Pada: " && pc.sesudah === ". Selesai." && pecahDiCelah("tanpa", "kursus") === null, "pecahDiCelah cuts at the first gap of that name, null when there is none");
      c.expect(tanpaCentang("✓  Disimpan.") === "Disimpan." && tanpaCentang("Disimpan ✓") === "Disimpan ✓", "tanpaCentang takes only a leading tick");
      const pl = pecahLabel("Cepat: nilai langsung: tanpa jeda");
      c.expect(pl.depan === "Cepat" && pl.sisa === "nilai langsung: tanpa jeda" && pecahLabel("Cepat").sisa === null, "pecahLabel cuts at the first colon and space only");
      return c.verdict("isiSambung, adaCelah, tanpaCelah, pecahDiCelah, tanpaCentang and pecahLabel");
    },
  },
  {
    id: "W1-I03",
    run: async () => {
      const c = new Checks();
      for (const [nama, f] of TANAM) c.expect(kasus(f).length > 0, `PLANT_MISSED: ${nama} passes the cases`);
      return c.verdict("each old way is caught by the cases");
    },
  },
];

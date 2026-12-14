/**
 * W1 · THE ONE WAY TO FILL A COPY-TABLE SENTENCE.
 *
 * A sentence of the copy table (src/lib/hle.ts) names its gaps as {word}. Every gap is filled here and nowhere else
 * (the static rules R1–R6 of selftest/arc-isi.test.ts refuse every other way).
 *
 * One pass over the sentence with a FUNCTION replacer, so:
 *  - a value is inserted as typed: «$&», «$'», «$`», «$$» in a name stay as the person typed them (String.replace with a
 *    string second argument would read them as patterns: P-151-1);
 *  - a value that itself contains «{x}» is not filled again (no second pass reads it);
 *  - a gap with no value given stays as written;
 *  - a gap that occurs twice is filled both times;
 *  - null and undefined fill as the empty string, never as the word «undefined» or «null».
 *
 * `isi` returns a string. `isiSambung` returns the sentence in parts, text and the given elements in order, for a gap that
 * is filled by an element (a link, a strong); it never builds markup from a string.
 */
import { Fragment, createElement, type ReactNode } from "react";

const GAP = /\{([a-z_0-9]+)\}/g;

export type NilaiIsi = Record<string, string | number | null | undefined>;

const ada = Object.prototype.hasOwnProperty;

/** The sentence with every gap that has a value filled by that value, as typed. */
export function isi(kalimat: string, nilai: NilaiIsi): string {
  return kalimat.replace(GAP, (gap: string, kunci: string) => {
    if (!ada.call(nilai, kunci)) return gap;
    const v = nilai[kunci];
    return v === null || v === undefined ? "" : String(v);
  });
}

/** The sentence in parts: text, and the given node at each gap that has one; a gap with no node stays as written. */
export function isiSambung(kalimat: string, nilai: Record<string, ReactNode>): ReactNode[] {
  const bagian: ReactNode[] = [];
  let dari = 0;
  let n = 0;
  for (const m of kalimat.matchAll(GAP)) {
    const awal = m.index ?? 0;
    if (!ada.call(nilai, m[1])) continue;
    if (awal > dari) bagian.push(kalimat.slice(dari, awal));
    bagian.push(createElement(Fragment, { key: `${m[1]}-${n++}` }, nilai[m[1]]));
    dari = awal + m[0].length;
  }
  if (dari < kalimat.length) bagian.push(kalimat.slice(dari));
  return bagian;
}

/** Whether the sentence has a gap of this name (a presence test through the helper's own gap pattern). */
export function adaCelah(kalimat: string, kunci: string): boolean {
  for (const m of kalimat.matchAll(GAP)) if (m[1] === kunci) return true;
  return false;
}

/**
 * The sentence with one gap taken out together with the words that lead into it («… sejak {tanggal}» without its date):
 * for a sentence that has no value for that gap. The lead-in is given as typed in the copy, spaces included.
 */
export function tanpaCelah(kalimat: string, kunci: string, awalan = ""): string {
  return kalimat.split(`${awalan}{${kunci}}`).join("");
}

/** The sentence cut at its first gap of this name, for a gap that is filled by something the caller lays out itself; null when there is none. */
export function pecahDiCelah(kalimat: string, kunci: string): { sebelum: string; sesudah: string } | null {
  const penanda = `{${kunci}}`;
  const i = kalimat.indexOf(penanda);
  return i < 0 ? null : { sebelum: kalimat.slice(0, i), sesudah: kalimat.slice(i + penanda.length) };
}

/** The sentence without the tick the result line draws itself («✓ Disimpan» → «Disimpan»). */
export function tanpaCentang(kalimat: string): string {
  return kalimat.replace(/^✓\s*/, "");
}

/** A sentence written «Label: description», cut at its first colon and space; `sisa` is null when it has no description. */
export function pecahLabel(kalimat: string): { depan: string; sisa: string | null } {
  const i = kalimat.indexOf(": ");
  return i < 0 ? { depan: kalimat, sisa: null } : { depan: kalimat.slice(0, i), sisa: kalimat.slice(i + 2) };
}

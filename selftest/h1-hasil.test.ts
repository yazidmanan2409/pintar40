/**
 * AR-79 · H1 · L-50, THE RESULT'S LAST LINES (Z-UX, FINDINGS-ON-MAIN: «Lihat sertifikat», «6 dari 6 soal dijawab tepat · Kesempatan ke-1» and the note below
 * sit in one tight block with no spacing at 390). The three closing paragraphs of the certified result carry one class, and the class gives them room.
 *
 *   H1-L50  src/components/siklus/HasilBersertifikasi.tsx marks the certificate line, the count-and-attempt line and the «not shown» line with
 *           `pin-hasil-baris`; src/app/experience.css gives that class a top margin of at least `--space-2`. Four plants (a line unmarked, the margin removed,
 *           the margin set to zero, the class given a different property) each turn it red. No word changes.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

export function periksaHasil(tsx: string, css: string): string[] {
  const salah: string[] = [];
  for (const [atribut, nama] of [["data-sertifikat", "the certificate line"], ["data-hitungan", "the count-and-attempt line"], ["data-tidak-ditampilkan", "the «not shown» line"]] as const) {
    const m = new RegExp(`<p className="[^"]*\\bpin-hasil-baris\\b[^"]*" ${atribut}=""`).exec(tsx);
    if (!m) salah.push(`${nama} (${atribut}) does not carry pin-hasil-baris`);
  }
  const r = /\n\.pin-hasil-baris \{([^}]*)\}/.exec(css);
  if (!r) salah.push("the .pin-hasil-baris rule is not in experience.css");
  else if (!/margin-block-start:\s*var\(--space-([2-9])\)/.test(r[1]!)) salah.push("the .pin-hasil-baris rule gives no top margin of at least --space-2");
  return salah;
}

export const h1HasilTests: SelfTest[] = [
  {
    id: "H1-L50",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const tsx = readFileSync(join(repoRoot, "src/components/siklus/HasilBersertifikasi.tsx"), "utf8");
      const css = readFileSync(join(repoRoot, "src/app/experience.css"), "utf8");
      const nyata = periksaHasil(tsx, css);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string, "tsx" | "css"]> = [
        ["a line is unmarked", 'className="pin-meta pin-num pin-hasil-baris" data-hitungan=""', 'className="pin-meta pin-num" data-hitungan=""', "tsx"],
        ["the certificate line is unmarked", 'className="pin-hasil-baris" data-sertifikat=""', 'data-sertifikat=""', "tsx"],
        ["the margin is removed", ".pin-hasil-baris { margin-block-start: var(--space-3); }", ".pin-hasil-baris { }", "css"],
        ["the margin is the smallest step", ".pin-hasil-baris { margin-block-start: var(--space-3); }", ".pin-hasil-baris { margin-block-start: var(--space-1); }", "css"],
        ["the class sets another property", ".pin-hasil-baris { margin-block-start: var(--space-3); }", ".pin-hasil-baris { padding-block-start: var(--space-3); }", "css"],
      ];
      for (const [kata, dari, ke, mana] of tanam) {
        const sumber = mana === "tsx" ? tsx : css;
        if (!sumber.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        const r = mana === "tsx" ? periksaHasil(sumber.replace(dari, ke), css) : periksaHasil(tsx, sumber.replace(dari, ke));
        c.expect(r.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("the certified result's three closing paragraphs (the certificate line, the count and attempt, what is not shown) carry pin-hasil-baris and the class gives them a top margin of at least --space-2; five plants (a line unmarked, the certificate line unmarked, the margin removed, the smallest step, another property) each turn it red; no word changes");
    },
  },
];

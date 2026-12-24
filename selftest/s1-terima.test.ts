/**
 * AR-79 · S1 · L-84 · «TERIMA» ON A DRAFTED QUESTION SAYS SO (J6-2; Sharon's ruling 3: BarisHasil ok, announced, focus on the card as the
 * discard does, one key, nothing about correctness or publication; Daisy's key studio.ai.diterima_baris «Soal {i} diterima.»).
 *
 *   S1-A01  kalimatKodeC1("AI_DITERIMA") is the accepted-draft line in both languages (it was null: no line), with the question's number
 *           filled in where the card is drawn; «Hapus» keeps its line; the line says the draft was accepted and nothing of its being
 *           right or published; the redirect still carries AI_DITERIMA and the card (c1s) as it did; the page draws the line at the
 *           card as a result line and NOT also at the top of the page (once, not twice), and the card still takes focus. Plants: the
 *           number not filled, the top-line exclusion removed, the card's focus lost, the card left out of the redirect.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { t, type HleEvent } from "../src/lib/hle";
import { kalimatKodeC1 } from "../src/lib/soal-layar";
import { isi } from "../src/lib/isi";

/** the page's problems with the accepted-draft line, from its source */
export function periksaHalamanTerima(halaman: string, aksi: string): string[] {
  const salah: string[] = [];
  if (!/redirect\(alamatSoal\(course, \{ pelajaran, c1h: "ok", c1: "AI_DITERIMA", c1s: item \}\)\)/.test(aksi)) salah.push("the action no longer redirects with c1h=ok, c1=AI_DITERIMA and the card (c1s)");
  if (!/sp\.c1 === "AI_DITERIMA" \? isi\(c1Kalimat, \{ i: format\.number\(sebelumIni \+ qi \+ 1, locale\) \}\) : c1Kalimat/.test(halaman)) salah.push("the card does not fill the question's number into the accepted-draft line");
  if (!/c1Kalimat && !sp\.c1s && !ubahIni && !tambahIni && sp\.c1 !== "MASALAH" && sp\.c1 !== "AI_DITERIMA"/.test(halaman)) salah.push("the top of the page can draw the accepted-draft line a second time");
  if (!/sp\.c1h === "ok" && sp\.c1s === q\.id \? <FokusJudul id=\{`pin-soal-\$\{q\.id\}`\} \/> : null/.test(halaman)) salah.push("the card no longer takes focus after the result");
  if (!/\{c1Kalimat && sp\.c1s === q\.id && !\(kunciIni === q\.id && sp\.c1h === "gagal"\) \? \(\s*<BarisHasil nada=\{sp\.c1h === "ok" \? "ok" : "gagal"\}>/.test(halaman)) salah.push("the card's result is not a BarisHasil by the question's own result");
  return salah;
}

export const s1TerimaTests: SelfTest[] = [
  {
    id: "S1-A01",
    requires: [],
    run: async (ctx) => {
      const c = new Checks();
      for (const l of ["id", "en"] as const) {
        const s = (k: HleEvent) => t(k, "staff", { locale: l });
        const baris = kalimatKodeC1("AI_DITERIMA", s);
        c.expect(baris !== null && baris === s("studio.ai.diterima_baris"), `AI_DITERIMA draws no line (${l})`);
        c.expect(isi(baris ?? "", { i: "3" }) === (l === "id" ? "Soal 3 diterima." : "Question 3 accepted."), `the line with its number (${l}): ${isi(baris ?? "", { i: "3" })}`);
        c.expect(!/benar|tepat|sah|terbit|dipublikasi|correct|right|publish/i.test(baris ?? ""), `the line claims correctness or publication (${l})`);
        c.expect(kalimatKodeC1("AI_DIHAPUS", s) === s("studio.ai.dihapus"), `the discard lost its line (${l})`);
      }
      const halaman = readFileSync(join(ctx.repoRoot, "src", "app", "studio", "paket", "[course]", "page.tsx"), "utf8");
      const aksi = readFileSync(join(ctx.repoRoot, "src", "app", "studio", "soal-actions.ts"), "utf8");
      const nyata = periksaHalamanTerima(halaman, aksi);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string, "halaman" | "aksi"]> = [
        ["the number is not filled", 'sp.c1 === "AI_DITERIMA" ? isi(c1Kalimat, { i: format.number(sebelumIni + qi + 1, locale) }) : c1Kalimat', "c1Kalimat", "halaman"],
        ["the top line can draw it too", ' && sp.c1 !== "AI_DITERIMA" ? (', " ? (", "halaman"],
        ["the card loses its focus", 'sp.c1h === "ok" && sp.c1s === q.id ? <FokusJudul', 'sp.c1h === "okx" && sp.c1s === q.id ? <FokusJudul', "halaman"],
        ["the card is not named in the redirect", 'c1: "AI_DITERIMA", c1s: item', 'c1: "AI_DITERIMA"', "aksi"],
      ];
      for (const [kata, dari, ke, mana] of tanam) {
        const sumber = mana === "halaman" ? halaman : aksi;
        if (!sumber.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        const rusak = sumber.replace(dari, ke);
        c.expect((mana === "halaman" ? periksaHalamanTerima(rusak, aksi) : periksaHalamanTerima(halaman, rusak)).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("executes kalimatKodeC1 (src/lib/soal-layar.ts) in both languages: the accepted-draft code now gives the line «Soal {i} diterima.» / «Question {i} accepted.» (it gave none), filled with the question's number, saying nothing of correctness or publication, and the discard keeps its own line; reads the drafting action's redirect and the package page: the code and the card still travel, the card draws the result line with the number and takes focus, the top of the page excludes this code so the line shows once; four plants are each red");
    },
  },
];

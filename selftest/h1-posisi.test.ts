/**
 * AR-79 · H1 · L-87, L-04, L-51: POSITION AND TARGET IN WORDS (Daisy's arh1-harapan, lane-daisy-k1-prep eca5c809; Sharon's condition 4: position and state only,
 * never correctness, a key or a result).
 *
 *   H1-L87  the question dots are hidden from the reader (not an image) and the position is said once, in a visually hidden line: «Soal 1 dari 3» / «Question 1 of 3»
 *   H1-L04  the retake page states the target as a sentence, «Target bab ini: 70%.» / «This chapter's target: 70%.», not a lone lowercase word and a figure
 *   H1-L51  a lesson says where the reader is in ONE line, announced politely when the page changes: both counts, or the one that means something, or nothing
 *           (never «Pelajaran 1 dari 1, halaman 1 dari 1»); the top counter and the separate «Halaman 1/2» are gone
 *
 * Each executes the real lookup and, for L-51, the real helper, and reads the source of the screen that uses it; plants break the source one condition at a time.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { t } from "../src/lib/hle";
import { isi } from "../src/lib/isi";
import { kalimatPosisiPelajaran } from "../src/lib/posisi-pelajaran";

const baca = (repoRoot: string, f: string) => readFileSync(join(repoRoot, f), "utf8");
const ITEM = "src/app/belajar/_components/ItemPlayer.tsx";
const ULANG = "src/app/mengajar/[kelas]/ulang/page.tsx";
const LESSON = "src/app/belajar/_components/LessonPlayer.tsx";
const HALAMAN = "src/app/belajar/[tugas]/pelajaran/[pelajaran]/page.tsx";

export function periksaItem(src: string): string[] {
  const salah: string[] = [];
  const dots = /<span className="pin-dots">([\s\S]*?)<\/span>\s*\)\}/.exec(src)?.[0] ?? "";
  if (!dots) return ["the dots of the question player are not found"];
  if (/role="img"/.test(dots)) salah.push("the dots are exposed as an image");
  if (!/<span className="pin-sr">\{isi\(kata\("pretest\.posisi"\), \{ i: index \+ 1, n: paper\.length \}\)\}<\/span>/.test(dots)) salah.push("the position is not said in a hidden line through pretest.posisi");
  if (!/aria-hidden="true"/.test(dots)) salah.push("the dots are not hidden from the reader");
  if (/aria-label=\{`\$\{kata\("pretest\.progress"\)\}/.test(src)) salah.push("the old image label is back");
  return salah;
}
export function periksaUlang(src: string): string[] {
  const salah: string[] = [];
  if (!/\{isi\(s\("mengajar\.ulang\.target_bab"\), \{ n: format\.percent\(bahan\.batas, locale\) \}\)\}/.test(src)) salah.push("the target is not a sentence through mengajar.ulang.target_bab");
  const kelompok = /<fieldset className="pin-ulang-murid"[^>]*>[\s\S]*?<\/fieldset>/.exec(src)?.[0] ?? "";
  if (!/<fieldset className="pin-ulang-murid" aria-describedby=\{bahan\.batas !== null \? "ulang-target" : undefined\}>/.test(kelompok)) salah.push("the Murid group is not described by the target sentence");
  if (!/<p className="pin-hint pin-ulang-target" id="ulang-target">\{isi\(s\("mengajar\.ulang\.target_bab"\)/.test(kelompok)) salah.push("the target sentence is not inside the Murid group");
  const kepala = /<div className="pin-head">[\s\S]*?<\/div>/.exec(src)?.[0] ?? "";
  if (/target_bab/.test(kepala)) salah.push("the target sentence is back in the page head, outside its group");
  if (/\{s\("mengajar\.murid1\.target"\)\} \{format\.percent/.test(src)) salah.push("the lone «target» and figure are back");
  return salah;
}
export function periksaPelajaran(player: string, halaman: string): string[] {
  const salah: string[] = [];
  if (!/<span role="status" aria-live="polite" data-posisi="">\s*\{kalimatPosisiPelajaran\(\{ pelajaranKe: props\.pelajaranKe/.test(player)) salah.push("the one position line is not announced politely");
  if (/\{kata\("lesson\.page_of"\)\} \{page \+ 1\}\/\{pages\.length\}/.test(player)) salah.push("the separate «Halaman n/m» counter is back");
  if (/siklus\.dari/.test(halaman.slice(halaman.indexOf('<div className="pin-head">'), halaman.indexOf("</div>", halaman.indexOf('<div className="pin-head">'))))) salah.push("the top lesson counter is back");
  if (!/pelajaranKe=\{idx \+ 1\}\s*pelajaranTotal=\{all\.length\}/.test(halaman)) salah.push("the page does not pass the lesson position to the player");
  return salah;
}

export const h1PosisiTests: SelfTest[] = [
  {
    id: "H1-L87",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      c.expect(isi(t("pretest.posisi", "learner", { locale: "id" }), { i: 1, n: 3 }) === "Soal 1 dari 3", "the Indonesian position is not «Soal 1 dari 3»");
      c.expect(isi(t("pretest.posisi", "learner", { locale: "en" }), { i: 1, n: 3 }) === "Question 1 of 3", "the English position is not «Question 1 of 3»");
      const src = baca(repoRoot, ITEM);
      const nyata = periksaItem(src);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string]> = [
        ["the dots are an image again", '<span className="pin-dots">', '<span className="pin-dots" role="img" aria-label="x">'],
        ["the hidden line is gone", '<span className="pin-sr">{isi(kata("pretest.posisi"), { i: index + 1, n: paper.length })}</span>', ""],
        ["the dots are not hidden", '                aria-hidden="true"\n                className={`pin-ldot', '                className={`pin-ldot'],
      ];
      for (const [kata, dari, ke] of tanam) {
        if (!src.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaItem(src.replace(dari, ke)).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("the question dots are not an image: they are hidden from the reader and the position is said once in a visually hidden line, «Soal 1 dari 3» and «Question 1 of 3» from the lookup; three plants (an image again, the line gone, the dots not hidden) each turn it red; position only, no correctness");
    },
  },
  {
    id: "H1-L04",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      c.expect(isi(t("mengajar.ulang.target_bab", "educator", { locale: "id" }), { n: "70%" }) === "Target bab ini: 70%.", "the Indonesian target sentence is not «Target bab ini: 70%.»");
      c.expect(isi(t("mengajar.ulang.target_bab", "educator", { locale: "en" }), { n: "70%" }) === "This chapter's target: 70%.", "the English target sentence is not «This chapter's target: 70%.»");
      const src = baca(repoRoot, ULANG);
      const nyata = periksaUlang(src);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string]> = [
        ["the lone word and figure are back", '{isi(s("mengajar.ulang.target_bab"), { n: format.percent(bahan.batas, locale) })}', '{s("mengajar.murid1.target")} {format.percent(bahan.batas, locale)}'],
        ["the sentence loses its figure", '{ n: format.percent(bahan.batas, locale) }', '{ n: "" }'],
        ["the group is no longer described by the sentence", ' aria-describedby={bahan.batas !== null ? "ulang-target" : undefined}', ""],
        ["the sentence stands in the page head again", '<h1 className="pin-h1">', '<p className="pin-meta">{isi(s("mengajar.ulang.target_bab"), { n: "" })}</p><h1 className="pin-h1">'],
        ["the sentence loses its id", ' id="ulang-target"', ""],
        ["the sentence is a plain paragraph, not the group hint", 'className="pin-hint pin-ulang-target"', 'className="pin-meta"'],
      ];
      for (const [kata, dari, ke] of tanam) {
        if (!src.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaUlang(src.replace(dari, ke)).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("the retake page states the target as a sentence, «Target bab ini: 70%.» and «This chapter's target: 70%.» from the lookup, with the formatted figure, and the lone lowercase word and figure are gone; six plants (the old line back, the figure dropped) each turn it red");
    },
  },
  {
    id: "H1-L51",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const k = (pelajaranKe: number, pelajaranTotal: number, halamanKe: number, halamanTotal: number, locale: "id" | "en") => kalimatPosisiPelajaran({ pelajaranKe, pelajaranTotal, halamanKe, halamanTotal }, locale);
      const kasus: Array<[string, string | null, string | null]> = [
        ["lesson 1 of 3, page 1 of 2", k(1, 3, 1, 2, "id"), "Pelajaran 1 dari 3, halaman 1 dari 2"],
        ["lesson 1 of 3, page 1 of 2 (en)", k(1, 3, 1, 2, "en"), "Lesson 1 of 3, page 1 of 2"],
        ["the only lesson, page 2 of 4", k(1, 1, 2, 4, "id"), "Halaman 2 dari 4"],
        ["the only lesson, page 2 of 4 (en)", k(1, 1, 2, 4, "en"), "Page 2 of 4"],
        ["lesson 2 of 3, a one-page lesson", k(2, 3, 1, 1, "id"), "Pelajaran 2 dari 3"],
        ["lesson 2 of 3, a one-page lesson (en)", k(2, 3, 1, 1, "en"), "Lesson 2 of 3"],
        ["the only lesson of one page", k(1, 1, 1, 1, "id"), null],
        ["the only lesson of one page (en)", k(1, 1, 1, 1, "en"), null],
      ];
      for (const [nama, nilai, harapan] of kasus) c.expect(nilai === harapan, `${nama}: «${nilai}», expected «${harapan}»`);
      const player = baca(repoRoot, LESSON), halaman = baca(repoRoot, HALAMAN);
      const nyata = periksaPelajaran(player, halaman);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string, "p" | "h"]> = [
        ["the line is not announced", '<span role="status" aria-live="polite" data-posisi="">', '<span data-posisi="">', "p"],
        ["the old page counter is back", '<span role="status" aria-live="polite" data-posisi="">', '<span>{kata("lesson.page_of")} {page + 1}/{pages.length}</span><span role="status" aria-live="polite" data-posisi="">', "p"],
        ["the top counter is back", '<div className="pin-head">', '<div className="pin-head"><p>{s("siklus.dari")}</p>', "h"],
        ["the page does not pass the position", "pelajaranKe={idx + 1}", "", "h"],
      ];
      for (const [kata, dari, ke, mana] of tanam) {
        const sumber = mana === "p" ? player : halaman;
        if (!sumber.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        const r = mana === "p" ? periksaPelajaran(sumber.replace(dari, ke), halaman) : periksaPelajaran(player, sumber.replace(dari, ke));
        c.expect(r.length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("a lesson says where the reader is in one polite line (both counts, or only the one that means something, or nothing: never «Pelajaran 1 dari 1, halaman 1 dari 1»), in both languages, and the top counter and the separate page counter are gone; four plants (not announced, the old counter, the top counter, the position not passed) each turn it red");
    },
  },
];

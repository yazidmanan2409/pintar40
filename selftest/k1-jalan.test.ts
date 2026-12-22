/**
 * AR-79 · K1 · THE JOURNEY SCRIPT SAYS THE STAGE IT WALKS (Sharon, 15 Dec: the line is the EXACT form per stage, not an alternation, so a K1 regression
 * cannot pass in both registers).
 *
 *   K1-J01  audit/journey.mjs asserts, for the learners of «SD Zayd Pintar Selalu» (an SD word in the school name; Tingkat «Kelas 1», built on the Struktur screen
 *           in S7, reads grade 1), the SD sentence of each learner key the script reads: «diakhiri oleh gurumu pada …» (hasil.diakhiri_guru) and
 *           «Materi baru, kalau ada, muncul di halaman Belajar.» (siklus.habis.isi). The same two keys, executed with t() and no stage, still read «guru Anda» and
 *           «akan muncul» (the «Anda» side, for a school with no SD word: the world has none, its second school is a SMA with no learner walked). Plants: the old
 *           form restored on each line, an alternation, and the SD sentence changed, each turn it red.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { t } from "../src/lib/hle";

/** the journey lines this unit restated, read from the source of audit/journey.mjs */
export function periksaJalan(src: string): string[] {
  const salah: string[] = [];
  if (!/!\/diakhiri oleh gurumu pada \.\+\(WIB\|WITA\|WIT\)\\\.\/\.test\(kalimat\)/.test(src)) salah.push("the sitting-ended sentence is not asserted in its exact SD form «diakhiri oleh gurumu pada …»");
  if (/diakhiri oleh guru Anda pada/.test(src)) salah.push("the old «diakhiri oleh guru Anda pada» is still in the journey script");
  if (/\(guru Anda\|gurumu\)|\(gurumu\|guru Anda\)/.test(src)) salah.push("an alternation «guru Anda|gurumu» would pass in both registers");
  if (!/&& \/Materi baru, kalau ada, muncul di halaman Belajar\\\.\/\.test\(habis\)/.test(src)) salah.push("the «nothing waiting» sentence is not asserted in its exact SD form «Materi baru, kalau ada, muncul di halaman Belajar.»");
  if (/\/akan muncul di halaman Belajar\/\.test\(habis\)/.test(src)) salah.push("the old «akan muncul di halaman Belajar» is still asserted");
  if (!/!!l && \/\^Tidak tersambung ke internet\\\. Jawaban yang belum pasti tersimpan di PINTAR masih di perangkat ini\\\. Biarkan halaman ini terbuka; PINTAR mencoba mengirimnya saat tersambung lagi\\\.\$\/\.test\(l\.tanda\)/.test(src)) salah.push("the offline sentence (J6.8) is not asserted in its exact form «Tidak tersambung ke internet. …»");
  if (/\/\^Kamu sedang luring/.test(src)) salah.push("the old «Kamu sedang luring …» is still asserted by the journey script");
  if (/\/Sedang luring\/\.test\(l\.tanda\)/.test(src)) salah.push("the old «Sedang luring» is still asserted");
  return salah;
}

export const k1JalanTests: SelfTest[] = [
  {
    id: "K1-J01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const sd = (k: string) => t(k as never, "learner", { locale: "id", stage: "SD" });
      // Assessment page words, restated. OLD: with stage SD «Kamu sedang luring. Jawabanmu disimpan dan dikirim saat tersambung lagi.», without
      // «Sedang luring. Jawaban Anda …». NEW: one sentence for every level. WHY: the old one promised that an answer not yet received was saved.
      const LURING = "Tidak tersambung ke internet. Jawaban yang belum pasti tersimpan di PINTAR masih di perangkat ini. Biarkan halaman ini terbuka; PINTAR mencoba mengirimnya saat tersambung lagi.";
      c.expect(sd("sync.offline") === LURING && t("sync.offline", "learner", { locale: "id" }) === LURING, "sync.offline: the sentence with stage SD or without is not what the journey line pins");
      const tanpa = (k: string) => t(k as never, "learner", { locale: "id" });
      c.expect(/diakhiri oleh gurumu pada \{waktu\}\./.test(sd("hasil.diakhiri_guru")) && !/Anda/.test(sd("hasil.diakhiri_guru")), "hasil.diakhiri_guru with stage SD is not the «gurumu» sentence");
      c.expect(/diakhiri oleh guru Anda pada \{waktu\}\./.test(tanpa("hasil.diakhiri_guru")), "hasil.diakhiri_guru with no stage no longer reads «guru Anda» (the school with no SD word)");
      c.expect(sd("siklus.habis.isi").includes("Materi baru, kalau ada, muncul di halaman Belajar.") && !/Anda|akan muncul/.test(sd("siklus.habis.isi")), "siklus.habis.isi with stage SD is not the SD sentence");
      c.expect(/untuk Anda sudah selesai/.test(tanpa("siklus.habis.isi")) && /akan muncul di halaman Belajar/.test(tanpa("siklus.habis.isi")), "siklus.habis.isi with no stage no longer reads «untuk Anda» and «akan muncul»");
      const src = readFileSync(join(repoRoot, "audit/journey.mjs"), "utf8");
      const nyata = periksaJalan(src);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, string, string]> = [
        ["the old «guru Anda» form restored", "/diakhiri oleh gurumu pada .+(WIB|WITA|WIT)\\./.test(kalimat)", "/diakhiri oleh guru Anda pada .+(WIB|WITA|WIT)\\./.test(kalimat)"],
        ["an alternation instead of the exact form", "/diakhiri oleh gurumu pada .+(WIB|WITA|WIT)\\./.test(kalimat)", "/diakhiri oleh (guru Anda|gurumu) pada .+(WIB|WITA|WIT)\\./.test(kalimat)"],
        ["the old «akan muncul» restored", "/Materi baru, kalau ada, muncul di halaman Belajar\\./.test(habis)", "/akan muncul di halaman Belajar/.test(habis)"],
        ["the old «Sedang luring» restored", "/^Tidak tersambung ke internet\\. Jawaban yang belum pasti tersimpan di PINTAR masih di perangkat ini\\. Biarkan halaman ini terbuka; PINTAR mencoba mengirimnya saat tersambung lagi\\.$/.test(l.tanda)", "/Sedang luring/.test(l.tanda)"],
        ["the old offline sentence restored", "/^Tidak tersambung ke internet\\. Jawaban yang belum pasti tersimpan di PINTAR masih di perangkat ini\\. Biarkan halaman ini terbuka; PINTAR mencoba mengirimnya saat tersambung lagi\\.$/.test(l.tanda)", "/^Kamu sedang luring\\. Jawabanmu disimpan dan dikirim saat tersambung lagi\\.$/.test(l.tanda)"],
        ["the SD sentence changed", "Materi baru, kalau ada, muncul di halaman Belajar", "Materi baru, kalau ada, tampil di halaman Belajar"],
      ];
      for (const [kata, dari, ke] of tanam) {
        if (!src.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        c.expect(periksaJalan(src.replace(dari, ke)).length > 0, `plant not caught: ${kata}`);
      }
      return c.verdict("audit/journey.mjs asserts the exact SD sentences for the learners of «SD Zayd Pintar Selalu» («diakhiri oleh gurumu pada …», «Materi baru, kalau ada, muncul di halaman Belajar.»), the same keys executed with no stage still read «guru Anda», «untuk Anda» and «akan muncul» (the Anda side), and four plants (the old form restored on each line, an alternation, the SD sentence changed) each turn it red");
    },
  },
];

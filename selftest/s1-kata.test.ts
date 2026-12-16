/**
 * AR-79 · S1 · THE WORDS (Daisy's ARS1-KATA.md and alat/ars1-harapan.json, 16 Dec, eleven keys; Sharon's S1 ruling).
 *
 *   S1-K01  the eleven texts, Indonesian and English, are exactly the expected ones in src/lib/hle.ts: the accepted-draft line, the
 *           key-correction page's «pengerjaan» (never «sesi» for a sitting) and its singular forms, the L-125 sentence that says the
 *           statement is unticked and describes nothing that matched; a plant changes
 *           one character of each of three texts and is red.
 *   S1-K02  the key-correction page tells a sitting count of one in its own sentence: kalimatDampak run on 1, 2 and 0 in both
 *           languages (never «1 sittings»), and the two other readers (the confirmation question, the «done» line, the open
 *           count) choose the singular key at one, read in the page's and the component's source.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { t, type HleEvent } from "../src/lib/hle";
import { kalimatDampak } from "../src/lib/soal-layar";

/** Daisy's expected text, as sent (ars1-harapan.json @ lane-daisy-k1-prep bf153073): key → [id, en] */
export const HARAPAN: Record<string, [string, string]> = {
  "studio.ai.diterima_baris": ["Soal {i} diterima.", "Question {i} accepted."],
  "studio.kunci.dampak": ["Soal ini ada di {n} pengerjaan yang sudah selesai. Jumlah sekolah: {k}.", "This question is in {n} finished sittings. Schools: {k}."],
  "studio.kunci.dampak.bila": ["Bila kunci diperbaiki: {a} hasil berubah · {b} keputusan target berubah · {c} sertifikat akan ditinjau sekolahnya · {d} sertifikat baru dapat diterbitkan.", "If the key is corrected: results that change: {a} · target decisions that change: {b} · certificates their schools will review: {c} · new certificates that can be issued: {d}."],
  "studio.kunci.dampak.kosong": ["Tidak ada pengerjaan selesai yang memakai soal ini. Perbaikan berlaku untuk pengerjaan berikutnya.", "No finished sitting used this question. The correction applies to the next sittings."],
  "studio.kunci.dampak.satu": ["Soal ini ada di 1 pengerjaan yang sudah selesai. Jumlah sekolah: {k}.", "This question is in 1 finished sitting. Schools: {k}."],
  "studio.kunci.dampak.terbuka": ["{n} pengerjaan yang belum selesai dihitung dengan kunci yang benar saat selesai.", "{n} sittings not yet finished are scored with the correct key when they finish."],
  "studio.kunci.dampak.terbuka.satu": ["1 pengerjaan yang belum selesai dihitung dengan kunci yang benar saat selesai.", "1 sitting not yet finished is scored with the correct key when it finishes."],
  "studio.kunci.konfirmasi.tanya": ["Hasil {n} pengerjaan dihitung ulang. Hasil asli tetap tersimpan.", "The results of {n} sittings are recalculated. The original results are kept."],
  "studio.kunci.konfirmasi.tanya.satu": ["Hasil 1 pengerjaan dihitung ulang. Hasil asli tetap tersimpan.", "The result of 1 sitting is recalculated. The original result is kept."],
  "studio.kunci.selesai.satu": ["Selesai. 1 hasil dihitung ulang pada {waktu}. Hasil asli dan jawaban murid tetap tersimpan.", "Done. 1 result recalculated at {waktu}. The original result and the students' answers are kept."],
  "galat.ai_data_pribadi": ["Sumber ini tidak dapat dikirim. Pernyataan hak tidak dicentang lagi. Periksa sumbernya, centang pernyataan itu lagi, lalu coba lagi.", "This source could not be sent. The rights statement has been unticked. Check the source, tick the statement again, then try again."],
};

/** the texts that differ from the expected ones, as «key (language)» */
export function bedaDariHarapan(baca: (k: string, l: "id" | "en") => string): string[] {
  const beda: string[] = [];
  for (const [k, [id, en]] of Object.entries(HARAPAN)) {
    if (baca(k, "id") !== id) beda.push(`${k} (id)`);
    if (baca(k, "en") !== en) beda.push(`${k} (en)`);
  }
  return beda;
}
const baca = (k: string, l: "id" | "en") => t(k as HleEvent, "staff", { locale: l });

export const s1KataTests: SelfTest[] = [
  {
    id: "S1-K01",
    requires: [],
    run: async () => {
      const c = new Checks();
      const beda = bedaDariHarapan(baca);
      c.expect(beda.length === 0, `texts that are not Daisy's: ${beda.join(", ")}`);
      // the sentence of L-125 describes nothing that matched, and says what the form did
      c.expect(!/nama|data murid|name|student/i.test(baca("galat.ai_data_pribadi", "id") + baca("galat.ai_data_pribadi", "en")), "the L-125 sentence describes what matched");
      for (const [k] of Object.entries(HARAPAN).filter(([k]) => k.startsWith("studio.kunci."))) {
        c.expect(!/\bsesi\b|sittings?\b.*\b1\b|\b1 sittings\b/i.test(baca(k, "id")) , `${k} still says «sesi»`);
      }
      for (const k of ["studio.kunci.dampak.satu", "studio.kunci.dampak.terbuka.satu", "studio.kunci.konfirmasi.tanya.satu", "studio.kunci.selesai.satu"]) {
        c.expect(!/\bsittings\b/.test(baca(k, "en")), `${k} says «sittings» for one`);
      }
      for (const k of ["studio.ai.diterima_baris", "galat.ai_data_pribadi", "studio.kunci.dampak.bila"]) {
        const tanam = (kk: string, l: "id" | "en") => baca(kk, l).replace(/e/, "E");
        c.expect(bedaDariHarapan((kk, l) => (kk === k ? tanam(kk, l) : baca(kk, l))).length > 0, `plant not caught: one character of ${k} changed`);
      }
      return c.verdict("reads the copy table src/lib/hle.ts (the eleven texts, Indonesian and English, of Daisy's ARS1 words: the accepted-draft line, the key-correction page's «pengerjaan» and its singular forms, the impact line's English sentence, the L-125 sentence that says the statement is unticked and describes nothing that matched) and finds each exactly the expected text; no key-correction text says «sesi» and none of the singular English forms says «sittings»; three plants (one character of three texts changed) are each red");
    },
  },
  {
    id: "S1-K02",
    requires: [],
    run: async (ctx) => {
      const c = new Checks();
      const dasar = { sesi_selesai: 0, sekolah: 1, hasil_berubah: 0, putusan_target_berubah: 0, sertifikat_ditinjau: 0, sertifikat_baru_layak: 0 };
      for (const l of ["id", "en"] as const) {
        const s = (k: HleEvent) => t(k, "staff", { locale: l });
        const satu = kalimatDampak({ ...dasar, sesi_selesai: 1 }, s, String)[0] ?? "";
        const dua = kalimatDampak({ ...dasar, sesi_selesai: 2 }, s, String)[0] ?? "";
        c.expect(satu === (l === "id" ? "Soal ini ada di 1 pengerjaan yang sudah selesai. Jumlah sekolah: 1." : "This question is in 1 finished sitting. Schools: 1."), `one (${l}): «${satu}»`);
        c.expect(dua === (l === "id" ? "Soal ini ada di 2 pengerjaan yang sudah selesai. Jumlah sekolah: 1." : "This question is in 2 finished sittings. Schools: 1."), `two (${l}): «${dua}»`);
        c.expect(!/1 sittings/.test(satu), `one says «1 sittings» (${l})`);
      }
      const halaman = readFileSync(join(ctx.repoRoot, "src", "app", "studio", "tinjau", "kunci", "[koreksi]", "page.tsx"), "utf8");
      const kerja = readFileSync(join(ctx.repoRoot, "src", "components", "studio", "SoalKerja.tsx"), "utf8");
      c.expect(/d\.sesi_selesai === 1 \? isi\(s\("studio\.kunci\.selesai\.satu"\)/.test(halaman), "the «done» line does not take its singular at one");
      c.expect(/d\.sesi_selesai === 1 \? s\("studio\.kunci\.konfirmasi\.tanya\.satu"\)/.test(halaman), "the confirmation question does not take its singular at one");
      c.expect(/dampak\.sesi_terbuka === 1 \? s\("studio\.kunci\.dampak\.terbuka\.satu"\)/.test(kerja), "the open-sittings line does not take its singular at one");
      const punyaSatu = (h: string, k: string) =>
        /d\.sesi_selesai === 1 \? isi\(s\("studio\.kunci\.selesai\.satu"\)/.test(h) && /d\.sesi_selesai === 1 \? s\("studio\.kunci\.konfirmasi\.tanya\.satu"\)/.test(h)
        && /dampak\.sesi_terbuka === 1 \? s\("studio\.kunci\.dampak\.terbuka\.satu"\)/.test(k);
      c.expect(punyaSatu(halaman, kerja), "a singular choice is missing");
      for (const [kata, sumber, dari] of [
        ["the done line loses its singular", halaman, 'd.sesi_selesai === 1 ? isi(s("studio.kunci.selesai.satu")'],
        ["the confirmation loses its singular", halaman, 'd.sesi_selesai === 1 ? s("studio.kunci.konfirmasi.tanya.satu")'],
        ["the open line loses its singular", kerja, 'dampak.sesi_terbuka === 1 ? s("studio.kunci.dampak.terbuka.satu")'],
      ] as const) {
        if (!sumber.includes(dari)) throw new Error(`PLANT_MISSED: ${kata}`);
        const rusak = sumber.replace(dari, dari.replace("=== 1", "=== 99"));
        c.expect(!(sumber === halaman ? punyaSatu(rusak, kerja) : punyaSatu(halaman, rusak)), `plant not caught: ${kata}`);
      }
      return c.verdict("executes kalimatDampak (src/lib/soal-layar.ts) on one and two finished sittings in both languages with the real copy table («1 finished sitting», never «1 sittings»; «1 pengerjaan»), and reads the key-correction page's and SoalKerja's source: the «done» line, the confirmation question and the open-sittings line each take their singular key at a count of one; three plants (each singular choice moved off one) are each red");
    },
  },
];

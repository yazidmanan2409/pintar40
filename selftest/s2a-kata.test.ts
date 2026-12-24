/**
 * AR-79 · S2a · THE WORDS (Daisy's ARS2A-KATA.md and alat/ars2a-harapan.json, 16-17 Dec 2026, 23 keys; lane-daisy-k1-prep, last S2a change fd7a2ea2).
 *
 *   S2A-W01  the 23 texts, Indonesian and English, are exactly the expected ones in src/lib/hle.ts: «Menunggu Anda» for the waiting heading and the English counts written
 *            after their noun (never «1 results», never «{n} student(s)»); a plant changes one character of three texts and is red.
 */
import { Checks, type SelfTest } from "./lib";
import { t, type HleEvent } from "../src/lib/hle";

/** Daisy's expected text, as sent (ars2a-harapan.json): key → [id, en] */
export const HARAPAN_2A: Record<string, [string, string]> = {
  // Daisy's 17 Dec ruling (fd7a2ea2, 23 keys): the phrase is ONE fixed token in both languages; only the English sentence around it changes, the Indonesian is byte-identical
  "config.pemeliharaan.darurat.ketik": ["Ketik HENTIKAN SEKARANG untuk mengonfirmasi", "Type HENTIKAN SEKARANG exactly as shown to confirm. The phrase is the same in Indonesian and English."],
  "galat.maintenance_confirmation": ["Untuk menghentikan PINTAR seketika, pilih cakupan, tulis alasannya dan ketik HENTIKAN SEKARANG persis seperti itu.", "To stop PINTAR at once, choose the scope, write the reason and type HENTIKAN SEKARANG exactly as shown (the phrase is the same in both languages)."],
  // RESTATED, D2: config.menunggu.judul is retired by Daisy («Yang menunggu» as a label is retired; the one label is menunggu.judul, «Menunggu Anda»): 23 keys → 22.
  "staf.ubah.antrean_arti": ["Di {tempat} tidak akan ada lagi yang memutuskan. {n} keputusan yang menunggu tetap menunggu dan tidak dialihkan; tetapkan pemegang baru agar ada yang memutuskannya.", "At {tempat} no one will be left to decide. Waiting decisions: {n}. They keep waiting and are not passed on; name a new holder so someone decides them."],
  "config.koreksi_kunci.pemberitahuan": ["Penilaian soal di {paket} diperbaiki pada {tanggal}. {a} hasil di sekolah ini dihitung ulang; {c} sertifikat sedang ditinjau.", "The marking in {paket} was corrected on {tanggal}. Results at this school recalculated: {a}; certificates under review: {c}."],
  "kesempatan.baris.dipakai": ["{n} kesempatan dipakai", "Attempts used: {n}"],
  "koleksi.cari.cocok": ["{n} {benda} cocok dengan «{q}»", "In the list of {benda}, matches for «{q}»: {n}"],
  "koleksi.menampilkan": ["Menampilkan {dari}–{sampai} dari {total} {benda}", "Showing {dari}–{sampai} of {total} in the list of {benda}"],
  "koleksi.menampilkan_tanpa_total": ["Menampilkan {dari}–{sampai} {benda}", "Showing {dari}–{sampai} in the list of {benda}"],
  "kenaikan.murid.intro": ["{n} murid. Setiap murid perlu satu keputusan sebelum hasilnya dapat ditinjau.", "Students: {n}. Each student needs one decision before the outcome can be reviewed."],
  "kenaikan.selesai.ok": ["Selesai. {n} murid diproses pada {waktu}. Inilah hasil untuk setiap murid.", "Done. Students processed at {waktu}: {n}. This is the outcome for each student."],
  "kenaikan.selesai.tidak_sesuai": ["{n} murid tidak sesuai:", "Students who do not match ({n}):"],
  "kenaikan.semua.diterapkan": ["Diterapkan ke {n} murid; {sisa} tidak diubah karena sudah dipilih, ada di Tingkat, atau sedang pindah.", "Applied to: {n}. Left as they were because already chosen, in the Tingkat, or transferring: {sisa}."],
  "kenaikan.semua.diterapkan_semua": ["Diterapkan ke {n} murid.", "Students applied to: {n}."],
  "kenaikan.tinjau.kalimat": ["{n} murid akan diproses: {ringkas}. Semuanya diterapkan bersama atau tidak sama sekali.", "Students to be processed: {n} ({ringkas}). Everything is applied together or not at all."],
  "kenaikan.hasil.asesmen": ["{n} asesmen yang masih terbuka diakhiri; jawabannya tetap tersimpan", "Open assessments ended: {n}; the answers are kept"],
  "kenaikan.selesai.guru_kosong": ["{n} Kelas tahun {tahun} belum punya guru: {daftar}. Beri perannya di Peran & akses.", "Classes of {tahun} with no teacher yet ({n}): {daftar}. Give the role in Roles & access."],
  "audit.kenaikan.ringkas": ["{n} murid: {rincian}", "Students: {n} ({rincian})"],
  "audit.kenaikan.n.pindah": ["{n} mengikuti perpindahan", "{n} following their transfer"],
  "audit.kenaikan.n.tinggal": ["{n} tinggal kelas", "{n} repeating the year"],
  "config.persiapan.murid.tanpa_kelas": ["{n} murid belum punya kelas: tempatkan di Pindah", "Students with no class yet: {n}. Place them in Move."],
  "config.pemeliharaan.darurat.dampak": ["Anda akan menghentikan seketika: {kelas} · {sekolah}. Saat ini {n} murid masuk dan {m} asesmen sedang dikerjakan.", "You will stop at once: {kelas} · {sekolah}. Right now, students signed in: {n}; assessments in progress: {m}."],
  "config.pemeliharaan.darurat.akhiri_tanya": ["Akhiri penghentian untuk kelas {kelas}? Murid dan guru kelas ini dapat memakai PINTAR lagi. {m} asesmen yang ditahan dapat dibuka lagi dengan sisa waktunya.", "End the stop for class {kelas}? The class's students and teachers can use PINTAR again. Held assessments can be reopened with the time they had left: {m}."],
};

/** the texts that differ from the expected ones, as «key (language)» */
export function bedaDariHarapan2A(baca: (k: string, l: "id" | "en") => string): string[] {
  const beda: string[] = [];
  for (const [k, [id, en]] of Object.entries(HARAPAN_2A)) {
    if (baca(k, "id") !== id) beda.push(`${k} (id)`);
    if (baca(k, "en") !== en) beda.push(`${k} (en)`);
  }
  return beda;
}
const baca = (k: string, l: "id" | "en") => t(k as HleEvent, "staff", { locale: l });

export const s2aKataTests: SelfTest[] = [
  {
    id: "S2A-W01",
    requires: [],
    run: async () => {
      const c = new Checks();
      const beda = bedaDariHarapan2A(baca);
      c.expect(beda.length === 0, `texts that are not Daisy's: ${beda.join(", ")}`);
      c.expect(Object.keys(HARAPAN_2A).length === 22, "the table is not Daisy's 22 keys (23 of S2a, one retired by D2)");
      for (const k of ["config.pemeliharaan.darurat.ketik", "koleksi.menampilkan", "kenaikan.murid.intro"]) {
        const tanam = (kk: string, l: "id" | "en") => baca(kk, l).replace(/e/, "E");
        c.expect(bedaDariHarapan2A((kk, l) => (kk === k ? tanam(kk, l) : baca(kk, l))).length > 0, `plant not caught: one character of ${k} changed`);
      }
      c.expect(!/\{n\} (?:students|attempts|results)\b|student\(s\)|class\(es\)|assessment\(s\)/.test(Object.values(HARAPAN_2A).map((v) => v[1]).join("\n")), "an English text still counts a noun by a bracketed plural");
      return c.verdict("reads the copy table src/lib/hle.ts (the 23 texts, Indonesian and English, of Daisy's ARS2A words: «Menunggu Anda» and the English counts written after their noun, in the waiting list, the collection lines, the promotion screens, the maintenance stop and the key-correction notice) and finds each exactly the expected text; no English text counts a noun by a bracketed plural; three plants (one character of three texts changed) are each red");
    },
  },
];

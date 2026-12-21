/**
 * AR-79 · S3b · DAISY'S KEYS FOR BLOCK 05, THE TALLY AND THE PARTICIPANT FORMS (spec docs/post-4.1/S3B-SPEC.md S3B-U09; Daisy's S3B-KATA.md, lane-daisy-k1-prep @ 373a30665, alat/ars3b-harapan.json and
 * alat/ars3b-sd-harapan.json, copied exactly). Red first on main: none of the seventeen keys exists there.
 *
 *   S3B-U09  the seventeen keys exist in ID and EN with Daisy's exact text; the four primary-school rows read as hers (EN unchanged); the four sertifikat.* keys carry NO primary-school row (the list and
 *            the card stay «Anda»); a learner who is not in primary school reads the standard text; the standard rows hold no «murid», «kelas» or «kamu» (so a professional-learning participant reads them too);
 *            the unmet-condition lines are lines of words, never a count; a retired key is not put back is held by the existing K1 and S3a keys tests
 */
import { Checks, type SelfTest } from "./lib";
import { t, type HleEvent } from "../src/lib/hle";

export const HARAPAN_S3B: Array<[string, string, string]> = [
  ["hasil.syarat.persen", "Persentase penguasaan memenuhi target", "Mastery percentage meets the target"],
  ["hasil.syarat.gerbang", "Soal penting dijawab tepat", "Important questions answered correctly"],
  ["hasil.syarat.terpenuhi", "Terpenuhi.", "Met."],
  ["hasil.syarat.belum", "Belum terpenuhi.", "Not met yet."],
  ["hasil.syarat.persen_belum_arti", "Persentase penguasaan Anda masih di bawah target.", "Your mastery percentage is still below the target."],
  ["hasil.syarat.gerbang_belum_arti", "Masih ada soal penting yang belum Anda jawab dengan tepat.", "An important question has not been answered correctly yet."],
  ["hasil.syarat.satu_belum", "Satu dari dua syarat belum terpenuhi.", "One of the two conditions is not met yet."],
  ["hasil.syarat.dua_belum", "Dua syarat belum terpenuhi.", "Neither condition is met yet."],
  ["hasil.tepat_dari", "{n} dari {m} soal dijawab tepat.", "Questions answered correctly: {n} of {m}."],
  ["hasil.tepat_dari.catatan", "Kesempatan ke-{n}. Ini jumlah keseluruhan, bukan hasil tiap soal.", "Attempt {n}. This is the overall number, not the result of each question."],
  ["hasil.target.belum_arti_peserta", "Bab ini sudah selesai dikerjakan, tetapi penguasaannya masih di bawah target. Pelajari lagi bagian di bawah ini, lalu tanyakan kepada fasilitator langkah berikutnya.", "This chapter is finished, but its mastery is still below the target. Review the parts below, then ask the facilitator what comes next."],
  ["hasil.ulang_boleh_peserta", "Uji Penguasaan ini belum dapat dikerjakan lagi.", "This Mastery Check can't be taken again yet."],
  ["hasilbelajar.berikutnya_baca_lagi_peserta", "Baca lagi bagian yang ditandai «baca lagi» ({daftar}), lalu tanyakan kepada fasilitator langkah berikutnya.", "Read again the parts marked «read again» ({daftar}), then ask your facilitator for the next step."],
  ["hasilbelajar.berikutnya_ulang_peserta", "Pelajari lagi bagian yang ditandai «pelajari lagi» ({daftar}), lalu tanyakan kepada fasilitator langkah berikutnya.", "Study again the parts marked «study again» ({daftar}), then ask your facilitator for the next step."],
  ["hasil.target.belum_gerbang_peserta", "Persentase penguasaan bab ini sudah memenuhi target, tetapi ada soal penting yang belum dijawab dengan tepat. Karena itu Uji Penguasaan ini belum lulus. Tanyakan kepada fasilitator Anda langkah berikutnya.", "Your mastery percentage for this chapter meets the target, but an important question was not answered correctly. So this Mastery Check is not passed yet. Ask your facilitator about the next step."],
  ["siklus.habis.belum_isi_peserta", "Belum ada kesempatan tambahan untuk Uji Penguasaan ini.", "There is no extra attempt for this Mastery Check yet."],
  ["siklus.habis.belum_beranda_peserta", "Hasil tiap bab tertulis di bawah. Belum ada kesempatan tambahan untuk Uji Penguasaan.", "Each chapter's result is shown below. There is no extra attempt for the Mastery Check yet."],
];
export const HARAPAN_SD_S3B: Array<[string, string, string]> = [
  ["hasil.syarat.terpenuhi", "Sudah terpenuhi.", "Met."],
  ["hasil.syarat.persen_belum_arti", "Persentase penguasaanmu masih di bawah target.", "Your mastery percentage is still below the target."],
  ["hasil.syarat.gerbang_belum_arti", "Masih ada soal penting yang belum kamu jawab dengan tepat.", "An important question has not been answered correctly yet."],
  ["hasil.tepat_dari.catatan", "Kesempatan ke-{n}. Ini jumlah semuanya, bukan hasil tiap soal.", "Attempt {n}. This is the overall number, not the result of each question."],
];
export const TANPA_BARIS_SD_S3B: string[] = ["sertifikat.daftar.pengantar", "sertifikat.daftar.kosong", "sertifikat.daftar.terbit", "sertifikat.daftar.selesai"];

export function periksaKunciS3b(ambil: (k: string, locale: "id" | "en", tahap?: "SD") => string, ada: (k: string, tahap: "SD") => boolean): string[] {
  const m: string[] = [];
  for (const [k, id, en] of HARAPAN_S3B) {
    if (ambil(k, "id") !== id) m.push(`keys: S3B-U09: ${k} (ID) is «${ambil(k, "id")}», Daisy's is «${id}»`);
    if (ambil(k, "en") !== en) m.push(`keys: S3B-U09: ${k} (EN) is «${ambil(k, "en")}», Daisy's is «${en}»`);
    if (/\bmurid\b|\bkelas\b|\bkamu\b|\bstudents?\b|\bclass\b/i.test(`${ambil(k, "id")} ${ambil(k, "en")}`) && !k.endsWith("_peserta")) m.push(`keys: S3B-U09: ${k}: a standard row names «murid», «kelas» or «kamu»`);
  }
  for (const [k, id, en] of HARAPAN_SD_S3B) {
    if (ambil(k, "id", "SD") !== id) m.push(`keys: S3B-U09: ${k} (ID, primary school) is «${ambil(k, "id", "SD")}», Daisy's is «${id}»`);
    if (ambil(k, "en", "SD") !== en) m.push(`keys: S3B-U09: ${k} (EN, primary school) is «${ambil(k, "en", "SD")}», Daisy's is «${en}»`);
    if (ambil(k, "id") === ambil(k, "id", "SD") && k !== "hasil.syarat.terpenuhi") m.push(`keys: S3B-U09: ${k}: the primary-school row reads as the standard row`);
  }
  for (const k of TANPA_BARIS_SD_S3B) if (ada(k, "SD")) m.push(`keys: S3B-U09: ${k} has a primary-school row; the certificate list stays «Anda» for everyone`);
  return m;
}

export const s3bKunciTests: SelfTest[] = [
  {
    id: "S3B-U09", requires: [],
    run: async () => {
      const c = new Checks();
      const ambil = (k: string, locale: "id" | "en", tahap?: "SD") => t(k as HleEvent, "learner", { locale, stage: tahap });
      const ada = (k: string, tahap: "SD") => ambil(k, "id", tahap) !== ambil(k, "id");
      c.expect(HARAPAN_S3B.length === 17 && HARAPAN_SD_S3B.length === 4 && TANPA_BARIS_SD_S3B.length === 4, "Daisy's tables are not the seventeen, four and four of her record");
      const salah = periksaKunciS3b(ambil, ada);
      c.expect(salah.length === 0, salah.join(" | "));
      // plants on the checker
      const bagus = (k: string, l: "id" | "en", th?: "SD") => { const sd = th ? HARAPAN_SD_S3B.find((x) => x[0] === k) : undefined; const r = sd ?? HARAPAN_S3B.find((x) => x[0] === k); return r ? (l === "id" ? r[1] : r[2]) : ""; };
      c.expect(periksaKunciS3b(bagus, () => false).filter((x) => !/primary-school row reads as the standard row/.test(x)).length === 0, "the checker flags Daisy's own text");
      const tolak = (kata: string, hasil: string[], kunci: RegExp) => c.expect(hasil.length > 0 && kunci.test(hasil.join(" | ")), `plant not caught: ${kata} (got: ${hasil.join(" | ") || "nothing"})`);
      tolak("a missing key", periksaKunciS3b((k, l, th) => (k === "hasil.syarat.belum" ? "" : bagus(k, l, th)), () => false), /hasil\.syarat\.belum \(ID\)/);
      tolak("an English key changed", periksaKunciS3b((k, l, th) => (k === "hasil.tepat_dari" && l === "en" ? "x" : bagus(k, l, th)), () => false), /hasil\.tepat_dari \(EN\)/);
      tolak("a primary-school row not set", periksaKunciS3b((k, l, th) => (th && k === "hasil.syarat.persen_belum_arti" ? bagus(k, l) : bagus(k, l, th)), () => false), /primary school\) is/);
      tolak("a certificate list key given a primary-school row", periksaKunciS3b(bagus, (k) => k === "sertifikat.daftar.kosong"), /certificate list stays «Anda»/);
      tolak("«kamu» in a standard row", periksaKunciS3b((k, l, th) => (k === "hasil.syarat.gerbang" && l === "id" && !th ? "Soal penting kamu jawab" : bagus(k, l, th)), () => false), /names «murid», «kelas» or «kamu»/);
      return c.verdict("Daisy's seventeen keys for S3b (block 05's two conditions, their states and unmet lines and the two aggregates, the tally sentence and its attempt line, and the five participant «fasilitator» forms), ID and EN, with her exact text (alat/ars3b-harapan.json); her four primary-school rows for the stage table read as hers and her four sertifikat.* keys carry no primary-school row (alat/ars3b-sd-harapan.json); the standard rows hold no «murid», «kelas» or «kamu», so a professional-learning participant reads the same rows; plants: a missing key, a changed English text, a primary-school row not set, a primary-school row on the certificate list, and «kamu» in a standard row are each red");
    },
  },
];

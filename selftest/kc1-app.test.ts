/**
 * KC1 · a confirmed key correction leaves a class that has started on its test: the page and the words (migration 20270131100000).
 *
 *   KC1-A01  Daisy's KC1 lines (the confirmation, the result, the school notice's classes line, the audit action) and the reworded school notice have exactly her Indonesian and English text (are3a-harapan.json,
 *            lane-daisy e57ffb50)
 *   KC1-A02  the correction page draws the confirmation line beside the question, and the result line only above 0, «satu» for one and
 *            «banyak» with the count for more
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };

export const kc1AppTests: SelfTest[] = [
  {
    id: "KC1-A01",
    run: async (ctx) => {
      const c = new Checks();
      const src = baca(ctx.repoRoot, "src/lib/hle.ts");
      const harap: Record<string, [string, string]> = {
        "studio.kunci.konfirmasi.kelas_mulai": ["Kelas yang muridnya sudah mulai mengerjakan tes ini tetap mengerjakan tes yang sama, dan hasilnya tetap dinilai dengan kunci yang diperbaiki. Hanya kelas yang belum mulai yang berpindah ke terbitan yang diperbaiki.", "Classes whose students have already started this test keep working on the same test, and their results are still marked with the corrected key. Only classes that have not started move to the corrected release."],
        "studio.kunci.selesai.kelas_mulai.satu": ["1 penugasan kelas sudah dimulai, jadi tetap memakai tes yang sama; hasilnya tetap dinilai dengan kunci yang diperbaiki.", "1 class assignment had already started, so it stays on the same test; its results are still marked with the corrected key."],
        "studio.kunci.selesai.kelas_mulai.banyak": ["{n} penugasan kelas sudah dimulai, jadi tetap memakai tes yang sama; hasilnya tetap dinilai dengan kunci yang diperbaiki.", "{n} class assignments had already started, so they stay on the same test; their results are still marked with the corrected key."],
        "config.koreksi_kunci.pemberitahuan.kelas_tetap.satu": ["Kelas yang tetap memakai tes yang sama: {kelas}. Hasilnya tetap dinilai dengan kunci yang diperbaiki.", "The class that stays on the same test: {kelas}. Its results are still marked with the corrected key."],
        "config.koreksi_kunci.pemberitahuan.kelas_tetap.banyak": ["Kelas yang tetap memakai tes yang sama: {kelas}. Hasilnya tetap dinilai dengan kunci yang diperbaiki.", "The classes that stay on the same test: {kelas}. Their results are still marked with the corrected key."],
        "audit.aksi.LEARNING_RELEASE_LEFT": ["Kelas tetap memakai tes yang sama setelah kunci jawaban diperbaiki", "Class stayed on the same test after an answer-key correction"],
        "config.koreksi_kunci.pemberitahuan.tanpa_hasil": ["Penilaian soal di {paket} diperbaiki pada {tanggal}. Tidak ada hasil di sekolah ini yang perlu dihitung ulang.", "The marking in {paket} was corrected on {tanggal}. No result at this school needed recalculating."],
        "config.koreksi_kunci.pemberitahuan": ["Penilaian soal di {paket} diperbaiki pada {tanggal}. {a} hasil di sekolah ini dihitung ulang; {c} sertifikat sedang ditinjau.", "The marking in {paket} was corrected on {tanggal}. Results at this school recalculated: {a}; certificates under review: {c}."],  // RESTATED, S2a: Daisy's ARS2A English (a count after its noun, never «1 results»)
      };
      for (const [k, [id, en]] of Object.entries(harap)) {
        c.expect(src.includes(`"${k}": { default: ${JSON.stringify(id)}, en: ${JSON.stringify(en)} }`), `${k} is not Daisy's text in hle.ts`);
      }
      c.expect(!src.includes("Penilaian satu soal di {paket}"), "the retired «satu soal» notice is still in hle.ts");
      return c.verdict("Daisy's three KC1 lines and the reworded school notice have exactly her Indonesian and English text");
    },
  },
  {
    id: "KC1-A02",
    run: async (ctx) => {
      const c = new Checks();
      const src = baca(ctx.repoRoot, "src/app/studio/tinjau/kunci/[koreksi]/page.tsx");
      c.expect(src.includes('s("studio.kunci.konfirmasi.kelas_mulai")') && src.indexOf("studio.kunci.konfirmasi.kelas_mulai") < src.indexOf("studio.kunci.konfirmasi.ya"),
        "the confirmation step does not carry the started-classes line before its button");
      c.expect(/\(d\.penugasan_dilewati \?\? 0\) > 0/.test(src), "the result line is not guarded at 0");
      c.expect(src.includes("studio.kunci.selesai.kelas_mulai.satu") && src.includes("studio.kunci.selesai.kelas_mulai.banyak") && src.includes('n: angka(d.penugasan_dilewati'),
        "the result does not choose «satu» or «banyak» with the count");
      return c.verdict("the correction page's source draws the confirmation line before the button and the result line only above 0, by count");
    },
  },
  {
    id: "KC1-A03",
    run: async (ctx) => {
      const c = new Checks();
      const src = baca(ctx.repoRoot, "src/app/konfigurasi/page.tsx");
      c.expect(src.includes("config.koreksi_kunci.pemberitahuan.kelas_tetap.satu") && src.includes("config.koreksi_kunci.pemberitahuan.kelas_tetap.banyak"),
        "the school notice does not draw the classes line, «satu» or «banyak»");
      c.expect(/n\.jumlah_dilewati > 0/.test(src) && src.includes('{ kelas: n.kelas_dilewati.join(", ") }'), "the classes line is not guarded at 0 or does not name the school's own classes");
      c.expect(/n: n\.jumlah_sesi \+ n\.jumlah_dilewati/.test(src), "a school with skipped classes and no recalculated result would see no notice");
      c.expect(/n\.jumlah_sesi > 0 \|\| n\.tinjauan_menunggu > 0/.test(src) && src.includes("config.koreksi_kunci.pemberitahuan.tanpa_hasil"), "a school with no recalculated result and no certificate under review is not told «no result needed recalculating» instead of the base sentence");
      return c.verdict("the school notice's source draws the classes line only above 0, with the school's own class names, keeps a skips-only school's notice, and draws «no result needed recalculating» instead of the base sentence when it had no result recalculated and no certificate under review");
    },
  },
];

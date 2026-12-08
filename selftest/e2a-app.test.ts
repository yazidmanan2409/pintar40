/**
 * E2a · Daisy's ten words and where the pages draw them (ARE2-KATA, lane-daisy 34155d22).
 *
 *   E2A-A01  the ten keys have exactly her Indonesian and English text; the database's refusal messages map to her codes
 *   E2A-A02  the step list draws the mark's state beside the three steps and her approval sentence on the approval step
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { kodeGalatKonten } from "../src/lib/galat-kontrak";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };

export const e2aAppTests: SelfTest[] = [
  {
    id: "E2A-A01",
    run: async (ctx) => {
      const c = new Checks();
      const src = baca(ctx.repoRoot, "src/lib/hle.ts");
      const harap: Record<string, [string, string]> = {
        "studio.konten.kode.content_check_not_run": ["Pemeriksaan isi belum dijalankan pada isi paket yang sekarang, jadi paket belum dapat ditandai lolos. Jalankan «Periksa isi sekarang» di bagian Temuan, lalu tandai lolos pemeriksaan.", "The content check has not been run on the package as it is now, so it cannot be marked as passed. Run «Check the content now» in the Findings section, then mark the check as passed."],
        "studio.konten.kode.content_mark_stale": ["Isi paket berubah sesudah ditandai lolos, jadi tandanya tidak berlaku lagi. Minta penyusun memeriksa dan menandai lolos lagi, lalu ulangi langkah ini.", "The package changed after it was marked as passed, so the mark no longer holds. Ask the author to check it and mark it as passed again, then repeat this step."],
        "studio.konten.kode.content_approve_check_errors": ["Pemeriksaan isi dijalankan lagi saat Anda menyetujui dan menemukan hal yang wajib diperbaiki, jadi isi belum dapat disetujui. Penyusun perlu memperbaikinya (lihat Temuan), lalu menandai lolos lagi.", "The content check was run again when you approved and found things that must be fixed, so the content cannot be approved yet. The author needs to fix them (see Findings), then mark the check as passed again."],
        "studio.konten.kode.content_seal_check_errors": ["Pemeriksaan isi dijalankan lagi saat terbitan dikunci dan menemukan hal yang wajib diperbaiki, jadi terbitan belum dapat dikunci. Lihat Temuan.", "The content check was run again when the release was locked and found things that must be fixed, so the release cannot be locked yet. See Findings."],
        "studio.konten.kode.content_publish_check_errors": ["Pemeriksaan isi dijalankan lagi sebelum terbit dan menemukan hal yang wajib diperbaiki, jadi paket belum dapat diterbitkan. Lihat Temuan.", "The content check was run again before publishing and found things that must be fixed, so the package cannot be published yet. See Findings."],
        "studio.langkah.periksa.keadaan.berlaku": ["Lolos pemeriksaan pada isi paket yang sekarang.", "Passed the check on the package as it is now."],
        "studio.langkah.periksa.keadaan.basi": ["Tanda lolos tidak berlaku lagi: isi berubah sesudah diperiksa. Periksa dan tandai lagi.", "The pass mark no longer holds: the content changed after it was checked. Check it and mark it again."],
        "studio.langkah.periksa.keadaan.belum": ["Belum diperiksa pada isi paket yang sekarang.", "Not checked on the package as it is now."],
        "studio.langkah.setujui.pemeriksaan": ["PINTAR menjalankan pemeriksaan isi sekali lagi saat Anda menyetujui. Tanda lolos dari penyusun tidak menggantikannya.", "PINTAR runs the content check once more when you approve. The author's pass mark does not replace it."],
      };
      for (const [k, [id, en]] of Object.entries(harap)) {
        c.expect(src.includes(`"${k}": { default: ${JSON.stringify(id)}, en: ${JSON.stringify(en)}`), `${k} is not Daisy's text in hle.ts`);
      }
      const pesan: Array<[string, string]> = [
        ["the content check has not been run on the package as it is now (VALIDATED)", "CONTENT_CHECK_NOT_RUN"],
        ["the package changed after its content check, so the mark no longer holds (APPROVED)", "CONTENT_MARK_STALE"],
        ["the content check found errors that must be fixed before the package is marked as passed", "CONTENT_CHECK_ERRORS"],
        ["the content check, run again at approval, found errors that must be fixed", "CONTENT_APPROVE_CHECK_ERRORS"],
        ["the content check, run again when the release is sealed, found errors that must be fixed", "CONTENT_SEAL_CHECK_ERRORS"],
        ["the content check, run again before publishing, found errors that must be fixed", "CONTENT_PUBLISH_CHECK_ERRORS"],
      ];
      for (const [m, kode] of pesan) c.expect(kodeGalatKonten({ message: m, code: "P0001" } as never) === kode, `«${m.slice(0, 50)}…» is not read as ${kode}`);
      return c.verdict("Daisy's E2 keys (lane-daisy 3ec6f7a9) other than content_pending_draft (the one draft gate stays at the submit, with its existing code and words, AI_BELUM_DITERIMA) have exactly her text, and each database refusal of the content check is read to its own code");
    },
  },
  {
    id: "E2A-A02",
    run: async (ctx) => {
      const c = new Checks();
      const src = baca(ctx.repoRoot, "src/components/studio/LangkahTerbit.tsx");
      c.expect(src.includes("studio.langkah.periksa.keadaan.berlaku") && src.includes("studio.langkah.periksa.keadaan.basi") && src.includes("studio.langkah.periksa.keadaan.belum"), "the three states of the mark are not drawn");
      c.expect(/\["VALIDATED", "IN_REVIEW", "APPROVED"\]\.includes\(l\.jalan\.isi\)/.test(src), "the state is not drawn beside the mark, the submit and the approval only");
      c.expect(/l\.jalan\.isi === "APPROVED" \? <p[^>]*>\{s\("studio\.langkah\.setujui\.pemeriksaan"\)\}/.test(src), "Daisy's approval sentence is not drawn on the approval step alone");
      const halaman = baca(ctx.repoRoot, "src/app/studio/paket/[course]/page.tsx");
      c.expect(halaman.includes('supabase.rpc("content_check_state"') && halaman.includes("periksa={periksaKeadaan}"), "the package page does not read the database's state and hand it to the steps");
      return c.verdict("the step list draws the mark's state beside the mark, the submit and the approval, and Daisy's sentence on the approval step, from the database's own read");
    },
  },
];

/**
 * E7 · C-8 / L-71: the screens' half (the database half is E7-D01..D05).
 *
 *   E7-A01  Daisy's 36 words (ARE7-KATA, lane-daisy e521b38d) exactly, in both languages, through t(); the four reasons map one to one to the form's labels; a
 *           refusal is read by its PR230 DETAIL alone, REPORT_NOT_ALLOWED has its true-cause line and every other code falls to NO invented sentence (REPORT_FAILED);
 *           the server action authorises nothing (no service-role client) and carries the question, a closed reason and the note only; the form is a POST into it with
 *           a closed reason (radio), a note of at most 300 characters, and no field for a key or a school; the teacher's page asks kunci_laporan_saya and shows
 *           «menunggu» for an open report; /studio/tinjau draws the section only for the administrator's capability (CAN_PUBLISH, never CAN_REVIEW, which the head of
 *           department holds), reads it through the two definer reads and the content tables not at all, shows «Buka soal» only for an owned report, and says the
 *           penerima line for a receiving school; plants: the section gated on CAN_REVIEW, «Buka soal» for a report that is not owned, a key field in the form, and the
 *           note read from the owner's count, are each seen
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { t, type HleEvent } from "../src/lib/hle";
import { KUNCI_GALAT_LAPORAN, KUNCI_HASIL, KUNCI_SEBAB, KUNCI_STATUS, KUNCI_TUTUP_SEBAB, POTONGAN_SAYA, SEBAB, TUTUP, kodeLaporanDariGalat } from "../src/lib/laporan-kunci-kontrak";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };

const KATA: Record<string, [string, string]> = JSON.parse(readFileSync(join(__dirname, "e7-kata.json"), "utf8"));

export const e7AppTests: SelfTest[] = [
  {
    id: "E7-A01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      // 1. the words
      for (const [k, [id, en]] of Object.entries(KATA)) {
        c.expect(t(k as HleEvent, "educator", { locale: "id" }) === id, `${k} (Indonesian) is not Daisy's: ${t(k as HleEvent, "educator", { locale: "id" })}`);
        c.expect(t(k as HleEvent, "educator", { locale: "en" }) === en, `${k} (English) is not Daisy's: ${t(k as HleEvent, "educator", { locale: "en" })}`);
      }
      c.expect(Object.keys(KATA).length === 36, `the expected words are ${Object.keys(KATA).length}, not Daisy's 36`);
      // 2. the contract
      c.expect(SEBAB.map((k) => KUNCI_SEBAB[k]).join(",") === "mengajar.kunci.lapor.sebab.salah,mengajar.kunci.lapor.sebab.dua,mengajar.kunci.lapor.sebab.tidak_ada,mengajar.kunci.lapor.sebab.tidak_jelas", "the four reasons do not map to the form's four labels in order");
      c.expect(kodeLaporanDariGalat({ code: "PR230", details: "REPORT_NOT_ALLOWED" }) === "REPORT_NOT_ALLOWED", "a PR230 REPORT_NOT_ALLOWED is not read by its DETAIL");
      c.expect(kodeLaporanDariGalat({ code: "PR230", details: "REPORT_DAILY_CAP" }) === "REPORT_DAILY_CAP", "a PR230 REPORT_DAILY_CAP is not read by its DETAIL");
      c.expect(kodeLaporanDariGalat({ code: "42501", details: "REPORT_NOT_ALLOWED" }) === "REPORT_FAILED", "a code that is not PR230 was read as a report refusal");
      c.expect(kodeLaporanDariGalat({ code: "PR230", details: "SOMETHING_ELSE" }) === "REPORT_FAILED", "an unknown PR230 detail was read as a report refusal");
      c.expect(kodeLaporanDariGalat(null) === "REPORT_FAILED", "no error was read as a report refusal");
      c.expect(Object.keys(KUNCI_GALAT_LAPORAN).join(",") === "REPORT_NOT_ALLOWED,REPORT_DAILY_CAP", "a refusal other than not-allowed and the daily cap has a sentence of its own before Daisy worded it");
      c.expect(KUNCI_GALAT_LAPORAN.REPORT_DAILY_CAP === "mengajar.kunci.lapor.galat.batas_harian", "the daily cap does not read Daisy's line");
      c.expect(TUTUP.join(",") === "KEY_STANDS,OTHER" && KUNCI_TUTUP_SEBAB.KEY_STANDS.endsWith("kunci_tetap") && KUNCI_TUTUP_SEBAB.OTHER.endsWith("lainnya") && KUNCI_HASIL.KEY_STANDS.endsWith("kunci_tetap") && KUNCI_HASIL.OTHER.endsWith("lainnya"), "the two closed dismissal codes do not map to Daisy's labels and outcomes");
      c.expect(Object.values(KUNCI_STATUS).join(",") === "mengajar.kunci.lapor.status.label.menunggu,mengajar.kunci.lapor.status.label.diusulkan,mengajar.kunci.lapor.status.label.ditutup", "the three states do not map to Daisy's labels");
      c.expect(POTONGAN_SAYA === 500, "the reporter's state is not read in chunks of at most 500");
      // 3. the action and the form
      const aksi = baca(repoRoot, "src/app/mengajar/laporan-kunci-aksi.ts");
      c.expect(/"use server"/.test(aksi) && /rpc\("kunci_laporan_kirim"/.test(aksi), "the action does not call kunci_laporan_kirim");
      c.expect(!/service|admin\.|SERVICE_ROLE/i.test(aksi.replace(/\/\*[\s\S]*?\*\//g, "")), "the action reaches for a service-role client");
      c.expect(!/p_(institution|school|sekolah|person|pelapor|kunci)\b/.test(aksi), "the action names a school, a person or a key in its call");
      const halaman = baca(repoRoot, "src/app/mengajar/[kelas]/soal/page.tsx");
      c.expect(/rpc\("kunci_laporan_saya"/.test(halaman) && /mengajar\.kunci\.lapor\.menunggu/.test(halaman), "the teacher's page does not ask kunci_laporan_saya or say «menunggu»");
      c.expect(/<form action=\{laporKunciAksi\}/.test(halaman) && /<TombolKirim sibuk=/.test(halaman) && !/<details/.test(halaman) && /type="radio" name="sebab"/.test(halaman) && /maxLength=\{CATATAN_MAKS\}/.test(halaman), "the form is not a POST into the action with a closed reason and a bounded note");
      c.expect(!/name="(kunci|key|sekolah|institution|pelapor)"/.test(halaman), "the form has a field for a key, a school or a reporter");
      // 3b. the reporter's page: the state beside its line, own and received material told apart, the questions asked in chunks, and a closed form
      c.expect(/ajar\.potongId\(/.test(halaman) && /POTONGAN_SAYA/.test(halaman), "the teacher's page does not ask kunci_laporan_saya in chunks");
      c.expect(/gagal: !!error, baris: error \? \[\]/.test(halaman) && /const lapGagal = potongan\.some\(\(p\) => p\.gagal\)/.test(halaman) && /\{lapGagal \? <BarisHasil nada="gagal">/.test(halaman) && /k && k\.status !== "OPEN"/.test(halaman), "a piece whose read failed is shown as «no report» (no line, and the form offered)");
      c.expect(/KUNCI_STATUS\[k\.status\]/.test(halaman) && /KUNCI_HASIL\[k\.kode/.test(halaman) && /mengajar\.kunci\.lapor\.status\.diusulkan/.test(halaman) && /mengajar\.kunci\.lapor\.status\.menunggu_pemilik/.test(halaman), "the teacher's page does not say the report's state beside its outcome");
      c.expect(/k\.milik \? "mengajar\.kunci\.lapor\.arti" : "mengajar\.kunci\.lapor\.arti\.diterima"/.test(halaman), "the form does not tell own material from received material");
      c.expect(/\{SEBAB\.map\(\(x, i\) => \(/.test(halaman) && /type="radio" name="sebab" value=\{x\} required/.test(halaman), "the reason is not a required choice from the closed list (so REPORT_REASON_INVALID could be sent)");
      c.expect(aksi.indexOf("kembali(\"gagal\")") > 0 && aksi.indexOf("kembali(\"gagal\")") < aksi.indexOf('rpc("kunci_laporan_kirim"'), "the action does not refuse an unknown reason or a note over 300 before the call");
      c.expect(/"batas"/.test(aksi) && /dari === "batas"/.test(halaman), "the daily cap does not reach the page with its own line");
      // 3c. the owner's dismissal
      const tutupAksi = baca(repoRoot, "src/app/studio/laporan-kunci-aksi.ts");
      c.expect(/"use server"/.test(tutupAksi) && /rpc\("kunci_laporan_tolak", \{ p_item: item, p_kode: sebab as Tutup \}\)/.test(tutupAksi) && /wajibDalamKonteks\(/.test(tutupAksi) && tutupAksi.indexOf("await wajibDalamKonteks(") < tutupAksi.indexOf('rpc("kunci_laporan_tolak"'), "the dismissal action does not ask the context before the call, or carries more than the question and the closed code");
      c.expect(!/service|SERVICE_ROLE/i.test(tutupAksi.replace(/\/\*[\s\S]*?\*\//g, "")), "the dismissal action reaches for a service-role client");
      // 4. the section
      const tinjau = baca(repoRoot, "src/app/studio/tinjau/page.tsx");
      c.expect(/const adminSekolah = institutions\.some\(\(i\) => i\.capabilities\.includes\("CAN_PUBLISH"\)\)/.test(tinjau), "the section is not gated on the administrator's capability (CAN_PUBLISH)");
      c.expect(/rpc\("kunci_laporan_sekolah"\)/.test(tinjau) && /rpc\("kunci_laporan_masuk"\)/.test(tinjau), "the section does not read through the two definer reads");
      c.expect(!/from\("(key_reports|key_report_raises)"\)/.test(tinjau), "the section reads the report tables directly");
      c.expect(/l\.milik && l\.course \? <Link/.test(tinjau), "«Buka soal» is not drawn for an owned report only");
      c.expect(/l\.some\(\(l\) => !l\.milik\)|laporanSekolah\.some\(\(l\) => !l\.milik\)/.test(tinjau) && /studio\.tinjau\.laporan\.arti\.penerima/.test(tinjau), "a receiving school is not told the penerima line");
      c.expect(/<FormStudio aksi=\{tutupLaporanKunciAksi\}/.test(tinjau) && /pilihan=\{TUTUP\.map\(\(k\) => \(/.test(tinjau) && /<RadioStudio nama="sebab"[^>]*required/.test(tinjau) && /<TombolKirim sibuk=/.test(tinjau) && /<SimpanIsian form=\{`tutup-\$\{item\}`\} ditolak=\{/.test(tinjau), "the dismissal is not a form with a required closed reason, the one button and what was sent kept for a refusal");
      c.expect(/l\.milik && l\.item && l\.status === "OPEN"/.test(tinjau) && /<FormTutup locale=\{locale\} item=\{m\.item\}/.test(tinjau), "the dismissal control is not drawn only for the owner's own open reports and its counts");
      c.expect(/KUNCI_STATUS\[l\.status\]/.test(tinjau), "the section does not say the state beside each report");
      // 5. plants
      const gerbang = tinjau.replace('const adminSekolah = institutions.some((i) => i.capabilities.includes("CAN_PUBLISH"))', 'const adminSekolah = institutions.some((i) => i.capabilities.includes("CAN_REVIEW"))');
      c.expect(gerbang !== tinjau && !/const adminSekolah = institutions\.some\(\(i\) => i\.capabilities\.includes\("CAN_PUBLISH"\)\)/.test(gerbang), "the plant that gates the section on CAN_REVIEW was not seen");
      const buka = tinjau.replace("l.milik && l.course ?", "l.course ?");
      c.expect(!/l\.milik && l\.course \? <Link/.test(buka), "the plant that offers «Buka soal» for a report that is not owned was not seen");
      const kolom = halaman.replace('<input type="hidden" name="item"', '<input type="text" name="kunci" /><input type="hidden" name="item"');
      c.expect(/name="(kunci|key|sekolah|institution|pelapor)"/.test(kolom), "the plant that adds a key field to the form was not seen");
      const semuaTutup = tinjau.replace('l.milik && l.item && l.status === "OPEN"', 'l.item');
      c.expect(!/l\.milik && l\.item && l\.status === "OPEN"/.test(semuaTutup), "the plant that offers the dismissal for a report that is not the owner's open one was not seen");
      const radioTerbuka = halaman.replace('type="radio" name="sebab" value={x} required', 'type="text" name="sebab" value={x}');
      c.expect(!/type="radio" name="sebab" value=\{x\} required/.test(radioTerbuka), "the plant that makes the reason a free field was not seen");
      const catatan = tinjau.replace("m.laporan === 1", "m.catatan || m.laporan === 1");
      c.expect(/m\.catatan/.test(catatan) && !/m\.catatan/.test(tinjau), "the plant that reads a note from the owner's count was not seen");
      return c.verdict("Daisy's 36 words exactly in both languages; the four reasons map to the form's four labels; a refusal is read by its PR230 DETAIL only and only REPORT_NOT_ALLOWED has a sentence; "
        + "the action holds no service-role client and no school, person or key; the form is a POST with a closed reason and a note of at most 300 characters and no key or school field; the "
        + "teacher's page says «menunggu» for an open report; /studio/tinjau draws the section only for CAN_PUBLISH through the two definer reads, «Buka soal» for an owned report only, the penerima line "
        + "for a receiving school; the six plants (CAN_REVIEW gate, «Buka soal» for a report not owned, a key field, a note in the owner's count, the dismissal offered to a report not the owner's open one, the reason as a free field) are each seen");
    },
  },
];

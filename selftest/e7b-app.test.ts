/**
 * E7b · C-8 / L-71: the screens' half (the database half is E7B-D01..D06).
 *
 *   E7B-A01  Daisy's 15 words (ARE7B-KATA, lane-daisy 926dc207) exactly, in both languages,
 *            through t(); the Questions page reads ONLY kunci_soal_lingkup (no learner source: no table, no teacher_question_evidence, no name), asks the reporter's state in
 *            chunks, draws one report control per question that opens its own form (a real link, never <details>), the form a fieldset in a region labelled by its heading,
 *            the button described by that heading, the key marked by its word, the corrected line the new key (never the one that prints the original key), «next» a real
 *            link with the cursor and the first heading as its target; the server action authorises nothing, carries the question, a closed reason, the note and the cursor
 *            only; the node page asks kunci_soal_ringkas and draws the section only when the database answers; plants: a learner source read, the form always open, a key
 *            field in the form, the original-key line, a details element, are each seen
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";
import { t, type HleEvent } from "../src/lib/hle";

const baca = (root: string, p: string) => { try { return readFileSync(join(root, p), "utf8"); } catch { return ""; } };
const KATA: Record<string, [string, string]> = JSON.parse(readFileSync(join(__dirname, "e7b-kata.json"), "utf8"));

export const e7bAppTests: SelfTest[] = [
  {
    id: "E7B-A01",
    run: async ({ repoRoot }) => {
      const c = new Checks();
      for (const [k, [id, en]] of Object.entries(KATA)) {
        c.expect(t(k as HleEvent, "staff", { locale: "id" }) === id, `${k} (Indonesian) is not Daisy's: ${t(k as HleEvent, "staff", { locale: "id" })}`);
        c.expect(t(k as HleEvent, "staff", { locale: "en" }) === en, `${k} (English) is not Daisy's: ${t(k as HleEvent, "staff", { locale: "en" })}`);
      }
      c.expect(Object.keys(KATA).length === 15, `the expected words are ${Object.keys(KATA).length}, not Daisy's 15`);
      const aksi = baca(repoRoot, "src/app/pimpinan/[simpul]/soal/laporan-kunci-aksi.ts");
      c.expect(/"use server"/.test(aksi) && /rpc\("kunci_laporan_kirim"/.test(aksi), "the action does not call kunci_laporan_kirim");
      c.expect(!/service|admin\.|SERVICE_ROLE/i.test(aksi.replace(/\/\*[\s\S]*?\*\//g, "")), "the action reaches for a service-role client");
      c.expect(!/p_(institution|school|sekolah|person|pelapor|kunci)\b/.test(aksi), "the action names a school, a person or a key in its call");
      c.expect(aksi.indexOf('kembali("gagal")') > 0 && aksi.indexOf('kembali("gagal")') < aksi.indexOf('rpc("kunci_laporan_kirim"'), "the action does not refuse an unknown reason or a note over 300 before the call");
      c.expect(/sesudah/.test(aksi) && /#soal-\$\{item\}/.test(aksi), "the action does not return to the same question with the cursor");
      const halaman = baca(repoRoot, "src/app/pimpinan/[simpul]/soal/page.tsx");
      c.expect(/rpc\("kunci_soal_lingkup"/.test(halaman) && /rpc\("kunci_laporan_saya"/.test(halaman) && /potongId\(/.test(halaman) && /POTONGAN_SAYA/.test(halaman), "the page does not read through kunci_soal_lingkup and kunci_laporan_saya in chunks");
      const tanpaKomentar = halaman.replace(/\/\*[\s\S]*?\*\//g, "");
      c.expect(!/\.from\(|teacher_question_evidence|display_name|persons|presented_items|assessment_sessions/.test(tanpaKomentar), "the page has a learner or table source other than kunci_soal_lingkup");
      c.expect(/<form action=\{laporKunciAksi\}/.test(halaman) && /<TombolKirim sibuk=/.test(halaman) && !/<details/.test(halaman) && /type="radio" name="sebab" value=\{x\} required/.test(halaman) && /maxLength=\{CATATAN_MAKS\}/.test(halaman), "the form is not a POST into the action with a closed reason, a bounded note and a busy button");
      c.expect(!/name="(kunci|key|sekolah|institution|pelapor)"/.test(halaman), "the form has a field for a key, a school or a reporter");
      c.expect(/<section aria-labelledby=\{kepala\}/.test(halaman) && /<fieldset aria-describedby=\{kepala\}>/.test(halaman) && /aria-describedby=\{kepala\}/.test(halaman), "a question is not a region labelled by its heading with a described button and fieldset");
      c.expect(/buka !== q\.item_id/.test(halaman) && /buka === q\.item_id/.test(halaman), "the form is not opened for one question only by a link");
      c.expect(/pimpinan\.soal\.kunci_diperbaiki/.test(halaman) && !/mengajar\.soal\.kunci_diperbaiki/.test(halaman), "the key-corrected line is not the new key (the old one prints the original key)");
      c.expect(/mengajar\.soal\.kunci/.test(halaman) && /o\.is_key \? <strong>/.test(halaman), "the key is not marked by its word");
      c.expect(/pimpinan\.soal\.menampilkan/.test(halaman), "the page does not say «showing N to M»");
      c.expect(/pimpinan\.soal\.berikutnya/.test(halaman) && /#soal-h-awal/.test(halaman) && /soal-h-awal/.test(halaman.replace("#soal-h-awal", "")), "«next» is not a real link to the first heading with the cursor");
      c.expect(/data-soal-lingkup/.test(halaman) && /data-lapor-kunci=/.test(halaman) && /<Kosong jenis="belum"/.test(halaman) && /<BarisHasil nada="ok">/.test(halaman), "the hooks, the empty state or the outcome line are missing");
      c.expect(/KUNCI_STATUS\[k\.status\]/.test(halaman) && /KUNCI_HASIL\[k\.kode/.test(halaman) && /k!?\.milik \? "mengajar\.kunci\.lapor\.arti" : "mengajar\.kunci\.lapor\.arti\.diterima"/.test(halaman), "the state beside its line or the own/received sentence is missing");
      const nod = baca(repoRoot, "src/app/pimpinan/[simpul]/page.tsx");
      c.expect(/rpc\("kunci_soal_ringkas"/.test(nod) && /id="pin-soal"/.test(nod) && /\{soalRingkas \? \(/.test(nod) && /pimpinan\.soal\.diputuskan\.(satu|banyak)/.test(nod) && /\/soal`\}/.test(nod), "the node page does not ask kunci_soal_ringkas and draw the section only when answered");
      // plants, each seen
      const sumber = halaman.replace('const { data, error } = await db.rpc("kunci_soal_lingkup"', 'const { data, error } = await db.from("presented_items").select("*"); await db.rpc("kunci_soal_lingkup"');
      c.expect(sumber !== halaman && /\.from\(/.test(sumber.replace(/\/\*[\s\S]*?\*\//g, "")), "the plant that reads a table was not seen");
      const terbuka = halaman.replace("buka === q.item_id", "true");
      c.expect(!/buka === q\.item_id/.test(terbuka), "the plant that opens every form was not seen");
      const kolom = halaman.replace('<input type="hidden" name="item"', '<input type="text" name="kunci" /><input type="hidden" name="item"');
      c.expect(/name="(kunci|key|sekolah|institution|pelapor)"/.test(kolom), "the plant that adds a key field was not seen");
      const asli = halaman.replace("pimpinan.soal.kunci_diperbaiki", "mengajar.soal.kunci_diperbaiki");
      c.expect(/mengajar\.soal\.kunci_diperbaiki/.test(asli) && !/pimpinan\.soal\.kunci_diperbaiki/.test(asli), "the plant that prints the original key was not seen");
      const rinci = halaman.replace("<form action", "<details><form action");
      c.expect(/<details/.test(rinci), "the plant that hides the form in a details element was not seen");
      return c.verdict("Daisy's 15 words exactly in both languages; the page reads only kunci_soal_lingkup and the reporter's state in chunks (no table, no learner source); one report link per question opens that question's "
        + "form (a fieldset in a region labelled by its heading, the button described by it), never a details element; the key is marked by its word and the corrected line is the new key; «next» is a real link with the cursor to the first "
        + "heading; the action authorises nothing and carries only the question, a closed reason, the note and the cursor; the node page asks kunci_soal_ringkas and draws the section only when answered; five plants are seen");
    },
  },
];

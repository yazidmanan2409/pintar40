/**
 * AR-79 · S1 · THE TWO FORMS THAT KEEP THEIR OWN MECHANISM, AND THE STEP PANEL'S TWO REASONS (Sharon's S1 rulings 1 and 6; rows 21, 16, 17).
 *
 *   S1-T01  reads the step panel (src/components/studio/LangkahTerbit.tsx) and the Studio actions: the send-back's reason (ten to a thousand
 *           characters, as the rpc reads it) and the withdrawal's reason (not blank) are each refused by their own code from the typed text
 *           alone before the database is asked, the rpc still called after it; the form draws each by the reason's own field (marked
 *           invalid, described by its line, focus moved there once per answer, the mark gone as soon as the reader types), and the
 *           whole-step line does not say it a second time; every other refusal keeps the whole-step line. Plants: each pre-check
 *           removed or moved after the rpc, the field's mark, its line, its focus and the line's double drawing each taken away.
 *   S1-T02  reads the drafting form (DrafAi.tsx, its route) and the author's question editor (SoalKerja.tsx, the question actions): a refusal
 *           is announced (role alert, in the form), what was typed comes back (DrafAi: its own state; SoalKerja: the tab's own storage,
 *           SimpanIsian), nothing typed reaches an address or a log, and no pasted text or typed value is read back in a sentence.
 *           Plants: a typed value added to an address, a console call carrying one, the announcement and the kept storage each removed.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Checks, type SelfTest } from "./lib";

const badan = (src: string, nama: string) => {
  const a = src.indexOf(`async function ${nama}(`);
  return a < 0 ? "" : src.slice(a, src.indexOf("\n}\n", a));
};

/** the problems of the step panel's two reasons, as text */
export function periksaTerbit(actions: string, panel: string): string[] {
  const salah: string[] = [];
  const kembali = badan(actions, "kembalikanPaketAksi");
  const iPra = kembali.search(/if \(panjang < 10 \|\| panjang > 1000\) return \{ ok: false, kode: "SENDBACK_REASON_MISSING" \};/);
  const iRpc = kembali.indexOf('rpc("kembalikan_paket"');
  if (iPra < 0) salah.push("the send-back's reason is not refused by SENDBACK_REASON_MISSING from the typed text");
  else if (iRpc < 0) salah.push("the send-back no longer asks the database");
  else if (iPra > iRpc) salah.push("the send-back's reason is checked after the database is asked");
  if (!/const panjang = \[\.\.\.str\(fd, "alasan"\)\]\.length;/.test(kembali)) salah.push("the send-back's length is not read from the text the rpc is given");
  const tarik = badan(actions, "tarikTerbitan");
  const jPra = tarik.search(/if \(alasan === ""\) return \{ ok: false, code: "RELEASE_REASON_REQUIRED", release \};/);
  const jRpc = tarik.indexOf('rpc("withdraw_release"');
  if (jPra < 0) salah.push("the withdrawal's blank reason is not refused by RELEASE_REASON_REQUIRED from the typed text");
  else if (jRpc < 0) salah.push("the withdrawal no longer asks the database");
  else if (jPra > jRpc) salah.push("the withdrawal's reason is checked after the database is asked");
  if (!/aria-invalid=\{kembaliSalah \? true : undefined\} aria-describedby=\{kembaliSalah \? "lt-kembali-arti lt-kembali-alasan-galat" : "lt-kembali-arti"\}/.test(panel)) salah.push("the send-back's reason is not marked and described when refused");
  if (!/\{kembaliSalah \? <GarisBidang [^>]*id="lt-kembali-alasan-galat">/.test(panel)) salah.push("the send-back's reason has no line of its own");
  if (!/hasilKembali\.kode !== "SENDBACK_REASON_MISSING" \? \(/.test(panel)) salah.push("the whole-step line says the send-back's reason a second time");
  if (!/aria-invalid=\{tarikSalah \? true : undefined\} aria-describedby=\{tarikSalah \? "lt-tarik-alasan-galat" : undefined\}/.test(panel)) salah.push("the withdrawal's reason is not marked and described when refused");
  if (!/\{tarikSalah \? <GarisBidang id="lt-tarik-alasan-galat">/.test(panel)) salah.push("the withdrawal's reason has no line of its own");
  if (!/if \(langkah === "tarik" && h\.code === "RELEASE_REASON_REQUIRED"\) return null;/.test(panel)) salah.push("the whole-step line says the withdrawal's reason a second time");
  if (!/if \(kembaliSalah\) isianKembali\.current\?\.focus\(\);\s*else if \(tarikSalah\) document\.getElementById\("lt-tarik-alasan"\)\?\.focus\(\);[\s\S]{0,200}\}, \[jawaban\]\);/.test(panel)) salah.push("focus does not move to the reason's field once per answer");
  if (!/setAlasanKembali\(e\.target\.value\); setDibersihkan\(jawaban\);/.test(panel) || !/setAlasan\(e\.target\.value\); setDibersihkan\(jawaban\);/.test(panel)) salah.push("the mark stays after the reader types");
  if (/console\.[a-z]+\([^)]*\b(alasan|fd)\b/.test(kembali + tarik)) salah.push("the reason is logged");
  return salah;
}

/** the problems of the two forms that keep their own mechanism, as text */
export function periksaCara(draf: string, route: string, soal: string, aksiSoal: string, aksi: string): string[] {
  const salah: string[] = [];
  if (!/role="alert"|BarisHasil nada="gagal"|nada="gagal"/.test(draf)) salah.push("the drafting form does not announce a refusal");
  if (!/<BarisHasil nada="gagal"/.test(soal)) salah.push("the question editor does not announce a refusal");
  if (!/<SimpanIsian form=\{formId\} ditolak=\{ditolak\} pemilik=\{pemilik\} \/>/.test(soal)) salah.push("the question editor does not give back what was typed after a refusal");
  if (!/useState/.test(draf) || !/setTeks/.test(draf)) salah.push("the drafting form keeps no typed source of its own");
  for (const [nama, src] of [["the drafting form", draf], ["the drafting route", route], ["the question editor", soal], ["the question actions", aksiSoal], ["the Studio actions", aksi]] as const) {
    if (/console\.[a-z]+\([^)]*\b(fd|teks|sumber|isi|alasan|catatan|body|rationale)\b/.test(src)) salah.push(`${nama} logs something typed`);
  }
  // an address carries codes, never a typed value: the question actions' addresses are built from codes and ids only
  for (const m of aksiSoal.matchAll(/alamatSoal\([^;]*\);/g)) {
    if (/\b(str|isi)\(fd|fd\.get\("(isi|alasan|catatan|body|judul)/.test(m[0])) salah.push(`an address carries a typed value: ${m[0].slice(0, 80)}`);
  }
  return salah;
}

const baca = (root: string, f: string) => readFileSync(join(root, f), "utf8");

export const s1TerbitTests: SelfTest[] = [
  {
    id: "S1-T01",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const aksi = baca(repoRoot, "src/app/studio/actions.ts");
      const panel = baca(repoRoot, "src/components/studio/LangkahTerbit.tsx");
      const nyata = periksaTerbit(aksi, panel);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, "aksi" | "panel", string, string]> = [
        ["the send-back pre-check removed", "aksi", '  if (panjang < 10 || panjang > 1000) return { ok: false, kode: "SENDBACK_REASON_MISSING" };\n', ""],
        ["the send-back pre-check moved after the rpc", "aksi", '  const panjang = [...str(fd, "alasan")].length;\n  if (panjang < 10 || panjang > 1000) return { ok: false, kode: "SENDBACK_REASON_MISSING" };\n  const supabase = await supabaseServer();\n  const { error } = await supabase.rpc("kembalikan_paket", { p_course: course, p_alasan: str(fd, "alasan") });', '  const panjang = [...str(fd, "alasan")].length;\n  const supabase = await supabaseServer();\n  const { error } = await supabase.rpc("kembalikan_paket", { p_course: course, p_alasan: str(fd, "alasan") });\n  if (panjang < 10 || panjang > 1000) return { ok: false, kode: "SENDBACK_REASON_MISSING" };'],
        ["the withdrawal pre-check removed", "aksi", '  if (alasan === "") return { ok: false, code: "RELEASE_REASON_REQUIRED", release };\n', ""],
        ["the send-back's field mark removed", "panel", 'aria-invalid={kembaliSalah ? true : undefined} ', ""],
        ["the send-back's own line removed", "panel", '{kembaliSalah ? <GarisBidang', '{false ? <GarisBidang'],
        ["the whole-step line says the send-back's reason too", "panel", 'hasilKembali.kode !== "SENDBACK_REASON_MISSING" ? (', "true ? ("],
        ["the withdrawal's field line removed", "panel", '{tarikSalah ? <GarisBidang', '{false ? <GarisBidang'],
        ["the withdrawal's whole-step line kept", "panel", 'if (langkah === "tarik" && h.code === "RELEASE_REASON_REQUIRED") return null;', ""],
        ["focus never moved", "panel", "if (kembaliSalah) isianKembali.current?.focus();", "if (false) isianKembali.current?.focus();"],
        ["the mark kept while typing", "panel", "setAlasanKembali(e.target.value); setDibersihkan(jawaban);", "setAlasanKembali(e.target.value);"],
        ["the reason logged", "aksi", '  const panjang = [...str(fd, "alasan")].length;', '  console.log(str(fd, "alasan"));\n  const panjang = [...str(fd, "alasan")].length;'],
      ];
      for (const [nama, onde, dari, ke] of tanam) {
        const src = onde === "aksi" ? aksi : panel;
        if (!src.includes(dari)) throw new Error(`PLANT_MISSED: ${nama}`);
        const doktor = src.split(dari).join(ke);
        const masalah = onde === "aksi" ? periksaTerbit(doktor, panel) : periksaTerbit(aksi, doktor);
        c.expect(masalah.length > 0, `the plant «${nama}» was not seen`);
      }
      return c.verdict(
        "reads the step panel (src/components/studio/LangkahTerbit.tsx) and src/app/studio/actions.ts: the send-back's reason (ten to a thousand characters) and the withdrawal's blank reason are each refused by their own code from the typed text before the database is asked, the rpc still called after it; the panel draws each by the reason's field (invalid mark, described by its line, focus once per answer, the mark gone when the reader types) and not a second time in the whole-step line; eleven plants (each pre-check removed or moved after the rpc, the mark, the line, the focus and the double drawing taken away, the reason logged) are each red",
      );
    },
  },
  {
    id: "S1-T02",
    requires: [],
    run: async ({ repoRoot }) => {
      const c = new Checks();
      const draf = baca(repoRoot, "src/components/studio/DrafAi.tsx");
      const route = baca(repoRoot, "src/app/api/draf-ai/route.ts");
      const soal = baca(repoRoot, "src/components/studio/SoalKerja.tsx");
      const aksiSoal = baca(repoRoot, "src/app/studio/soal-actions.ts");
      const aksi = baca(repoRoot, "src/app/studio/actions.ts");
      const nyata = periksaCara(draf, route, soal, aksiSoal, aksi);
      c.expect(nyata.length === 0, nyata.join("; "));
      if (nyata.length > 0) return c.verdict("");
      const tanam: Array<[string, () => string[]]> = [
        ["the question editor's announcement removed", () => periksaCara(draf, route, soal.split('<BarisHasil nada="gagal"').join('<BarisHasil nada="ok"'), aksiSoal, aksi)],
        ["what the editor's author typed no longer kept", () => periksaCara(draf, route, soal.split("<SimpanIsian form={formId}").join("<span data-x={formId}"), aksiSoal, aksi)],
        ["a typed value added to an address", () => periksaCara(draf, route, soal, aksiSoal.replace('redirect(alamatSoal(course, { pelajaran, c2h: "gagal", c2: kode, catatan: sasaran, ref, jangkar }));', 'redirect(alamatSoal(course, { pelajaran, c2h: "gagal", c2: str(fd, "isi"), catatan: sasaran, ref, jangkar }));'), aksi)],
        ["a console call carrying the pasted source in the route", () => periksaCara(draf, route + '\nconsole.log(isi);\n', soal, aksiSoal, aksi)],
        ["a console call carrying a typed field in the question actions", () => periksaCara(draf, route, soal, aksiSoal + '\nconsole.log(fd);\n', aksi)],
        ["the drafting form's state removed", () => periksaCara(draf.split("setTeks").join("setX"), route, soal, aksiSoal, aksi)],
      ];
      for (const [nama, f] of tanam) c.expect(f().length > 0, `the plant «${nama}» was not seen`);
      return c.verdict(
        "reads the source of the drafting form (src/components/studio/DrafAi.tsx), its route, the question editor (src/components/studio/SoalKerja.tsx) and the question and Studio action files: a refusal is announced in the form (the alert line), what the author typed comes back (the drafting form from its own state, the editor from the tab's own storage), no address carries a typed value and no log carries one; six plants are each red",
      );
    },
  },
];

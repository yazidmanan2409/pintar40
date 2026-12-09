// AR-E · E4b2 (Bob 05:08Z, Daisy's capture list; button #3): the teacher's Uji Cepat page says the school's missing pass mark BEFORE the button is pressed.
// Like AR-D2's this JUDGES (ar-e4b2.jsonl). World: the base world, no fixture. Ayu (w10.guru, class 8A, SMP Sintetis Cendekia) has two chapters in her class:
// «Statistika Dasar» (no pass mark: W4, a legacy state) and «Persamaan Linear Satu Variabel» (pass mark 60). The two cases are two chapters of one class.
//   node audit/perjalanan/ar-e4b2.mjs   (AUDIT_BAHASA=en for EN; AUDIT_E4B2_TANAM=hapus|tambah)
// (1) NO pass mark (Statistika Dasar):
//   E4B2-1-awal    the start step (the chapter chosen, questions shown) carries the heads-up line #cepat-batas-awal with mengajar.cepat.tolak.ketuntasan's words,
//                  and «Lanjut ke tinjauan» is ENABLED
//   E4B2-1-tinjau  the review step: «Sediakan Uji Cepat sekarang» is DISABLED, aria-describedby="cepat-batas", and #cepat-batas carries the same words
// Reader: a TEACHER (Ayu holds only EDUCATOR roles: PRE-E4B2-guru), as Sharon's FINAL condition asks, for both cases.
// (2) WITH a pass mark (Persamaan Linear Satu Variabel):
//   E4B2-2-awal    must-not: neither #cepat-batas-awal nor #cepat-batas, «Lanjut ke tinjauan» enabled
//   E4B2-2-tinjau  must-not: neither line, the button enabled, no aria-describedby; E4B2-2-sedia: pressing it makes the Uji Cepat available (the product's own call)
//   L-*            no sideways scroll on the start and review steps
// Plants (DOM only; never on an evidence run): hapus = the heads-up and the reason lines removed and the button enabled in case (1); tambah = the lines written and the
// button disabled in case (2): each turns its judged lines red.
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, BAHASA, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = BAHASA === "en";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_E4B2_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const KATA = EN ? {
  garis: "This lesson has no pass mark yet, so it cannot be given to a class. The school admin sets it in Configuration → Pass mark.",
  tampilkan: /^Show this chapter's questions/, lanjut: /^Continue to review/, sedia: /^Make the Quick Assessment available now/,
} : {
  garis: "Batas ketuntasan pelajaran ini belum ditetapkan, jadi pelajaran ini belum bisa disediakan untuk kelas. Admin sekolah menetapkannya di Konfigurasi → Batas ketuntasan.",
  tampilkan: /^Tampilkan soal bab ini/, lanjut: /^Lanjut ke tinjauan/, sedia: /^Sediakan Uji Cepat sekarang/,
};
const KASUS = [["1", "Statistika Dasar", true], ["2", "Persamaan Linear Satu Variabel", false]];
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat();
  const D = dunia();
  const K8A = String(D["smp.kelas8a"]).replace(/"/g, "");
  const j = await jalan({ perjalanan: "ar-e4b2", lebar, zona: "WIB", nama: "AR-E E4b2 · Uji Cepat says the missing pass mark before the button", label: ["bukti OFFICIAL di tenant SMP dunia (sintetis)", "keadaan warisan W4: bab diberikan sebelum sekolah menetapkan batas (dibuat melewati penjaga hari ini)"] });
  const P = pemeriksa(j);
  const page = j.page;
  const tunggu = async () => { await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(700); };
  const baca1 = () => page.evaluate(() => {
    const t = (id) => { const e = document.getElementById(id); return e ? e.innerText.replace(/\s+/g, " ").trim() : null; };
    const b = [...document.querySelectorAll("button")].find((x) => /Sediakan Uji Cepat|Make the Quick Assessment/.test(x.innerText));
    const l = [...document.querySelectorAll("button")].find((x) => /Lanjut ke tinjauan|Continue to review/.test(x.innerText));
    return { awal: t("cepat-batas-awal"), batas: t("cepat-batas"), tombol_sedia: b ? { ada: true, nonaktif: b.disabled, deskripsi: b.getAttribute("aria-describedby") } : { ada: false },
             tombol_lanjut: l ? { ada: true, nonaktif: l.disabled } : { ada: false } };
  });
  const nCepat = () => baca(`select count(*) from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where d.mode = 'QUICK'`);
  const lebarOk = async (id) => { const m = await page.evaluate(() => ({ viewport: window.innerWidth, dokumen: document.documentElement.scrollWidth })); P.nyatakan(id, new URL(page.url()).pathname, m.dokumen <= m.viewport + 1, m); };
  // PRECONDITION (Sharon's FINAL condition, 05:16Z): the reader is a TEACHER and nothing more. Ayu holds only EDUCATOR roles, and the page's own read (school_pass_mark) answers her for both chapters (null, 60);
  // so a read that fails for a teacher cannot be what this walk shows.
  const ayu = typeof D["w10.guru"] === "string" ? JSON.parse(D["w10.guru"]) : D["w10.guru"];
  const peran = baca(`select coalesce(string_agg(distinct ra.role::text, ','), 'none') from public.role_assignments ra where ra.person_id = '${ayu.person}'::uuid and ra.revoked_at is null`);
  // the page's own read (school_pass_mark, SECURITY DEFINER), asked AS the teacher for each of the two chapters: it must answer, not refuse
  const tanyaIni = (judul) => { try { return execFileSync("psql", [process.env.SUPABASE_DB_URL, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-c",
    `begin; set local role authenticated; select set_config('request.jwt.claims', '{"sub":"${ayu.auth}","role":"authenticated"}', true); select coalesce(public.school_pass_mark((select institution_id from public.org_nodes where id = '${K8A}'::uuid), (select c.id from public.courses c where c.title = '${judul}' limit 1))::jsonb ->> 'percent', 'null');`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim().split("\n").pop(); } catch (e) { return "GALAT: " + String(e.stderr ?? e.message).split("\n")[0]; } };
  const bacaIni = { statistika: tanyaIni("Statistika Dasar"), persamaan: tanyaIni("Persamaan Linear Satu Variabel") };
  P.nyatakan("PRE-E4B2-guru", "database", peran === "EDUCATOR" && bacaIni.statistika === "null" && bacaIni.persamaan === "60", { peran, batas_dibaca_sebagai_guru: bacaIni });
  await j.langkah("E4B2", "Ayu opens the Uji Cepat page for 8A: a chapter with no pass mark, then one with a pass mark", async ({ foto, data }) => {
    for (let r = 0; r < 2; r++) { await keMasuk(j); if (r === 0) await pilihBahasa(j); }
    await masukEmail(j, D["w10.guru"]); await lewatiTur(j);
    for (const [no, judul, kosong] of KASUS) {
      await page.goto(`${APP}/mengajar/${K8A}/uji-cepat`); await tunggu();
      const pemilih = page.locator("[data-pemilih=konteks] button[data-konteks]");
      if (new URL(page.url()).pathname === "/" && await pemilih.count() > 0) { await pemilih.first().click(); await tunggu(); await page.goto(`${APP}/mengajar/${K8A}/uji-cepat`); await tunggu(); }
      await page.locator("#pin-bab").selectOption({ label: judul });
      await page.getByRole("button", { name: KATA.tampilkan }).first().click(); await tunggu();
      if (TANAM.has("hapus") && kosong) await page.evaluate(() => { document.querySelectorAll("#cepat-batas-awal, #cepat-batas").forEach((e) => e.remove()); document.querySelectorAll("button").forEach((b) => { b.disabled = false; b.removeAttribute("aria-describedby"); }); });
      if (TANAM.has("tambah") && !kosong) await page.evaluate((g) => { const p = document.createElement("p"); p.id = "cepat-batas-awal"; p.textContent = g; document.querySelector("main").prepend(p); }, KATA.garis);
      let s = await baca1(); data(`awal_${no}`, s); await foto(`e4b2-${no}-awal`);
      const lanjutOk = s.tombol_lanjut.ada && !s.tombol_lanjut.nonaktif;
      if (kosong) P.nyatakan("E4B2-1-awal", "/mengajar/{kelas}/uji-cepat", s.awal === KATA.garis && lanjutOk, { garis: s.awal, tombol_lanjut: s.tombol_lanjut });
      else P.nyatakan("E4B2-2-awal", "/mengajar/{kelas}/uji-cepat", s.awal === null && s.batas === null && lanjutOk, { awal: s.awal, batas: s.batas, tombol_lanjut: s.tombol_lanjut });
      await lebarOk(`L-E4B2-${no}-awal`);
      // three questions ticked, the longest window, then the review
      const centang = page.locator("input[type=checkbox][name=butir]");
      const n = await centang.count(); data(`soal_ditawarkan_${no}`, n);
      for (let i = 0; i < 3 && i < n; i++) if (!(await centang.nth(i).isChecked())) await centang.nth(i).check();
      const menit = page.locator("input[type=radio][name=menit]"); if (await menit.count() > 0) await menit.last().check();
      await page.getByRole("button", { name: KATA.lanjut }).first().click(); await tunggu();
      if (TANAM.has("hapus") && kosong) await page.evaluate(() => { document.querySelectorAll("#cepat-batas-awal, #cepat-batas").forEach((e) => e.remove()); document.querySelectorAll("button").forEach((b) => { b.disabled = false; b.removeAttribute("aria-describedby"); }); });
      if (TANAM.has("tambah") && !kosong) await page.evaluate((g) => { const p = document.createElement("p"); p.id = "cepat-batas"; p.textContent = g; document.querySelector("main").prepend(p); const b = [...document.querySelectorAll("button")].find((x) => /Sediakan Uji Cepat|Make the Quick Assessment/.test(x.innerText)); if (b) { b.disabled = true; b.setAttribute("aria-describedby", "cepat-batas"); } }, KATA.garis);
      s = await baca1(); data(`tinjau_${no}`, s); data(`words_tinjau_${no}`, RAPI(await page.locator("main").first().innerText()).slice(0, 2500)); await foto(`e4b2-${no}-tinjau`);
      const sedia = s.tombol_sedia;
      if (kosong) P.nyatakan("E4B2-1-tinjau", "/mengajar/{kelas}/uji-cepat?tahap=tinjau", sedia.ada && sedia.nonaktif === true && sedia.deskripsi === "cepat-batas" && s.batas === KATA.garis, { tombol: sedia, batas: s.batas });
      else P.nyatakan("E4B2-2-tinjau", "/mengajar/{kelas}/uji-cepat?tahap=tinjau", sedia.ada && sedia.nonaktif === false && !sedia.deskripsi && s.batas === null && s.awal === null, { tombol: sedia, batas: s.batas, awal: s.awal });
      await lebarOk(`L-E4B2-${no}-tinjau`);
      if (!kosong && !TANAM.size) {
        const sebelum = nCepat();
        await page.getByRole("button", { name: KATA.sedia }).first().click(); await tunggu();
        const sesudah = nCepat();
        data("uji_cepat_sebelum_sesudah", [sebelum, sesudah]); await foto("e4b2-2-sudah-disediakan");
        P.nyatakan("E4B2-2-sedia", page.url().replace(APP, ""), Number(sesudah) > Number(sebelum), { sebelum, sesudah });
      }
    }
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e4b2: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E4b2 walk", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e4b2.jsonl", batas: [
  "the two cases are two chapters of ONE class and school (Statistika Dasar has no pass mark: W4, a legacy state written past today's guard; Persamaan Linear has 60), not two schools",
  "«a school with NO pass mark» is read as a chapter with none: the pass mark is the school's, per lesson (school_pass_mark(institution, course))",
  "a read that fails (the page then offers the button as before) is not produced: no product-side way to force it",
].join("; ") });
console.log(`E4b2 walk: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e4b2.jsonl");
  let merah = 0;
  return {
    nyatakan(id, titik, ok, rincian) {
      if (!ok) merah++;
      appendFileSync(berkas, JSON.stringify({ id, titik, hasil: ok ? "HIJAU" : "MERAH", ...rincian, waktu: new Date().toISOString() }) + "\n");
      return ok;
    },
    merah: () => merah,
  };
}
async function keMasuk(j) {
  for (let i = 0; i < 5; i++) {
    if (new URL(j.page.url()).pathname.startsWith("/masuk") && await j.page.locator("#identitas").isVisible().catch(() => false)) return;
    await j.page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {});
    await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForTimeout(800);
  }
}

// AR-E · E7 (Bob 02:22Z, 12 Dec; Sharon's E7 ruling; PR #77): a teacher raises a wrong answer key from the per-question page; only the OWNER school's admin decides. World: the two-school
// world (dua-sekolah + dua-sekolah-koreksi: the canonical chapter distributed to Rajawali, whose teacher (Lina Marlina, ds.a.guru) teaches 8A; murid1 has sat the Uji Penguasaan). Judges (ar-e7.jsonl).
//   node audit/perjalanan/ar-e7.mjs   (AUDIT_BAHASA=en for EN; AUDIT_E7_TANAM=bocor plant, DOM only)
//   E7-1  the TEACHER's form on /mengajar/<8A>/soal?penugasan=<Penguasaan>: four closed reasons (required radios), an optional note, the line for received material (arti.diterima); a raise is accepted
//         («terkirim»), then the state beside its label «Belum diputuskan» / «Not decided yet» and no form for that question
//   E7-2  the RECEIVING school's admin on /studio/tinjau: its own section with the reporter and the note, the state label, the «receiving» line; NO «Buka soal», NO dismiss control
//   E7-3a the OWNER school's admin (kanon.admin): counts only (no reporter, school or note), the reason with its count, the dismiss form (two required radios «Kunci tetap berlaku» / «Alasan lain», the button «Tidak mengubah kunci»)
//   E7-5  a head of department, a learner and a signed-out visitor see NONE of the section
//   E7-3b LAST (data-changing): the owner's admin dismisses (KEY_STANDS): the confirmation line, and the waiting count is cleared
//   E7-4  after it, the teacher and the receiving admin read the outcome (label «Kunci tidak diubah» + hasil.kunci_tetap; the receiving admin's row «Kunci tetap berlaku»), never the owner's reasoning
// NOT walked: the daily-cap refusal (not reachable cheaply), a head-of-department form (moved to E7b by the owner's disposition).
// Plant (DOM only) bocor: the reporter and the note written into the owner's counts, a dismiss form and «Buka soal» into the receiving admin's row, a section into the head's page: E7-2, E7-3a, E7-5 red.
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = (process.env.AUDIT_BAHASA ?? "id") === "en";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_E7_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
// the words, either language (the page follows the school's or the account's language: both are accepted and the one drawn is recorded)
const W = {
  belum: ["Belum diputuskan", "Not decided yet"], ditutup: ["Kunci tidak diubah", "Key not changed"],
  terkirim: ["Laporan Anda sudah sampai ke Admin sekolah. Kunci soal ini belum berubah.", "Your report has reached the school administrator. This question's key has not changed."],
  diterima: ["Pemilik materi yang memutuskan.", "The material's owner decides."],
  hasilTetap: ["Kunci soal ini sudah diperiksa dan tetap berlaku.", "This question's key was checked and stands."],
  tombol: ["Tidak mengubah kunci", "Leave the key unchanged"],
  tetap: ["Kunci tetap berlaku", "The key stands"], lain: ["Alasan lain", "Another reason"],
  selesai: ["Laporan ditutup tanpa mengubah kunci. Pelapor akan melihat alasannya.", "Report closed without changing the key. The reporter will see the reason."],
  buka: ["Buka soal", "Open the question"], kosong: ["Belum ada laporan kunci jawaban.", "No answer-key reports yet."],
  penerima: ["Kunci materi ini hanya dapat diperbaiki oleh pemilik materi.", "Only the material's owner can correct its key."],
};
const ada = (t, k) => W[k].some((x) => (t ?? "").includes(x));
const NAMA_GURU = "Lina Marlina", NAMA_SEKOLAH = "Rajawali", CATATAN = "Sintetis: kunci soal ini tampak keliru (audit E7).";
let D;
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat("dua-sekolah", "dua-sekolah-koreksi");
  D = dunia();
  const J = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
  const id = (k) => String(D[k]).replace(/"/g, "");
  const K8A = id("ds.a.kelas"), POST = J("ds.a.tugas8a").post_assignment;
  const SOAL = `/mengajar/${K8A}/soal?penugasan=${POST}`;
  const j = await jalan({ perjalanan: "ar-e7", lebar, zona: "WIB", nama: "AR-E E7 · a teacher raises a wrong key; the owner's admin decides", label: ["bukti SYNTHETIC, dunia dua sekolah (sintetis)"] });
  const P = pemeriksa(j);
  P.nyatakan("PRE-E7", "database", baca(`select count(*) from public.assessment_sessions s where s.learning_assignment_id = '${J("ds.a.tugas8a").learning_assignment}' and s.finalized_at is not null`) !== "0", { sesi_selesai: baca(`select count(*) from public.assessment_sessions s where s.learning_assignment_id = '${J("ds.a.tugas8a").learning_assignment}' and s.finalized_at is not null`) });
  const buka = async (p, jalur) => {
    await keluar(j).catch(() => {});
    if (p) await masuk(j, p);
    await j.page.goto(`${APP}${jalur}`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
    await j.page.waitForTimeout(700);
    const pemilih = j.page.locator("[data-pemilih=konteks] button[data-konteks]");
    if (p && new URL(j.page.url()).pathname === "/" && await pemilih.count() > 0) { await pemilih.first().click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500); await j.page.goto(`${APP}${jalur}`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800); }
  };
  const badan = async () => RAPI(await j.page.locator("main").first().innerText().catch(() => ""));
  const bagian = async () => RAPI(await j.page.locator("[data-laporan-kunci]").count() ? await j.page.locator("[data-laporan-kunci]").first().innerText() : "");
  let ITEM = null;
  await j.langkah("E7-1", "the teacher's form on the per-question page; a raise; the state beside its label", async ({ foto, data }) => {
    await buka("ds.a.guru", SOAL);
    const k = j.page.locator("[data-lapor-kunci]").first();
    if (await k.count() === 0) { data("url", new URL(j.page.url()).pathname); await foto("e7-guru-sin-lapor"); P.nyatakan("E7-1-form", "the teacher's per-question page", false, { elemen_lapor_kunci: 0, url: new URL(j.page.url()).pathname, teks: (await badan()).slice(0, 200) }); return; }
    ITEM = await k.getAttribute("data-lapor-kunci");
    const f = await k.evaluate((e) => { const fm = e.querySelector("form"); if (!fm) return { form: false };
      return { form: true, radios: [...fm.querySelectorAll("input[type=radio][name=sebab]")].map((r) => ({ nilai: r.value, wajib: r.required })), catatan: (() => { const t = fm.querySelector("textarea[name=catatan]"); return t ? { ada: true, wajib: t.required, maks: t.maxLength } : { ada: false }; })(), teks: fm.innerText.replace(/\s+/g, " ").trim() }; });
    data("item", ITEM); data("form_awal", f); await foto("e7-guru-form");
    P.nyatakan("E7-1-form", "the teacher's form", f.form && f.radios.length === 4 && f.radios.every((r) => r.wajib) && f.catatan.ada && !f.catatan.wajib && f.catatan.maks === 300 && ada(f.teks, "diterima"), { form: f.form, radios: f.radios?.length, catatan: f.catatan, arti_diterima: f.form ? ada(f.teks, "diterima") : null });
    await k.locator("input[type=radio][name=sebab]").nth(1).check();
    await k.locator("textarea[name=catatan]").fill(CATATAN);
    await k.locator("form button[type=submit], form button:not([type])").first().click();
    await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(2500);
    const k2 = j.page.locator(`[data-lapor-kunci="${ITEM}"]`);
    const t = RAPI(await k2.innerText().catch(() => ""));
    const st = await k2.locator("[data-lapor-status]").first().getAttribute("data-lapor-status").catch(() => null);
    const formLagi = await k2.locator("form").count();
    data("sesudah", { url: j.page.url().replace(APP, ""), status: st, form_lagi: formLagi, teks: t.slice(0, 600) }); await foto("e7-guru-sesudah");
    P.nyatakan("E7-1-raise", "after the raise", st === "OPEN" && ada(t, "terkirim") && ada(t, "belum") && formLagi === 0, { status: st, terkirim: ada(t, "terkirim"), label_belum: ada(t, "belum"), form_lagi: formLagi });
  });
  await j.langkah("E7-2", "the receiving school's admin: its own section with the reporter and the note, no «Buka soal», no dismiss control", async ({ foto, data }) => {
    await buka("ds.a.admin", "/studio/tinjau");
    if (TANAM.has("bocor")) await j.page.evaluate(() => { const s = document.querySelector("[data-laporan-kunci]"); if (!s) return; const a = document.createElement("a"); a.href = "/studio/paket/x"; a.textContent = "Buka soal"; s.appendChild(a); const f = document.createElement("form"); f.setAttribute("data-tutup", "x"); s.appendChild(f); });
    const b = await bagian();
    const r = await j.page.evaluate(() => ({ baris: [...document.querySelectorAll("[data-laporan=penerima]")].length, pemilik: document.querySelectorAll("[data-laporan=pemilik]").length, buka: [...document.querySelectorAll("[data-laporan-kunci] a[href^='/studio/paket/']")].length, tutup: document.querySelectorAll("[data-laporan-kunci] [data-tutup]").length, status: document.querySelector("[data-laporan=penerima]")?.getAttribute("data-laporan-status") ?? null }));
    data("bagian", b.slice(0, 900)); data("baris", r); await foto("e7-penerima");
    P.nyatakan("E7-2", "receiving admin's section", r.baris === 1 && r.status === "OPEN" && b.includes(NAMA_GURU) && b.includes(CATATAN) && ada(b, "belum") && ada(b, "penerima") && r.buka === 0 && r.tutup === 0, { baris: r, pelapor: b.includes(NAMA_GURU), catatan: b.includes(CATATAN), label_belum: ada(b, "belum") });
  });
  await j.langkah("E7-3a", "the owner school's admin: counts only, the reason with its count, the dismiss form", async ({ foto, data }) => {
    await buka("kanon.admin", "/studio/tinjau");
    if (TANAM.has("bocor")) await j.page.evaluate(([n, c]) => { const r = document.querySelector("[data-laporan-masuk]"); if (r) { const p = document.createElement("span"); p.textContent = `${n} · ${c}`; r.appendChild(p); } }, [NAMA_GURU, CATATAN]);
    const b = await bagian();
    const r = await j.page.evaluate(() => { const m = document.querySelector("[data-laporan-masuk]"); const fm = document.querySelector("[data-laporan-kunci] [data-tutup]");
      return { masuk: document.querySelectorAll("[data-laporan-masuk]").length, baris_teks: (m?.innerText ?? "").replace(/\s+/g, " ").trim(), form: !!fm, radios: [...(fm?.querySelectorAll("input[type=radio][name=sebab]") ?? [])].map((x) => ({ nilai: x.value, wajib: x.required })), tombol: (fm?.querySelector("button")?.innerText ?? "").replace(/\s+/g, " ").trim(), pelapor_baris: document.querySelectorAll("[data-laporan=penerima],[data-laporan=pemilik]").length }; });
    data("bagian", b.slice(0, 900)); data("baris", r); await foto("e7-pemilik");
    P.nyatakan("E7-3a", "owner admin's section", r.masuk === 1 && /\b1\b/.test(r.baris_teks) && !b.includes(NAMA_GURU) && !b.includes(NAMA_SEKOLAH) && !b.includes(CATATAN) && r.pelapor_baris === 0 && r.form && r.radios.length === 2 && r.radios.every((x) => x.wajib) && W.tombol.includes(r.tombol) && ada(b, "tetap") && ada(b, "lain"), { masuk: r.masuk, hitungan: r.baris_teks.slice(0, 160), nama_guru: b.includes(NAMA_GURU), nama_sekolah: b.includes(NAMA_SEKOLAH), catatan: b.includes(CATATAN), radios: r.radios, tombol: r.tombol });
  });
  await j.langkah("E7-5", "a head of department, a learner and a signed-out visitor see none of the section", async ({ foto, data }) => {
    const h = {};
    for (const [p, nm] of [["ds.a.kaprodi", "kaprodi"], ["ds.a.murid1", "murid"], [null, "tanpa-masuk"]]) {
      await buka(p, "/studio/tinjau");
      if (TANAM.has("bocor") && nm === "kaprodi") await j.page.evaluate(() => { const s = document.createElement("section"); s.setAttribute("data-laporan-kunci", "1"); document.querySelector("main").appendChild(s); });
      h[nm] = { url: new URL(j.page.url()).pathname, bagian: await j.page.locator("[data-laporan-kunci]").count(), baris: await j.page.locator("[data-laporan],[data-laporan-masuk],[data-tutup]").count() };
      await foto(`e7-${nm}`);
    }
    data("hasil", h);
    P.nyatakan("E7-5", "no section", Object.values(h).every((x) => x.bagian === 0 && x.baris === 0) && h.kaprodi.url === "/studio/tinjau", { akses: h });
  });
  if (!TANAM.size) await j.langkah("E7-3b", "LAST: the owner's admin dismisses; the confirmation; the waiting count cleared", async ({ foto, data }) => {
    await buka("kanon.admin", "/studio/tinjau");
    const fm = j.page.locator("[data-laporan-kunci] [data-tutup]").first();
    await fm.locator("input[type=radio][name=sebab][value=KEY_STANDS]").check();
    await fm.locator("button[type=submit], button:not([type])").first().click();
    await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(2500);
    const b = await bagian();
    const r = { url: j.page.url().replace(APP, ""), masuk: await j.page.locator("[data-laporan-masuk]").count(), form: await j.page.locator("[data-laporan-kunci] [data-tutup]").count(), n: await j.page.locator("[data-laporan-kunci]").first().getAttribute("data-laporan-kunci") };
    let st = null; try { st = baca(`select string_agg(status::text || ':' || coalesce(dismissal_code::text, ''), ',') from public.key_reports where item_id = '${ITEM}'`); } catch { st = "(table absent)"; }
    data("sesudah", { ...r, bagian: b.slice(0, 500), db: st }); await foto("e7-pemilik-sesudah");
    P.nyatakan("E7-3b", "the dismissal", ada(b, "selesai") && r.masuk === 0 && r.form === 0 && r.n === "0", { selesai: ada(b, "selesai"), baris_masuk: r.masuk, form: r.form, hitungan_bagian: r.n });
  });
  if (!TANAM.size) await j.langkah("E7-4", "the teacher and the receiving admin read the outcome, never the owner's reasoning", async ({ foto, data }) => {
    await buka("ds.a.guru", SOAL);
    const k = j.page.locator(`[data-lapor-kunci="${ITEM}"]`); const t = RAPI(await k.innerText().catch(() => ""));
    const st = await k.locator("[data-lapor-status]").first().getAttribute("data-lapor-status").catch(() => null);
    data("guru", { status: st, teks: t.slice(0, 500) }); await foto("e7-guru-hasil");
    await buka("ds.a.admin", "/studio/tinjau");
    const b = await bagian(); const rs = await j.page.locator("[data-laporan=penerima]").first().getAttribute("data-laporan-status").catch(() => null);
    data("penerima", { status: rs, bagian: b.slice(0, 500) }); await foto("e7-penerima-hasil");
    P.nyatakan("E7-4", "the outcome", st === "DISMISSED" && ada(t, "ditutup") && ada(t, "hasilTetap") && rs === "DISMISSED" && ada(b, "tetap") && !ada(b, "tombol"), { guru: { status: st, label: ada(t, "ditutup"), hasil: ada(t, "hasilTetap") }, penerima: { status: rs, alasan_tetap: ada(b, "tetap") } });
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e7: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E7 check", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e7.jsonl", batas: [
  "the daily-cap refusal is not walked (not reachable cheaply); a head-of-department form is not walked (E7b, the owner's disposition)",
  "the owner school is the canonical tenant (kanon.admin) of the distributed chapter; the receiving school is Rajawali (ds.a.*); the teacher raises on the question page of class 8A after a learner's finished sitting",
].join("; ") });
console.log(`E7 check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e7.jsonl");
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
async function masuk(j, kunci) {
  for (let r = 0; r < 2; r++) { await keMasuk(j); if (r === 0) await pilihBahasa(j); }
  await masukEmail(j, D[kunci]); await lewatiTur(j);
}
async function keMasuk(j) {
  for (let i = 0; i < 5; i++) {
    if (new URL(j.page.url()).pathname.startsWith("/masuk") && await j.page.locator("#identitas").isVisible().catch(() => false)) return;
    await j.page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {});
    await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForTimeout(800);
  }
}

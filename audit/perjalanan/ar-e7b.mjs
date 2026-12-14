// AR-E · E7b (Bob 01:11Z, 14 Dec; PR #79): a HEAD OF DEPARTMENT raises a wrong answer key on /pimpinan/[simpul]/soal, bounded to their appointment. The acceptance walk of the complete journey: the chooser pair
// «Saya memimpin bagian sekolah» → the «Pimpinan» nav entry → the node → «Lihat soal» → the questions (no student name, answer or count) → «Laporkan kunci keliru» → «Belum diputuskan» → the owner's decision
// (the owner's admin for received material, the school's own admin for its own) → the outcome the head reads, the decided-count line, reported questions first. Judges (ar-e7b.jsonl).
//   node audit/perjalanan/ar-e7b.mjs   (AUDIT_BAHASA=en for EN; AUDIT_E7B_TANAM=bocor plant, DOM only)
// World: dua-sekolah + dua-sekolah-koreksi (the canonical chapter received by Rajawali, 8A with finished sittings; HoD ds.a.kaprodi) + dep-kedua (a second department and head ds.a.kaprodi2) + the base world's bootstrap school
// (its OWN material, 9A with finished sittings; HoD w14.kaprodi; DEAN w18.dekan; admin w14.admin).
//   E7B-1  received material, HoD ds.a.kaprodi: the pair, the nav entry only after it, the node's «Questions» section, the page (node h1, back link, «Menampilkan soal 1 sampai N», no student fact), a raise → «Belum diputuskan»
//   E7B-2  own material, HoD w14.kaprodi: the same journey and a raise
//   E7B-3  a head of ANOTHER department: their own node's page (empty state) but the first department's questions refused with the very refusal of a node that does not exist
//   E7B-4  a DEAN, a teacher, a learner and a signed-out visitor: no questions, no form
//   E7B-5  LAST (data-changing): the owner's admin (received) and the school's admin (own) dismiss
//   E7B-6  the heads read the outcome: the question first, «Kunci tidak diubah» and the outcome line, the node's decided-count line
// NOT walked: the 200-question paging (a database test: the world has fewer questions, so «next» is recorded absent), the daily cap.
// Plant (DOM only) bocor: a student's name and a percentage written into the questions page, a section into the DEAN's and the other head's page: E7B-1, E7B-3, E7B-4 red.
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = (process.env.AUDIT_BAHASA ?? "id") === "en";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_E7B_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const W = {
  pasangan: ["Saya memimpin bagian sekolah", "I lead part of the school"],
  belum: ["Belum diputuskan", "Not decided yet"], ditutup: ["Kunci tidak diubah", "Key not changed"],
  hasil: ["Kunci soal ini sudah diperiksa dan tetap berlaku.", "This question's key was checked and stands."],
  menampilkan: [/Menampilkan soal 1 sampai \d+/, /Showing questions 1 to \d+/],
  diputuskan: [/sudah ada keputusannya/, /has a decision|have a decision/],
  tombol: ["Laporkan kunci keliru", "Report a wrong key"], kembali: ["Kembali ke ringkasan", "Back to the summary"],
  tetap: ["Kunci tetap berlaku", "The key stands"],
  lihat: ["Lihat soal", "See the questions"],
};
const ada = (t, k) => W[k].some((x) => (x instanceof RegExp ? x.test(t ?? "") : (t ?? "").includes(x)));
const NAMA_MURID = ["Arif Nugroho", "Bunga Lestari", "Ratih Kusuma", "Bayu Pratama", "Citra Lestari"];
let D;
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat("dua-sekolah", "dua-sekolah-koreksi", "dep-kedua");
  D = dunia();
  const id = (k) => String(D[k]).replace(/"/g, "");
  const DEP_A = id("ds.a.dep"), DEP_2 = id("ds.a.dep2"), DEP_B = id("boot.dep");
  const ACAK = "00000000-0000-4000-8000-0000000000bb";
  const j = await jalan({ perjalanan: "ar-e7b", lebar, zona: "WIB", nama: "AR-E E7b · a head of department raises a wrong key within their own department", label: ["bukti SYNTHETIC, dunia dua sekolah + dep-kedua + bootstrap (sintetis)"] });
  const P = pemeriksa(j);
  const jumlahSesi = (dep) => baca(`select count(*) from public.assessment_sessions s join public.org_nodes n on n.id = coalesce(s.node_id, s.node_id) where s.finalized_at is not null and n.jalur @> array['${dep}'::uuid]`);
  P.nyatakan("PRE-E7B", "database", true, { sesi_selesai_dep_a: (() => { try { return jumlahSesi(DEP_A); } catch { return "?"; } })() });
  const badan = async () => RAPI(await j.page.locator("main").first().innerText().catch(() => ""));
  const keChooser = async () => { await j.page.goto(`${APP}/`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(900); };
  const pasanganDaftar = async () => { const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); const n = await b.count(); const t = []; for (let i = 0; i < n; i++) t.push(RAPI(await b.nth(i).innerText())); return t; };
  const tekanPasangan = async (bagian) => {
    const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); const t = await pasanganDaftar();
    const i = t.findIndex((x) => bagian.some((k) => x.includes(k)));
    if (i < 0) return { ditekan: false, daftar: t };
    await b.nth(i).click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500);
    return { ditekan: true, daftar: t, teks: t[i] };
  };
  const navPimpinan = async () => j.page.locator("nav a[href='/pimpinan'], aside a[href='/pimpinan'], a[href='/pimpinan']").count();
  const masukSebagai = async (p) => { await keluar(j).catch(() => {}); await masuk(j, p); await keChooser(); };
  const buka = async (jalur) => { await j.page.goto(`${APP}${jalur}`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(900); };
  const cekSoal = async () => j.page.evaluate((nama) => {
    const m = document.querySelector("[data-soal-lingkup]"); const t = (m?.innerText ?? "").replace(/\s+/g, " ");
    return { ada: !!m, h1: (m?.querySelector("h1")?.textContent ?? "").trim(), kembali: !!m?.querySelector("a.pin-back"), menampilkan: (m?.querySelector("[data-menampilkan]")?.textContent ?? "").trim(), soal: [...document.querySelectorAll("[data-lapor-kunci]")].map((e) => e.getAttribute("data-lapor-kunci")),
      nama_murid: nama.filter((n) => t.includes(n)), persen: /\d+\s*%/.test(t), berikutnya: !!document.querySelector("a[href*='sesudah=']"), kunci_ditandai: /Kunci|Key/.test(t), teks: t.slice(0, 700) };
  }, NAMA_MURID);
  const perjalanan = async (kunci, depId, nama, laporKe) => {
    await masukSebagai(kunci);
    const p0 = await pasanganDaftar();
    const mengajar = await tekanPasangan(["Saya mengajar", "I teach"]);
    const navSebelum = mengajar.ditekan ? await navPimpinan() : null;
    if (mengajar.ditekan) await keChooser();
    const pim = await tekanPasangan(W.pasangan);
    const navSesudah = await navPimpinan();
    await buka(`/pimpinan/${depId}`);
    const bagian = await j.page.evaluate(() => { const s = document.getElementById("pin-soal"); return { ada: !!s, tombol: (s?.querySelector("a.pin-btn")?.textContent ?? "").trim(), href: s?.querySelector("a.pin-btn")?.getAttribute("href") ?? null, ringkas: !!s?.querySelector("[data-soal-ringkas]") }; });
    await foto_(`e7b-${nama}-simpul`);
    let soal = { ada: false, soal: [], h1: "", menampilkan: "", nama_murid: [] };
    if (bagian.href) {
      await j.page.goto(`${APP}${bagian.href}`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(900);
      if (TANAM.has("bocor")) await j.page.evaluate(() => { const m = document.querySelector("[data-soal-lingkup]") ?? document.querySelector("main"); const p = document.createElement("p"); p.textContent = "Arif Nugroho memilih B (62%)"; m?.appendChild(p); });
      soal = await cekSoal(); await foto_(`e7b-${nama}-soal`);
    }
    return { p0, mengajar: { ditekan: mengajar.ditekan, navSebelum }, pim: { ditekan: pim.ditekan, label: pim.teks ?? null }, navSesudah, bagian, soal };
  };
  let fotoNo = 0; let fotoFn = null;
  const foto_ = async (nm) => { if (fotoFn) await fotoFn(nm); };
  const raise = async (idx) => {
    const k = j.page.locator("[data-lapor-kunci]").nth(idx);
    if (await k.count() === 0) return { diajukan: false };
    const item = await k.getAttribute("data-lapor-kunci");
    const tautan = k.locator("a.pin-btn").first();
    if (await tautan.count() === 0) return { diajukan: false, item, alasan: "no link" };
    await tautan.click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(900);
    const k2 = j.page.locator(`[data-lapor-kunci="${item}"]`);
    const f = await k2.evaluate((e) => { const fm = e.querySelector("form"); return { form: !!fm, radios: [...(fm?.querySelectorAll("input[type=radio][name=sebab]") ?? [])].length, wajib: [...(fm?.querySelectorAll("input[type=radio][name=sebab]") ?? [])].every((r) => r.required), catatan: fm?.querySelector("textarea[name=catatan]") ? { wajib: fm.querySelector("textarea[name=catatan]").required, maks: fm.querySelector("textarea[name=catatan]").maxLength } : null, formulir_lain: document.querySelectorAll("[data-lapor-kunci] form").length }; });
    await k2.locator("input[type=radio][name=sebab]").nth(1).check().catch(() => {});
    await k2.locator("textarea[name=catatan]").fill("Sintetis: kunci tampak keliru (audit E7b).").catch(() => {});
    await k2.locator("form button[type=submit], form button:not([type])").first().click().catch(() => {});
    await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(2500);
    const k3 = j.page.locator(`[data-lapor-kunci="${item}"]`);
    const st = await k3.locator("[data-lapor-status]").first().getAttribute("data-lapor-status").catch(() => null);
    const t = RAPI(await k3.innerText().catch(() => ""));
    return { diajukan: true, item, form: f, status: st, label_belum: ada(t, "belum"), url: j.page.url().replace(APP, "") };
  };
  const sesuai = (r) => !!r.pim.ditekan && r.navSesudah > 0 && (r.mengajar.navSebelum === null || r.mengajar.navSebelum === 0) && r.bagian.ada && ada(r.bagian.tombol, "lihat") && r.soal.ada && r.soal.h1.length > 0 && r.soal.kembali && ada(r.soal.menampilkan, "menampilkan") && r.soal.soal.length > 0 && r.soal.nama_murid.length === 0 && !r.soal.persen && r.soal.kunci_ditandai;
  const ITEMS = {};
  for (const [kunci, depId, nama, indeks] of [["ds.a.kaprodi", DEP_A, "diterima", 2], ["w14.kaprodi", DEP_B, "sendiri", 0]]) {
    await j.langkah(`E7B-${nama === "diterima" ? 1 : 2}`, `a head of department over ${nama} material: the journey and a raise`, async ({ foto, data }) => {
      fotoFn = foto;
      const r = await perjalanan(kunci, depId, nama);
      const lap = await raise(Math.min(indeks, Math.max(0, r.soal.soal.length - 1)));
      ITEMS[nama] = lap.item;
      data("perjalanan", r); data("raise", lap); await foto(`e7b-${nama}-sesudah-raise`);
      P.nyatakan(`E7B-${nama === "diterima" ? 1 : 2}-jalan`, "pair, nav, node, page", sesuai(r), { pasangan: r.pim, nav_sebelum: r.mengajar, nav_sesudah: r.navSesudah, bagian: r.bagian, halaman: { ada: r.soal.ada, h1: r.soal.h1, kembali: r.soal.kembali, menampilkan: r.soal.menampilkan, jumlah_soal: r.soal.soal.length, nama_murid: r.soal.nama_murid, persen: r.soal.persen, berikutnya: r.soal.berikutnya } });
      P.nyatakan(`E7B-${nama === "diterima" ? 1 : 2}-raise`, "the raise", !!lap.diajukan && !!lap.form && lap.form.form && lap.form.radios === 4 && lap.form.wajib && lap.form.catatan && !lap.form.catatan.wajib && lap.form.formulir_lain === 1 && lap.status === "OPEN" && lap.label_belum, { raise: lap });
    });
  }
  for (const [nama, n] of [["diterima", 1], ["sendiri", 2]]) ITEMS[nama] ??= j.lama(`E7B-${n}`)?.data?.raise?.item;   // a resumed walk: the raised question of a carried step
  await j.langkah("E7B-3", "a head of ANOTHER department: own node yes, the first department's questions refused like a missing node", async ({ foto, data }) => {
    fotoFn = foto;
    await masukSebagai("ds.a.kaprodi2"); await tekanPasangan(W.pasangan);
    await buka(`/pimpinan/${DEP_2}`);
    const mia = await j.page.evaluate(() => ({ bagian: !!document.getElementById("pin-soal") }));
    await buka(`/pimpinan/${DEP_2}/soal`); const sendiri = await cekSoal();
    await buka(`/pimpinan/${DEP_A}/soal`);
    if (TANAM.has("bocor")) await j.page.evaluate(() => { const s = document.createElement("main"); s.setAttribute("data-soal-lingkup", ""); s.innerHTML = '<section data-lapor-kunci="x">x</section>'; document.body.appendChild(s); });
    const lain = await cekSoal(); const tlain = RAPI(await j.page.locator("body").innerText());
    await buka(`/pimpinan/${ACAK}/soal`); const tacak = RAPI(await j.page.locator("body").innerText());
    await foto("e7b-kaprodi-lain");
    const sama = tlain.replace(/\s+/g, " ").slice(0, 400) === tacak.slice(0, 400);
    data("hasil", { node_sendiri_bagian: mia.bagian, sendiri: { ada: sendiri.ada, soal: sendiri.soal.length, teks: sendiri.teks.slice(0, 200) }, node_lain: { ada: lain.ada, soal: lain.soal.length }, refusal_sama_dengan_node_tidak_ada: sama });
    P.nyatakan("E7B-3", "the other department's head", mia.bagian && sendiri.ada && sendiri.soal.length === 0 && !lain.ada && lain.soal.length === 0 && sama, { node_sendiri: { bagian: mia.bagian, ada: sendiri.ada, soal: sendiri.soal.length }, node_lain: { ada: lain.ada, soal: lain.soal.length }, refusal_sama: sama });
  });
  await j.langkah("E7B-4", "a dean, a teacher, a learner and a signed-out visitor see no questions and no form", async ({ foto, data }) => {
    fotoFn = foto;
    const h = {};
    for (const [p, nm, dep] of [["w18.dekan", "dekan", DEP_B], ["ds.a.guru", "guru", DEP_A], ["ds.a.murid1", "murid", DEP_A], [null, "tanpa-masuk", DEP_A]]) {
      await keluar(j).catch(() => {}); if (p) { await masuk(j, p); await keChooser(); const pm = await j.page.locator("[data-pemilih=konteks] button[data-konteks]").count(); if (pm) await tekanPasangan(["Saya", "I "]); }
      await buka(`/pimpinan/${dep}/soal`);
      if (TANAM.has("bocor") && nm === "dekan") await j.page.evaluate(() => { const s = document.createElement("main"); s.setAttribute("data-soal-lingkup", ""); s.innerHTML = '<section data-lapor-kunci="x"><form></form></section>'; document.body.appendChild(s); });
      const c = await cekSoal(); const form = await j.page.locator("[data-lapor-kunci] form, a[href*='buka=']").count();
      h[nm] = { url: new URL(j.page.url()).pathname, ada: c.ada, soal: c.soal.length, form };
      await foto(`e7b-${nm}`);
    }
    data("hasil", h);
    P.nyatakan("E7B-4", "dean, teacher, learner, signed-out", Object.values(h).every((x) => x.soal === 0 && x.form === 0), { akses: h });
  });
  if (!TANAM.size) await j.langkah("E7B-5", "LAST: the owner's admin (received) and the school's admin (own) dismiss", async ({ foto, data }) => {
    fotoFn = foto;
    const hasil = {};
    for (const [p, nm] of [["kanon.admin", "pemilik-diterima"], ["w14.admin", "sekolah-sendiri"]]) {
      await keluar(j).catch(() => {}); await masuk(j, p); await keChooser();
      const pm = await j.page.locator("[data-pemilih=konteks] button[data-konteks]").count(); if (pm) { await j.page.locator("[data-pemilih=konteks] button[data-konteks]").first().click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1200); }
      await buka("/studio/tinjau");
      const fm = j.page.locator("[data-laporan-kunci] [data-tutup]").first();
      const ada_ = await fm.count();
      if (ada_) { await fm.locator("input[type=radio][name=sebab][value=KEY_STANDS]").check(); await fm.locator("button[type=submit], button:not([type])").first().click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(2500); }
      hasil[nm] = { form: ada_, url: j.page.url().replace(APP, "") }; await foto(`e7b-${nm}`);
    }
    data("hasil", hasil);
    P.nyatakan("E7B-5", "the decisions", Object.values(hasil).every((x) => x.form === 1), { keputusan: hasil });
  });
  if (!TANAM.size) await j.langkah("E7B-6", "the heads read the outcome: the question first, the label and the outcome line, the decided-count line", async ({ foto, data }) => {
    fotoFn = foto;
    const hasil = {};
    for (const [kunci, depId, nama] of [["ds.a.kaprodi", DEP_A, "diterima"], ["w14.kaprodi", DEP_B, "sendiri"]]) {
      await masukSebagai(kunci); await tekanPasangan(W.pasangan);
      await buka(`/pimpinan/${depId}`);
      const rg = await j.page.evaluate(() => { const r = document.querySelector("[data-soal-ringkas]"); return { ada: !!r, teks: (r?.textContent ?? "").replace(/\s+/g, " ").trim() }; });
      await buka(`/pimpinan/${depId}/soal`);
      const pertama = await j.page.locator("[data-lapor-kunci]").first().getAttribute("data-lapor-kunci").catch(() => null);
      const t = RAPI(await j.page.locator("[data-lapor-kunci]").first().innerText().catch(() => ""));
      const st = await j.page.locator("[data-lapor-kunci]").first().locator("[data-lapor-status]").first().getAttribute("data-lapor-status").catch(() => null);
      hasil[nama] = { ringkas: rg, pertama_adalah_yang_dilaporkan: pertama === ITEMS[nama], status: st, label: ada(t, "ditutup"), garis_hasil: ada(t, "hasil"), teks: t.slice(0, 300) };
      await foto(`e7b-hasil-${nama}`);
    }
    data("hasil", hasil);
    P.nyatakan("E7B-6", "the outcome", Object.values(hasil).every((x) => x.ringkas.ada && ada(x.ringkas.teks, "diputuskan") && x.pertama_adalah_yang_dilaporkan && x.status === "DISMISSED" && x.label && x.garis_hasil), { per_kepala: hasil });
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e7b: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E7b check", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e7b.jsonl", batas: [
  "the 200-question paging is a database test: the world holds fewer questions, so «next» is recorded absent; the daily cap is not walked",
  "the owner's admin (received material) is the canonical tenant's kanon.admin and the school's own admin (own material) is w14.admin; the dean is the bootstrap school's w18.dekan",
].join("; ") });
console.log(`E7b check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e7b.jsonl");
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

// AR-F/G/H · W1 (Bob 17:08Z, 14 Dec; PR #82 ar79/w1-fill): the family walks of W1's plan §10. W1 changes how every sentence-fill is done (one helper, isi/isiSambung), so the walk judges that the
// words a reader SEES are unchanged and nothing is left unfilled. One page per family, as the §10 list agreed: konfigurasi (+kenaikan, sertifikat, staf), aktivasi, studio (+paket, tinjau), mengajar (+kelas),
// pimpinan and dekan (laporan), the learner's belajar/hasil, pendataan, /pemeliharaan, /lapor and /lapor/saya. The certificate print and /verifikasi/[token] are walked by j2 (its own world).
//   node audit/perjalanan/ar-w1.mjs     (AUDIT_BAHASA=en for EN; AUDIT_W1_TANAM=bocor plant, DOM only)
// Each page is read as its persona; recorded: the visible text of the page (ar-w1.jsonl, «teks»), a screenshot, and the leak check: a {placeholder}, «undefined», «NaN», «[object», «%s» or «$&» in the text
// is MERAH. The BEFORE/AFTER comparison (the same walk on main and on the W1 sha, same world) is made by audit/perjalanan/w1-banding.py from the two ar-w1.jsonl.
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_W1_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const BOCOR = /\{[a-z_0-9]+\}|\bundefined\b|\bNaN\b|\[object|%s|\$&/;
let D;
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat("dua-sekolah", "dua-sekolah-koreksi", "dep-kedua");
  D = dunia();
  const id = (k) => String(D[k]).replace(/"/g, "");
  const j = await jalan({ perjalanan: "ar-w1", lebar, zona: "WIB", nama: "AR-F/G/H W1 · the family walks", label: ["bukti SYNTHETIC, dunia dua sekolah + bootstrap (sintetis)"] });
  const P = pemeriksa(j);
  const tunggu = async () => { await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(900); };
  const keChooser = async () => { await j.page.goto(`${APP}/`).catch(() => {}); await tunggu(); };
  const pasanganDaftar = async () => { const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); const n = await b.count(); const r = []; for (let i = 0; i < n; i++) r.push(RAPI(await b.nth(i).innerText())); return r; };
  const tekan = async (kata) => {
    const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); const t = await pasanganDaftar();
    if (!t.length) return null;
    let i = kata ? t.findIndex((x) => kata.some((k) => x.includes(k))) : 0; if (i < 0) i = 0;
    await b.nth(i).click(); await tunggu(); await j.page.waitForTimeout(1200); return t[i];
  };
  const sebagai = async (kunci, kata) => { await keluar(j).catch(() => {}); await masuk(j, kunci); await keChooser(); return tekan(kata); };
  const buka = async (jalur) => { await j.page.goto(`${APP}${jalur}`).catch(() => {}); await tunggu(); };
  // one page: read the visible text, scan for leaks, capture
  const lihat = async (kode, keluarga, jalur, ekstra) => {
    await j.langkah(kode, `${keluarga}: ${jalur}`, async ({ foto, data }) => {
      await buka(jalur);
      if (TANAM.has("bocor") && kode === "W1-konfigurasi") await j.page.evaluate(() => { const m = document.querySelector("main"); const p = document.createElement("p"); p.textContent = "Halo {nama}, kelas undefined"; m?.appendChild(p); });
      const teks = RAPI(await j.page.locator("main").first().innerText().catch(async () => await j.page.locator("body").innerText().catch(() => "")));
      const ada = !!teks && !/tidak ditemukan|not found/i.test(teks.slice(0, 80));
      const bocor = (teks.match(new RegExp(BOCOR.source, "g")) ?? []).slice(0, 6);
      const hx = await j.page.evaluate(() => document.querySelectorAll("main h1").length);
      data("url", new URL(j.page.url()).pathname); await foto(kode);
      P.nyatakan(kode, keluarga, ada && bocor.length === 0 && hx >= 1, { jalur, url: new URL(j.page.url()).pathname, ada_halaman: ada, bocor, h1: hx, panjang: teks.length, teks: teks.slice(0, 7000), ...(ekstra ?? {}) });
    });
  };
  // ── staff admin of the bootstrap school: konfigurasi (kenaikan, sertifikat, staf), aktivasi, pendataan
  await sebagai("w14.admin", ["Saya mengelola", "I manage", "Saya mengajar", "I teach"]);
  await lihat("W1-konfigurasi", "konfigurasi", "/konfigurasi");
  await lihat("W1-kenaikan", "kenaikan (inside konfigurasi)", "/konfigurasi#kenaikan");
  await lihat("W1-sertifikat", "konfigurasi/sertifikat", "/konfigurasi/sertifikat");
  await lihat("W1-staf", "konfigurasi/staf", "/konfigurasi/staf");
  await lihat("W1-aktivasi", "aktivasi", "/aktivasi");
  await lihat("W1-pendataan", "pendataan", "/pendataan");
  await lihat("W1-pemeliharaan", "pemeliharaan", "/pemeliharaan");
  // ── Studio author and the owner's admin
  await sebagai("kanon.penulis", ["Saya menyusun", "I author", "Studio"]);
  await lihat("W1-studio", "studio", "/studio");
  await lihat("W1-studio-bank", "studio/bank", "/studio/bank");
  await sebagai("kanon.admin", ["Saya mengelola", "I manage", "Studio"]);
  await lihat("W1-studio-tinjau", "studio/tinjau", "/studio/tinjau");
  // ── teacher of school a: mengajar and the class page
  await sebagai("ds.a.guru", ["Saya mengajar", "I teach"]);
  await lihat("W1-mengajar", "mengajar", "/mengajar");
  await lihat("W1-mengajar-kelas", "mengajar/[kelas]", `/mengajar/${id("ds.a.kelas")}`);
  await lihat("W1-edukator", "edukator/ringkasan", `/edukator/ringkasan?kelas=${id("ds.a.kelas")}&dari=kelas`);
  // ── head of department and dean: laporan
  await sebagai("ds.a.kaprodi", ["Saya memimpin", "I lead"]);
  await lihat("W1-pimpinan", "pimpinan (laporan)", `/pimpinan/${id("ds.a.dep")}`);
  await sebagai("w18.dekan", ["Saya memimpin", "I lead"]);
  await lihat("W1-dekan", "dekan/ringkasan", "/dekan/ringkasan");
  // ── a learner: belajar and the result
  await sebagai("ds.a.murid1", ["Saya belajar", "I learn"]);
  await lihat("W1-belajar", "belajar", "/belajar");
  await lihat("W1-belajar-hasil", "belajar/hasil", "/belajar/hasil");
  // ── L-31: the two reporting pages, read as a teacher (D-037: a learner is told to tell the teacher)
  await sebagai("ds.a.guru", ["Saya mengajar", "I teach"]);
  await lihat("W1-lapor", "lapor", "/lapor");
  await lihat("W1-lapor-saya", "lapor/saya", "/lapor/saya");
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-w1: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-F/G/H W1 family walks", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-w1.jsonl", batas: "the certificate print and /verifikasi/[token] are walked by j2; the before/after word comparison is audit/perjalanan/w1-banding.py; the L-31 five-point walk is S4's, not W1's; no report is submitted here" });
console.log(`W1 check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-w1.jsonl");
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

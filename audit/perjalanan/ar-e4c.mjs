// AR-E · E4c (Bob 05:42Z; button #7): the certificate review says BEFORE «Konfirmasi berlaku» is pressed that the result in force no longer passes.
// Like AR-D2's this JUDGES (ar-e4c.jsonl). World: the base world (W14) with its certificates issued THROUGH THE PRODUCT (audit/dunia/terbitkan.mjs, as J7), then the
// key correction by the product's two-person path (ajukan_koreksi_kunci by the school admin, tegaskan_koreksi_kunci by the head of department): Ratih's result
// still passes (5 of 6, 83 %), Citra's no longer does (3 of 6, 50 %, under the 60 mark). Each has an open review on /konfigurasi/sertifikat («Sedang ditinjau»).
//   CERT_SECRET_KEY_V1=<CI's synthetic key> node audit/perjalanan/ar-e4c.mjs   (AUDIT_BAHASA=en for EN; AUDIT_E4C_TANAM=hapus|tambah; the app started with that key)
// Reader: the school admin w14.admin (the person who decides these reviews).
//   PRE-E4C           the database's own rule (sertifikat_hasil_lulus on each review's sitting): Ratih true, Citra false
//   E4C-1-garis       Citra's row: the line #tinjau-tidak-lulus-<review> carries studio.koreksi.sertifikat.tidak_lulus's words
//   E4C-1-konfirmasi  Citra's row: «Konfirmasi berlaku» is DISABLED and named by that line (aria-describedby)
//   E4C-1-cabut       Citra's row: «Cabut» is still there and ENABLED
//   E4C-2-sepi        Ratih's row: no line, «Konfirmasi berlaku» enabled with no description, «Cabut» there
//   E4C-2-konfirmasi  pressing «Konfirmasi berlaku» on Ratih's row decides it CONFIRMED (the product's own call)
//   L-E4C             no sideways scroll
// Plants (DOM only; never on an evidence run): hapus = the line removed and the button enabled on Citra's row; tambah = the line written and the button disabled on Ratih's row.
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, BAHASA, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = BAHASA === "en";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_E4C_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const HERE = dirname(fileURLToPath(import.meta.url));
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
if (!process.env.CERT_SECRET_KEY_V1) { console.error("INFRA: CERT_SECRET_KEY_V1 (CI's synthetic key) is needed: the certificates are issued with it"); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const KATA = EN ? {
  garis: "This result, recalculated, no longer meets the passing criteria, so its certificate cannot be confirmed as valid. The decision left is «Revoke».",
  konfirmasi: /^Confirm valid/, cabut: /^Revoke/,
} : {
  garis: "Hasil ini, setelah dihitung ulang, tidak lagi memenuhi kriteria kelulusan, jadi sertifikatnya tidak dapat dikonfirmasi berlaku. Keputusan yang tersisa adalah «Cabut».",
  konfirmasi: /^Konfirmasi berlaku/, cabut: /^Cabut/,
};
const sql = (q) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-c", q], { encoding: "utf8" }).trim();
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat();
  try { execFileSync("node", [join(HERE, "..", "dunia", "terbitkan.mjs")], { stdio: "pipe", encoding: "utf8", env: process.env }); }
  catch (e) { console.error(`INFRA: terbitkan.mjs failed: ${String(e.stdout ?? "").slice(-300)} ${String(e.stderr ?? e.message).slice(-300)}`); process.exit(3); }
  const D = dunia();
  const orang = (k) => (typeof D[k] === "string" ? JSON.parse(D[k]) : D[k]);
  const ratih = orang("w14.murid_terbit"), citra = orang("w14.murid_cabut"), soal = String(D["w14.soal_salah_kunci"]).replace(/"/g, "");
  // the correction, by the product's two-person path (as J7 does through the screens): proposed by the school admin, confirmed by the head of department
  const koreksi = sql(`select dunia.sebagai('w14.admin'); select (public.ajukan_koreksi_kunci('${soal}'::uuid, array['B'], 'Sintetis: kunci soal ini dikoreksi (dunia audit E4c).')) ->> 'koreksi';`).split("\n").pop();
  sql(`select dunia.sebagai('w14.kaprodi'); select public.tegaskan_koreksi_kunci('${koreksi}'::uuid);`);
  sql(`select dunia.sebagai(null);`);
  const review = (o) => baca(`select r.id from public.certificate_reviews r join public.certificates c on c.id = r.certificate_id where c.person_id = '${o.person}'::uuid and r.decision is null order by r.opened_at desc limit 1`);
  const lulus = (o) => baca(`select public.sertifikat_hasil_lulus(r.session_id) from public.certificate_reviews r join public.certificates c on c.id = r.certificate_id where c.person_id = '${o.person}'::uuid and r.decision is null order by r.opened_at desc limit 1`);
  const rR = review(ratih), rC = review(citra);
  const j = await jalan({ perjalanan: "ar-e4c", lebar, zona: "WIB", nama: "AR-E E4c · the certificate review says the result no longer passes before the press", label: ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)", "keadaan: koreksi kunci dikonfirmasi; Ratih tetap lulus, Citra tidak (sintetis)"] });
  const P = pemeriksa(j);
  const page = j.page;
  P.nyatakan("PRE-E4C", "database: sertifikat_hasil_lulus", !!rR && !!rC && lulus(ratih) === "t" && lulus(citra) === "f", { ulasan_ratih: rR, ulasan_citra: rC, ratih_masih_lulus: lulus(ratih), citra_masih_lulus: lulus(citra) });
  const tunggu = async () => { await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(700); };
  const baris = (id, konfirmasi, cabut) => page.evaluate(([id, kf, cb]) => {
    const li = document.querySelector(`[data-tinjauan="${id}"]`); if (!li) return { ada: false };
    const g = document.getElementById(`tinjau-tidak-lulus-${id}`);
    const bs = [...li.querySelectorAll("button")];
    const k = bs.find((b) => new RegExp(kf).test(b.innerText.trim())); const c = bs.find((b) => new RegExp(cb).test(b.innerText.trim()));
    return { ada: true, garis: g ? g.innerText.replace(/\s+/g, " ").trim() : null, konfirmasi: k ? { nonaktif: k.disabled, deskripsi: k.getAttribute("aria-describedby") } : null, cabut: c ? { nonaktif: c.disabled } : null };
  }, [id, konfirmasi.source, cabut.source]);
  await j.langkah("E4C", "the school admin opens «Sedang ditinjau»: Citra's result no longer passes, Ratih's still does", async ({ foto, data }) => {
    for (let r = 0; r < 2; r++) { await keMasuk(j); if (r === 0) await pilihBahasa(j); }
    await masukEmail(j, orang("w14.admin")); await lewatiTur(j);
    await page.goto(`${APP}/konfigurasi/sertifikat`); await tunggu();
    const pemilih = page.locator("[data-pemilih=konteks] button[data-konteks]");
    if (new URL(page.url()).pathname === "/" && await pemilih.count() > 0) { await pemilih.first().click(); await tunggu(); await page.goto(`${APP}/konfigurasi/sertifikat`); await tunggu(); }
    if (TANAM.has("hapus")) await page.evaluate((id) => { document.getElementById(`tinjau-tidak-lulus-${id}`)?.remove(); document.querySelectorAll(`[data-tinjauan="${id}"] button`).forEach((b) => { b.disabled = false; b.removeAttribute("aria-describedby"); }); }, rC);
    if (TANAM.has("tambah")) await page.evaluate(([id, g]) => { const li = document.querySelector(`[data-tinjauan="${id}"]`); const p = document.createElement("p"); p.id = `tinjau-tidak-lulus-${id}`; p.textContent = g; li?.prepend(p); const b = [...(li?.querySelectorAll("button") ?? [])].find((x) => /Konfirmasi berlaku|Confirm valid/.test(x.innerText)); if (b) { b.disabled = true; b.setAttribute("aria-describedby", p.id); } }, [rR, KATA.garis]);
    const c = await baris(rC, KATA.konfirmasi, KATA.cabut), r = await baris(rR, KATA.konfirmasi, KATA.cabut);
    data("baris_citra", c); data("baris_ratih", r); data("words_halaman", RAPI(await page.locator("main").first().innerText()).slice(0, 4000)); await foto("e4c-tinjauan");
    P.nyatakan("E4C-1-garis", "/konfigurasi/sertifikat", c.ada && c.garis === KATA.garis, { garis: c.garis });
    P.nyatakan("E4C-1-konfirmasi", "/konfigurasi/sertifikat", c.ada && !!c.konfirmasi && c.konfirmasi.nonaktif === true && c.konfirmasi.deskripsi === `tinjau-tidak-lulus-${rC}`, { konfirmasi: c.konfirmasi });
    P.nyatakan("E4C-1-cabut", "/konfigurasi/sertifikat", c.ada && !!c.cabut && c.cabut.nonaktif === false, { cabut: c.cabut });
    P.nyatakan("E4C-2-sepi", "/konfigurasi/sertifikat", r.ada && r.garis === null && !!r.konfirmasi && r.konfirmasi.nonaktif === false && !r.konfirmasi.deskripsi && !!r.cabut, { baris: r });
    const m = await page.evaluate(() => ({ viewport: window.innerWidth, dokumen: document.documentElement.scrollWidth }));
    P.nyatakan("L-E4C", "/konfigurasi/sertifikat", m.dokumen <= m.viewport + 1, m);
    if (!TANAM.size) {
      await page.locator(`#tinjau-alasan-${rR}`).fill("Hasil masih memenuhi kriteria setelah dihitung ulang (dunia audit E4c).");
      await page.locator(`[data-tinjauan="${rR}"] button[name=keputusan][value=CONFIRMED]`).click(); await tunggu();
      const keputusan = baca(`select coalesce(decision, 'none') from public.certificate_reviews where id = '${rR}'::uuid`);
      data("keputusan_ratih", keputusan); await foto("e4c-ratih-dikonfirmasi");
      P.nyatakan("E4C-2-konfirmasi", page.url().replace(APP, ""), keputusan === "CONFIRMED", { keputusan });
    }
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e4c: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E4c walk", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e4c.jsonl", batas: [
  "the correction is made by the product's own calls as SQL (ajukan_koreksi_kunci, tegaskan_koreksi_kunci), where J7 walks it through the screens; the reviews it opens are the product's",
  "«Cabut» is read as present and enabled; pressing it (a revocation) is not walked here (J7 L4 does)",
  "the reader is the school admin; the head of department's access to this page is not judged here",
].join("; ") });
console.log(`E4c walk: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e4c.jsonl");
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

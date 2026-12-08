// Two-school world probe (fixture dua-sekolah): who sees what on the CANONICAL chapter's Studio package page. A probe, not a walk: it
// records each persona's page (words_*, screenshot) and which school/class names it carries; it judges nothing. For the no-oracle walk.
//   AUDIT_DS_TANPA_MUAT=1 node audit/perjalanan/ar-ds-sonde.mjs   (world: base + dua-sekolah)
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
if (!process.env.AUDIT_DS_TANPA_MUAT) { muatUlang("dua-sekolah"); GERBANG.migrasi = periksaMigrasi(AKAR_RUN); }
const D = dunia();
const KURSUS = (typeof D["ds.bab"] === "string" ? JSON.parse(D["ds.bab"]) : D["ds.bab"]).kursus;
const R2 = D["ds.r2"] ? String(D["ds.r2"]).replace(/"/g, "") : null;
const HALAMAN = [KURSUS, ...(R2 ? [baca(`select course_id from public.plp_releases where id = '${R2}'`)] : [])];
const NAMA = ["Rajawali", "Merpati", "8A", "8B", "Arif Nugroho", "Bunga Lestari", "Cahya Ramadhan", "Dinda Puspita"];
const PERSONA = ["kanon.admin", "kanon.kaprodi", "ds.a.admin", "ds.a.kaprodi", "ds.b.admin", "ds.b.kaprodi", "ds.b.murid1"];
for (const lebar of LEBAR) {
  const j = await jalan({ perjalanan: "ar-ds-sonde", lebar, zona: "WIB", nama: "Two-school world: the canonical package page by persona", label: ["bukti SYNTHETIC, dunia dua sekolah (sintetis)"] });
  for (const p of PERSONA) for (const [hi, KURSUS] of HALAMAN.entries()) {
    await j.langkah(`DS-${p}-${hi ? "koreksi" : "asal"}`, `${p} opens /studio/paket/{canonical course}`, async ({ foto, data }) => {
      await masuk(j, p);
      await j.page.goto(`${APP}/studio/paket/${KURSUS}`); await j.page.waitForLoadState("networkidle").catch(() => {});
      await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
      await j.page.waitForTimeout(600);
      const teks = RAPI(await j.page.locator("body").innerText());
      data("url_akhir", new URL(j.page.url()).pathname);
      data("words_halaman", teks.slice(0, 4000));
      data("nama_terlihat", NAMA.filter((n) => teks.includes(n)));
      data("form_pindah", await j.page.locator("form[id^=koreksi-]").count());
      await foto(`ds-${p.replace(/\./g, "-")}-${hi}`);
      await keluar(j);
    });
  }
  await j.selesai();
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

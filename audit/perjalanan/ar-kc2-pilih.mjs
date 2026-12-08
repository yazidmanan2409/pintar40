// AR-KC2 probe (Bob 09:36Z): does a head of department reach the key-correction confirm THROUGH THE PURPOSE CHOOSER? For w14.kaprodi and w18.kaprodi:
// open /studio/tinjau/kunci/<pending>, record the FULL landing URL (with its query), then press EACH pair on the chooser in turn (fresh sign-in each
// time) and record where it lands and whether form[data-kunci-tegaskan] button is present and enabled. Then, once, on the first landing with the
// control, the confirm is pressed through its dialog and the correction's status read from the database; the world is reloaded afterwards.
// AUDIT_KC2P_TANPA_TEGAS=1: observe every pair against the PENDING correction and never press the confirm.
// A probe: it records (ar-kc2-pilih.jsonl rows are observations, judged by the reader). World: ard2-kisi + kc1 + kc2 + kc3.
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const W = ["ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi"];
if (!process.env.AUDIT_KC2P_TANPA_MUAT) { muatUlang(...W); GERBANG.migrasi = periksaMigrasi(AKAR_RUN); }
const D = dunia();
const KOREKSI = String(D["kc3.koreksi_menunggu"]).replace(/"/g, "");
const URL_K = `/studio/tinjau/kunci/${KOREKSI}`;
const lebar = LEBAR[0];
const j = await jalan({ perjalanan: "ar-kc2-pilih", lebar, zona: "WIB", nama: "AR-KC2 probe · the head of department through the chooser", label: ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)", "keadaan fiksasi KC1/KC3: satu koreksi menunggu (sintetis)"] });
const catat = (o) => appendFileSync(join(j.out, "ar-kc2-pilih.jsonl"), JSON.stringify({ ...o, waktu: new Date().toISOString() }) + "\n");
let ditegaskan = false;
for (const p of ["w14.kaprodi", "w18.kaprodi"]) {
  await j.langkah(`KC2P-${p}`, `${p}: the landing URL, then each pair on the chooser`, async ({ foto, data }) => {
    await masuk(j, p);
    await buka(URL_K);
    const mendarat = j.page.url().replace(APP, "");
    const pasangan = await j.page.locator("[data-pemilih=konteks] button[data-konteks]").evaluateAll((bs) => bs.map((b) => ({ kunci: b.getAttribute("data-konteks"), teks: b.innerText.replace(/\s+/g, " ").trim() })));
    data("url_mendarat", mendarat); data("pasangan", pasangan); await foto(`kc2p-${p.replace(/\./g, "-")}-pemilih`);
    catat({ id: `KC2P-${p}-mendarat`, persona: p, url_mendarat: mendarat, pasangan });
    await keluar(j);
    for (const [i, ps] of pasangan.entries()) {
      await masuk(j, p);
      await buka(URL_K);
      const b = j.page.locator(`[data-pemilih=konteks] button[data-konteks="${ps.kunci}"]`).first();
      const ada = (await b.count()) > 0;
      if (ada) { await b.click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500); }
      await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
      const sesudah = j.page.url().replace(APP, "");
      const k = j.page.locator("form[data-kunci-tegaskan] button").first();
      const kendali = await k.count(), aktif = kendali > 0 ? await k.isEnabled() : false;
      const kata = (await j.page.locator("main").first().innerText().catch(() => "")).replace(/\s+/g, " ").trim().slice(0, 1500);
      data(`pasangan_${i}`, { pasangan: ps, url_sesudah: sesudah, kendali, aktif });
      await foto(`kc2p-${p.replace(/\./g, "-")}-${i}`);
      catat({ id: `KC2P-${p}-pasangan-${i}`, persona: p, pasangan: ps, tombol_ada: ada, url_sesudah: sesudah, kendali_tegaskan: kendali, aktif, kata });
      if (kendali > 0 && aktif && !ditegaskan && !process.env.AUDIT_KC2P_TANPA_TEGAS) {
        await k.click(); await j.page.waitForTimeout(800);
        const dlg = j.page.locator("[role=dialog], dialog[open]").first();
        await dlg.locator("button.pin-primary, button[type=submit]").first().click().catch(() => {});
        await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(2500);
        const st = baca(`select status from public.key_corrections where id = '${KOREKSI}'`);
        await foto(`kc2p-${p.replace(/\./g, "-")}-sesudah-tegaskan`);
        catat({ id: `KC2P-${p}-tegaskan`, persona: p, pasangan: ps, status_sesudah: st, url: j.page.url().replace(APP, "") });
        data("tegaskan_status", st); ditegaskan = true;
      }
      await keluar(j);
    }
  });
}
await j.selesai();
if (ditegaskan) { muatUlang(...W); console.log("ar-kc2-pilih: the world was reloaded after the confirm"); }
console.log("ar-kc2-pilih: done");

async function buka(jalur) {
  await j.page.goto(`${APP}${jalur}`); await j.page.waitForLoadState("networkidle").catch(() => {});
  await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
  await j.page.waitForTimeout(600);
}
async function masuk(jj, kunci) {
  for (let r = 0; r < 2; r++) { await keMasuk(jj); if (r === 0) await pilihBahasa(jj); }
  await masukEmail(jj, D[kunci]); await lewatiTur(jj);
}
async function keMasuk(jj) {
  for (let i = 0; i < 5; i++) {
    if (new URL(jj.page.url()).pathname.startsWith("/masuk") && await jj.page.locator("#identitas").isVisible().catch(() => false)) return;
    await jj.page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {});
    await jj.page.waitForLoadState("networkidle").catch(() => {});
    await jj.page.waitForTimeout(800);
  }
}

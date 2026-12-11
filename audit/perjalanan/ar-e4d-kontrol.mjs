// AR-E · E4d CONTROL for the admin's Ulang refusal (Bob 06:26Z): the OWNER school's own admin (smp.admin, SMP Sintetis Cendekia) on its own class's Ulang page, and the owner's
// teacher beside it. ulang_bahan authorises with CAN_ASSIGN_LEARNING (what the page's act asks): if the owner's admin is refused too, the refusal is the same for every school.
// RECORDS the result and judges only that the page was reached (ar-e4d-kontrol.jsonl rows carry `ulang` = page | refusal). Base world only.   node audit/perjalanan/ar-e4d-kontrol.mjs
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const REFUSAL = /belum tersedia untuk akun Anda|isn't available for your account|not available for your account|not available to your account/i;
let D;
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat();
  D = dunia();
  const id = (k) => String(D[k]).replace(/"/g, "");
  const KSMP = id("smp.kelas8a");
  const LA = baca(`select la.id from public.learning_assignments la join public.courses c on c.id = la.course_id where la.node_id = '${KSMP}'::uuid and la.status = 'ACTIVE' and c.title = 'Persamaan Linear Satu Variabel' limit 1`);
  const AA = baca(`select aa.id from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.learning_assignment_id = '${LA}'::uuid and d.mode = 'POST_TEST' limit 1`);
  const j = await jalan({ perjalanan: "ar-e4d-kontrol", lebar, zona: "WIB", nama: "AR-E E4d control · the owner school's admin on its own class's Ulang page", label: ["bukti SYNTHETIC, dunia dasar (sintetis)"] });
  const P = pemeriksa(j);
  for (const [p, nama] of [["smp.admin", "admin-pemilik"], ["w10.guru", "guru-pemilik"]]) {
    await j.langkah(`E4DK-${nama}`, `${nama} opens Ulang for its own class`, async ({ foto, data }) => {
      await keluar(j).catch(() => {}); await masuk(j, p);
      await j.page.goto(`${APP}/mengajar/${KSMP}/ulang?penugasan=${AA}`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800);
      const pemilih = j.page.locator("[data-pemilih=konteks] button[data-konteks]");
      if (new URL(j.page.url()).pathname === "/" && await pemilih.count() > 0) { await pemilih.first().click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500); await j.page.goto(`${APP}/mengajar/${KSMP}/ulang?penugasan=${AA}`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800); }
      const t = RAPI(await j.page.locator("main").first().innerText().catch(() => ""));
      const refusal = REFUSAL.test(t);
      data("url_akhir", new URL(j.page.url()).pathname); data("ulang", refusal ? "refusal" : "page"); data("words_halaman", t.slice(0, 1200)); await foto(`e4dk-ulang-${nama}`);
      // the control judges: the owner's TEACHER must get the page (it did in the main walk); the owner's ADMIN's answer is recorded either way (Sharon's ruling pending)
      P.nyatakan(`E4DK-${nama}`, "/mengajar/{kelas}/ulang", nama === "guru-pemilik" ? !refusal : true, { ulang: refusal ? "refusal" : "page", url: new URL(j.page.url()).pathname });
    });
  }
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e4d-kontrol: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E4d control check", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e4d-kontrol.jsonl", batas: ["the owner school's admin's answer is RECORDED (page | refusal), not judged: whether the admin may open Ulang is Sharon's ruling"].join("; ") });
console.log(`E4d control: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e4d-kontrol.jsonl");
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

// AR-E · E3a item (5), NO ORACLE across schools, in the two-school world (fixtures dua-sekolah + dua-sekolah-koreksi). PINTAR's canonical chapter is
// distributed to SMP Sintetis Rajawali (A) and SMP Sintetis Merpati (B); in each, 8A has STARTED (left on R1 by the correction) and 8B has NOT
// (moved to R2). A person of one school opening the canonical package page (either course of the line) must see NO readiness line
// ([data-pindah-kode]), NO move form, and NOTHING of the other school (its name, its learners' names). Like AR-D2's this JUDGES (ar-e3a-ds.jsonl).
//   node audit/perjalanan/ar-e3a-ds.mjs        (AUDIT_BAHASA=en for EN; AUDIT_E3A_DS_TANPA_MUAT=1 when the world is already loaded)
// Assertions, per persona and page: DS-<persona>-<asal|koreksi> (must-not). The owner (kanon.admin) is recorded, not judged: the section is drawn
// only for CAN_ASSIGN_LEARNING in the course's own institution (the canonical tenant), and the canonical tenant cannot read the schools'
// assignments, so on distributed content no one is offered the section; that is stated in the package.
// Plant (DOM, this browser only; never on an evidence run), AUDIT_E3A_DS_TANAM=bocor: the other school's class and a readiness line are written
// into the page before it is read; every judged assertion must turn red.
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_E3A_DS_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
if (!process.env.AUDIT_E3A_DS_TANPA_MUAT) muat("dua-sekolah", "dua-sekolah-koreksi");
const D = dunia();
const bab = typeof D["ds.bab"] === "string" ? JSON.parse(D["ds.bab"]) : D["ds.bab"];
const R2 = String(D["ds.r2"] ?? "").replace(/"/g, "");
const HALAMAN = [["asal", bab.kursus], ["koreksi", baca(`select course_id from public.plp_releases where id = '${R2}'`)]];
const SEKOLAH = { a: { nama: "Rajawali", murid: ["Arif Nugroho", "Bunga Lestari"] }, b: { nama: "Merpati", murid: ["Cahya Ramadhan", "Dinda Puspita"] } };
const DINILAI = ["ds.a.admin", "ds.a.kaprodi", "ds.a.murid1", "ds.b.admin", "ds.b.kaprodi", "ds.b.murid1"];
let merahSemua = 0;
for (const lebar of LEBAR) {
  const j = await jalan({ perjalanan: "ar-e3a-ds", lebar, zona: "WIB", nama: "AR-E E3a (5): no oracle across schools", label: ["bukti SYNTHETIC, dunia dua sekolah (sintetis)"] });
  const P = pemeriksa(j);
  // PRECONDITION: the world holds the state (two schools on the canonical line; in each, the started 8A on R1 and the not-started 8B on R2)
  const pra = baca(`select count(*) filter (where la.plp_release_id = '${bab.rilis}' and o.name = '8A') || '/' || count(*) filter (where la.plp_release_id = '${R2}' and o.name = '8B')
                      from public.learning_assignments la join public.org_nodes o on o.id = la.node_id where la.status = 'ACTIVE' and la.plp_release_id in ('${bab.rilis}', '${R2}')`);
  P.nyatakan("PRE-E3a-ds", "database", pra === "2/2", { kelas_8A_di_R1_dan_8B_di_R2: pra });
  for (const p of ["kanon.admin", ...DINILAI]) for (const [nm, kursus] of HALAMAN) {
    await j.langkah(`DS-${p}-${nm}`, `${p} opens the canonical package page (${nm})`, async ({ foto, data }) => {
      await masuk(j, p);
      await j.page.goto(`${APP}/studio/paket/${kursus}`); await j.page.waitForLoadState("networkidle").catch(() => {});
      await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
      await j.page.waitForTimeout(600);
      const lain = p.startsWith("ds.a") ? SEKOLAH.b : p.startsWith("ds.b") ? SEKOLAH.a : null;
      if (TANAM.has("bocor") && lain) await j.page.evaluate((n) => { const e = document.createElement("p"); e.setAttribute("data-pindah-kode", "RELEASE_MOVE_STARTED"); e.textContent = `8A · SMP Sintetis ${n}`; (document.querySelector("main") ?? document.body).appendChild(e); }, lain.nama);
      const teks = RAPI(await j.page.locator("body").innerText());
      const kode = await j.page.locator("[data-pindah-kode]").count();
      const form = await j.page.locator("form[id^=koreksi-]").count();
      const bocor = lain ? [lain.nama, ...lain.murid].filter((n) => teks.includes(n)) : [];
      data("url_akhir", new URL(j.page.url()).pathname); data("words_halaman", teks.slice(0, 4000));
      data("garis_kesiapan", kode); data("form_pindah", form); data("nama_sekolah_lain", bocor);
      await foto(`ds-${p.replace(/\./g, "-")}-${nm}`);
      if (lain) P.nyatakan(`DS-${p}-${nm}`, `/studio/paket (${nm})`, kode === 0 && form === 0 && bocor.length === 0, { garis_kesiapan: kode, form_pindah: form, nama_sekolah_lain: bocor });
      await keluar(j);
    });
  }
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e3a-ds: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E3a (5) no-oracle walk", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e3a-ds.jsonl", batas: [
  "content cannot pass from one school to another (release_distributions: only a PLATFORM_CANONICAL release is distributable, OD-4), so the two schools share PINTAR's canonical chapter",
  "the «Koreksi» section is drawn only for CAN_ASSIGN_LEARNING in the course's own institution (the canonical tenant), which cannot read the schools' assignments: on distributed content no persona is offered it, so (5) is walked as must-nots; the owner's page is recorded, not judged",
  "class names 8A/8B exist in both schools and are not judged as another school's",
  "a head of department (kaprodi) is sent to the role chooser «/» and never reaches /studio/paket (url_akhir records it): their must-not holds without the page",
].join("; ") });
console.log(`E3a (5) walk: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e3a-ds.jsonl");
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

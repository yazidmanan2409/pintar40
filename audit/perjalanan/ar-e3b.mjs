// AR-E · E3b (Bob 08:09Z): on DISTRIBUTED content each school's admin sees the «Koreksi» section for ITS OWN classes on the line, and never the
// other school's. Red first on main: the section is drawn for nobody (CAN_ASSIGN_LEARNING is checked in the course owner's tenant). Like AR-D2's
// this JUDGES (ar-e3b.jsonl). World: dua-sekolah + dua-sekolah-koreksi (in each school 8A STARTED on R1, 8B NOT STARTED moved to R2 by KC1).
//   node audit/perjalanan/ar-e3b.mjs   (AUDIT_BAHASA=en for EN; AUDIT_E3B_TANPA_MUAT=1 when the world is loaded)
// Assertions (each on both courses of the line):
//   E3B-<s>-bagian-<c>     school s's admin: the section holds a move form for the school's own STARTED 8A (#koreksi-<8A assignment>), and the
//                          RELEASE_MOVE_STARTED line stands beside it (E3a's words, the move's own code)
//   E3B-<s>-tidak-lain-<c> must-not: no form for the other school's assignments, no name of the other school or its learners
//   E3B-<p>-tanpa-form-<c> must-not: the head of department and the learner see no move form
// Plant (DOM only; never on an evidence run), AUDIT_E3B_TANAM=bocor: the other school's 8A form is written into an admin's page, and a form into
// the head's and the learner's: every must-not turns red.
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_E3B_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
if (!process.env.AUDIT_E3B_TANPA_MUAT) muat("dua-sekolah", "dua-sekolah-koreksi");
const D = dunia();
const J = (k) => (typeof D[k] === "string" ? JSON.parse(D[k]) : D[k]);
const bab = J("ds.bab");
const R2 = String(D["ds.r2"] ?? "").replace(/"/g, "");
const HALAMAN = [["asal", bab.kursus], ["koreksi", baca(`select course_id from public.plp_releases where id = '${R2}'`)]];
const la = (s, k) => J(`ds.${s}.tugas${k}`).learning_assignment;
const SEKOLAH = {
  a: { nama: "Rajawali", murid: ["Arif Nugroho", "Bunga Lestari"], la8a: la("a", "8a"), la8b: la("a", "8b") },
  b: { nama: "Merpati", murid: ["Cahya Ramadhan", "Dinda Puspita"], la8a: la("b", "8a"), la8b: la("b", "8b") },
};
const lain = (s) => (s === "a" ? "b" : "a");
let merahSemua = 0;
for (const lebar of LEBAR) {
  const j = await jalan({ perjalanan: "ar-e3b", lebar, zona: "WIB", nama: "AR-E E3b · «Koreksi» on distributed content, each school its own", label: ["bukti SYNTHETIC, dunia dua sekolah (sintetis)"] });
  const P = pemeriksa(j);
  const pra = baca(`select count(*) filter (where la.plp_release_id = '${bab.rilis}' and o.name = '8A') || '/' || count(*) filter (where la.plp_release_id = '${R2}' and o.name = '8B')
                      from public.learning_assignments la join public.org_nodes o on o.id = la.node_id where la.status = 'ACTIVE' and la.plp_release_id in ('${bab.rilis}', '${R2}')`);
  P.nyatakan("PRE-E3b", "database", pra === "2/2", { kelas_8A_di_R1_dan_8B_di_R2: pra });
  for (const p of ["ds.a.admin", "ds.b.admin", "ds.a.kaprodi", "ds.b.murid1"]) for (const [nm, kursus] of HALAMAN) {
    await j.langkah(`E3B-${p}-${nm}`, `${p} opens the canonical package page (${nm})`, async ({ foto, data }) => {
      await masuk(j, p);
      await j.page.goto(`${APP}/studio/paket/${kursus}`); await j.page.waitForLoadState("networkidle").catch(() => {});
      await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
      await j.page.waitForTimeout(600);
      // the purpose chooser (C4): a person with more than one pair presses one (the first), «?lanjut=» keeps the page (KC2 probe, 8 Dec)
      const pemilih = j.page.locator("[data-pemilih=konteks] button[data-konteks]");
      if (new URL(j.page.url()).pathname === "/" && await pemilih.count() > 0) {
        data("url_pemilih", j.page.url().replace(APP, "")); data("pasangan_ditekan", await pemilih.first().getAttribute("data-konteks"));
        await pemilih.first().click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500);
      }
      const s = p.slice(3, 4), L = SEKOLAH[lain(s)], admin = p.endsWith(".admin");
      if (TANAM.has("bocor")) await j.page.evaluate((id) => { const f = document.createElement("form"); f.id = `koreksi-${id}`; (document.querySelector("main") ?? document.body).appendChild(f); }, admin ? L.la8a : SEKOLAH[s].la8a);
      const teks = RAPI(await j.page.locator("body").innerText());
      const form = await j.page.locator("form[id^=koreksi-]").count();
      const sendiri = await j.page.evaluate((id) => { const f = document.getElementById(`koreksi-${id}`); return { ada: !!f, kode: f?.parentElement?.querySelector("[data-pindah-kode]")?.getAttribute("data-pindah-kode") ?? null }; }, SEKOLAH[s].la8a);
      const formLain = await j.page.evaluate((ids) => ids.filter((id) => document.getElementById(`koreksi-${id}`)).length, [L.la8a, L.la8b]);
      const nama = [L.nama, ...L.murid].filter((n) => teks.includes(n));
      data("url_akhir", new URL(j.page.url()).pathname); data("words_halaman", teks.slice(0, 4000));
      data("form_pindah", form); data("form_sendiri_8A", sendiri); data("form_sekolah_lain", formLain); data("nama_sekolah_lain", nama);
      await foto(`e3b-${p.replace(/\./g, "-")}-${nm}`);
      if (admin) {
        P.nyatakan(`E3B-${s}-bagian-${nm}`, `/studio/paket (${nm})`, sendiri.ada && sendiri.kode === "RELEASE_MOVE_STARTED", { form_sendiri_8A: sendiri });
        P.nyatakan(`E3B-${s}-tidak-lain-${nm}`, `/studio/paket (${nm})`, formLain === 0 && nama.length === 0, { form_sekolah_lain: formLain, nama_sekolah_lain: nama });
      } else P.nyatakan(`E3B-${p}-tanpa-form-${nm}`, `/studio/paket (${nm})`, form === 0, { form_pindah: form, url_akhir: new URL(j.page.url()).pathname });
      await keluar(j);
    });
  }
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e3b: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E3b check", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e3b.jsonl", batas: [
  "a NOT-STARTED class on an older release cannot arise after KC1 (the correction moves it), so each admin's own row judged is the STARTED 8A (disabled, RELEASE_MOVE_STARTED); the enabled move is not in the world",
  "a school's 8B sits on the newest release: whether it is drawn as a row is recorded (form_pindah), not judged",
  "the head of department lands on the purpose chooser and presses its first pair (KC2 probe): the must-not is read on the page itself",
].join("; ") });
console.log(`E3b check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e3b.jsonl");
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

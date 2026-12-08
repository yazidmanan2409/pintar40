// AR-E · E3a (first user: Studio «Pindahkan», button #4; impact map ARE3A-IMPACT.md on ar79/e3a): the button's STATE and the press-time refusal AGREE.
// move_learning_assignment_release refuses with RELEASE_MOVE_STARTED once a learner has started the assignment. Today the Studio page offers «Pindahkan» for every assignment
// whether or not it can be moved, and says why only AFTER the press. Like AR-D2's this JUDGES (ar-e3a.jsonl; exit by verdict). World ard2-kisi + kc1-kisi; needs KC1 merged (precondition PRE-E3a). Assertions: E3A-form-ada, E3A-keadaan-ditawarkan (a started assignment's button AND target select are disabled and the RELEASE_MOVE_STARTED word stands beside them BEFORE the press), E3A-sepakat (a forced submit is refused with the same word).
//   node audit/perjalanan/ar-e3a.mjs
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, BAHASA, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = BAHASA === "en";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); }
catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
let merahSemua = 0;
if (!process.env.AUDIT_E3A_TANPA_MUAT) muat("ard2-kisi", "kc1-kisi");
const D = dunia();
const R1 = String(D["kc1.r1"]).replace(/"/g, "");
for (const lebar of LEBAR) {
  const j = await jalan({ perjalanan: "ar-e3a", lebar, zona: "WIB", nama: "AR-E E3a · Studio Pindahkan: state and press agree", label: ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)"] });
  const P = pemeriksa(j);
  await j.langkah("E3A", "Studio «Pindahkan» for a STARTED assignment (8K1): is the offered state the same as the press-time answer?", async ({ foto, data }) => {
    await masuk(j, "w14.admin");
    const garis = baca(`select c.id from public.courses c join public.plp_releases r on r.course_id = c.id where c.title = 'Barisan Bilangan Awal' and r.status = 'PUBLISHED' limit 1`);
    const la = baca(`select la.id from public.learning_assignments la join public.org_nodes o on o.id = la.node_id where o.name = '8K1 (dunia)' and la.status = 'ACTIVE'`);
    data("kursus_terbit", garis); data("assignment_8K1", la);
    // PRECONDITION (a world that cannot show the fault fails): the Studio page offers «Pindahkan» for a STARTED assignment only when it sits on a release other than the
    // line's published one. That state arises through the product only with KC1 (a correction leaves a started class on the original release). Writing it by SQL is refused
    // by the product's own guard («a release move is recorded first»), and the fixture never writes past a guard.
    const sita = baca(`select (la.plp_release_id = '${R1}'::uuid) and exists (select 1 from public.assessment_sessions s where s.learning_assignment_id = la.id) from public.learning_assignments la where la.id = '${la}'`);
    P.nyatakan("PRE-E3a-mulai-di-rilis-lama", "database", sita === "t", { kelas_8K1_mulai_dan_di_rilis_asal: sita, catatan: "false on a build without KC1: the world cannot show E3a's fault until KC1 has merged" });
    if (sita !== "t") { await keluar(j); return; }
    await buka(j, `/studio/paket/${garis}`, "main h1, main h2"); await foto("e3a-paket");
    const bentuk = await j.page.evaluate((id) => { const f = document.getElementById(`koreksi-${id}`); if (!f) return null;
      const b = f.querySelector("button"); const kotak = f.closest("div") ?? f;
      return { ada: true, tombol: (b?.textContent ?? "").trim(), nonaktif: !!b?.disabled, opsi: [...f.querySelectorAll("select option")].map((o) => o.textContent.trim()), teks: (kotak.textContent ?? "").replace(/\s+/g, " ").trim() }; }, la);
    data("bentuk_8K1", bentuk);
    P.nyatakan("E3A-form-ada", "/studio/paket", !!bentuk, { bentuk });
    if (bentuk) {
      const KATA = EN ? /cannot be moved: a student has already started it/i : /tidak bisa dipindahkan: sudah ada murid yang mulai/i;
      const garisTeks = KATA.test(bentuk.teks);
      const rinci = await j.page.evaluate((id) => { const f = document.getElementById(`koreksi-${id}`); const d = f?.parentElement; return { pilihan_nonaktif: !!f?.querySelector("select")?.disabled, kode: d?.querySelector("[data-pindah-kode]")?.getAttribute("data-pindah-kode") ?? null,
        opsi_nonaktif: [...(f?.querySelectorAll("select option") ?? [])].map((o) => o.disabled) }; }, la);
      data("rinci_8K1", rinci);
      // (1) a STARTED class: the button and the target select are disabled, and the move's own refusal word stands beside them, BEFORE any press
      P.nyatakan("E3A-keadaan-ditawarkan", "/studio/paket: 8K1 started", bentuk.nonaktif && rinci.pilihan_nonaktif && garisTeks && rinci.kode === "RELEASE_MOVE_STARTED",
        { tombol_nonaktif: bentuk.nonaktif, pilihan_nonaktif: rinci.pilihan_nonaktif, garis_alasan: garisTeks, kode: rinci.kode });
      // press-time: the offered state says no, so a FORCED submit (the stale-page case: the controls enabled by hand) must be refused with the SAME word
      let paksa = null;
      const f = j.page.locator(`#koreksi-${la}`);
      await j.page.evaluate((id) => { const f2 = document.getElementById(`koreksi-${id}`); f2?.querySelectorAll("select, option, button").forEach((e) => { e.disabled = false; }); }, la);
      await f.locator("select").selectOption({ index: 1 }).catch(() => {});
      await f.locator("input[name=alasan]").fill("pemeriksaan E3a (sintetis)");
      await f.locator("button").click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800);
      const sesudah = RAPI(await j.page.locator("main").first().innerText()); data("words_sesudah_tekan_paksa", sesudah.slice(0, 3000));
      paksa = KATA.test(sesudah);
      P.nyatakan("E3A-sepakat", "/studio/paket: offered state vs press-time refusal", garisTeks && paksa, { kata_ditawarkan: garisTeks, kata_saat_tekan: paksa });
    }
    await foto("e3a-sesudah");
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e3a: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E3a walk", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e3a.jsonl", batas: ["one first user only (button #4); the movable-assignment case (a not-started assignment on an older release) cannot arise through the product after KC1, so it is not in the world; the RELEASE_MOVE_NO_CYCLE_DEFINITION case needs a target release without cycle definitions: not in the world", "the world is ard2-kisi + kc1-kisi; the state E3a needs (a started class left on the original release) is produced by KC1, not by a fixture: on a build without KC1 the precondition PRE-E3a fails and the step stops (INFRA-like red)", "the stale offered state (a learner starts after the page loads) is a test of Second Eye, not walked here"].join("; ") });
console.log(`E3a walk: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e3a.jsonl");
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
  await keMasuk(j);
  await pilihBahasa(j);   // EN: the toggle can navigate (the landing page re-renders), so the form is made sure of again after it
  await keMasuk(j);
  await masukEmail(j, D[kunci]); await lewatiTur(j);
}

/** The sign-in page with its form visible. After a sign-out the browser sits on the landing page, whose own client-side navigation can
 *  abort a goto to /masuk (net::ERR_ABORTED) or leave it at «/»: try again, a few times, before the step reads anything. */
async function keMasuk(j) {
  for (let i = 0; i < 5; i++) {
    if (new URL(j.page.url()).pathname.startsWith("/masuk") && await j.page.locator("#identitas").isVisible().catch(() => false)) return;
    await j.page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {});
    await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForTimeout(800);
  }
}

/** Go to a page and wait until what the step reads is drawn (the streamed page's loading fallback gone, the selector present). */
async function buka(j, jalur, selektor) {
  await j.page.goto(`${APP}${jalur}`); await j.page.waitForLoadState("networkidle").catch(() => {});
  await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
  if (selektor) await j.page.locator(selektor).first().waitFor({ state: "visible", timeout: 30000 }).catch(() => {});
  await j.page.waitForTimeout(500);
}

/** L-*: the page itself does not scroll sideways at this viewport. */
async function ukurLebar(j, P, id, data) {
  const m = await j.page.evaluate(() => ({ viewport: window.innerWidth, dokumen: document.documentElement.scrollWidth, tubuh: document.body.scrollWidth }));
  data(`lebar_${id}`, m);
  P.nyatakan(id, new URL(j.page.url()).pathname, m.dokumen <= m.viewport + 1, m);
}




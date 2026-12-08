// KC1 · the CAPTURES for Daisy's words (Bob 8 Dec 04:18Z): the correction's preview/confirmation, its result with ONE skipped assignment and with SEVERAL, and the school notice, ID and EN at 1280/390/320.
// Capture-only: the assertions are that each page loaded with its correction on it, plus no sideways scroll. Daisy judges the words from the PNGs and words_*.
//   node audit/perjalanan/ar-kc1-kata.mjs     world: ard2-kisi + kc1-kisi + kc2-kisi + kc3-kisi (kc3: a second admin; one pending, one confirmed with only skipped classes, one with none skipped)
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
if (!process.env.AUDIT_KC1K_TANPA_MUAT) muat("ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi");
const D = dunia();
const SATU = baca(`select id from public.key_corrections where reason like '%dunia audit KC1)%' and status = 'CONFIRMED' and reason not like '%tiga kelas%' order by decided_at limit 1`);
const BANYAK = String(D["kc2.koreksi_banyak"]).replace(/"/g, "");
for (const lebar of LEBAR) {
  const j = await jalan({ perjalanan: "ar-kc1-kata", lebar, zona: "WIB", nama: "KC1 · the correction's words: preview, result (one and several skipped), school notice", label: ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)", "keadaan fiksasi KC1/KC2 (sintetis)"] });
  const P = pemeriksa(j);
  for (const [id, kor, ket, siapa] of [
    ["C1", String(D["kc3.koreksi_menunggu"]).replace(/"/g, ""), "the CONFIRMATION step: a pending correction proposed by the second admin, read by the confirming admin (two started classes)", "w14.admin"],
    ["C2", SATU, "the result with ONE skipped assignment (8K1), 5 results recalculated", "w14.admin"],
    ["C3", BANYAK, "the result with SEVERAL skipped assignments (8M1, 8M2, 8M3), 1 recalculated, 1 class moved", "w14.admin"],
    ["C3b", String(D["kc3.koreksi_hanya_dilewati"]).replace(/"/g, ""), "the result with SEVERAL skipped and NO result recalculated (8O1, 8O2)", "w14.admin"],
    ["C5", String(D["kc3.koreksi_tanpa_dilewati"]).replace(/"/g, ""), "the result with NONE skipped (nobody started): the line absent", "w14.admin"]]) {
    if (process.env.AUDIT_KC1K_SAJA && !process.env.AUDIT_KC1K_SAJA.split(",").includes(id)) continue;
    await j.langkah(id, ket, async ({ foto, data }) => {
      await masuk(j, process.env.AUDIT_KC1K_SIAPA ?? siapa);
      await buka(j, `/studio/tinjau/kunci/${kor}`, "main h1, main h2"); await foto(`${id.toLowerCase()}-koreksi`);
      const t = RAPI(await j.page.locator("main").first().innerText()); data(`words_${id}`, t.slice(0, 7000));
      P.nyatakan(`${id}-halaman`, `/studio/tinjau/kunci/${kor}`, t.length > 200 && /dikoreksi|corrected|kunci|key/i.test(t), { panjang: t.length });
      if (id === "C1") {   // the confirmation step is a dialog behind the «Konfirmasi perbaikan» button: open it (never press «Ya»), read it, capture it
        const tombol = j.page.locator("form[data-kunci-tegaskan] button").first();
        const ada = (await tombol.count()) > 0;
        P.nyatakan("C1-tombol-konfirmasi", `/studio/tinjau/kunci/${kor}`, ada, { tombol_ada: ada });
        if (ada) {
          await tombol.click(); await j.page.waitForTimeout(800);
          const dialog = RAPI(await j.page.locator("[role=dialog], dialog[open]").first().innerText().catch(() => ""));
          data("words_C1_dialog", dialog); await foto("c1-dialog-konfirmasi");
          P.nyatakan("C1-kalimat-kelas-mulai", "dialog konfirmasi", /sudah mulai|already started/i.test(dialog), { dialog: dialog.slice(0, 500) });
          await j.page.keyboard.press("Escape").catch(() => {});
        }
      }
      await ukurLebar(j, P, `L-${id}`, data);
      await keluar(j);
    });
  }
  await j.langkah("C4", "the school notice on /konfigurasi as the school admin (all notices of the one school: with recalculated results, with only skipped classes, with none skipped)", async ({ foto, data }) => {
    await masuk(j, "w14.admin");
    await buka(j, "/konfigurasi", "main h1, main h2"); await foto("c4-konfigurasi");
    const t = RAPI(await j.page.locator("main").first().innerText()); data("words_C4", t.slice(0, 8000));
    const i = t.search(/dikoreksi|diperbaiki|corrected/i); data("kalimat_pemberitahuan", i >= 0 ? t.slice(Math.max(0, i - 200), i + 700) : null);
    P.nyatakan("C4-pemberitahuan-ada", "/konfigurasi", i >= 0, { kalimat: i >= 0 ? t.slice(Math.max(0, i - 80), i + 220) : null });
    await ukurLebar(j, P, "L-C4", data);
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-kc1-kata: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "KC1 captures", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-kc1-kata.jsonl", batas: ["capture-only for Daisy's words; the assertions are that each page loaded with its correction on it and does not scroll sideways",
  "one school only: the school notice for a school with ONLY skipped classes, and the confirming school's total-only notice with no other school's class names, are NOT captured (the world has no content distributed to a second school)"].join("; ") });
console.log(`KC1 captures: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

// ─────────────────────────────────────────────────────────────────────────────
function pemeriksa(j) {
  const berkas = join(j.out, "ar-kc1-kata.jsonl");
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
  if (m.dokumen > m.viewport + 1) {   // diagnostic: which elements stick out past the viewport (kept with the measured numbers)
    m.keluar = await j.page.evaluate(() => { const w = window.innerWidth; return [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > w + 1 && e.getBoundingClientRect().width > 0)
      .slice(0, 8).map((e) => ({ tag: e.tagName, kelas: String(e.className).slice(0, 60), kanan: Math.round(e.getBoundingClientRect().right), teks: (e.textContent ?? "").trim().slice(0, 50) })); });
    m.lebih = await j.page.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === "visible").slice(0, 8).map((e) => ({ tag: e.tagName, kelas: String(e.className).slice(0, 60), sw: e.scrollWidth, cw: e.clientWidth, teks: (e.textContent ?? "").trim().slice(0, 40) })));
  }
  data(`lebar_${id}`, m);
  P.nyatakan(id, new URL(j.page.url()).pathname, m.dokumen <= m.viewport + 1, m);
}




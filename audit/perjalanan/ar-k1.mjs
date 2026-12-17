// AR-F/G/H · K1 (the «kamu» register, Daisy fbb8ef4b): the learner pages' second-person register, walked BEFORE (main) and AFTER the unit, one invocation per persona is not needed: one run walks every persona, three widths.
// The rule: «kamu» only when the school's name, or the learner's own Tingkat name, carries an SD word, neither carries a contrary word, and every placement parses to grade 1-6; every other case gives «Anda».
// Personas (fixture k1-murid, agreed with Second Eye): k1.sd «SD Sintetis Cendana» Kelas 5 (kamu) · k1.sek «Sekolah …» Kelas 5 (Anda) · k1.smp «SMP …» Kelas 2 (Anda) · k1.sdsmp «SD-SMP …» Kelas 5 (Anda) ·
// k1.dua two disagreeing placements (Anda) · k1.kartu a class card with no enrolment (Anda) · w1.murid1 «SD Sintetis Melati» Kelas 4 (kamu; a card account WITH assignments: the lesson and test pages).
// K1-r4's matching cases: k1.sdkecil «sd Sintetis Pelita» (a lowercase primary abbreviation does not match: Anda) and k1.sdlawan «SD Sintetis smp Nusantara» (a contrary word in ANY case: Anda).
// Pages per persona: /belajar, /belajar/hasil, /belajar/sertifikat, /akun, and every /belajar/<task>... link found on /belajar (up to 6). The certificate pages stay «Anda» for everyone.
// Recorded per page: the «kamu» forms (kamu, kau, words ending -mu) and the «Anda» forms found in the visible text, their counts and the matches. BEFORE (AUDIT_K1_MODE unset): recorded, HIJAU when the page drew.
// AFTER (AUDIT_K1_MODE=sesudah): judged: kamu personas show «kamu» forms and NO «Anda» form on a non-certificate page; Anda personas show no «kamu» form anywhere; the certificate pages show no «kamu» form for anyone; no page mixes both.
//   node audit/perjalanan/ar-k1.mjs   (AUDIT_BAHASA=en: the EN text has no register; recorded for completeness)
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const SESUDAH = process.env.AUDIT_K1_MODE === "sesudah";
const SITTINGS = process.env.AUDIT_K1_SITTINGS === "1";   // the second invocation: only the two learners with assignments (SD Melati card; SMP Rajawali), the sittings' pages OPENED too (data-changing: last)
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const KAMU = /\b(?:kamu|kau|\w{2,}mu)\b/gi;
const ANDA = /\bAnda\b/g;
const PERSONA = [
  ...(SITTINGS ? [["k1.kelas1", "kamu", false], ["k1.smp7", "anda", false], ["w1.murid1", "kamu", true], ["ds.a.murid1", "anda", false]] : [["k1.sd", "kamu", false], ["k1.kelas1", "kamu", false], ["k1.smp7", "anda", false], ["k1.sek", "anda", false], ["k1.smp", "anda", false], ["k1.sdsmp", "anda", false], ["k1.dua", "anda", false], ["k1.sdkecil", "anda", false], ["k1.sdlawan", "anda", false], ["k1.kartu", "anda", true], ["w1.murid1", "kamu", true]]),
];
const EKSTRA = process.env.AUDIT_K1_EKSTRA ? process.env.AUDIT_K1_EKSTRA.split(",").map((x) => { const [k, h] = x.split(":"); return [k, h, false]; }) : null;   // a read-only look at chosen learners (key:kamu|anda): replaces the persona list
if (EKSTRA) { PERSONA.length = 0; PERSONA.push(...EKSTRA); }
let D;
let merahSemua = 0;
let dimuat = false;
for (const lebar of LEBAR) {
  if (!dimuat) { if (SITTINGS || EKSTRA) muat("dua-sekolah", "dua-sekolah-koreksi", "k1-murid"); else muat("k1-murid"); dimuat = true; }
  D = dunia();
  const j = await jalan({ perjalanan: "ar-k1", lebar, zona: "WIB", nama: "AR-F/G/H K1 · the «kamu» register", label: ["bukti SYNTHETIC, dunia + K1 (sintetis)"] });
  const P = pemeriksa(j);
  const tunggu = async () => { await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(900); };
  const J = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
  let kartuKunci = "", kartuHarap = "";
  // the tour card as a first sign-in sees it (SD learners read the SD tour): recorded before it is skipped
  const bacaTur = async (kunci, harap) => {
    const kartuTur = j.page.locator(".pin-tur-kartu").first();
    if (!(await kartuTur.isVisible().catch(() => false))) { P.nyatakan(`K1-${kunci.replace(/\./g, "_")}-tur`, `${kunci} (${harap}) · tour`, true, { persona: kunci, diharap: harap, jalur: "(tour)", tur_ada: false, kamu: 0, anda: 0, bentuk_kamu: [], campur: false, panjang: 0, sertifikat: false }); return; }
    const teks = RAPI(await kartuTur.innerText().catch(() => "")); const kamu = teks.match(KAMU) ?? []; const anda = teks.match(ANDA) ?? [];
    let ok = true; if (SESUDAH) ok = !(kamu.length > 0 && anda.length > 0) && (harap === "kamu" ? anda.length === 0 : kamu.length === 0);
    P.nyatakan(`K1-${kunci.replace(/\./g, "_")}-tur`, `${kunci} (${harap}) · tour`, ok, { persona: kunci, diharap: harap, jalur: "(tour)", tur_ada: true, kamu: kamu.length, anda: anda.length, bentuk_kamu: [...new Set(kamu.map((x) => x.toLowerCase()))].slice(0, 8), campur: kamu.length > 0 && anda.length > 0, panjang: teks.length, sertifikat: false, teks: teks.slice(0, 300) });
  };
  const masukKartu = async (kartu, pin) => {
    await keluar(j).catch(() => {});
    await j.page.goto(`${APP}/masuk`).catch(() => {}); await tunggu(); await pilihBahasa(j);
    if (!(await j.page.locator("#kartu").isVisible().catch(() => false))) { await j.page.getByRole("button", { name: /kartu kelas|class card/i }).first().click(); await j.page.locator("#kartu").waitFor({ timeout: 15000 }); }
    await j.page.locator("#kartu").fill(kartu); await j.page.locator("#pin").fill(pin); await j.page.keyboard.press("Enter"); await tunggu(); await bacaTur(kartuKunci, kartuHarap); await lewatiTur(j);
  };
  const baca = async () => { const m = await j.page.locator("main").first().innerText().catch(() => ""); return RAPI(m); };
  for (const [kunci, harap, kartu] of PERSONA) {
    const info = J(kunci);
    await keluar(j).catch(() => {});
    kartuKunci = kunci; kartuHarap = harap;
    if (kartu) await masukKartu(String(info.kartu), String(info.pin));
    else { await j.page.goto(`${APP}/masuk`).catch(() => {}); await tunggu(); await pilihBahasa(j); await masukEmail(j, info); await tunggu(); await bacaTur(kunci, harap); await lewatiTur(j); }
    await j.page.goto(`${APP}/`).catch(() => {}); await tunggu();
    const pair = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); if (await pair.count()) { await pair.first().click(); await tunggu(); await j.page.waitForTimeout(1000); }
    let halaman = ["/belajar", "/belajar/hasil", "/belajar/sertifikat", "/akun"];
    await j.page.goto(`${APP}/belajar`).catch(() => {}); await tunggu();
    const ambilTautan = () => j.page.evaluate((boleh) => [...new Set([...document.querySelectorAll("main a[href^='/belajar/']")].map((a) => a.getAttribute("href").split("#")[0]))].filter((h) => !/^\/belajar\/(hasil|sertifikat)$/.test(h) && (boleh || !/\/(pemetaan|penguasaan)(\/|$|\?)|\/asesmen\//.test(h))), SITTINGS);
    const tautan = (await ambilTautan()).slice(0, 6); const dalam = [];
    // depth 2: the pages those pages link to (a chapter's map, a lesson, its result, the feedback page); the sittings themselves (Pemetaan, Penguasaan, asesmen) are not opened: opening one starts a sitting
    for (const h of tautan) { await j.page.goto(`${APP}${h}`).catch(() => {}); await tunggu(); for (const x of (await ambilTautan()).slice(0, 8)) if (!tautan.includes(x) && !dalam.includes(x)) dalam.push(x); }
    halaman = [...halaman, ...tautan, ...dalam.slice(0, 14)];
    if (SITTINGS) halaman.sort((a, b) => Number(/\/(pemetaan|penguasaan)(\/|$|\?)|\/asesmen\//.test(a)) - Number(/\/(pemetaan|penguasaan)(\/|$|\?)|\/asesmen\//.test(b)));   // sittings last
    for (const hal of halaman) {
      const kode = `K1-${kunci.replace(/\./g, "_")}-${hal.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "").slice(0, 36)}`;
      await j.langkah(kode, `${kunci}: ${hal}`, async ({ foto, data }) => {
        await j.page.goto(`${APP}${hal}`).catch(() => {}); await tunggu();
        const teks = await baca(); const kamu = teks.match(KAMU) ?? []; const anda = teks.match(ANDA) ?? [];
        const sertifikat = /\/sertifikat(\/|$|\?)/.test(new URL(j.page.url()).pathname) || /sertifikat/.test(hal) || /^\/akun(\/|$|\?)/.test(hal);   // pages that STAY «Anda» for everyone: the certificate pages and the account page (/akun is not a K1 page: not in Daisy's impact table)
        await foto(kode); data("url", new URL(j.page.url()).pathname);
        const ada = teks.length > 20 && !/tidak ditemukan|not found/i.test(teks.slice(0, 80));
        let ok = ada;
        if (SESUDAH && ada) {
          const campur = kamu.length > 0 && anda.length > 0;
          ok = !campur && (sertifikat ? kamu.length === 0 : harap === "kamu" ? anda.length === 0 : kamu.length === 0);
        }
        P.nyatakan(kode, `${kunci} (${harap}) · ${hal}`, ok, { persona: kunci, diharap: harap, jalur: hal, url: new URL(j.page.url()).pathname, sertifikat, ada_halaman: ada, kamu: kamu.length, anda: anda.length, bentuk_kamu: [...new Set(kamu.map((x) => x.toLowerCase()))].slice(0, 8), campur: kamu.length > 0 && anda.length > 0, panjang: teks.length });
      });
    }
  }
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-k1: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: `AR-F/G/H K1 ${SESUDAH ? "AFTER" : "BEFORE"} walk`, mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-k1.jsonl", batas: "the lesson, test and certificate pages that need an assignment or a certificate are walked for w1.murid1 only as far as /belajar links them; no certificate exists for any K1 persona, so the certificate pages are read as their empty state; EN has no register" });
console.log(`K1 check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-k1.jsonl");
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

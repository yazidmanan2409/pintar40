// AR-F/G/H · F1 (Bob 21:26Z, 14 Dec): the keyboard and screen-reader walk on «Ubah jadwal» (UbahJadwal, the class page) per my F-1 conditions (accept with conditions, 14 Dec 19:04Z):
//   noValidate + PINTAR's announced line (BarisHasil) is the one authority for a refusal. A teacher opens the panel by keyboard, sends a reason that is too short, and the page must: put a line in
//   role=alert; move focus to the first bad field or to the line; mark the field aria-invalid and aria-describedby the line; keep `required` on the field (screen readers); keep every typed value;
//   announce the SAME refusal twice (the line is a new node the second time); keep the line in view with no horizontal scroll at 320. Then a good send ends in the success line.
//   node audit/perjalanan/ar-f1.mjs   (AUDIT_BAHASA=en; AUDIT_F1_TANAM=fokus,nilai: DOM plants that take the focus / the typed value away before the check)
//   F1-1 open the panel by keyboard (the link «data-jadwal-buka», Enter): the panel is there and holds the focus
//   F1-2 refusal 1 (reason «abc»): the eight conditions above, judged on the page that comes back
//   F1-3 the same refusal again: announced again (a new line node); the value kept again
//   F1-0 the class page's own words (before/after comparison with main); F1-3b typing clears the refusal
//   F1-4 LAST (data-changing): a good reason: the success line
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_F1_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
let D;
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat("dua-sekolah", "dua-sekolah-koreksi");
  D = dunia();
  const KELAS = String(D["ds.a.kelas"]).replace(/"/g, "");
  const j = await jalan({ perjalanan: "ar-f1", lebar, zona: "WIB", nama: "AR-F/G/H F1 · keyboard and screen-reader walk on Ubah jadwal", label: ["bukti SYNTHETIC, dunia dua sekolah (sintetis)"] });
  const P = pemeriksa(j);
  const tunggu = async () => { await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1000); };
  await keluar(j).catch(() => {}); await masuk(j, "ds.a.guru");
  await j.page.goto(`${APP}/`).catch(() => {}); await tunggu();
  const pair = j.page.locator("[data-pemilih=konteks] button[data-konteks]");
  if (await pair.count()) { await pair.first().click(); await tunggu(); }
  await j.page.goto(`${APP}/mengajar/${KELAS}`).catch(() => {}); await tunggu();
  const panel = () => j.page.locator("form#jadwal");
  const keadaan = async () => j.page.evaluate(() => {
    const f = document.querySelector("form#jadwal"); const a = document.getElementById("jadwal-alasan"); const ae = document.activeElement;
    const baris = f?.querySelector("[role=alert]");
    const lid = baris?.id ?? "";
    const desc = (a?.getAttribute("aria-describedby") ?? "").split(/\s+/);
    const r = baris?.getBoundingClientRect();
    return {
      panel: !!f, baris: !!baris, teks_baris: (baris?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 200),
      fokus_di: ae ? `${ae.tagName.toLowerCase()}#${ae.id || "-"}` : null,
      fokus_pada_alasan: ae === a, fokus_pada_baris: !!baris && (ae === baris || baris.contains(ae)),
      fokus_dalam_panel: !!f && f.contains(ae),
      invalid: a?.getAttribute("aria-invalid") === "true",
      describedby_baris: !!lid && desc.includes(lid),
      wajib: !!a?.required || a?.getAttribute("aria-required") === "true",
      nilai_alasan: a?.value ?? null, nilai_mulai: document.getElementById("jadwal-mulai")?.value ?? null,
      baris_terlihat: !!r && r.bottom > 0 && r.top < window.innerHeight,
      gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      jumlah_baris: f?.querySelectorAll("[role=alert]").length ?? 0,
      cincin: (() => { if (!ae) return false; const c = getComputedStyle(ae); return (c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0) || (c.boxShadow && c.boxShadow !== "none"); })(),
    };
  });
  const kirimDenganKeyboard = async () => { const tb = panel().locator("button[type=submit], button:not([type])").first(); await j.tekan(tb, 120); await tunggu(); };
  const sekitar = async () => RAPI(await panel().locator("..").ariaSnapshot().catch(() => ""));
  await j.langkah("F1-0", "the class page before the panel: its words, for the before/after comparison", async ({ foto }) => {
    const teks = RAPI(await j.page.locator("main").first().innerText().catch(() => ""));
    await foto("f1-kelas");
    P.nyatakan("F1-0", "the class page", teks.length > 200 && !/\{[a-z_0-9]+\}|\bundefined\b/.test(teks), { teks: teks.slice(0, 7000) });
  });
  await j.langkah("F1-1", "open the panel by keyboard", async ({ foto, data }) => {
    const tautan = j.page.locator("[data-jadwal-buka]").first();
    const ada = await tautan.count();
    if (!ada) { P.nyatakan("F1-1", "open", false, { alasan: "no «Ubah jadwal» link on the class page" }); return; }
    await j.tekan(tautan, 150); await tunggu();
    const k = await keadaan(); data("keadaan", k); await foto("f1-panel");
    P.nyatakan("F1-1", "the panel opens by keyboard and holds the focus", k.panel && k.fokus_dalam_panel, { keadaan: k });
  });
  let tanam = async () => {
    if (TANAM.has("fokus")) await j.page.evaluate(() => document.activeElement?.blur?.());
    if (TANAM.has("nilai")) await j.page.evaluate(() => { const a = document.getElementById("jadwal-alasan"); if (a) a.value = ""; });
  };
  const nilaiAwal = "abc";
  const tolak = async (kode, nomor, isi = true) => {
    await j.langkah(kode, `refusal ${nomor}: a reason that is too short, sent by keyboard`, async ({ foto, data }) => {
      const a = j.page.locator("#jadwal-alasan");
      if (await a.count() === 0) { P.nyatakan(kode, "refusal", false, { alasan: "the panel is not on the page" }); return; }
      if (isi) { await j.tabKe(a, 80).catch(() => {}); await a.fill(nilaiAwal); }
      const mulaiAwal = await j.page.locator("#jadwal-mulai").inputValue().catch(() => null);
      await j.page.evaluate(() => { window.__baris = document.querySelector("form#jadwal [role=alert]"); window.__tanda = 1; });
      await kirimDenganKeyboard();
      await tanam();
      const k = await keadaan();
      const barisBaru = await j.page.evaluate(() => { const b = document.querySelector("form#jadwal [role=alert]"); return !!b && (window.__tanda !== 1 || b !== window.__baris); });
      const sr = await sekitar();
      data("keadaan", k); data("aria", sr.slice(0, 900)); await foto(`f1-tolak-${nomor}`);
      const syarat = {
        garis_alert: k.baris && k.teks_baris.length > 0,
        fokus_ke_bidang_atau_baris: k.fokus_pada_alasan || k.fokus_pada_baris,
        aria_invalid: k.invalid, describedby: k.describedby_baris, wajib_tetap: k.wajib,
        nilai_tetap: k.nilai_alasan === nilaiAwal && !!k.nilai_mulai && k.nilai_mulai === mulaiAwal,
        baris_baru_diumumkan: barisBaru, satu_baris: k.jumlah_baris === 1, terlihat: k.baris_terlihat, tanpa_gulir_datar: !k.gulir_datar,
        pembaca_layar_melihat_alert: /alert/i.test(sr), cincin_terlihat: k.cincin,
      };
      P.nyatakan(kode, "the refusal is announced, focused, described and keeps the values", Object.values(syarat).every(Boolean), { syarat, keadaan: k });
    });
  };
  if (process.env.AUDIT_F1_KODE === "1") {
    // Daisy's condition (Bob 21:54Z): the fallback for an UNKNOWN refusal code, pengerjaan.galat.sitting_failed, drawn as an announced line at the top that takes focus.
    // The code is made unknown by an uncommitted worktree plant in the action (never committed); this step judges what the page then draws.
    await j.langkah("F1-K", "an unknown refusal code: the fallback line is at the top, announced, focused", async ({ foto, data }) => {
      const a = j.page.locator("#jadwal-alasan");
      if (await a.count() === 0) { P.nyatakan("F1-K", "unknown code", false, { alasan: "the panel is not on the page" }); return; }
      await j.tabKe(a, 80).catch(() => {}); await a.fill("abc");
      await kirimDenganKeyboard();
      const k = await keadaan();
      const r = await j.page.evaluate(() => {
        const f = document.querySelector("form#jadwal"); const b = f?.querySelector("[role=alert]"); const m = document.getElementById("jadwal-mulai");
        return { teks: (b?.textContent ?? "").replace(/\s+/g, " ").trim(), di_atas: !!b && !!m && b.getBoundingClientRect().top < m.getBoundingClientRect().top, id: b?.id ?? "" };
      });
      const diharap = process.env.AUDIT_BAHASA === "en" ? "The change was not saved. Try again." : "Perubahan belum tersimpan. Coba lagi.";
      const sr = await sekitar(); data("keadaan", k); data("baris", r); await foto("f1-kode-tak-dikenal");
      P.nyatakan("F1-K", "the fallback line", r.teks.includes(diharap) && r.di_atas && k.baris && k.fokus_pada_baris && k.jumlah_baris === 1 && /alert/i.test(sr), { baris: r, keadaan: k, diharap });
    });
    await j.selesai(); merahSemua += P.merah(); continue;
  }
  await tolak("F1-2", 1);
  await tolak("F1-3", 2, false);   // the SAME refusal again, nothing retyped: the line must be announced again
  await j.langkah("F1-3b", "typing in the field clears its refusal", async ({ foto, data }) => {
    const a = j.page.locator("#jadwal-alasan");
    if (await a.count() === 0) { P.nyatakan("F1-3b", "cleared on typing", false, { alasan: "no field" }); return; }
    await j.tabKe(a, 80).catch(() => {}); await j.page.keyboard.type("d"); await j.page.waitForTimeout(500);
    const k = await keadaan(); data("keadaan", k); await foto("f1-diketik");
    if (TANAM.size) return;
    P.nyatakan("F1-3b", "typing clears aria-invalid and the line", !k.invalid && !k.baris, { keadaan: k });
  });
  if (!TANAM.size) await j.langkah("F1-4", "LAST: a good reason ends in the success line", async ({ foto, data }) => {
    const a = j.page.locator("#jadwal-alasan");
    await a.fill("Sintetis: jadwal digeser untuk audit F1."); await kirimDenganKeyboard();
    const t = RAPI(await j.page.locator("main").first().innerText().catch(() => ""));
    const ok = await j.page.evaluate(() => !!document.querySelector("[role=status], .pin-hasil-ok"));
    data("url", new URL(j.page.url()).pathname); await foto("f1-berhasil");
    P.nyatakan("F1-4", "success line", ok && !/jadwal=/.test(j.page.url()) || /jadwal_diubah=ok/.test(j.page.url()), { url: j.page.url().replace(APP, ""), ada_baris_status: ok, teks: t.slice(0, 300) });
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-f1: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-F/G/H F1 Ubah jadwal walk", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-f1.jsonl", batas: "one form (Ubah jadwal) per the F1 brief; the other form families are walked when named; the screen reader is read through the browser's accessibility tree (ariaSnapshot), not a live reader" });
console.log(`F1 check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-f1.jsonl");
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

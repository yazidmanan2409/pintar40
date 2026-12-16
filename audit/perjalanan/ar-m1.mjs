// M1-r1 · keyboard and screen-reader walk of /masuk/buka-kembali (signed out). Per Bob (16 Dec 02:58Z) and M1-STEP0-MAP §3:
//   noValidate; the server door decides; a field refusal (ISIAN_IDENTITAS / ISIAN_PESAN) is drawn BY ITS FIELD: one announced line (role=alert), the field aria-invalid,
//   aria-describedby the line (the message field also keeps bk-pesan-arti), focus on that field once; the other codes stay ONE top line; typed values kept (this tab only), never in the URL.
//   node audit/perjalanan/ar-m1.mjs   (AUDIT_BAHASA=id|en; AUDIT_M1_MODE=sebelum judges nothing (records what main does); default judges «sesudah»)
//   M1-0 the page as it opens (words, form attributes: novalidate, required kept, lengths)
//   M1-1 keyboard order: identitas, pesan, submit, back link
//   M1-2 empty identity (message good), sent by keyboard   M1-3 the SAME refusal again (a new line node)
//   M1-4 message of 9 characters   M1-5 message of 501 characters (value set past maxlength)   M1-6 both fields wrong at once
//   M1-7 the other lines unchanged: ?kode=TUNGGU|GAGAL|DITOLAK|ISIAN and an unknown code: ONE top line, nothing by a field, no aria-invalid
//   M1-8 LAST: a good send ends in the «terkirim» line, the same whatever the identity
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, dunia, jalan, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const SEBELUM = process.env.AUDIT_M1_MODE === "sebelum";
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const HALAMAN = `${APP}/masuk/buka-kembali`;
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat("dua-sekolah", "dua-sekolah-koreksi");
  const D = dunia();
  const j = await jalan({ perjalanan: "ar-m1", lebar, zona: "WIB", nama: "M1-r1 · keyboard and screen-reader walk on /masuk/buka-kembali", label: ["bukti SYNTHETIC, tanpa akun"] });
  const P = pemeriksa(j);
  const tunggu = async () => { await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1200); };
  await j.page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {}); await tunggu(); await pilihBahasa(j);
  const buka = async (query = "") => { await j.page.goto(`${HALAMAN}${query}`, { waitUntil: "domcontentloaded" }).catch(() => {}); await tunggu(); };
  const keadaan = async () => j.page.evaluate(() => {
    const f = document.querySelector("form#buka-kembali"); const ae = document.activeElement;
    const bid = (id) => { const e = document.getElementById(id); if (!e) return null; const d = (e.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
      return { ada: true, nilai_panjang: e.value.length, invalid: e.getAttribute("aria-invalid") === "true", describedby: d, wajib: e.required || e.getAttribute("aria-required") === "true", fokus: ae === e,
        garis: d.map((x) => { const g = document.getElementById(x); return g ? { id: x, alert: g.getAttribute("role") === "alert" || !!g.closest("[role=alert]"), teks: (g.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 200) } : null; }) }; };
    const alerts = [...document.querySelectorAll("[role=alert]")].map((a) => { const r = a.getBoundingClientRect(); const dalam = !!f && f.contains(a);
      return { id: a.id || "", teks: (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 200), dalam_form: dalam, terlihat: r.bottom > 0 && r.top < window.innerHeight && r.width > 0, atas_form: !!f && a.getBoundingClientRect().top < f.getBoundingClientRect().top }; });
    return { form: !!f, novalidate: !!f && f.noValidate, identitas: bid("bk-identitas"), pesan: bid("bk-pesan"), alerts, jumlah_alert: alerts.length,
      fokus_di: ae ? `${ae.tagName.toLowerCase()}#${ae.id || "-"}` : null, url: location.pathname + location.search, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1,
      cincin: (() => { if (!ae) return false; const c = getComputedStyle(ae); return (c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0) || (!!c.boxShadow && c.boxShadow !== "none"); })() };
  });
  const sekitar = async () => RAPI(await j.page.locator("main").first().ariaSnapshot().catch(() => ""));
  const isi = async (identitas, pesan) => {
    // set by script, not typed: «fill» stops at the field's maxlength (254), so an identity of 255 or 300 characters could never reach the door otherwise
    await j.page.locator("#bk-identitas").evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, identitas);
    await j.page.locator("#bk-pesan").evaluate((e, v) => { e.value = v; e.dispatchEvent(new Event("input", { bubbles: true })); }, pesan);
  };
  const kirimKeyboard = async () => { const tb = j.page.locator("form#buka-kembali button[type=submit], form#buka-kembali button:not([type])").first(); await j.tekan(tb, 120); await tunggu(); };
  const nilai = (c) => c.length;
  await j.langkah("M1-0", "the page as it opens", async ({ foto, data }) => {
    await buka(); const k = await keadaan(); const teks = RAPI(await j.page.locator("main").first().innerText().catch(() => ""));
    const attr = await j.page.evaluate(() => { const i = document.getElementById("bk-identitas"), m = document.getElementById("bk-pesan"); return { id_wajib: i?.required, id_max: i?.maxLength, pesan_wajib: m?.required, pesan_min: m?.minLength, pesan_max: m?.maxLength, pesan_desc: m?.getAttribute("aria-describedby") }; });
    data("keadaan", k); data("attr", attr); await foto("m1-buka");
    P.nyatakan("M1-0", "form attributes", k.form && attr.id_wajib && attr.pesan_wajib && attr.id_max === 254 && attr.pesan_max === 500 && attr.pesan_min === 10 && (SEBELUM || k.novalidate) && k.jumlah_alert === 0, { keadaan: k, attr, teks: teks.slice(0, 1500), aria: (await sekitar()).slice(0, 1200) });
  });
  await j.langkah("M1-1", "keyboard order", async ({ foto, data }) => {
    await buka(); await j.page.evaluate(() => document.activeElement?.blur?.()); const urut = [];
    for (let i = 0; i < 9; i++) { await j.page.keyboard.press("Tab"); const d = await j.page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}#${a.id || "-"}` : "-"; }); urut.push(d); }
    const ix = (s) => urut.findIndex((x) => x.endsWith(s));
    const ok = ix("#bk-identitas") >= 0 && ix("#bk-pesan") > ix("#bk-identitas") && urut.findIndex((x, i) => i > ix("#bk-pesan") && x.startsWith("button")) > ix("#bk-pesan");
    data("urut", urut); await foto("m1-tab");
    P.nyatakan("M1-1", "tab order: identity, message, send", ok, { urut });
  });
  // a refusal sent by keyboard; the field the line must belong to (or null: not by a field)
  const tolak = async (kode, judul, identitas, pesan, bidang, mauNilai = true) => {
    await j.langkah(kode, judul, async ({ foto, data }) => {
      if (mauNilai) { await buka(); await isi(identitas, pesan); }
      await j.page.evaluate(() => { window.__tanda = document.querySelector("[role=alert]"); window.__ada = 1; });
      await kirimKeyboard();
      const k = await keadaan(); const sr = await sekitar();
      await j.page.waitForTimeout(800); const k2 = await keadaan(); const gulir = await j.page.evaluate(() => window.scrollY);
      const baru = await j.page.evaluate(() => { const b = document.querySelector("[role=alert]"); return !!b && (window.__ada !== 1 || b !== window.__tanda); });
      data("keadaan", k); data("aria", sr.slice(0, 1200)); await foto(`m1-${kode.toLowerCase()}`);
      const f = bidang === "identitas" ? k.identitas : k.pesan; const lain = bidang === "identitas" ? k.pesan : k.identitas;
      const barisDekat = f?.garis?.find((g) => g && g.alert);
      const syarat = {
        satu_garis: k.jumlah_alert === 1,
        garis_dalam_form: !!k.alerts[0]?.dalam_form, terlihat: !!k.alerts[0]?.terlihat,
        invalid: !!f?.invalid, describedby_garis: !!barisDekat && barisDekat.id === k.alerts[0]?.id,
        fokus_di_bidang: !!f?.fokus, pesan_tetap_ada_arti: bidang !== "pesan" || (f?.describedby ?? []).includes("bk-pesan-arti"),
        fokus_sekali_tanpa_geser: k2.fokus_di === k.fokus_di && gulir <= 5, lain_tidak_invalid: !lain?.invalid, wajib_tetap: !!f?.wajib, nilai_tetap: f?.nilai_panjang === nilai(bidang === "identitas" ? identitas : pesan),
        tanpa_nilai_di_url: !/identitas=|pesan=/.test(k.url) && !(identitas.length > 3 && k.url.includes(encodeURIComponent(identitas))),
        garis_baru_diumumkan: baru, pembaca_layar_melihat_alert: /alert/i.test(sr), tanpa_gulir_datar: !k.gulir_datar, cincin_terlihat: k.cincin,
      };
      const ok = SEBELUM ? true : Object.values(syarat).every(Boolean);
      P.nyatakan(kode, "the refusal is drawn by its field", ok, { syarat, keadaan: k });
    });
  };
  await tolak("M1-2", "empty identity, a good message", "", "Sintetis: pesan uji untuk audit M1.", "identitas");
  await tolak("M1-3", "the SAME refusal again, nothing retyped", "", "Sintetis: pesan uji untuk audit M1.", "identitas", false);
  await tolak("M1-2b", "an identity of exactly 255 characters", "a".repeat(255), "Sintetis: pesan uji untuk audit M1.", "identitas");
  await tolak("M1-2c", "an identity of 300 characters", "b".repeat(300), "Sintetis: pesan uji untuk audit M1.", "identitas");
  await tolak("M1-2d", "an identity of spaces only", "     ", "Sintetis: pesan uji untuk audit M1.", "identitas");
  await tolak("M1-4", "a message of 9 characters", "sintetis.m1@contoh.invalid", "123456789", "pesan");
  await tolak("M1-5", "a message of 501 characters", "sintetis.m1@contoh.invalid", "x".repeat(501), "pesan");
  await tolak("M1-5b", "a message of spaces only", "sintetis.m1@contoh.invalid", "              ", "pesan");
  await j.langkah("M1-5c", "the same line for an existing and an unknown identity (message of 9 characters)", async ({ foto, data }) => {
    const baris = {};
    for (const [nama, idn] of [["tak_dikenal", "tidak.ada.m1@contoh.invalid"], ["ada", String(D["ds.a.guru"] ?? "").replace(/"/g, "")]]) {
      await buka(); await isi(idn, "123456789"); await kirimKeyboard(); const k = await keadaan();
      baris[nama] = { teks: k.alerts[0]?.teks ?? "", jumlah: k.jumlah_alert, url: k.url };
    }
    data("baris", baris); await foto("m1-5c");
    P.nyatakan("M1-5c", "identical line, identical URL, whatever the identity", SEBELUM ? true : baris.ada.teks.length > 0 && baris.ada.teks === baris.tak_dikenal.teks && baris.ada.url === baris.tak_dikenal.url && baris.ada.jumlah === 1, { baris });
  });
  await j.langkah("M1-6", "both fields wrong at once", async ({ foto, data }) => {
    await buka(); await isi("", "123456789"); await kirimKeyboard();
    const k = await keadaan(); const sr = await sekitar(); data("keadaan", k); data("aria", sr.slice(0, 1200)); await foto("m1-6");
    const bad = [k.identitas, k.pesan].filter((x) => x?.invalid);
    // judged consistently, whichever design Second Eye chose: every invalid field is described by a visible announced line; at most one field holds the focus; the line count equals the invalid fields (or one top line)
    const tiapBidang = bad.length > 0 && bad.every((b) => b.describedby.some((d) => k.alerts.some((a) => a.id === d)));
    const fokusSatu = [k.identitas, k.pesan].filter((x) => x?.fokus).length === 1;
    P.nyatakan("M1-6", "both wrong: every invalid field is paired with an announced line; focus on one field", SEBELUM ? true : tiapBidang && fokusSatu && k.jumlah_alert >= 1 && !k.gulir_datar, { invalid: bad.length, jumlah_alert: k.jumlah_alert, tiapBidang, fokusSatu, keadaan: k });
  });
  await j.langkah("M1-7", "the other lines unchanged: one top line, nothing by a field", async ({ foto, data }) => {
    const hasil = {};
    for (const kode of ["TUNGGU", "GAGAL", "DITOLAK", "ISIAN", "ZZZ"]) {
      await buka(`?kode=${kode}`); const k = await keadaan();
      hasil[kode] = { jumlah_alert: k.jumlah_alert, teks: k.alerts[0]?.teks ?? "", atas_form: k.alerts[0]?.atas_form ?? null, dalam_form: k.alerts[0]?.dalam_form ?? null, id_invalid: !!k.identitas?.invalid, pesan_invalid: !!k.pesan?.invalid };
    }
    data("hasil_kode", hasil); await foto("m1-kode-lain");
    const ok = Object.values(hasil).every((h) => h.jumlah_alert === 1 && h.teks.length > 0 && !h.id_invalid && !h.pesan_invalid && h.atas_form && !h.dalam_form);
    P.nyatakan("M1-7", "TUNGGU, GAGAL, DITOLAK, ISIAN and an unknown code: one top line", ok, { kode: hasil });
  });
  if (!SEBELUM) await j.langkah("M1-8", "LAST: a good send ends in the terkirim line", async ({ foto, data }) => {
    await buka(); await isi("sintetis.m1@contoh.invalid", "Sintetis: pesan uji yang sah untuk audit M1."); await kirimKeyboard();
    const k = await keadaan(); const teks = RAPI(await j.page.locator("main").first().innerText().catch(() => ""));
    data("keadaan", k); await foto("m1-terkirim");
    P.nyatakan("M1-8", "terkirim line, no field refusal, no value in the URL", /hasil=terkirim/.test(k.url) && k.jumlah_alert <= 1 && !k.identitas?.invalid && !/sintetis\.m1/.test(k.url), { url: k.url, teks: teks.slice(0, 600) });
  });
  await j.selesai(); merahSemua += P.merah();
}
console.log(`ar-m1: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "M1-r1 reopening form walk", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-m1.jsonl", batas: "one signed-out form (/masuk/buka-kembali); the screen reader is read through the browser's accessibility tree (ariaSnapshot), not a live reader" });
console.log(`M1 check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-m1.jsonl");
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

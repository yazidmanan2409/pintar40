// C5: a primary-school pupil made THROUGH THE PRODUCT (intake, class card), then every page that pupil reaches.
// CELAH_TAHAP=data (intake only) | kartu (cards and the pupil's walk)
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { muatUlang } from "./lib.mjs";
import { APP, BAHASA, OUT, browser, catat, halaman, lewati, masuk, orang, perangkat, teks, tenang } from "./bantu.mjs";

const NAMA = "Lala Sintetis";
if (process.env.CELAH_MUAT !== "0") muatUlang("s3b-pd", "mulai-kelas");
const a = await masuk(orang("sd.admin")); await lewati(a);
if (process.env.CELAH_TAHAP !== "kartu") {
  await a.goto(APP + "/pendataan"); await tenang(a); await lewati(a);
  await a.locator("#pin-tempel").fill(`nama\n${NAMA}`); await a.waitForTimeout(1500); await tenang(a);
  const pilih = async (nama, cocok) => { const sel = a.getByLabel(nama, { exact: true }).first(); const opsi = await sel.locator("option").allInnerTexts(); await sel.selectOption({ label: opsi.find((x) => cocok.test(x)) }); };
  await pilih("Tempat", /· 4A ·/); await pilih("Peran", /^Murid$/);
  await a.getByRole("button", { name: "Lanjut ke pemeriksaan" }).click(); await tenang(a);
  for (const n of [/Periksa daftar ini/, /Ya, catat orang-orang ini/]) { await a.getByRole("button", { name: n }).first().click(); await tenang(a); await a.waitForTimeout(2500); }
  await catat("sd-1-tercatat", a);
}
await a.goto(APP + "/aktivasi"); await tenang(a); await lewati(a);
const kelas = a.getByLabel(/^Kelas$/).first();
if (await kelas.count()) { const opsi = await kelas.locator("option").allInnerTexts(); await kelas.selectOption({ label: opsi.find((x) => /4A/.test(x)) }); await tenang(a); }
await a.getByRole("button", { name: /^Buat kartu untuk kelas ini/ }).first().click();
await a.getByText(/PIN hanya ditampilkan sekali/).first().waitFor({ timeout: 60000 });
const lembar = await teks(a);
// the card sheet holds synthetic PINs: read here, never written to a file
await a.screenshot({ path: join(OUT, "layar", "sd-2-lembar-TIDAK-DISIMPAN.png"), fullPage: true });
const blok = await a.locator("body *").evaluateAll((els, nama) => els.filter((e) => e.innerText && e.innerText.includes(nama) && /PIN/.test(e.innerText) && e.innerText.length < 400).map((e) => e.innerText)[0] ?? "", NAMA);
const kartu = /Nomor kartu\s*([0-9A-Z]{8,14})/.exec(blok)?.[1]; const pin = /PIN\s*(\d{4,8})/.exec(blok)?.[1];
console.log("kartu read:", !!kartu, "pin read:", !!pin, "block:", blok.replace(/\d/g, "#").replace(/\s+/g, " ").slice(0, 200), "| sheet has name:", lembar.includes(NAMA));
if (!kartu || !pin) { await browser.close(); process.exit(1); }

const p = await halaman(1280);
p.on("response", async (r) => { if (r.request().method() === "GET") return; const u = new URL(r.url()); let isi = ""; try { isi = (await r.text()).replace(/"pin"[^,}]*/g, "").slice(0, 160); } catch {} appendFileSync(join(OUT, "jaringan.log"), `${r.status()} ${r.request().method()} ${u.host}${u.pathname.replace(/[0-9a-f-]{36}/g, "<id>")} ${u.pathname.includes("auth") ? "" : isi}\n`); });
p.on("requestfailed", (r) => appendFileSync(join(OUT, "jaringan.log"), `GAGAL ${r.method()} ${r.url().replace(/[0-9a-f-]{36}/g, "<id>")} ${r.failure()?.errorText}\n`));
p.on("console", (m) => { if (m.type() === "error") appendFileSync(join(OUT, "jaringan.log"), `konsol ${m.text().slice(0, 200)}\n`); });
await p.goto(APP + "/masuk"); await tenang(p);
await p.getByRole("button", { name: /kartu kelas/i }).first().click(); await p.locator("#kartu").waitFor();
await catat("sd-3-masuk-kartu", p);
await p.locator("#kartu").fill(kartu); await p.locator("#pin").fill(pin); await p.locator("#pin").press("Enter");
await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p); await perangkat(p);
await catat("sd-4-beranda-tur", p);
await lewati(p); await p.waitForTimeout(800); await lewati(p);
await catat("sd-5-beranda", p);
const tautan = await p.locator("main a[href^='/belajar'], main button").evaluateAll((els) => els.map((e) => e.getAttribute("href") || e.innerText.trim()));
console.log("beranda:", tautan.join(" | ").replace(/[0-9a-f-]{36}/g, "<id>"));
for (const [n, path] of [["hasil", "/belajar/hasil"], ["sertifikat", "/belajar/sertifikat"], ["akun", "/akun"], ["lapor", "/lapor"], ["laporan-saya", "/lapor/saya"]]) {
  await p.goto(APP + path); await tenang(p); await lewati(p); await catat(`sd-6-${n}`, p);
}
// the chapter: its hub, then the Pemetaan Awal, sat for real so that the map and the lesson open
await p.goto(APP + "/belajar"); await tenang(p); await lewati(p);
const bab = await p.locator("main a[href^='/belajar/']").evaluateAll((els) => els.map((e) => e.getAttribute("href")).find((h) => /^\/belajar\/[0-9a-f-]{36}$/.test(h)));
if (bab) { await p.goto(APP + bab); await tenang(p); await lewati(p); await catat("sd-7-bab", p); }
const mulai = p.locator("main a, main button").filter({ hasText: /Pemetaan Awal/ }).filter({ visible: true }).first();
if (await mulai.count()) { await mulai.click(); await tenang(p); await lewati(p); await catat("sd-8-pemetaan-muka", p); }
const tombolMulai = p.getByRole("button", { name: /^Mulai/ }).first();
if (await tombolMulai.isVisible().catch(() => false)) {
  await tombolMulai.click(); await p.locator("button.pin-op").first().waitFor({ timeout: 60000 }); await tenang(p); await catat("sd-9-soal", p);
  const nav = () => p.getByRole("button", { name: /^(Berikutnya|Soal berikutnya)/ }).filter({ visible: true }).first();
  const selesai = () => p.getByRole("button", { name: /^Selesaikan/ }).filter({ visible: true }).first();
  // 1: nothing answered, straight to the last question and «Selesaikan»
  for (let i = 0; i < 8 && await nav().isVisible().catch(() => false); i++) { await nav().click(); await tenang(p); }
  await selesai().click(); await tenang(p); await p.waitForTimeout(2500); await catat("sd-10-selesai-tanpa-jawaban", p);
  if (await selesai().isVisible().catch(() => false)) { await selesai().click(); await tenang(p); await p.waitForTimeout(2500); await catat("sd-10b-tekan-lagi", p); }
  // 2: the same sitting, every question answered
  const balik = () => p.getByRole("button", { name: /^Kembali/ }).filter({ visible: true }).first();
  for (let i = 0; i < 8 && await balik().isVisible().catch(() => false) && await balik().isEnabled(); i++) { await balik().click(); await tenang(p); }
  for (let i = 0; i < 8; i++) {
    await p.locator("button.pin-op").first().click(); await p.waitForTimeout(1500);
    if (await nav().isVisible().catch(() => false)) { await nav().click(); await tenang(p); continue; }
    break;
  }
  await catat("sd-11-terjawab", p);
  await selesai().click(); await tenang(p); await p.waitForTimeout(3000); await catat("sd-11b-sesudah", p);
}
if (bab) {
  for (const [n, path] of [["penguasaan", `${bab}/penguasaan`], ["peta", `${bab}/peta`], ["lanjut", `${bab}/lanjut`], ["hasil-bab", `${bab}/hasil`], ["bab-sesudah", bab]]) { await p.goto(APP + path); await tenang(p); await lewati(p); await catat(`sd-12-${n}`, p); }
  const pel = await p.locator("main a[href*='/pelajaran/']").first().getAttribute("href").catch(() => null);
  if (pel) { await p.goto(APP + pel); await tenang(p); await lewati(p); await catat("sd-13-pelajaran", p); }
}
// the Uji Penguasaan: finished with nothing answered
if (bab) {
  await p.goto(APP + `${bab}/penguasaan`); await tenang(p); await lewati(p);
  const m = p.getByRole("button", { name: /^Mulai/ }).first();
  if (await m.isVisible().catch(() => false)) {
    await m.click(); await p.locator("button.pin-op").first().waitFor({ timeout: 60000 }); await tenang(p); await catat("sd-14-uji-soal", p);
    if (process.env.CELAH_UJI_JAWAB === "1") {   // line B15 and C5 on the result: every question answered and handed in
      for (let i = 0; i < 8; i++) {
        await p.locator("button.pin-op").first().click(); await p.getByRole("button", { name: /^Simpan jawaban ini/ }).first().click(); await tenang(p); await p.waitForTimeout(1200);
        const n = p.getByRole("button", { name: /^Berikutnya/ }).filter({ visible: true }).first(); if (!(await n.isVisible().catch(() => false)) || !(await n.isEnabled())) break; await n.click(); await tenang(p);
      }
      await p.getByRole("button", { name: /^Kumpulkan/ }).filter({ visible: true }).first().click(); await p.waitForTimeout(800);
      await p.getByRole("button", { name: /^Kumpulkan/ }).filter({ visible: true }).last().click(); await tenang(p); await p.waitForTimeout(3000);
      await catat("sd-16-hasil-uji", p); await p.context().close(); await browser.close(); process.exit(0);
    }
    const nav = () => p.getByRole("button", { name: /^(Berikutnya|Soal berikutnya)/ }).filter({ visible: true }).first();
    for (let i = 0; i < 8 && await nav().isVisible().catch(() => false) && await nav().isEnabled(); i++) { await nav().click(); await tenang(p); }
    const selesai = p.getByRole("button", { name: /^(Selesaikan|Kumpulkan|Tinjau|Akhiri)/ }).filter({ visible: true }).first();
    console.log("tombol uji:", (await p.locator("main button").allInnerTexts()).join(" | "));
    await selesai.click(); await tenang(p); await p.waitForTimeout(1500); await catat("sd-15-uji-selesai-1", p);
    console.log("tombol sesudah:", (await p.locator("main button:visible").allInnerTexts()).join(" | "));
    const ya = p.getByRole("button", { name: /^(Ya|Kumpulkan|Selesaikan)/ }).filter({ visible: true }).last();
    if (await ya.isVisible().catch(() => false)) { await ya.click(); await tenang(p); await p.waitForTimeout(2500); await catat("sd-15b-uji-selesai-2", p); }
  }
}
await p.context().close(); await browser.close();

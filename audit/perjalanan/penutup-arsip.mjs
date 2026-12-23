import { APP, browser, masuk, orang, tenang } from "./bantu.mjs";
import { siap, isi } from "./pendataan.mjs";
const OUT = process.env.AUDIT_OUT;
const bersih = async (p) => (await isi(p)).replace(/Dr\. dr\.[\s\S]*$/, "").replace(/\s+/g, " ");
const ke = async (p, path) => { await p.goto(APP + path, { waitUntil: "domcontentloaded" }).catch(() => {}); await siap(p).catch(() => {}); await tenang(p); };
const a = await masuk(orang("smp.admin"), 1280); await siap(a).catch(() => {});
await ke(a, "/konfigurasi/pemeliharaan");
await a.getByRole("checkbox", { name: "SMP Sintetis Cendekia" }).first().check();
const waktu = a.locator("main input[type=datetime-local]"); await waktu.nth(0).fill("2026-12-24T10:00"); await waktu.nth(1).fill("2026-12-24T12:00");
await a.getByRole("button", { name: /^Periksa waktu ini/ }).first().click(); await a.waitForTimeout(3000); await tenang(a);
const t = await bersih(a); const i = t.indexOf("Jadwalkan pemeliharaan Untuk"); console.log("== pemeliharaan", t.slice(i, t.indexOf("Pengumuman Satu baris"))); await a.screenshot({ path: `${OUT}/a-pemeliharaan-diperiksa.png`, fullPage: true });
await ke(a, "/konfigurasi/struktur");
const tombol = a.locator("main button", { hasText: "Nonaktifkan" }); const n = await tombol.count(); let k = -1;
for (let x = 0; x < n; x++) { const teks = await tombol.nth(x).evaluate((b) => { let e = b.parentElement; while (e && !/Kelas|8M|8N/i.test(e.innerText)) e = e.parentElement; return e ? e.innerText : ""; }); console.log("tombol", x, JSON.stringify(teks.slice(0, 120))); if (k < 0 && /\b8M\b/.test(teks) && !/\b8N\b/.test(teks)) k = x; }
if (k >= 0) {
  await tombol.nth(k).click(); await a.waitForTimeout(1500);
  const ya = a.getByRole("button", { name: /^Ya, nonaktifkan/ }).first();
  const kotak = await ya.evaluate((b) => { let e = b.parentElement; while (e && !e.querySelector("input, textarea, select")) e = e.parentElement; return e ? [e.innerText.slice(0, 500), [...e.querySelectorAll("input,textarea,select")].map((q) => q.tagName + " " + q.type + " " + q.name + " req=" + q.required)] : null; });
  console.log("== kotak", JSON.stringify(kotak));
  const medan = ya.locator("xpath=ancestor::*[.//textarea or .//input[not(@type='hidden')]][1]").locator("textarea, input:not([type=hidden]):not([type=checkbox])").first();
  await medan.fill("Sintetis: kelas tahun lalu diarsipkan"); await ya.click(); await a.waitForTimeout(3500); await tenang(a); await siap(a).catch(() => {});
  console.log("== arsip pesan", (await a.locator("[role=status], [role=alert]").allInnerTexts()).join(" | ").replace(/\s+/g, " ").slice(0, 500));
  const s = await bersih(a); const j = s.search(/8M/); console.log("== arsip sesudah", s.slice(Math.max(0, j - 150), j + 400)); await a.screenshot({ path: `${OUT}/a-arsip-8M.png`, fullPage: true });
} else console.log("== no 8M archive button found");
await browser.close();

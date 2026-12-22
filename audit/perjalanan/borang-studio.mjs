// C87-2: the Studio forms.
import { muatUlang } from "./lib.mjs";
import { APP, browser, catat, dunia, lewati, masuk, orang, tenang } from "./bantu.mjs";
import { uji } from "./borang-uji.mjs";

if (process.env.CELAH_MUAT !== "0") muatUlang();
const D = dunia(); const paket12 = String(D["w12.paket"]).replace(/"/g, "");
const mau = (process.env.BORANG ?? "lihat").split(",");
const buka = async (kunci) => { const p = await masuk(orang(kunci)); await lewati(p); return p; };
const ke = async (p, path) => { await p.goto(APP + path); await tenang(p); await lewati(p); };
const bentuk = (p) => p.locator("main form").evaluateAll((els) => els.map((f) => `${f.method}.${f.className}[${[...f.elements].filter((e) => e.name !== undefined && e.type !== "hidden").map((e) => (e.name || e.id || "-") + ":" + e.type).join(" ").slice(0, 200)}]`).join(" ; "));
if (mau.includes("lihat")) {
  const s = await buka("smp.admin"); await ke(s, "/studio"); await catat("lihat-studio-admin", s, { tautan: await s.locator("main a[href*='/studio/paket/']").evaluateAll((a) => a.map((x) => x.getAttribute("href") + " " + x.innerText.replace(/\s+/g, " ").slice(0, 80))) });
  const hrefs = await s.locator("main a[href*='/studio/paket/']").evaluateAll((a) => Object.fromEntries(a.map((x) => [x.innerText.split(/\s{2,}|\n/)[0], x.getAttribute("href")])));
  const g = await buka("smp.guru8a"); await ke(g, hrefs["Perbandingan dan Skala"]); await catat("lihat-draf", g, { bentuk: await bentuk(g), tautan: await g.locator("main a[href*='?']").evaluateAll((a) => [...new Set(a.map((x) => x.getAttribute("href").replace(/[0-9a-f-]{36}/g, "<id>")))].slice(0, 20)) });
  await ke(s, hrefs["Persamaan Linear Satu Variabel"]); await catat("lihat-terbit", s, { bentuk: await bentuk(s), tautan: await s.locator("main a[href*='?'], main summary").evaluateAll((a) => [...new Set(a.map((x) => (x.getAttribute("href") ?? x.innerText).replace(/[0-9a-f-]{36}/g, "<id>")))].slice(0, 30)) });
}
if (mau.includes("29")) {
  const s = await buka("smp.admin"); await ke(s, "/studio");
  await ke(s, await s.locator("main a[href*='/studio/paket/']").filter({ hasText: "Persamaan Linear" }).first().getAttribute("href"));
  await uji(s, "B29", "Studio, published package: «Tarik dari peredaran» (reason; asks «Yakin?»)", { form: "form.pin-lt-tarik", field: "input[name=alasan]", salah: { "input[name=alasan]": "" }, benar: { "input[name=alasan]": "Sintetis: ditarik untuk uji isian" }, kirim: [/^Tarik dari peredaran/, /^(Tarik|Ya)/] });
}
if (mau.includes("30")) {
  const s = await buka("smp.admin"); await ke(s, "/studio");
  await ke(s, await s.locator("main a[href*='/studio/paket/']").filter({ hasText: "Statistika Dasar" }).first().getAttribute("href"));
  await ke(s, await s.locator("main a[href*='kunci=']").first().getAttribute("href"));
  const radios = await s.locator("input[name=baru]:not([disabled])").evaluateAll((r) => r.map((x) => x.value));
  await uji(s, "B30", "Studio, key correction step 1: the new key and why (reason)", { form: "form.pin-formulir:has(input[name=baru])", field: "textarea[name=alasan]", salah: { [`input[name=baru][value="${radios[0]}"]`]: true, "textarea[name=alasan]": "abc" }, benar: { "textarea[name=alasan]": "Sintetis: kunci diperiksa untuk uji isian" }, kirim: ["button[type=submit]"] });
}
if (mau.includes("lihat2")) {
  const s = await buka("smp.admin"); await ke(s, "/studio");
  const h = await s.locator("main a[href*='/studio/paket/']").filter({ hasText: "Perbandingan" }).first().getAttribute("href");
  const g = await buka("smp.guru8a"); await ke(g, h);
  await catat("lihat-draf2", g, { tautan: await g.locator("main button, main summary, main a[href*='tambah=']").allInnerTexts(), bentuk: await bentuk(g) });
  await ke(g, await g.locator("main a[href*='tambah=']").first().getAttribute("href")); await catat("lihat-tambah", g, { bentuk: await bentuk(g), tautan: await g.locator("main button, main summary").allInnerTexts() });
}
if (mau.includes("27")) {
  const s = await buka("smp.admin"); await ke(s, "/studio");
  const h = await s.locator("main a[href*='/studio/paket/']").filter({ hasText: "Perbandingan" }).first().getAttribute("href");
  const g = await buka("smp.guru8a"); await ke(g, h);
  await g.getByRole("button", { name: "Buat draf soal dengan AI" }).first().click(); await tenang(g); await g.waitForTimeout(800);
  await g.locator("form.pin-draf-ai input[name=sumber]").nth(1).check(); await g.waitForTimeout(500);
  console.log("ai:", await g.locator("form.pin-draf-ai").evaluate((f) => [...f.elements].map((e) => `${e.type}:${e.required ? "wajib" : ""}:${e.value?.slice(0, 20)}`).join(" ")));
  await uji(g, "B27", "Studio, «Buat draf soal dengan AI», own text: the text itself", { form: "form.pin-draf-ai", field: "textarea", salah: { "textarea": "" }, benar: { "textarea": "Sintetis: perbandingan senilai adalah dua perbandingan yang nilainya sama.", "input[type=checkbox] >> nth=-1": true }, kirim: ["button[type=submit]"] });
}
if (mau.includes("28")) {
  const s = await buka("smp.admin"); await ke(s, "/studio");
  const h = await s.locator("main a[href*='/studio/paket/']").filter({ hasText: "Perbandingan" }).first().getAttribute("href");
  const g = await buka("smp.guru8a"); await ke(g, h);
  for (const n of ["Periksa isi sekarang", "Tandai sudah tersusun", "Periksa isi sekarang", "Tandai lolos pemeriksaan", "Ajukan untuk ditinjau"]) { const b = g.getByRole("button", { name: n }).first(); if (await b.isVisible().catch(() => false)) { if (!(await b.isEnabled())) { console.log("tidak aktif:", n, await b.evaluate((e) => (document.getElementById(e.getAttribute("aria-describedby") || "")?.innerText ?? "") + " | " + (e.closest("form, section, li, div")?.innerText ?? "").slice(0, 300))); continue; } await b.click(); await tenang(g); await g.waitForTimeout(1500); const ya = g.getByRole("button", { name: /^(Ya|Ajukan)/ }).last(); if (n.startsWith("Ajukan") && await ya.isVisible().catch(() => false)) { await ya.click(); await tenang(g); } console.log("tekan", n); } }
  await catat("B28-0-diajukan", g, { tautan: await g.locator("main button").allInnerTexts() });
  await ke(s, h); await catat("B28-0-peninjau", s, { tautan: await s.locator("main button, main summary").allInnerTexts() });
  const buk = s.getByRole("button", { name: /Kembalikan/ }).first();
  if (await buk.isVisible().catch(() => false)) { await buk.click(); await tenang(s); await s.waitForTimeout(800);
    await uji(s, "B28", "Studio, «Kembalikan» a submitted package: what has to change (10 characters or more)", { form: "form:has(textarea.pin-lt-alasan-isian)", field: "textarea[name=alasan]", salah: { "textarea[name=alasan]": "abc" }, benar: { "textarea[name=alasan]": "Sintetis: perbaiki pilihan jawaban soal pertama" }, kirim: ["button[type=submit]"] }); }
}
await browser.close();

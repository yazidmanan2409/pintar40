import { APP, browser, masuk, orang, tenang } from "./bantu.mjs";
import { siap, isi } from "./pendataan.mjs";
const OUT = process.env.AUDIT_OUT, K9M = "f2aaf628-7b61-4870-b58f-59db2cf60376", bab = orang("mulai.bab");
const bersih = async (p) => (await isi(p)).replace(/Dr\. dr\.[\s\S]*$/, "").replace(/\s+/g, " ");
const cetak = async (p, nama, dari = 0, n = 1400) => { console.log(`== ${nama} ${new URL(p.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>")}\n${(await bersih(p)).slice(dari, dari + n)}`); await p.screenshot({ path: `${OUT}/${nama}.png`, fullPage: true }); };
const ke = async (p, path) => { await p.goto(APP + path, { waitUntil: "domcontentloaded" }).catch(() => {}); await siap(p).catch(() => {}); await tenang(p); };
const g = await masuk(orang("mulai.guru"), 1280); await siap(g).catch(() => {});
await ke(g, "/mengajar"); await cetak(g, "g-mengajar-penuh", 600, 1600);
await ke(g, `/mengajar/${K9M}`); await cetak(g, "g-kelas9M"); await g.context().close();
for (const [n, m] of [["naik", "mulai.m2"], ["tinggal", "mulai.m5"], ["lulus", "mulai.m1"]]) {
  const p = await masuk(orang(m), 1280); await siap(p).catch(() => {}); await ke(p, "/belajar");
  const l = p.getByRole("link", { name: /Lihat hasil belajar|Hasil belajar/ }).first();
  if (await l.count()) { await l.click(); await tenang(p); await siap(p).catch(() => {}); await cetak(p, `m-${n}-hasilbelajar`); } else console.log(`== m-${n}: no «Lihat hasil belajar» link`);
  await ke(p, "/belajar/sertifikat"); await cetak(p, `m-${n}-sertifikat`, 0, 300);
  await p.context().close(); }
const a = await masuk(orang("smp.admin"), 1280); await siap(a).catch(() => {});
await ke(a, "/konfigurasi/pemeliharaan");
await a.getByRole("button", { name: /^Periksa waktu ini/ }).first().click(); await a.waitForTimeout(1500); await tenang(a); await siap(a).catch(() => {}); await cetak(a, "a-pemeliharaan-diperiksa", 0, 1500);
await ke(a, "/konfigurasi/struktur");
const baris = a.locator("li, div, section").filter({ hasText: /^KELAS\s*8M|8M/ }).filter({ has: a.getByRole("button", { name: /Nonaktifkan/ }) }).last();
await baris.getByRole("button", { name: /Nonaktifkan/ }).click(); await a.waitForTimeout(1500); await tenang(a);
console.log("== arsip-tanya:", (await a.locator("[role=alertdialog], [role=dialog], .pin-pending").allInnerTexts().catch(() => [])).join(" | ").replace(/\s+/g, " ").slice(0, 500));
const ya = a.locator(".pin-bahaya-pasti, [role=alertdialog] button, [role=dialog] button").filter({ hasText: /Nonaktifkan|Ya/ }).first(); if (await ya.count()) { await ya.click(); await a.waitForTimeout(2000); await tenang(a); }
await siap(a).catch(() => {}); await cetak(a, "a-struktur-sesudah", 0, 900);
console.log("== pesan:", (await a.locator("[role=status], [role=alert]").allInnerTexts().catch(() => [])).join(" | ").replace(/\s+/g, " ").slice(0, 400));
await browser.close();

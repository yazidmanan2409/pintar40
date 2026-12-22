// What the sweep's detectors flagged and a person must see before it is a finding: the focus ring by keyboard on the
// flagged pages (a capture at the flagged stop), the skip link pressed at 390, and a heading's ring on arrival by a
// real press. World: whatever is loaded (base). Records facts.
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, dunia, jalan, muatUlang } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let G;
try { G = gerbang({ appDir: AKAR, out: process.env.AUDIT_OUT ?? "audit-out/periksa" }); } catch (e) { console.error(e.message); process.exit(3); }
muatUlang("mulai-kelas"); G.migrasi = periksaMigrasi(AKAR);
const D = dunia(); const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
const j = await jalan({ perjalanan: "periksa", lebar: 1280, nama: "temuan alat diperiksa dengan mata", label: ["bukti SYNTHETIC"] });
const browser = j.page.context().browser();
const catat = (data) => { appendFileSync(join(j.out, "periksa.jsonl"), JSON.stringify(data) + "\n"); console.log("SAMPAI", data.langkah); };
const tenang = async (p) => { await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(800); await p.getByRole("button", { name: /^Lewati tur$/ }).first().click({ timeout: 500 }).catch(() => {}); await p.getByRole("button", { name: /^Mengerti$/ }).first().click({ timeout: 300 }).catch(() => {}); };
const ke = async (p, a) => { await p.goto(APP + a, { waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(p); };
const baru = async (who, lebar = 1280) => {
  const c = await browser.newContext({ viewport: { width: lebar, height: lebar > 700 ? 900 : 700 }, locale: "id-ID", reducedMotion: "reduce" }); const p = await c.newPage(); p.setDefaultTimeout(15000);
  if (who) { await p.goto(APP + "/masuk").catch(() => {}); await p.waitForLoadState("networkidle").catch(() => {});
    await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
    await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p);
    if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: /^Komputer pribadi saya/i }).check({ force: true }); await p.getByRole("button", { name: /^Simpan pilihan/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat"); await tenang(p); } }
  return { c, p };
};
const coba = async (nama, f) => { try { await f(); } catch (e) { catat({ langkah: `${nama}-GAGAL-SKRIP`, pesan: String(e.message).slice(0, 400) }); } };
// Tab until the focused element matches, then capture it with its surroundings
const tabKe = async (p, nama, cocok, maks = 70) => {
  for (let i = 0; i < maks; i++) { await p.keyboard.press("Tab");
    const ada = await p.evaluate((c) => document.activeElement?.matches(c) ?? false, cocok);
    if (!ada) continue;
    const kotak = await p.evaluate(() => { const r = document.activeElement.getBoundingClientRect(); const cs = getComputedStyle(document.activeElement); return { x: r.x, y: r.y, w: r.width, h: r.height, garis: `${cs.outlineStyle} ${cs.outlineWidth} ${cs.outlineOffset}`, bayang: cs.boxShadow.slice(0, 60), teks: (document.activeElement.textContent || document.activeElement.value || "").trim().slice(0, 40) }; });
    const v = p.viewportSize(); await p.screenshot({ path: join(j.out, `${nama}.png`), clip: { x: Math.max(0, kotak.x - 40), y: Math.max(0, kotak.y - 30), width: Math.min(v.width - Math.max(0, kotak.x - 40), kotak.w + 80), height: Math.min(kotak.h + 60, v.height - Math.max(0, kotak.y - 30)) } });
    catat({ langkah: nama, ...kotak }); return true; }
  catat({ langkah: nama, tidakTercapai: true }); return false;
};
await coba("cincin-masuk", async () => { const a = await baru(null); await ke(a.p, "/masuk"); await tabKe(a.p, "cincin-masuk-isian", "input"); await a.c.close(); });
await coba("cincin-akun", async () => { const a = await baru(orang("w18.guru")); await ke(a.p, "/akun"); await tabKe(a.p, "cincin-akun-isian", "input[type=checkbox], input[type=radio]"); await a.c.close(); });
await coba("cincin-studio", async () => { const a = await baru(orang("smp.admin"), 390); await ke(a.p, "/studio/tinjau"); await tabKe(a.p, "cincin-studio-tab", ".pin-switch a[aria-current], .pin-switch a:last-of-type"); await a.c.close(); });
await coba("cincin-pimpinan", async () => { const a = await baru(orang("w18.dekan")); await ke(a.p, "/pimpinan"); const t = await a.p.locator("main a[href*='/pimpinan/']").first().getAttribute("href"); await ke(a.p, t); await tabKe(a.p, "cincin-pimpinan-daftar", "ul.pin-list a");
  const m = await a.p.locator("main a[href$='/murid']").first().getAttribute("href").catch(() => null); if (m) { await ke(a.p, m); await tabKe(a.p, "cincin-murid-daftar", "ul.pin-list a"); } await a.c.close(); });
for (const [n, k, path] of [["lompat-guru", "w18.guru", "/akun"], ["lompat-admin", "smp.admin", "/konfigurasi"], ["lompat-murid", "mulai.m1", "/belajar"]]) await coba(n, async () => {
  const a = await baru(orang(k), 390); await ke(a.p, path); await a.p.evaluate(() => { scrollTo(0, 0); document.activeElement?.blur?.(); });
  await a.p.keyboard.press("Tab"); const teks = await a.p.evaluate(() => document.activeElement?.textContent?.trim()); await a.p.keyboard.press("Enter"); await a.p.waitForTimeout(800);
  const r = await a.p.evaluate(() => { const kepala = [...document.querySelectorAll("body *")].filter((e) => { const c = getComputedStyle(e); if (c.position !== "sticky" && c.position !== "fixed") return false; const k = e.getBoundingClientRect(); return k.top <= 1 && k.height > 0 && k.height < 260 && k.width > innerWidth * 0.6; }).reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0); const h = document.querySelector("main h1, #isi h1, main h2"); return { judul_atas: h ? Math.round(h.getBoundingClientRect().top) : null, kepala: Math.round(kepala), digulir: Math.round(scrollY) }; });
  await a.p.screenshot({ path: join(j.out, `${n}.png`) }); catat({ langkah: n, tautan: teks, ...r }); await a.c.close();
});
// a heading that shows a ring after a press with the mouse
await coba("cincin-judul", async () => {
  const a = await baru(orang("w18.murid1"), 390); await ke(a.p, "/belajar");
  const l = a.p.locator("main a[href*='/penguasaan']").first(); if (await l.count()) await l.click(); else await ke(a.p, "/belajar");
  await tenang(a.p); await a.p.waitForTimeout(800);
  const r = await a.p.evaluate(() => { const e = document.activeElement; const cs = e ? getComputedStyle(e) : null; return { url: location.pathname.replace(/[0-9a-f-]{36}/g, "<id>"), fokus: e?.tagName, garis: cs ? `${cs.outlineStyle} ${cs.outlineWidth}` : null, lewat_tekan: true }; });
  await a.p.screenshot({ path: join(j.out, "cincin-judul-sesudah-tekan.png") }); catat({ langkah: "cincin-judul-sesudah-tekan", ...r }); await a.c.close();
});
await j.selesai();
process.exit(0);

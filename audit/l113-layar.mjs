#!/usr/bin/env node
/**
 * AR-79 · AR-B L-113, THE SCREENS, rendered (Daisy's ARB-KATA §L-113; her 527b0016). A learner signed in with an
 * account (the seeded learning-cycle school's email learner, on a computer declared personal):
 *
 *   L113-K1  on /belajar at 1280, 390 and 320 px the learner strip shows «Akun saya» as a link to /akun, and «Bukan akun
 *            Anda?» and «Keluar» stay in plain sight beside it: all three inside the viewport, nothing scrolls sideways
 *   L113-K2  following the link, /akun shows «Komputer ini» (Komputer pribadi) with its change link, at the same widths
 *
 * Usage: APP_URL=… APP_DIR=… OUT_DIR=… SUPABASE_URL=… SUPABASE_ANON_KEY=… SUPABASE_DB_URL=… node l113-layar.mjs
 */
import { spawnSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { join } from "node:path";
import { chromium } from "playwright";

const APP = process.env.APP_URL ?? "http://127.0.0.1:3999";
const SB = process.env.SUPABASE_URL;
const ANON = process.env.SUPABASE_ANON_KEY;
const DB = process.env.SUPABASE_DB_URL;
const OUT = process.env.OUT_DIR ?? "audit-out/l113-layar";
const SLOW = 30000;
const require = createRequire(join(process.env.APP_DIR ?? process.cwd(), "package.json"));
const { createServerClient } = require("@supabase/ssr");
const MURID = { email: "siklus-email@synthetic.pintar.test", password: "Sintetis-SiklusEmail-84!" };
const LEBAR = [1280, 390, 320];

mkdirSync(OUT, { recursive: true });
const langkah = [];
let gagal = false;
async function step(id, judul, fn) {
  const rec = { id, judul, verdict: "PASS", catatan: [], shots: [] };
  try { await fn(rec); } catch (e) { rec.verdict = "FAIL"; rec.catatan.push(`error: ${String(e.message ?? e).split("\n")[0].slice(0, 300)}`); }
  if (rec.verdict !== "PASS") gagal = true;
  langkah.push(rec);
  console.log(`${rec.verdict.padEnd(5)} ${id} ${judul}\n      ${rec.catatan.join("\n      ")}`);
}
const harus = (rec, ok, kata) => { rec.catatan.push(`${ok ? "ok" : "!!"} ${kata}`); if (!ok) rec.verdict = "FAIL"; return ok; };
async function shot(page, rec, nama) {
  const f = `${nama}.png`;
  await page.screenshot({ path: join(OUT, f), fullPage: true }).catch(() => null);
  rec.shots.push(f);
}
function sql(q) {
  const r = spawnSync("psql", ["-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", DB], { encoding: "utf8", input: q });
  if (r.status !== 0) throw new Error(`sql: ${(r.stderr || "").trim().split("\n").pop()}`);
  return r.stdout.trim().split("\n").filter(Boolean).pop() ?? "";
}
const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;
async function kue(p) {
  const jar = new Map();
  const client = createServerClient(SB, ANON, {
    cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (cs) => cs.forEach(({ name, value }) => jar.set(name, value)) },
  });
  const { data, error } = await client.auth.signInWithPassword({ email: p.email, password: p.password });
  if (error || !data.session) throw new Error(`sign-in failed for ${p.email}: ${error?.message ?? "no session"}`);
  const host = new URL(APP).hostname;
  return [...jar].map(([name, value]) => ({ name, value, domain: host, path: "/", httpOnly: false, secure: false, sameSite: "Lax" }));
}
async function masuk(browser, p, lebar = 1280) {
  const context = await browser.newContext({ viewport: { width: lebar, height: lebar < 640 ? 780 : 860 }, locale: "id-ID", timezoneId: "Asia/Jakarta" });
  await context.addCookies(await kue(p));
  const page = await context.newPage();
  await page.goto(`${APP}/`, { waitUntil: "networkidle" });
  if (new URL(page.url()).pathname === "/perangkat") {
    await page.locator('input[type="radio"][name="mode"][value="PERSONAL"]').check();
    await page.getByRole("button", { name: "Simpan pilihan" }).click();
    await page.waitForURL((u) => u.pathname !== "/perangkat", { timeout: SLOW }).catch(() => {});
    await page.waitForLoadState("networkidle");
  }
  const lewati = page.getByRole("button", { name: /Lewati tur|Lewati|Tutup tur/ }).first();
  if (await lewati.isVisible().catch(() => false)) await lewati.click().catch(() => {});
  return { context, page };
}
const melebar = (page) => page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1);
const teks = async (page) => (await page.locator("main").innerText()).replace(/\s+/g, " ");

const browser = await chromium.launch();
const tampak = (page, loc) => loc.first().evaluate((el) => {
  const r = el.getBoundingClientRect(); const s = getComputedStyle(el);
  return r.width > 0 && r.height > 0 && r.left >= 0 && r.right <= document.documentElement.clientWidth + 0.5 && s.visibility !== "hidden" && s.display !== "none";
}).catch(() => false);

await step("L113-K1", "the learner strip: «Akun saya» beside «Bukan akun Anda? · Keluar», in plain sight at 1280, 390 and 320 px", async (rec) => {
  for (const lebar of LEBAR) {
    const s = await masuk(browser, MURID, lebar);
    await s.page.goto(`${APP}/belajar`, { waitUntil: "networkidle" });
    // the product tour opens on a first visit to /belajar: closed, and the page back at its top, before the strip is read
    const lewati = s.page.getByRole("button", { name: /^Lewati tur$/ }).first();
    if (await lewati.isVisible().catch(() => false)) { await lewati.click(); await s.page.waitForTimeout(300); }
    await s.page.evaluate(() => window.scrollTo(0, 0));
    const strip = s.page.locator(".pin-sesi");
    const tautan = strip.locator('a[href="/akun"]');
    harus(rec, (await tautan.count()) === 1 && (await tautan.innerText()).trim() === "Akun saya", `${lebar}: the strip has one «Akun saya» link to /akun`);
    harus(rec, await tampak(s.page, tautan), `${lebar}: «Akun saya» is on screen`);
    harus(rec, await tampak(s.page, strip.locator(".pin-sesi-ket")) && (await strip.locator(".pin-sesi-ket").innerText()).includes("Bukan akun Anda?"), `${lebar}: «Bukan akun Anda?» is on screen`);
    harus(rec, await tampak(s.page, strip.getByRole("button", { name: "Keluar" })), `${lebar}: «Keluar» is on screen`);
    harus(rec, !(await melebar(s.page)), `${lebar}: nothing scrolls sideways`);
    // Daisy e56e08bf: «Akun saya» first; «Bukan akun Anda?» and «Keluar» a pair on one row; at ≤360 px «Akun saya» on its own line
    const kotak = async (loc) => loc.first().boundingBox();
    const [a, k, b] = [await kotak(tautan), await kotak(strip.locator(".pin-sesi-ket")), await kotak(strip.getByRole("button", { name: "Keluar" }))];
    const sebaris = (x, y) => Math.abs((x.y + x.height / 2) - (y.y + y.height / 2)) < Math.max(x.height, y.height) / 2;
    harus(rec, sebaris(k, b) && b.x > k.x, `${lebar}: «Bukan akun Anda?» and «Keluar» sit together on one row`);
    harus(rec, lebar <= 360 ? a.y + a.height <= Math.min(k.y, b.y) + 1 : (sebaris(a, k) && a.x < k.x),
      `${lebar}: «Akun saya» comes first (${lebar <= 360 ? "its own line above the pair" : "before the pair, on its row"})`);
    await s.page.screenshot({ path: join(OUT, `k1-strip-${lebar}.png`), fullPage: false });
    rec.shots.push(`k1-strip-${lebar}.png`);
    await s.context.close();
  }
});

await step("L113-K2", "the link leads to /akun, which shows «Komputer ini» with its change link", async (rec) => {
  for (const lebar of LEBAR) {
    const s = await masuk(browser, MURID, lebar);
    await s.page.goto(`${APP}/belajar`, { waitUntil: "networkidle" });
    await s.page.locator('.pin-sesi a[href="/akun"]').first().click();
    await s.page.waitForURL((u) => u.pathname === "/akun", { timeout: SLOW });
    const blok = s.page.locator("section[aria-labelledby='pin-akun-perangkat']");
    // its heading's own text (the section heading is drawn uppercase by CSS)
    harus(rec, (await blok.count()) === 1 && (await blok.locator("#pin-akun-perangkat").textContent())?.trim() === "Komputer ini", `${lebar}: /akun shows «Komputer ini»`);
    harus(rec, (await blok.locator('a[href="/perangkat?lanjut=%2Fakun"]').count()) === 1, `${lebar}: with its change link`);
    harus(rec, !(await melebar(s.page)), `${lebar}: nothing scrolls sideways`);
    await shot(s.page, rec, `k2-akun-${lebar}`);
    await s.context.close();
  }
});

await browser.close();
writeFileSync(join(OUT, "laporan.json"), JSON.stringify({ langkah }, null, 2));
console.log(gagal ? "RED" : "GREEN");
process.exit(gagal ? 1 : 0);

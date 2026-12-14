// F1 · a real-browser walk of «Ubah jadwal» (the one form F1 converts), for Z-UX's conditions (Bob, 14 Dec 19:06Z) and Sharon's later judgement.
// Keyboard only for the refusal; reads what the browser did: where focus went, what is announced (role=alert), what was marked invalid and
// described, that the typed values came back, that a repeated refusal is drawn afresh, and the layout at 1280, 390 and 320 in Indonesian and English.
// Local stack with the learning-cycle seed (a teacher with an active assignment), the built app at APP_URL.
//   APP_URL (default http://127.0.0.1:3999)  NEXT_PUBLIC_SUPABASE_URL  NEXT_PUBLIC_SUPABASE_ANON_KEY  SUPABASE_DB_URL  APP_DIR (the repository)
// Writes OUT_DIR/walk-jadwal.json and screenshots; exits 1 on any FAIL. Synthetic people only.
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const APP = process.env.APP_URL ?? "http://127.0.0.1:3999";
const SB = process.env.NEXT_PUBLIC_SUPABASE_URL, ANON = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY, DB = process.env.SUPABASE_DB_URL;
const OUT = process.env.OUT_DIR ?? "audit-out/walk-jadwal";
const req = createRequire(join(process.env.APP_DIR ?? process.cwd(), "package.json"));
const { createServerClient } = req("@supabase/ssr");
const { chromium } = createRequire("/opt/node-tools/package.json")("playwright");
const GURU = { email: "siklus-guru@synthetic.pintar.test", password: "Sintetis-SiklusGuru-11!" };
mkdirSync(OUT, { recursive: true });
const sql = (q) => execFileSync("psql", [DB, "-At", "-v", "ON_ERROR_STOP=1", "-c", q], { encoding: "utf8" }).trim();
const hasil = [];
let gagal = false;
const harus = (rec, ok, kata) => { rec.catatan.push(`${ok ? "ok" : "!!"} ${kata}`); if (!ok) { rec.verdict = "FAIL"; gagal = true; } };
async function langkah(id, judul, fn) {
  const rec = { id, judul, verdict: "PASS", catatan: [] };
  try { await fn(rec); } catch (e) { rec.verdict = "FAIL"; gagal = true; rec.catatan.push(`error: ${String(e.message ?? e).split("\n")[0].slice(0, 300)}`); }
  hasil.push(rec);
  console.log(`${rec.verdict.padEnd(5)} ${id} ${judul}\n      ${rec.catatan.join("\n      ")}`);
}
async function kue() {
  const jar = new Map();
  const c = createServerClient(SB, ANON, { cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (cs) => cs.forEach(({ name, value }) => jar.set(name, value)) } });
  const { data, error } = await c.auth.signInWithPassword(GURU);
  if (error || !data.session) throw new Error(`sign-in failed: ${error?.message}`);
  return [...jar].map(([name, value]) => ({ name, value, url: APP, httpOnly: false, secure: false, sameSite: "Lax" }));
}
const kelas = sql("select la.node_id from selftest.cycle_fixture() f join public.learning_assignments la on la.id = f.la");
const la = sql("select f.la from selftest.cycle_fixture() f");
const browser = await chromium.launch();

for (const bahasa of ["id", "en"]) {
  for (const lebar of [1280, 390, 320]) {
    await langkah(`${bahasa}-${lebar}`, `refusal by keyboard, ${bahasa}, ${lebar}px`, async (rec) => {
      const ctx = await browser.newContext({ viewport: { width: lebar, height: 900 }, locale: bahasa === "en" ? "en-GB" : "id-ID", timezoneId: "Asia/Jakarta" });
      await ctx.addCookies([...(await kue()), { name: "pintar-lang", value: bahasa, url: APP }]);
      const page = await ctx.newPage();
      await page.goto(`${APP}/mengajar/${kelas}?jadwal=${la}#jadwal`, { waitUntil: "networkidle" });
      if (new URL(page.url()).pathname === "/perangkat") {
        // a first sign-in asks which kind of device this is: a personal one
        await page.locator('input[type="radio"][name="mode"][value="PERSONAL"]').check();
        await page.locator('form button[type="submit"]').first().click();
        await page.waitForURL((u) => u.pathname !== "/perangkat", { timeout: 15000 }).catch(() => {});
        await page.goto(`${APP}/mengajar/${kelas}?jadwal=${la}#jadwal`, { waitUntil: "networkidle" });
      }
      const form = page.locator("form[data-jadwal]");
      if (!(await form.count())) { harus(rec, false, `the panel is not on the page (${page.url()})`); await ctx.close(); return; }
      harus(rec, (await form.getAttribute("novalidate")) !== null, "the form carries novalidate");
      harus(rec, (await page.locator("#jadwal-alasan").getAttribute("required")) !== null, "the reason keeps `required`");
      // keyboard only: type a too-short reason into the reason, Tab to the send button, Enter
      await page.locator("#jadwal-alasan").focus();
      await page.keyboard.type("zq7x");
      const mulai0 = await page.locator("#jadwal-mulai").inputValue();
      await page.keyboard.press("Tab");
      let tombol = false;
      for (let i = 0; i < 6 && !tombol; i++) { tombol = await page.evaluate(() => document.activeElement?.tagName === "BUTTON" && document.activeElement.type === "submit"); if (!tombol) await page.keyboard.press("Tab"); }
      harus(rec, tombol, "Tab reaches the send button");
      await page.keyboard.press("Enter");
      await page.waitForSelector("#jadwal-alasan-galat", { timeout: 15000 });
      const s1 = await page.evaluate(() => ({
        aktif: document.activeElement?.id, invalid: document.getElementById("jadwal-alasan")?.getAttribute("aria-invalid"),
        desc: document.getElementById("jadwal-alasan")?.getAttribute("aria-describedby"), alert: document.getElementById("jadwal-alasan-galat")?.getAttribute("role"),
        teks: document.getElementById("jadwal-alasan-galat")?.textContent?.trim(), nilai: document.getElementById("jadwal-alasan")?.value, mulai: document.getElementById("jadwal-mulai")?.value,
        garis: document.querySelectorAll('#jadwal [role="alert"]').length, lebar: document.documentElement.scrollWidth, klien: document.documentElement.clientWidth,
      }));
      harus(rec, s1.aktif === "jadwal-alasan", `focus is on the reason after the refusal (${s1.aktif})`);
      harus(rec, s1.invalid === "true" && /jadwal-alasan-galat/.test(s1.desc ?? ""), `the reason is marked invalid and described by its line (${s1.invalid}; ${s1.desc})`);
      harus(rec, s1.alert === "alert" && Boolean(s1.teks), `the line is announced: «${s1.teks}»`);
      harus(rec, s1.nilai === "zq7x" && s1.mulai === mulai0, `what was typed is back (reason «${s1.nilai}», opening ${s1.mulai})`);
      harus(rec, s1.garis === 1, `one announced line, not a summary beside it (${s1.garis})`);
      harus(rec, s1.lebar <= s1.klien, `no horizontal scroll (${s1.lebar} within ${s1.klien})`);
      const caja = await page.locator("#jadwal-alasan").evaluate((e) => { const k = getComputedStyle(e); return k.outlineStyle !== "none" || k.boxShadow !== "none"; });
      harus(rec, caja, "the focus ring is visible on the reason");
      await page.screenshot({ path: join(OUT, `${bahasa}-${lebar}-refusal.png`), fullPage: true });
      // the same refusal again, without changing anything: the line is a NEW element (so it is announced again) and focus returns to the field
      await page.evaluate(() => { window.__garis = document.getElementById("jadwal-alasan-galat"); });
      await page.locator("#jadwal-alasan").evaluate((e) => e.blur());
      await page.keyboard.press("Shift+Tab").catch(() => {});
      await page.locator('#jadwal button[type="submit"]').focus();
      await page.keyboard.press("Enter");
      await page.waitForFunction(() => document.getElementById("jadwal-alasan-galat") && document.getElementById("jadwal-alasan-galat") !== window.__garis, null, { timeout: 15000 });
      const s2 = await page.evaluate(() => ({ aktif: document.activeElement?.id, garis: document.querySelectorAll('#jadwal [role="alert"]').length }));
      harus(rec, s2.aktif === "jadwal-alasan" && s2.garis === 1, `an identical second refusal draws the line afresh and focus returns to the field (${s2.aktif}; ${s2.garis} line)`);
      // correcting the field clears the mark
      await page.locator("#jadwal-alasan").fill("Alasan yang cukup panjang untuk uji ini.");
      const s3 = await page.evaluate(() => document.getElementById("jadwal-alasan")?.getAttribute("aria-invalid"));
      harus(rec, s3 === null, `typing in the field clears aria-invalid (${s3})`);
      await ctx.close();
    });
  }
}
await browser.close();
writeFileSync(join(OUT, "walk-jadwal.json"), JSON.stringify(hasil, null, 1));
process.exit(gagal ? 1 : 0);

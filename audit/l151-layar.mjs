#!/usr/bin/env node
/**
 * AR-79 · AR-B L-151, THE SCREEN HALF, rendered (Daisy's ARB-KATA §L-151). As Sekolah Sintetis Alpha's admin:
 *
 *   L151-K1  «Periksa» on a list with a zero-width name and a bidi-override name: each is refused in its own
 *            «Baris {a}: nama berisi karakter yang tidak terlihat atau karakter kendali. …» sentence
 *   L151-K2  the preview of a list with «Citra 123 <b>»: the flag names it AS TEXT, with «Nama ini benar»;
 *            «1 nama yang ditandai belum diperiksa.» above a held «Ya, catat orang-orang ini»; «Nama ini benar»
 *            records it («Nama ini benar · Pilihan ini dicatat.») and frees the approval; «Catat» records the person
 *   L151-K3  Aktivasi lists the recorded «Citra 123 <b> …» as text: no <b> element anywhere on the page
 *
 * Each at 1280, 390 and 320 px; nothing scrolls sideways.
 *
 * Usage: APP_URL=… APP_DIR=… OUT_DIR=… SUPABASE_URL=… SUPABASE_ANON_KEY=… SUPABASE_DB_URL=… node l151-layar.mjs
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
const OUT = process.env.OUT_DIR ?? "audit-out/l151-layar";
const SLOW = 30000;
const require = createRequire(join(process.env.APP_DIR ?? process.cwd(), "package.json"));
const { createServerClient } = require("@supabase/ssr");
const ADMIN = { email: "alpha-admin@synthetic.pintar.test", password: "Sintetis-AlphaAdmin-27!" };
// the seed generates its ids, so Alpha is found by its name each run
let ALPHA = "";
// a digit in a name is flagged at intake since L-151, so the run tag is spelled in letters
const TAG = `${Date.now() % 100000}`.replace(/[0-9]/g, (d) => "abcdefghij"[Number(d)]);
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
function sqlSkrip(q) {
  const r = spawnSync("psql", ["-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", DB], { encoding: "utf8", input: q });
  if (r.status !== 0) throw new Error(`sql: ${(r.stderr || "").trim().split("\n").pop()}`);
  return r.stdout.trim().split("\n").filter(Boolean);
}
async function sesi() {
  const jar = new Map();
  const client = createServerClient(SB, ANON, {
    cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (cs) => cs.forEach(({ name, value }) => jar.set(name, value)) },
  });
  const { data, error } = await client.auth.signInWithPassword({ email: ADMIN.email, password: ADMIN.password });
  if (error || !data.session) throw new Error(`sign-in failed: ${error?.message ?? "no session"}`);
  const host = new URL(APP).hostname;
  return { client, kue: [...jar].map(([name, value]) => ({ name, value, domain: host, path: "/", httpOnly: false, secure: false, sameSite: "Lax" })) };
}
async function halaman(browser, kue, lebar) {
  const context = await browser.newContext({ viewport: { width: lebar, height: lebar < 640 ? 780 : 860 }, locale: "id-ID", timezoneId: "Asia/Jakarta" });
  await context.addCookies(kue);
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

ALPHA = sqlSkrip(`select id from public.institutions where name = 'Sekolah Sintetis Alpha';`)[0] ?? "";
if (!ALPHA) throw new Error("Sekolah Sintetis Alpha is not in this database");
const browser = await chromium.launch();
const { client, kue } = await sesi();
const ADA_NS = sqlSkrip(`select coalesce(namespace, '') from public.institutions where id = '${ALPHA}';`)[0] ?? "";
if (!ADA_NS) sqlSkrip(`begin; set local session_replication_role = replica; update public.institutions set namespace = 'L5J' where id = '${ALPHA}'; commit;`);
const teksUtama = async (page) => (await page.locator("main").innerText()).replace(/\s+/g, " ");
const CITRA = `Citra 123 <b> ${TAG}`;

await step("L151-K1", "«Periksa»: a zero-width and a bidi-override name are each refused in their own sentence", async (rec) => {
  const buka = await client.rpc("import_open", { p_institution: ALPHA, p_rows: [
    { display_name: `Rina\u200bSari ${TAG}` }, { display_name: `Budi\u202eSantoso ${TAG}` }, { display_name: `Ani ${TAG}` }] });
  if (!harus(rec, !buka.error && buka.data, `import_open: ${buka.error?.message ?? buka.data}`)) return;
  for (const lebar of LEBAR) {
    const { context, page } = await halaman(browser, kue, lebar);
    await page.goto(`${APP}/pendataan/${buka.data}`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Periksa daftar ini" }).click();
    await page.waitForSelector("[data-temuan-kalimat]", { timeout: SLOW }).catch(() => {});
    const t = await teksUtama(page);
    for (const a of [1, 2]) harus(rec, t.includes(`Baris ${a}: nama berisi karakter yang tidak terlihat atau karakter kendali. Ketik ulang namanya di berkas.`), `${lebar}: row ${a} refused in its own sentence`);
    harus(rec, t.includes("2 baris perlu diperbaiki."), `${lebar}: «2 baris perlu diperbaiki.»`);
    harus(rec, !(await melebar(page)), `${lebar}: nothing scrolls sideways`);
    await page.locator("[data-temuan-kalimat]").scrollIntoViewIfNeeded().catch(() => {});
    await shot(page, rec, `k1-tolak-${lebar}`);
    await context.close();
  }
});

let pekerjaan = null;
await step("L151-K2", "the preview: «Citra 123 <b>» flagged as text, «Nama ini benar», the count above a held approval; then «Catat»", async (rec) => {
  const buka = await client.rpc("import_open", { p_institution: ALPHA, p_rows: [{ display_name: CITRA }, { display_name: `Ani Lestari ${TAG}` }] });
  if (!harus(rec, !buka.error && buka.data, `import_open: ${buka.error?.message ?? buka.data}`)) return;
  pekerjaan = buka.data;
  const v = await client.rpc("import_validate", { p_job: pekerjaan });
  harus(rec, !v.error && v.data?.ok === true, `import_validate: ok (${v.error?.message ?? "flagged, not refused"})`);
  for (const lebar of LEBAR) {
    const { context, page } = await halaman(browser, kue, lebar);
    await page.goto(`${APP}/pendataan/${pekerjaan}`, { waitUntil: "networkidle" });
    const t = await teksUtama(page);
    harus(rec, t.includes(`Baris 1: nama «${CITRA}» berisi angka atau tanda yang jarang ada pada nama. Bila memang benar, pilih «Nama ini benar»; bila tidak, perbaiki di berkas.`), `${lebar}: the flag names «${CITRA}» as text`);
    harus(rec, await page.locator("main b").count() === 0, `${lebar}: no <b> element on the page (the name stays text)`);
    harus(rec, await page.getByRole("button", { name: "Nama ini benar" }).count() === 1, `${lebar}: one «Nama ini benar»`);
    const iSisa = t.indexOf("1 nama yang ditandai belum diperiksa."), iSetuju = t.indexOf("Ya, catat orang-orang ini");
    harus(rec, iSisa > 0 && iSisa < iSetuju, `${lebar}: «1 nama yang ditandai belum diperiksa.» above the approval`);
    harus(rec, await page.getByRole("button", { name: "Ya, catat orang-orang ini" }).isDisabled(), `${lebar}: the approval is held`);
    harus(rec, !(await melebar(page)), `${lebar}: nothing scrolls sideways`);
    await page.locator(".pin-data-nama-tanda").scrollIntoViewIfNeeded().catch(() => {});
    await shot(page, rec, `k2-tanda-${lebar}`);
    if (lebar === LEBAR[LEBAR.length - 1]) {
      await page.getByRole("button", { name: "Nama ini benar" }).click();
      await page.waitForSelector("[data-nama-benar]", { timeout: SLOW }).catch(() => {});
      const t2 = await teksUtama(page);
      harus(rec, t2.includes("Nama ini benar · Pilihan ini dicatat.") && !t2.includes("nama yang ditandai belum diperiksa"), "after «Nama ini benar»: «Nama ini benar · Pilihan ini dicatat.», none left");
      harus(rec, !(await page.getByRole("button", { name: "Ya, catat orang-orang ini" }).isDisabled()), "the approval is free");
      await shot(page, rec, `k2-benar-${lebar}`);
      await page.getByRole("button", { name: "Ya, catat orang-orang ini" }).click();
      await page.waitForFunction(() => /Selesai|tercatat/.test(document.body.innerText), null, { timeout: SLOW * 4 }).catch(() => {});
      // the recording runs in the browser's driver after «Catat»: read the database until it has the person (or 60 s)
      let db = "0";
      for (let i = 0; i < 60 && db !== "1"; i++) {
        db = sqlSkrip(`select count(*) from public.persons where display_name = '${CITRA.replace(/'/g, "''")}';`)[0];
        if (db !== "1") await page.waitForTimeout(1000);
      }
      harus(rec, db === "1", `the person is recorded with the name exactly as written (${db})`);
    }
    await context.close();
  }
});

await step("L151-K3", "Aktivasi lists the recorded «Citra 123 <b> …» as text", async (rec) => {
  for (const lebar of LEBAR) {
    const { context, page } = await halaman(browser, kue, lebar);
    await page.goto(`${APP}/aktivasi`, { waitUntil: "networkidle" });
    const baris = page.locator("li.pin-akt-orang", { hasText: CITRA });
    harus(rec, await baris.count() === 1, `${lebar}: «${CITRA}» listed as text`);
    harus(rec, await page.locator("main b").count() === 0, `${lebar}: no <b> element on the page`);
    harus(rec, !(await melebar(page)), `${lebar}: nothing scrolls sideways`);
    await baris.scrollIntoViewIfNeeded().catch(() => {});
    await shot(page, rec, `k3-aktivasi-${lebar}`);
    await context.close();
  }
});

await browser.close();
if (!ADA_NS) sqlSkrip(`begin; set local session_replication_role = replica; update public.institutions set namespace = null where id = '${ALPHA}'; commit;`);
writeFileSync(join(OUT, "laporan.json"), JSON.stringify({ tag: TAG, pekerjaan, langkah }, null, 2));
console.log(gagal ? "RED" : "GREEN");
process.exit(gagal ? 1 : 0);

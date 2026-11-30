#!/usr/bin/env node
/**
 * AR-79 · AR-B L-142, THE SCREEN HALF, rendered (Daisy's ARB-KATA §L-142). As Sekolah Sintetis Alpha's admin on Aktivasi:
 *
 *   L142-K1  a single class card: the row says «Kartu dibuat · PIN-nya ada di lembar kartu.» and shows no PIN; the card
 *            sheet opens with that one card, «PIN hanya ditampilkan sekali, di lembar ini. …», and the PIN appears once
 *            on the whole page
 *   L142-K2  Back and Reload: leaving the page and pressing Back, or reloading it, never shows the PIN again
 *   L142-K3  a whole class: the sheet carries each learner's PIN once; the counts are read again (router.refresh), so the
 *            class leaves the choice and the sheet says «Semua murid di kelas ini sudah punya kartu.»; the learners'
 *            rows leave the waiting list
 *
 * Each at 1280, 390 and 320 px; nothing scrolls sideways. The fixture rows it adds carry its tag and are left in the
 * local database (a reset clears them).
 *
 * Usage: APP_URL=… APP_DIR=… OUT_DIR=… SUPABASE_URL=… SUPABASE_ANON_KEY=… SUPABASE_DB_URL=… node l142-layar.mjs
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
const OUT = process.env.OUT_DIR ?? "audit-out/l142-layar";
const SLOW = 30000;
const require = createRequire(join(process.env.APP_DIR ?? process.cwd(), "package.json"));
const { createServerClient } = require("@supabase/ssr");
const ADMIN = { email: "alpha-admin@synthetic.pintar.test", password: "Sintetis-AlphaAdmin-27!" };
// a digit in a name is flagged at intake since L-151, so the run tag is spelled in letters
const TAG = `${Date.now() % 100000}`.replace(/[0-9]/g, (d) => "abcdefghij"[Number(d)]);
const LEBAR = [1280, 390, 320];
const KATA = {
  baris: "Kartu dibuat · PIN-nya ada di lembar kartu.",
  sekali: "PIN hanya ditampilkan sekali, di lembar ini. Cetak lembar ini atau catat PIN-nya sekarang.",
  semua: "Semua murid di kelas ini sudah punya kartu.",
};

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
  return [...jar].map(([name, value]) => ({ name, value, domain: host, path: "/", httpOnly: false, secure: false, sameSite: "Lax" }));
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
const kali = (teks, pin) => teks.split(pin).length - 1;
const teksHalaman = (page) => page.evaluate(() => document.body.innerText);

const ALPHA = sqlSkrip(`select id from public.institutions where name = 'Sekolah Sintetis Alpha';`)[0] ?? "";
if (!ALPHA) throw new Error("Sekolah Sintetis Alpha is not in this database");
// no seeded school reserves an ID namespace, so none can issue a number: Alpha gets one for this walk, cleared at the end
const ADA_NS = sqlSkrip(`select coalesce(namespace, '') from public.institutions where id = '${ALPHA}';`)[0] ?? "";
if (!ADA_NS) sqlSkrip(`begin; set local session_replication_role = replica; update public.institutions set namespace = 'L4K' where id = '${ALPHA}'; commit;`);

// three learners for single cards (one per width), and a class of two for the whole-class run, beside Alpha's 5A
const SATU = LEBAR.map((l, i) => `Murid Satu ${"abc"[i]} ${TAG}`);
const KELAS = `Kelas L ${TAG}`;
const ANGGOTA = [`Murid Kelas Ana ${TAG}`, `Murid Kelas Budi ${TAG}`];
sqlSkrip(`begin;
  select set_config('app.seed_intent', 'synthetic', true);
  do $$ declare v_k uuid; v_p uuid; v_e uuid; r record; n text; begin
    select n0.parent_id, n0.academic_period_id, e.programme_id into r
      from public.org_nodes n0 join public.memberships m on m.node_id = n0.id join public.enrollments e on e.id = m.enrollment_id
     where n0.institution_id = '${ALPHA}' and n0.kind = 'CLASS' and n0.name = '5A' limit 1;
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    values ('${ALPHA}', r.parent_id, 'CLASS', '${KELAS}', r.academic_period_id) returning id into v_k;
    foreach n in array array[${[...SATU, ...ANGGOTA].map((x) => `'${x}'`).join(", ")}] loop
      insert into public.persons (display_name) values (n) returning id into v_p;
      perform public.issue_institutional_id(v_p, '${ALPHA}');
      insert into public.enrollments (person_id, institution_id, academic_period_id, programme_id, status)
      values (v_p, '${ALPHA}', r.academic_period_id, r.programme_id, 'ACTIVE') returning id into v_e;
      if n like 'Murid Kelas %' then
        insert into public.memberships (enrollment_id, node_id, academic_period_id) values (v_e, v_k, r.academic_period_id);
      end if;
    end loop;
  end $$;
  commit;`);

const browser = await chromium.launch();
const kue = await sesi();

await step("L142-K1+K2", "a single card: the row names the sheet with no PIN, the sheet shows it once; Back and Reload never show it again", async (rec) => {
  for (const [i, lebar] of LEBAR.entries()) {
    const nama = SATU[i];
    const { context, page } = await halaman(browser, kue, lebar);
    await page.goto(`${APP}/aktivasi?cari_tunggu=${encodeURIComponent(nama)}`, { waitUntil: "networkidle" });
    const baris = page.locator("li.pin-akt-orang", { hasText: nama });
    await baris.getByRole("button", { name: "Buat kartu kelas" }).click();
    await page.locator(".pin-akt-lembar li.pin-akt-kartu").first().waitFor({ timeout: SLOW });
    const pin = (await page.locator(".pin-akt-lembar .pin-akt-kartu-isi dd").nth(1).innerText()).trim();
    harus(rec, /^\d{6}$/.test(pin), `${lebar}: the sheet carries a six-digit PIN`);
    const t = (await baris.innerText()).replace(/\s+/g, " ");
    harus(rec, t.includes(KATA.baris) && !t.includes(pin), `${lebar}: the row says «${KATA.baris}» and carries no PIN`);
    const lembar = (await page.locator(".pin-akt-lembar").innerText()).replace(/\s+/g, " ");
    harus(rec, lembar.includes(KATA.sekali) && lembar.includes(nama), `${lebar}: the sheet: «PIN hanya ditampilkan sekali, di lembar ini. …» and the learner's card`);
    harus(rec, (await page.locator("#pin-akt-lembar-judul").innerText()).trim() === "Kartu kelas", `${lebar}: a one-card sheet is headed «Kartu kelas», no dangling «·»`);
    harus(rec, kali(await teksHalaman(page), pin) === 1, `${lebar}: the PIN appears once on the whole page`);
    harus(rec, !(await melebar(page)), `${lebar}: nothing scrolls sideways`);
    await shot(page, rec, `k1-satu-kartu-${lebar}`);

    // L142-K2: away and Back, then Reload
    await page.goto(`${APP}/konfigurasi`, { waitUntil: "networkidle" });
    await page.goBack({ waitUntil: "networkidle" });
    harus(rec, kali(await teksHalaman(page), pin) === 0, `${lebar}: after leaving and pressing Back, the PIN is not on the page`);
    await shot(page, rec, `k2-kembali-${lebar}`);
    await page.reload({ waitUntil: "networkidle" });
    harus(rec, kali(await teksHalaman(page), pin) === 0, `${lebar}: after Reload, the PIN is not on the page`);
    harus(rec, (await page.locator("li.pin-akt-orang", { hasText: nama }).count()) === 0, `${lebar}: after Reload the learner has left the waiting list`);
    await shot(page, rec, `k2-muat-ulang-${lebar}`);
    await context.close();
  }
  const n = sqlSkrip(`select count(*) from public.accounts a join public.persons p on p.id = a.person_id where p.display_name like 'Murid Satu % ${TAG}';`)[0];
  harus(rec, n === "3", `the server made the three cards (${n})`);
});

await step("L142-K3", "a whole class: each PIN once on the sheet; the counts read again, «Semua murid di kelas ini sudah punya kartu.»", async (rec) => {
  const { context, page } = await halaman(browser, kue, LEBAR[0]);
  await page.goto(`${APP}/aktivasi?cari_tunggu=${encodeURIComponent(TAG)}`, { waitUntil: "networkidle" });
  const pilih = page.locator("section.pin-akt-kelas select");
  const nilai = await pilih.locator("option", { hasText: KELAS }).getAttribute("value");
  await pilih.selectOption(nilai);
  await page.getByRole("button", { name: "Buat kartu untuk kelas ini" }).click();
  await page.waitForFunction((k) => document.body.innerText.includes(k), KATA.semua, { timeout: SLOW * 2 }).catch(() => {});
  const pins = (await page.locator(".pin-akt-lembar .pin-akt-kartu-isi div:nth-child(2) dd").allInnerTexts()).map((x) => x.trim());
  harus(rec, pins.length === 2 && pins.every((p) => /^\d{6}$/.test(p)), `the sheet carries the class's two cards (${pins.length})`);
  const semua = await teksHalaman(page);
  harus(rec, pins.every((p) => kali(semua, p) === 1), "each PIN appears once on the whole page");
  const lembar = (await page.locator(".pin-akt-lembar").innerText()).replace(/\s+/g, " ");
  harus(rec, lembar.includes(KATA.sekali) && lembar.includes(KATA.semua) && lembar.includes(KELAS), `the sheet, headed «Kartu kelas · ${KELAS}»: the once-only line and «${KATA.semua}»`);
  harus(rec, (await pilih.locator("option", { hasText: KELAS }).count()) === 0, "the counts were read again: the emptied class has left the choice");
  let tersisa = 0;
  for (const n of ANGGOTA) tersisa += await page.locator("li.pin-akt-orang", { hasText: n }).count();
  harus(rec, tersisa === 0, `the class's learners have left the waiting list (${tersisa} row(s) left)`);
  for (const lebar of LEBAR) {
    await page.setViewportSize({ width: lebar, height: lebar < 640 ? 780 : 860 });
    harus(rec, !(await melebar(page)), `${lebar}: nothing scrolls sideways`);
    await shot(page, rec, `k3-kelas-${lebar}`);
  }
  await context.close();
  const n = sqlSkrip(`select count(*) from public.accounts a join public.persons p on p.id = a.person_id where p.display_name like 'Murid Kelas % ${TAG}';`)[0];
  harus(rec, n === "2", `the server made the class's two cards (${n})`);
});

await browser.close();
if (!ADA_NS) sqlSkrip(`begin; set local session_replication_role = replica; update public.institutions set namespace = null where id = '${ALPHA}'; commit;`);
writeFileSync(join(OUT, "laporan.json"), JSON.stringify({ tag: TAG, langkah }, null, 2));
console.log(gagal ? "RED" : "GREEN");
process.exit(gagal ? 1 : 0);

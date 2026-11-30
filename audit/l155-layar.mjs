#!/usr/bin/env node
/**
 * AR-79 · AR-B L-155, THE SCREEN HALF, rendered (Daisy's ARB-KATA §L-154/L-155). As Sekolah Sintetis Alpha's admin:
 *
 *   L155-K1  a staff intake (import_open with p_staf, as the tick posts it) is previewed: «Guru atau staf (tanpa kelas)
 *            · {n}» where the role summary was, each name «Guru atau staf» (never «Murid»), and the line above
 *            «Ya, catat orang-orang ini»; pressing it ends with «✓ {n} guru atau staf tercatat …»
 *   L155-K2  Aktivasi: the two just recorded read «… · guru atau staf · belum punya peran …» with «Aktifkan dengan email»
 *            and «Buka Peran & akses», and no «Buat kartu kelas»; a teacher whose role ended reads «… perannya berakhir
 *            {tanggal} …» with «Aktifkan dengan email» and «Perpanjang peran» (Daisy 75f58d31); a learner still has «Buat kartu kelas»
 *   L155-K3  Konfigurasi's readiness: «Guru dan staf yang belum punya peran · {n}» with «Berikan peran di Peran & akses»
 *
 * Each at 1280, 390 and 320 px; nothing scrolls sideways. The fixture rows it adds carry its tag and are left in the
 * local database (a reset clears them).
 *
 * Usage: APP_URL=… APP_DIR=… OUT_DIR=… SUPABASE_URL=… SUPABASE_ANON_KEY=… SUPABASE_DB_URL=… node l155-layar.mjs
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
const OUT = process.env.OUT_DIR ?? "audit-out/l155-layar";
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
const NAMA = [`Bu Ratna Staf ${TAG}`, `Pak Hadi Staf ${TAG}`];

// no seeded school reserves an ID namespace, so none can issue a number: Alpha gets one for this walk (as L155-D01's
// transaction does), and it is cleared again at the end
const ADA_NS = sqlSkrip(`select coalesce(namespace, '') from public.institutions where id = '${ALPHA}';`)[0] ?? "";
if (!ADA_NS) sqlSkrip(`begin; set local session_replication_role = replica; update public.institutions set namespace = 'L5J' where id = '${ALPHA}'; commit;`);
// a teacher whose role ended, waiting for an account (written as the seed would, its role expired yesterday)
sqlSkrip(`begin;
  select set_config('app.seed_intent', 'synthetic', true);
  insert into public.persons (display_name) values ('Pak Lalu Guru ${TAG}'), ('Siti Murid ${TAG}');
  select public.issue_institutional_id((select id from public.persons where display_name = 'Siti Murid ${TAG}'), '${ALPHA}');
  select public.issue_institutional_id((select id from public.persons where display_name = 'Pak Lalu Guru ${TAG}'), '${ALPHA}');
  set local session_replication_role = replica;
  insert into public.role_assignments (person_id, role, scope_node_id, institution_id, valid_from, valid_until)
    select p.id, 'EDUCATOR', (select o.id from public.org_nodes o where o.institution_id = '${ALPHA}' and o.kind = 'INSTITUTION'), '${ALPHA}',
           now() - interval '30 days', now() - interval '1 day'
      from public.persons p where p.display_name = 'Pak Lalu Guru ${TAG}';
  commit;`);

let pekerjaan = null;
await step("L155-K1", "a staff intake: the preview's staff line, each name «Guru atau staf», the line above the approval, and its end", async (rec) => {
  const buka = await client.rpc("import_open", { p_institution: ALPHA, p_rows: NAMA.map((n) => ({ display_name: n })), p_staf: true });
  if (!harus(rec, !buka.error && buka.data, `import_open with p_staf: ${buka.error?.message ?? buka.data}`)) return;
  pekerjaan = buka.data;
  const v = await client.rpc("import_validate", { p_job: pekerjaan });
  harus(rec, !v.error, `import_validate: ${v.error?.message ?? "ok"}`);
  for (const lebar of LEBAR) {
    const { context, page } = await halaman(browser, kue, lebar);
    await page.goto(`${APP}/pendataan/${pekerjaan}`, { waitUntil: "networkidle" });
    const teks = await page.locator("main").innerText();
    harus(rec, teks.includes("Guru atau staf (tanpa kelas) · 2"), `${lebar}: «Guru atau staf (tanpa kelas) · 2» in place of the role summary`);
    harus(rec, !/\bMurid\b/.test(await page.locator(".pin-data-nama").innerText().catch(() => "")), `${lebar}: no name reads «Murid»`);
    harus(rec, (await page.locator(".pin-data-nama-peran").allInnerTexts()).every((x) => x.startsWith("Guru atau staf")), `${lebar}: each name reads «Guru atau staf»`);
    harus(rec, teks.includes("Orang-orang ini dicatat tanpa kelas dan tanpa peran."), `${lebar}: the line above «Ya, catat orang-orang ini»`);
    harus(rec, !(await melebar(page)), `${lebar}: nothing scrolls sideways`);
    await shot(page, rec, `k1-pratinjau-${lebar}`);
    if (lebar === LEBAR[LEBAR.length - 1]) {
      await page.getByRole("button", { name: "Ya, catat orang-orang ini" }).click();
      await page.waitForFunction(() => /guru atau staf tercatat/.test(document.body.innerText), null, { timeout: SLOW * 4 }).catch(() => {});
      const usai = await page.locator("main").innerText();
      harus(rec, usai.includes("✓ 2 guru atau staf tercatat di sekolah ini. Langkah berikutnya: berikan perannya di Peran & akses."), `the end: «✓ 2 guru atau staf tercatat …»`);
      await shot(page, rec, `k1-selesai-${lebar}`);
    }
    await context.close();
  }
  const r = sqlSkrip(`select count(*) from public.person_kind_records k join public.persons p on p.id = k.person_id where p.display_name like '% Staf ${TAG}' and k.kind = 'STAFF';`);
  harus(rec, r[0] === "2", `the server recorded both as STAFF (${r[0]})`);
});

await step("L155-K2", "Aktivasi: the staff rows say why they wait and activate with email, never a class card; a lapsed role adds «Perpanjang peran»", async (rec) => {
  for (const lebar of LEBAR) {
    const { context, page } = await halaman(browser, kue, lebar);
    await page.goto(`${APP}/aktivasi?cari_tunggu=${encodeURIComponent(TAG)}`, { waitUntil: "networkidle" });
    for (const n of NAMA) {
      const baris = page.locator("li.pin-akt-orang", { hasText: n });
      const t = (await baris.innerText().catch(() => "")).replace(/\s+/g, " ");
      harus(rec, t.includes(`${n} · guru atau staf · belum punya peran. Akunnya dapat diaktifkan dengan email sekarang; perannya diberikan di Peran & akses.`), `${lebar}: ${n}: «… belum punya peran …»`);
      harus(rec, t.includes("Aktifkan dengan email") && t.includes("Buka Peran & akses") && !t.includes("Buat kartu kelas"), `${lebar}: ${n}: email and Roles & access, no class card`);
    }
    const lalu = (await page.locator("li.pin-akt-orang", { hasText: `Pak Lalu Guru ${TAG}` }).innerText().catch(() => "")).replace(/\s+/g, " ");
    harus(rec, /Pak Lalu Guru [a-j]+ · guru atau staf · perannya berakhir \d{1,2} [A-Z][a-z]{2} \d{4}\. Perpanjang perannya di Peran & akses\./.test(lalu), `${lebar}: the lapsed teacher: «… perannya berakhir {tanggal} …» (${lalu.slice(0, 140)})`);
    // Daisy's verdict (ux-1 75f58d31): a lapsed role with no account may activate by email like any staff entry, with
    // «Perpanjang peran» as the second action; never a card
    harus(rec, lalu.includes("Aktifkan dengan email") && lalu.includes("Perpanjang peran") && !lalu.includes("Buat kartu kelas")
      && await page.locator("li.pin-akt-orang", { hasText: `Pak Lalu Guru ${TAG}` }).locator('input[type="email"]').count() === 1,
      `${lebar}: the lapsed teacher: the email field, «Aktifkan dengan email», then «Perpanjang peran»; no card`);
    const murid = (await page.locator("li.pin-akt-orang", { hasText: `Siti Murid ${TAG}` }).innerText().catch(() => "")).replace(/\s+/g, " ");
    harus(rec, murid.includes("Buat kartu kelas") && !murid.includes("guru atau staf"), `${lebar}: a learner still has «Buat kartu kelas» and no staff line`);
    harus(rec, !(await melebar(page)), `${lebar}: nothing scrolls sideways`);
    await shot(page, rec, `k2-aktivasi-${lebar}`);
    await context.close();
  }
});

await step("L155-K3", "Konfigurasi readiness: «Guru dan staf yang belum punya peran · {n}» with «Berikan peran di Peran & akses»", async (rec) => {
  const n = sqlSkrip(`select count(*) from public.institutional_identities ii join public.persons p on p.id = ii.person_id
    where ii.institution_id = '${ALPHA}' and p.anonymized_at is null and not public.memegang_peran_staf(p.id) and not public.boleh_kartu_kelas(p.id);`)[0];
  for (const lebar of LEBAR) {
    const { context, page } = await halaman(browser, kue, lebar);
    await page.goto(`${APP}/konfigurasi`, { waitUntil: "networkidle" });
    // Daisy's verdict: a readiness row like the others, its «Belum» chip, the line and the row's link
    const baris = page.locator('#persiapan li[data-langkah="staf_tanpa_peran"]');
    const t = (await baris.innerText().catch(() => "")).replace(/\s+/g, " ").trim();
    harus(rec, (await baris.getAttribute("data-selesai").catch(() => "")) === "belum" && (await baris.locator(".pin-pill").innerText().catch(() => "")).trim() === "Belum",
      `${lebar}: a readiness row with its «Belum» chip`);
    harus(rec, t === `Belum Guru dan staf yang belum punya peran · ${n} Berikan peran di Peran & akses`, `${lebar}: «${t}» (n from the database: ${n})`);
    harus(rec, (await baris.locator("a").getAttribute("href").catch(() => "")).includes("roles"), `${lebar}: the action goes to Roles & access`);
    harus(rec, !(await melebar(page)), `${lebar}: nothing scrolls sideways`);
    await baris.scrollIntoViewIfNeeded().catch(() => {});
    await shot(page, rec, `k3-persiapan-${lebar}`);
    await context.close();
  }
});

await browser.close();
if (!ADA_NS) sqlSkrip(`begin; set local session_replication_role = replica; update public.institutions set namespace = null where id = '${ALPHA}'; commit;`);
writeFileSync(join(OUT, "laporan.json"), JSON.stringify({ tag: TAG, pekerjaan, langkah }, null, 2));
console.log(gagal ? "RED" : "GREEN");
process.exit(gagal ? 1 : 0);

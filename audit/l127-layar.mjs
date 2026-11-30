#!/usr/bin/env node
/**
 * AR-79 · AR-B L-127, THE SCREEN HALF, rendered (Daisy's ARB-KATA §L-127 and her two refusals, bf4eaa0b). As Sekolah
 * Sintetis Alpha's admin:
 *
 *   L127-K1  «Periksa» on a list that breaks each new rule: the same NIS on two rows and the same data on two rows are
 *            each ONE sentence naming both rows; a NIS the school already recorded and a birth date that is not a date
 *            each name their row; an empty name still reads under its «Baris N»
 *   L127-K2  the preview of a list with two same-name pairs: each says why with «Dua orang berbeda» and «Orang yang sama:
 *            hapus baris {b}», «2 pasangan nama sama belum dipilih.» above a held «Ya, catat orang-orang ini»; choosing
 *            «Dua orang berbeda» records it («Pilihan ini dicatat.», both rows «· dikonfirmasi berbeda»), and «Orang
 *            yang sama: hapus baris 4» removes that row and frees the approval
 *   L127-K3  the mapping: «NIS (opsional)» and «Tanggal lahir (opsional)» with what each is for, guessed from a file's
 *            «NIS» and «Tanggal lahir» headers
 *
 * Each at 1280, 390 and 320 px; nothing scrolls sideways. The fixture rows it adds carry its tag and are left in the
 * local database (a reset clears them).
 *
 * Usage: APP_URL=… APP_DIR=… OUT_DIR=… SUPABASE_URL=… SUPABASE_ANON_KEY=… SUPABASE_DB_URL=… node l127-layar.mjs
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
const OUT = process.env.OUT_DIR ?? "audit-out/l127-layar";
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

// no seeded school reserves an ID namespace: Alpha gets one for this walk, cleared again at the end
const ADA_NS = sqlSkrip(`select coalesce(namespace, '') from public.institutions where id = '${ALPHA}';`)[0] ?? "";
if (!ADA_NS) sqlSkrip(`begin; set local session_replication_role = replica; update public.institutions set namespace = 'L5J' where id = '${ALPHA}'; commit;`);
// a NIS Alpha has already recorded (person_nis), for «sudah tercatat di sekolah ini»
const NIS_ADA = `T${TAG}`;
sqlSkrip(`begin;
  select set_config('app.seed_intent', 'synthetic', true);
  insert into public.persons (display_name) values ('Wati Tercatat ${TAG}');
  select public.issue_institutional_id((select id from public.persons where display_name = 'Wati Tercatat ${TAG}'), '${ALPHA}');
  insert into public.person_nis (person_id, institution_id, nis)
    select id, '${ALPHA}', '${NIS_ADA}' from public.persons where display_name = 'Wati Tercatat ${TAG}';
  commit;`);

const teksUtama = async (page) => (await page.locator("main").innerText()).replace(/\s+/g, " ");

await step("L127-K1", "«Periksa»: the same NIS and the same data are one sentence naming both rows; a recorded NIS and a bad date name their row", async (rec) => {
  const baris = [
    { display_name: `Ani ${TAG}`, nis: `D${TAG}` },
    { display_name: `Bima ${TAG}`, nis: `D${TAG}` },
    { display_name: `Citra ${TAG}` },
    { display_name: `Citra ${TAG}` },
    { display_name: `Dewi ${TAG}`, nis: NIS_ADA },
    { display_name: `Eko ${TAG}`, lahir: "2019-02-30" },
    { display_name: "" },
  ];
  const buka = await client.rpc("import_open", { p_institution: ALPHA, p_rows: baris });
  if (!harus(rec, !buka.error && buka.data, `import_open: ${buka.error?.message ?? buka.data}`)) return;
  for (const lebar of LEBAR) {
    const { context, page } = await halaman(browser, kue, lebar);
    await page.goto(`${APP}/pendataan/${buka.data}`, { waitUntil: "networkidle" });
    await page.getByRole("button", { name: "Periksa daftar ini" }).click();
    await page.waitForSelector("[data-temuan-kalimat]", { timeout: SLOW }).catch(() => {});
    const t = await teksUtama(page);
    harus(rec, t.includes(`Baris 1 dan 2: NIS D${TAG} tertulis dua kali. Satu NIS untuk satu murid: hapus salah satu baris, atau perbaiki NIS-nya.`), `${lebar}: the same NIS, once, naming rows 1 and 2`);
    harus(rec, t.includes(`Baris 3 dan 4: Citra ${TAG} tertulis dua kali dengan data yang sama. Hapus salah satunya.`), `${lebar}: the same data, once, naming rows 3 and 4 and the name`);
    harus(rec, t.includes(`Baris 5: NIS ${NIS_ADA} sudah tercatat di sekolah ini.`), `${lebar}: row 5's NIS is already recorded at this school`);
    harus(rec, t.includes("Baris 6: tanggal lahir tidak terbaca sebagai tanggal. Tulis seperti 2019-03-14."), `${lebar}: row 6's birth date`);
    harus(rec, (t.match(/tertulis dua kali/g) ?? []).length === 2, `${lebar}: each pair sentence said once, not under each row`);
    // Daisy (d14c2886): the count is the rows the findings name, 1 to 7
    harus(rec, t.includes("7 baris perlu diperbaiki."), `${lebar}: «7 baris perlu diperbaiki.», the seven rows the findings name`);
    const perBaris = (await page.locator(".pin-data-masalah:not([data-temuan-kalimat]) > li").allInnerTexts()).map((x) => x.replace(/\s+/g, " "));
    harus(rec, perBaris.length === 1 && perBaris[0].startsWith("Baris 7") && perBaris[0].includes("Nama kosong atau terlalu panjang."), `${lebar}: only row 7 under its «Baris N» (${JSON.stringify(perBaris)})`);
    harus(rec, !(await melebar(page)), `${lebar}: nothing scrolls sideways`);
    await page.locator("[data-temuan-kalimat]").scrollIntoViewIfNeeded().catch(() => {});
    await shot(page, rec, `k1-periksa-${lebar}`);
    await context.close();
  }
});

let pekerjaan = null;
await step("L127-K2", "the preview's same-name pairs: why, two choices, the count above a held approval; choosing records it", async (rec) => {
  const baris = [
    { display_name: `Rina ${TAG}`, lahir: "2019-03-14" },
    { display_name: `Rina ${TAG}`, lahir: "2019-03-14", nis: `R${TAG}` },
    { display_name: `Sari ${TAG}`, lahir: "2018-01-01" },
    { display_name: `Sari ${TAG}` },
    { display_name: `Tono ${TAG}` },
  ];
  const buka = await client.rpc("import_open", { p_institution: ALPHA, p_rows: baris });
  if (!harus(rec, !buka.error && buka.data, `import_open: ${buka.error?.message ?? buka.data}`)) return;
  pekerjaan = buka.data;
  const v = await client.rpc("import_validate", { p_job: pekerjaan });
  harus(rec, !v.error && v.data?.ok === true && (v.data?.pasangan ?? []).length === 2, `import_validate: ok, two pairs (${v.error?.message ?? JSON.stringify(v.data?.pasangan)})`);
  for (const lebar of LEBAR) {
    const { context, page } = await halaman(browser, kue, lebar);
    await page.goto(`${APP}/pendataan/${pekerjaan}`, { waitUntil: "networkidle" });
    const t = await teksUtama(page);
    harus(rec, t.includes(`Baris 1 dan 2: nama dan tanggal lahirnya sama (Rina ${TAG}, 2019-03-14). Mungkin orang yang sama tertulis dua kali.`), `${lebar}: pair 1-2, the same name and birth date`);
    harus(rec, t.includes(`Baris 3 dan 4: namanya sama (Sari ${TAG}), dan tidak ada NIS atau tanggal lahir pada kedua baris yang membedakannya.`), `${lebar}: pair 3-4, nothing on both rows to tell them apart`);
    harus(rec, await page.getByRole("button", { name: "Dua orang berbeda" }).count() === 2
      && await page.getByRole("button", { name: "Orang yang sama: hapus baris 2" }).count() === 1
      && await page.getByRole("button", { name: "Orang yang sama: hapus baris 4" }).count() === 1, `${lebar}: each open pair has its two choices`);
    const iSisa = t.indexOf("2 pasangan nama sama belum dipilih."), iSetuju = t.indexOf("Ya, catat orang-orang ini");
    harus(rec, iSisa > 0 && iSisa < iSetuju, `${lebar}: «2 pasangan nama sama belum dipilih.» above the approval`);
    harus(rec, await page.getByRole("button", { name: "Ya, catat orang-orang ini" }).isDisabled(), `${lebar}: the approval is held`);
    harus(rec, !(await melebar(page)), `${lebar}: nothing scrolls sideways`);
    // Daisy (d14c2886) 3: every row carries its label; the list scrolls inside its own box (DAISY-20), so its end is
    // captured too
    const label = await page.locator(".pin-data-nama-peran").allInnerTexts();
    harus(rec, label.length === 5 && label.every((x) => x.trim().startsWith("Murid")), `${lebar}: every row carries its label (${JSON.stringify(label)})`);
    await page.locator(".pin-data-pasangan").scrollIntoViewIfNeeded().catch(() => {});
    await shot(page, rec, `k2-pasangan-${lebar}`);
    await page.locator(".pin-data-nama").evaluate((e) => { e.scrollTop = e.scrollHeight; }).catch(() => {});
    await page.locator(".pin-data-nama").scrollIntoViewIfNeeded().catch(() => {});
    await shot(page, rec, `k2-nama-akhir-${lebar}`);
    if (lebar === LEBAR[LEBAR.length - 1]) {
      await page.getByRole("button", { name: "Dua orang berbeda" }).first().click();
      await page.waitForSelector('[data-pasangan="BERBEDA"]', { timeout: SLOW }).catch(() => {});
      const t2 = await teksUtama(page);
      harus(rec, t2.includes("Dua orang berbeda · Pilihan ini dicatat.") && t2.includes("1 pasangan nama sama belum dipilih."), "after «Dua orang berbeda»: «Dua orang berbeda · Pilihan ini dicatat.», one pair left");
      const tanda = (await page.locator(".pin-data-nama-peran").allInnerTexts()).filter((x) => x.includes("· dikonfirmasi berbeda")).length;
      harus(rec, tanda === 2, `both rows of the pair read «· dikonfirmasi berbeda» (${tanda})`);
      await shot(page, rec, `k2-berbeda-${lebar}`);
      await page.getByRole("button", { name: "Orang yang sama: hapus baris 4" }).click();
      await page.waitForSelector('[data-pasangan="SAMA"]', { timeout: SLOW }).catch(() => {});
      const t3 = await teksUtama(page);
      harus(rec, !t3.includes("pasangan nama sama belum dipilih"), "after «Orang yang sama»: no pair left");
      harus(rec, t3.includes("Orang yang sama: hapus baris 4 · Pilihan ini dicatat."), "the decided pair names its choice: «Orang yang sama: hapus baris 4 · Pilihan ini dicatat.»");
      harus(rec, !(await page.getByRole("button", { name: "Ya, catat orang-orang ini" }).isDisabled()), "the approval is free");
      const n = (await page.locator(".pin-data-nama li").count());
      harus(rec, n === 4, `row 4 removed from this intake: ${n} names`);
      const db = sqlSkrip(`select count(*) from public.import_rows where job_id = '${pekerjaan}';`)[0];
      harus(rec, db === "4", `the database holds 4 rows (${db})`);
      await shot(page, rec, `k2-sama-${lebar}`);
    }
    await context.close();
  }
});

await step("L127-K3", "the mapping: «NIS (opsional)» and «Tanggal lahir (opsional)», each with what it is for, guessed from the file's headers", async (rec) => {
  const csv = `Nama,NIS,Tanggal lahir\nUmi ${TAG},U${TAG},2019-05-01\nVino ${TAG},V${TAG},2019-06-02\n`;
  for (const lebar of LEBAR) {
    const { context, page } = await halaman(browser, kue, lebar);
    await page.goto(`${APP}/pendataan`, { waitUntil: "networkidle" });
    await page.locator("#pin-tempel").fill(csv);
    await page.waitForSelector("#pin-medan-nis", { timeout: SLOW }).catch(() => {});
    harus(rec, (await page.locator('label[for="pin-medan-nis"]').innerText().catch(() => "")) === "NIS (opsional)", `${lebar}: «NIS (opsional)»`);
    harus(rec, (await page.locator('label[for="pin-medan-lahir"]').innerText().catch(() => "")) === "Tanggal lahir (opsional)", `${lebar}: «Tanggal lahir (opsional)»`);
    harus(rec, (await page.locator("#pin-medan-nis-arti").innerText().catch(() => "")).startsWith("Dipakai untuk membedakan murid yang namanya sama. Hanya terlihat"), `${lebar}: what the NIS is for, and who sees it`);
    harus(rec, (await page.locator("#pin-medan-lahir").getAttribute("aria-describedby").catch(() => "")) === "pin-medan-lahir-arti", `${lebar}: the birth date's help is tied to its field`);
    harus(rec, (await page.locator("#pin-medan-nis").inputValue()) === "k:1" && (await page.locator("#pin-medan-lahir").inputValue()) === "k:2", `${lebar}: «NIS» and «Tanggal lahir» guessed`);
    harus(rec, !(await melebar(page)), `${lebar}: nothing scrolls sideways`);
    await page.locator("#pin-medan-nis").scrollIntoViewIfNeeded().catch(() => {});
    await shot(page, rec, `k3-peta-${lebar}`);
    await context.close();
  }
});

await browser.close();
if (!ADA_NS) sqlSkrip(`begin; set local session_replication_role = replica; update public.institutions set namespace = null where id = '${ALPHA}'; commit;`);
writeFileSync(join(OUT, "laporan.json"), JSON.stringify({ tag: TAG, pekerjaan, langkah }, null, 2));
console.log(gagal ? "RED" : "GREEN");
process.exit(gagal ? 1 : 0);

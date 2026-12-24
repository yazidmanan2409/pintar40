// E7b, the acceptance walk (migration 20270201100000): a HEAD OF DEPARTMENT reports a wrong key from the department's Questions page, over MATERIAL RECEIVED from the library.
// SQL only PREPARES the fixture (a learner's finished sitting, a teacher of the class) and READS what the database holds, never acts. Needs the local stack with the
// synthetic seed AND the harness, the production app on APP_URL, and the same env as the E4a walk.
//
//   (E7's own walk is audit/e7-laporan.mjs; this one starts where its W1 finding ended)
import { chromium } from "playwright";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const APP = process.env.APP_URL ?? "http://127.0.0.1:3999";
const SB = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const DB = process.env.SUPABASE_DB_URL;
const OUT = process.env.OUT_DIR ?? "audit-out/e7b-hod";
const SLOW = 30000;
const require = createRequire(join(process.env.APP_DIR ?? process.cwd(), "package.json"));
const { createServerClient } = require("@supabase/ssr");

const GURU = { key: "guru", tujuan: "MENGAJAR", email: "alpha-guru@synthetic.pintar.test", password: "Sintetis-AlphaGuru-52!" };
const KADEP = { key: "kadep", tujuan: "MEMIMPIN", email: "alpha-hod@synthetic.pintar.test", password: "Sintetis-AlphaHod-48!" };
const KADEP_STUDIO = { ...KADEP, key: "kadep-studio", tujuan: "MENGELOLA" };
const ADMIN = { key: "admin", tujuan: "MENGELOLA", email: "alpha-admin@synthetic.pintar.test", password: "Sintetis-AlphaAdmin-27!" };
const PEMILIK = { key: "pemilik", tujuan: "MENGELOLA", teks: "Kurikulum Nasional", email: "sysadmin@synthetic.pintar.test", password: "Sintetis-Sys-91!" };
const CATATAN = "Catatan jalan E7b: murid kami memilih B semua";
const DEKAN = { key: "dekan", tujuan: "MEMIMPIN", email: "alpha-dean@synthetic.pintar.test", password: "Sintetis-AlphaDean-33!" };
mkdirSync(OUT, { recursive: true });
const sql = (q) => execFileSync("psql", [DB, "-At", "-v", "ON_ERROR_STOP=1", "-c", q], { encoding: "utf8" }).trim();
const norm = (x) => (x ?? "").replace(/\s+/g, " ").trim();
const hasil = [];
let gagal = false;
const periksa = (id, ok, kata) => { hasil.push({ id, ok, kata }); if (!ok) gagal = true; console.log(`${ok ? "PASS" : "FAIL"} ${id} ${kata}`); return ok; };

if (sql("select to_regprocedure('selftest.f05_race_fixture()') is not null") !== "t") {
  console.error("the selftest harness is not defined on this database: run `npx tsx selftest/run.ts` once first");
  process.exit(3);
}

// ── the fixture: the canonical package distributed to alpha; the seeded class 5A (where the learner is a member and the seeded teacher teaches) is given
// the canonical release by alpha's admin; the learner SITS its pre-test and hands it in
const [la, , , , murid] = sql(`select selftest.f05_race_fixture()`).split("|");
const [, kursus, rel1, defn] = sql(`select p.canon || '|' || p.course || '|' || p.rel || '|' || p.defn from selftest.canonical_package() p`).split("|");
// a new CLASS beside the cohort the fixture assigns to (the C1W harness's own way), taught by the seeded teacher
const kelasA = sql(`insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    select n.institution_id, n.id, 'CLASS', 'Kelas E7 walk', n.academic_period_id from public.org_nodes n
     where n.id = (select la.node_id from public.learning_assignments la where la.id = '${la}') returning id`).split("\n")[0];
sql(`do $$ declare v_sys uuid; v_guru uuid; begin
  select a.auth_user_id into v_sys from public.accounts a join public.role_assignments r on r.person_id = a.person_id where r.role = 'SYSTEM_ADMIN' and r.revoked_at is null limit 1;
  select a.person_id into v_guru from public.accounts a join auth.users u on u.id = a.auth_user_id where lower(u.email) = 'alpha-guru@synthetic.pintar.test';
  perform selftest.as_user_uid(v_sys);
  perform public.grant_role(v_guru, 'EDUCATOR', '${kelasA}', now() + interval '30 days');
  perform selftest.as_owner();
end $$`);
sql(`insert into public.memberships (enrollment_id, node_id, academic_period_id)
    select e.id, '${kelasA}', e.academic_period_id from public.enrollments e join public.accounts a on a.person_id = e.person_id
     where a.auth_user_id = '${murid}'::uuid and e.status = 'ACTIVE' limit 1`);
const aa = JSON.parse(sql(`select to_jsonb(fa)::text from selftest.f05_fresh_assignment('alpha-admin@synthetic.pintar.test',
  (select la.institution_id from public.learning_assignments la where la.id = '${la}'), '${kelasA}', '${rel1}', '${kursus}', '${defn}') fa`)).aa;
sql(`do $$ declare v_s uuid; r record; begin
  perform selftest.as_user_uid('${murid}'::uuid);
  v_s := public.start_learning_session('${aa}'::uuid);
  for r in select p.id from public.presented_items p where p.session_id = v_s order by p.position loop
    perform public.record_answer(r.id, 1, selftest.f09_answer(r.id, true));
  end loop;
  perform public.finish_my_session(v_s);
  perform selftest.as_owner();
end $$`);
sql(`do $$ declare v_sys uuid; v_hod uuid; v_ayah uuid; begin
  select a.auth_user_id into v_sys from public.accounts a join public.role_assignments r on r.person_id = a.person_id where r.role = 'SYSTEM_ADMIN' and r.revoked_at is null limit 1;
  select a.person_id into v_hod from public.accounts a join auth.users u on u.id = a.auth_user_id where lower(u.email) = 'alpha-hod@synthetic.pintar.test';
  select n.parent_id into v_ayah from public.org_nodes n where n.id = '${kelasA}';
  perform selftest.as_user_uid(v_sys);
  perform public.grant_role(v_hod, 'HEAD_OF_DEPARTMENT', v_ayah, now() + interval '30 days');
  perform selftest.as_owner();
end $$`);
const simpul = sql(`select n.parent_id from public.org_nodes n where n.id = '${kelasA}'`);
const simpulNama = sql(`select n.name from public.org_nodes n where n.id = '${simpul}'`);
const muridNama = sql(`select p.display_name from public.persons p join public.accounts a on a.person_id = p.id where a.auth_user_id = '${murid}'::uuid`);
sql(`do $$ declare v_sys uuid; v_dean uuid; begin
  select a.auth_user_id into v_sys from public.accounts a join public.role_assignments r on r.person_id = a.person_id where r.role = 'SYSTEM_ADMIN' and r.revoked_at is null limit 1;
  select a.person_id into v_dean from public.accounts a join auth.users u on u.id = a.auth_user_id where lower(u.email) = 'alpha-dean@synthetic.pintar.test';
  if v_dean is not null then perform selftest.as_user_uid(v_sys); perform public.grant_role(v_dean, 'DEAN', '${simpul}', now() + interval '30 days'); perform selftest.as_owner(); end if;
end $$`);
const sekolahNama = sql(`select i.name from public.institutions i join public.learning_assignments la on la.institution_id = i.id where la.id = '${la}'`);
const guruNama = sql(`select p.display_name from public.persons p join public.accounts a on a.person_id = p.id join auth.users u on u.id = a.auth_user_id where lower(u.email) = 'alpha-guru@synthetic.pintar.test'`);
const NODE = `${APP}/pimpinan/${simpul}`;
const SOAL = `${NODE}/soal`;

async function cookies(p) {
  const jar = new Map();
  const client = createServerClient(SB, ANON, {
    cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (cs) => cs.forEach(({ name, value }) => jar.set(name, value)) },
  });
  const { data, error } = await client.auth.signInWithPassword({ email: p.email, password: p.password });
  if (error || !data.session) throw new Error(`sign-in failed for ${p.key}: ${error?.message ?? "no session"}`);
  const host = new URL(APP).hostname;
  return [...jar].map(([name, value]) => ({ name, value, domain: host, path: "/", httpOnly: false, secure: false, sameSite: "Lax" }));
}
async function masuk(browser, p, lebar = 1280) {
  const context = await browser.newContext({ viewport: { width: lebar, height: 900 }, locale: "id-ID", timezoneId: "Asia/Jakarta" });
  await context.addCookies(await cookies(p));
  const page = await context.newPage();
  await page.goto(`${APP}/`, { waitUntil: "networkidle" });
  if (new URL(page.url()).pathname === "/perangkat") {
    await page.locator('input[type="radio"][name="mode"][value="PERSONAL"]').check();
    await page.getByRole("button", { name: "Simpan pilihan" }).click();
    await page.waitForURL((u) => u.pathname !== "/perangkat", { timeout: SLOW }).catch(() => {});
    await page.waitForLoadState("networkidle");
  }
  await page.goto(`${APP}/`, { waitUntil: "networkidle" });
  const pintu = page.locator('[data-pemilih="konteks"] button[data-konteks]');
  if (await pintu.count()) {
    const kunci = await pintu.evaluateAll((bs) => bs.map((b) => b.getAttribute("data-konteks")));
    const dariTeks = p.teks ? await pintu.evaluateAll((bs, t) => bs.find((b) => (b.textContent ?? "").includes(t))?.getAttribute("data-konteks") ?? null, p.teks) : null;
    const pilih = dariTeks ?? kunci.find((k) => k === p.tujuan) ?? kunci.find((k) => k.split(":")[0] === p.tujuan) ?? kunci[0];
    await page.locator(`[data-pemilih="konteks"] button[data-konteks="${pilih}"]`).click();
    await page.waitForURL((u) => u.pathname !== "/", { timeout: SLOW }).catch(() => {});
    await page.waitForLoadState("networkidle");
  }
  return { context, page };
}
const lebarAman = async (page) => (await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1));

const browser = await chromium.launch();
/** Enter the head of department's own pair, pressed BY ITS PURPOSE TEXT («Saya memimpin bagian sekolah»), never «the first pair»; the shell offers «Pimpinan» only after it */
async function masukPimpinan(p, lebar = 1280) {
  const { context, page } = await masuk(browser, p, lebar);
  await page.goto(`${APP}/`, { waitUntil: "networkidle" });
  const pintu = page.locator('[data-pemilih="konteks"] button[data-konteks]');
  const n = await pintu.count();
  const pasangan = [];
  for (let i = 0; i < n; i++) pasangan.push({ kunci: await pintu.nth(i).getAttribute("data-konteks"), teks: norm(await pintu.nth(i).innerText()) });
  const adaPimpinan = async () => (await page.getByRole("link", { name: /^(Pimpinan|Management)$/ }).count()) + (await page.locator('a[href="/pimpinan"]').count());
  const sebelum = await adaPimpinan();
  const pakai = pasangan.find((x) => x.teks.includes("Saya memimpin bagian sekolah")) ?? null;
  if (pakai) {
    await page.locator(`[data-pemilih="konteks"] button[data-konteks="${pakai.kunci}"]`).click();
    await page.waitForURL((u) => u.pathname !== "/", { timeout: SLOW }).catch(() => {});
    await page.waitForLoadState("networkidle");
  }
  await page.waitForSelector('a[href="/pimpinan"]', { timeout: 8000 }).catch(() => null);
  const ada = await adaPimpinan();
  return { context, page, pasangan, pakai, sebelum, ada };
}
try {
  // W1: the head of department finds the Management entry in the chooser's right pair, opens the node, sees the Questions section
  {
    const { page, pasangan, pakai, sebelum, ada } = await masukPimpinan(KADEP);
    const adaNav = ada > 0 && sebelum === 0;
    if (ada > 0) { await page.locator('a[href="/pimpinan"]').first().click().catch(() => null); await page.waitForURL((u) => u.pathname.startsWith("/pimpinan"), { timeout: SLOW }).catch(() => {}); }
    await page.waitForLoadState("networkidle");
    await page.goto(NODE, { waitUntil: "networkidle" });
    const bagian = page.locator("#pin-soal");
    const t1 = norm(await bagian.innerText().catch(() => ""));
    const navTeks = norm(await page.locator("nav, header, aside").first().innerText().catch(() => ""));
    if (false) console.log("DIAG nav:", navTeks.slice(0, 300), "| links:", (await page.locator("a").evaluateAll((as) => as.map((a) => a.getAttribute("href")).filter((h) => h && h.startsWith("/")).slice(0, 25))).join(" "));
    periksa("E7B-W1", adaNav && pakai !== null && (await bagian.count()) === 1 && t1.toLowerCase().includes("soal yang sudah dikerjakan") && t1.includes("Lihat soal"),
      `the head's pair «${pakai?.teks}» (of ${pasangan.map((x) => `«${x.teks}»`).join(", ")}) is where «Pimpinan» appears (before: ${sebelum} link(s), after: ${ada}); the node page shows the section: «${t1.slice(0, 160)}»`);
    await page.screenshot({ path: join(OUT, "01-kadep-simpul.png"), fullPage: true }).catch(() => null);
  }
  // W2: the Questions page, then one raise
  let kunciPair = null;
  {
    const { page, pakai } = await masukPimpinan(KADEP);
    kunciPair = pakai;
    await page.goto(NODE, { waitUntil: "networkidle" });
    await page.locator("#pin-soal a", { hasText: "Lihat soal" }).click();
    await page.waitForURL((u) => u.pathname.endsWith("/soal"), { timeout: SLOW });
    await page.waitForLoadState("networkidle");
    const h1 = norm(await page.locator("h1").first().innerText());
    const teks = norm(await page.locator("main").innerText());
    const kartu = page.locator("[data-lapor-kunci]");
    const jml = await kartu.count();
    const tombol = await page.locator("a", { hasText: "Laporkan kunci keliru" }).count();
    const formTerbuka = await page.locator("form[id^=lapor-]").count();
    periksa("E7B-W2a", h1 === simpulNama && jml >= 1 && tombol === jml && formTerbuka === 0 && !teks.includes(muridNama) && !/\b\d+ murid\b/i.test(teks) && !/tepat/i.test(teks) && teks.includes("Menampilkan soal 1 sampai"),
      `the page names the node (${h1}), lists ${jml} question(s) with ${tombol} report links and no open form; no learner name and no count of answers: «${teks.slice(0, 160)}»`);
    await page.screenshot({ path: join(OUT, "02-pertanyaan.png"), fullPage: true }).catch(() => null);
    // the link opens only this question's form
    const pertama = kartu.first();
    await pertama.locator("a", { hasText: "Laporkan kunci keliru" }).click();
    await page.waitForURL((u) => u.searchParams.has("buka"), { timeout: SLOW });
    await page.waitForLoadState("networkidle");
    const buka = await page.locator("form[id^=lapor-]").count();
    const kartu2 = page.locator("[data-lapor-kunci]").first();
    await kartu2.locator("input[name=sebab]").nth(1).check();
    await kartu2.locator("textarea[name=catatan]").fill(CATATAN);
    await kartu2.locator("button[type=submit]").click();
    await page.waitForURL((u) => u.searchParams.has("lapor"), { timeout: SLOW });
    await page.waitForLoadState("networkidle");
    const t2 = norm(await page.locator("[data-lapor-kunci]").first().innerText());
    periksa("E7B-W2b", buka === 1 && t2.includes("Laporan Anda sudah sampai") && t2.includes("Belum diputuskan"), `one form opened (${buka}); after the raise the same question reads «${t2.slice(0, 200)}»`);
    await page.screenshot({ path: join(OUT, "03-terkirim.png"), fullPage: true }).catch(() => null);
    await page.goto(NODE, { waitUntil: "networkidle" });
    const t3 = norm(await page.locator("#pin-soal").innerText());
    periksa("E7B-W2c", (await page.locator("[data-soal-ringkas]").count()) === 0 && t3.includes("Lihat soal"), `before any decision the node page draws no count line: «${t3.slice(0, 160)}»`);
  }
  // W3: who may not: a teacher, a dean and a signed-out visitor arrive at the same refusal page, with no question and no form
  {
    for (const [nama, p] of [["guru", { ...GURU }], ["dekan", DEKAN]]) {
      let ok = false; let kata = "";
      try {
        const { page } = await masuk(browser, p);
        await page.goto(SOAL, { waitUntil: "networkidle" });
        const teks = norm(await page.locator("main, body").first().innerText().catch(() => ""));
        ok = (await page.locator("[data-lapor-kunci]").count()) === 0 && !teks.includes(muridNama) && !teks.includes("Laporkan kunci keliru");
        kata = teks.slice(0, 120);
      } catch (e) { kata = String(e).slice(0, 100); }
      periksa(`E7B-W3-${nama}`, ok, `${nama} at the Questions page reads «${kata}»: no question, no form`);
    }
    const ctx = await browser.newContext(); const pg = await ctx.newPage();
    await pg.goto(SOAL, { waitUntil: "networkidle" });
    periksa("E7B-W3-anon", (await pg.locator("[data-lapor-kunci]").count()) === 0, `a signed-out visitor is not shown a question (at ${new URL(pg.url()).pathname})`);
  }
  // W4: the owner's decider dismisses (the E7 screen)
  {
    const { page } = await masuk(browser, PEMILIK);
    await page.goto(`${APP}/studio/tinjau`, { waitUntil: "networkidle" });
    const masukBaris = page.locator("[data-laporan-kunci] [data-laporan-masuk]");
    if ((await masukBaris.count()) === 0) { periksa("E7B-W4", false, "the owner's count row is not drawn"); throw new Error("no count"); }
    const form = masukBaris.locator("form[data-tutup]");
    await form.locator("input[name=sebab]").first().check();
    await form.locator("button[type=submit]").click();
    await page.waitForURL((u) => u.searchParams.has("tutup"), { timeout: SLOW });
    periksa("E7B-W4", true, "the owner's decider closed the report without changing the key");
  }
  // W5: the head returns and reads the outcome, on the node page and on the question
  {
    const { page } = await masukPimpinan(KADEP);
    await page.goto(NODE, { waitUntil: "networkidle" });
    const t5 = norm(await page.locator("#pin-soal").innerText());
    await page.goto(SOAL, { waitUntil: "networkidle" });
    const t5b = norm(await page.locator("[data-lapor-kunci]").first().innerText());
    periksa("E7B-W5", t5.includes("1 laporan sekolah ini atas soal di sini sudah ada keputusannya") && t5b.includes("Kunci tidak diubah"), `the node page says «${t5.slice(0, 120)}» and the question «${t5b.slice(0, 160)}»`);
    await page.screenshot({ path: join(OUT, "05-hasil.png"), fullPage: true }).catch(() => null);
  }
  // W6: English
  {
    const { context, page } = await masukPimpinan(KADEP);
    await context.addCookies([{ name: "pintar-lang", value: "en", domain: new URL(APP).hostname, path: "/" }]);
    await page.goto(SOAL, { waitUntil: "networkidle" });
    const t6 = norm(await page.locator("main").innerText());
    if (false) console.log("DIAG en:", ["Questions students have answered", "Showing questions 1 to", "Key not changed"].map((x) => `${x}=${t6.includes(x)}`).join(" "), "id-left:", t6.includes("Soal yang sudah dikerjakan"), "| state:", (t6.match(/(Not decided yet|Correction proposed|Key not changed)/g) ?? []).join(","));
    periksa("E7B-W6", t6.toLowerCase().includes("questions students have answered") && t6.includes("Showing questions 1 to") && t6.includes("Key not changed") && !t6.toLowerCase().includes("soal yang sudah dikerjakan"), `English: «${t6.slice(0, 140)}»`);
    await page.screenshot({ path: join(OUT, "06-en.png"), fullPage: true }).catch(() => null);
  }
  // W7: narrow screens
  for (const lebar of [390, 320]) {
    const { page } = await masukPimpinan(KADEP, lebar);
    await page.goto(SOAL, { waitUntil: "networkidle" });
    const a = await lebarAman(page);
    await page.goto(NODE, { waitUntil: "networkidle" });
    const b = await lebarAman(page);
    periksa(`E7B-W7-${lebar}`, a && b, `at ${lebar}px no horizontal scroll on the Questions page (${a}) and the node page (${b})`);
    await page.goto(SOAL, { waitUntil: "networkidle" });
    await page.screenshot({ path: join(OUT, `07-${lebar}.png`), fullPage: true }).catch(() => null);
  }
} finally {
  await browser.close();
}
console.log(`${hasil.filter((h) => h.ok).length}/${hasil.length} passed`);
process.exit(gagal ? 1 : 0);

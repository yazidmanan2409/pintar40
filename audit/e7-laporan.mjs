// E7, the acceptance walk (migration 20270131180000): the whole journey of a wrong-key report over MATERIAL RECEIVED from the library.
// SQL only PREPARES the fixture (a learner's finished sitting, a teacher of the class) and READS what the database holds, never acts. Needs the local stack with the
// synthetic seed AND the harness, the production app on APP_URL, and the same env as the E4a walk.
//
//   E7-W1  FINDING, not a pass: a head of department whose appointment covers the class reaches the class but NOT its per-question page (teacher_question_evidence is for the class's EDUCATOR only), so there is no screen on which they could raise
//   E7-W2  the class's teacher raises: the confirmation, then the state beside its line («sampai ke pemilik materi»)
//   E7-W3  the receiving school's admin reads the reporter and the note in its own section, with no «Buka soal», the penerima line and no dismiss control
//   E7-W4  a head of department sees NOTHING of the section on /studio/tinjau
//   E7-W5  the owner's decider reads a COUNT and the reason, no school, no reporter, no note, and closes the report without changing the key
//   E7-W6  the teacher reads the outcome beside its label; the receiving admin reads the closed report with its label
//   E7-W7  the same screens at 390 and 320 wide: no horizontal scroll
import { chromium } from "playwright";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync } from "node:fs";
import { join } from "node:path";

const APP = process.env.APP_URL ?? "http://127.0.0.1:3999";
const SB = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const DB = process.env.SUPABASE_DB_URL;
const OUT = process.env.OUT_DIR ?? "audit-out/e7-laporan";
const SLOW = 30000;
const require = createRequire(join(process.env.APP_DIR ?? process.cwd(), "package.json"));
const { createServerClient } = require("@supabase/ssr");

const GURU = { key: "guru", tujuan: "MENGAJAR", email: "alpha-guru@synthetic.pintar.test", password: "Sintetis-AlphaGuru-52!" };
const KADEP = { key: "kadep", tujuan: "MENGAJAR", email: "alpha-hod@synthetic.pintar.test", password: "Sintetis-AlphaHod-48!" };
const KADEP_STUDIO = { ...KADEP, key: "kadep-studio", tujuan: "MENGELOLA" };
const ADMIN = { key: "admin", tujuan: "MENGELOLA", email: "alpha-admin@synthetic.pintar.test", password: "Sintetis-AlphaAdmin-27!" };
const PEMILIK = { key: "pemilik", tujuan: "MENGELOLA", teks: "Kurikulum Nasional", email: "sysadmin@synthetic.pintar.test", password: "Sintetis-Sys-91!" };
const CATATAN = "Catatan jalan E7: murid kami memilih B semua";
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
const sekolahNama = sql(`select i.name from public.institutions i join public.learning_assignments la on la.institution_id = i.id where la.id = '${la}'`);
const guruNama = sql(`select p.display_name from public.persons p join public.accounts a on a.person_id = p.id join auth.users u on u.id = a.auth_user_id where lower(u.email) = 'alpha-guru@synthetic.pintar.test'`);
const SOAL = `${APP}/mengajar/${kelasA}/soal?penugasan=${aa}`;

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
try {
  // W1: a head of department whose appointment covers the class: the class opens, the per-question page refuses (question-level evidence is the teacher's)
  {
    const { page } = await masuk(browser, KADEP);
    await page.goto(`${APP}/mengajar/${kelasA}`, { waitUntil: "networkidle" });
    const kelasBuka = (await page.locator("main").innerText().catch(() => "")).includes("Kelas E7 walk");
    await page.goto(SOAL, { waitUntil: "networkidle" });
    const teks = norm(await page.locator("main").innerText().catch(() => ""));
    const refuse = teks.includes("Halaman ini belum tersedia untuk akun Anda") && (await page.locator("[data-lapor-kunci]").count()) === 0;
    periksa("E7-W1", kelasBuka && refuse, `FINDING: the head of department reaches the class (${kelasBuka}) but the per-question page refuses (${refuse}): question-level evidence is the class's EDUCATOR's (teacher_question_evidence), so the form has no screen for them`);
    await page.screenshot({ path: join(OUT, "01-kadep-form.png"), fullPage: true }).catch(() => null);
  }
  // W2: the class's teacher raises
  {
    const { page } = await masuk(browser, GURU);
    await page.goto(SOAL, { waitUntil: "networkidle" });
    const blok = page.locator("[data-lapor-kunci]").first();
    await page.screenshot({ path: join(OUT, "02a-guru-sebelum.png"), fullPage: true }).catch(() => null);
    if ((await blok.count()) === 0) { periksa("E7-W2", false, `the teacher's page has no report block: «${norm(await page.locator("main").innerText().catch(() => "")).slice(0, 200)}»`); throw new Error("no block"); }
    await blok.locator("input[name=sebab]").nth(1).check();
    await blok.locator("textarea[name=catatan]").fill(CATATAN);
    await blok.locator("button[type=submit]").click();
    await page.waitForURL((u) => u.searchParams.has("lapor"), { timeout: SLOW });
    await page.waitForLoadState("networkidle");
    const t2 = norm(await page.locator("[data-lapor-kunci]").first().innerText());
    periksa("E7-W2", t2.includes("Laporan Anda sudah sampai") && t2.includes("Belum diputuskan") && t2.includes("Laporan ini sudah sampai ke pemilik materi"),
      `the teacher raises and reads «${t2.slice(0, 160)}»`);
    await page.screenshot({ path: join(OUT, "02-guru-terkirim.png"), fullPage: true }).catch(() => null);
  }
  // W3: the receiving school's admin
  {
    const { page } = await masuk(browser, ADMIN);
    await page.goto(`${APP}/studio/tinjau`, { waitUntil: "networkidle" });
    const bagian = page.locator("[data-laporan-kunci]");
    const baris = bagian.locator('[data-laporan="penerima"]');
    const teks = norm(await bagian.innerText().catch(() => ""));
    periksa("E7-W3", (await bagian.count()) === 1 && (await baris.count()) === 1 && teks.includes(CATATAN) && teks.includes(guruNama) && !teks.includes("Buka soal")
      && teks.includes("hanya dapat diperbaiki oleh pemilik materi") && (await page.locator("form[data-tutup]").count()) === 0,
      `the receiving admin reads «${teks.slice(0, 200)}», no «Buka soal», no dismiss control`);
    await page.screenshot({ path: join(OUT, "03-admin-penerima.png"), fullPage: true }).catch(() => null);
  }
  // W4: the head of department sees nothing of the section
  {
    const { page } = await masuk(browser, KADEP_STUDIO);
    await page.goto(`${APP}/studio/tinjau`, { waitUntil: "networkidle" });
    const di = new URL(page.url()).pathname;
    periksa("E7-W4", (await page.locator("[data-laporan-kunci]").count()) === 0, `the head of department at ${di} sees no wrong-key section`);
    await page.screenshot({ path: join(OUT, "04-kadep-tinjau.png"), fullPage: true }).catch(() => null);
  }
  // W5: the owner's decider: a count, then the closure
  {
    const { page } = await masuk(browser, PEMILIK);
    await page.goto(`${APP}/studio/tinjau`, { waitUntil: "networkidle" });
    const bagian = page.locator("[data-laporan-kunci]");
    const masukBaris = bagian.locator("[data-laporan-masuk]");
    const teks = norm(await bagian.innerText().catch(() => ""));
    periksa("E7-W5a", (await masukBaris.count()) === 1 && teks.includes("1 laporan") && !teks.includes(CATATAN) && !teks.includes(guruNama) && !teks.includes(sekolahNama),
      `the owner (at ${new URL(page.url()).pathname}) reads «${teks.slice(0, 180)}»: a count, no note, no reporter, no school`);
    await page.screenshot({ path: join(OUT, "05-pemilik-hitungan.png"), fullPage: true }).catch(() => null);
    if ((await masukBaris.count()) === 0) throw new Error("the owner's count row is not drawn");
    const form = masukBaris.locator("form[data-tutup]");
    await form.locator("input[name=sebab]").first().check();
    await form.locator("button[type=submit]").click();
    await page.waitForURL((u) => u.searchParams.has("tutup"), { timeout: SLOW });
    await page.waitForLoadState("networkidle");
    const t5 = norm(await page.locator("[data-laporan-kunci]").innerText());
    periksa("E7-W5b", t5.includes("Laporan ditutup tanpa mengubah kunci") && (await page.locator("[data-laporan-masuk]").count()) === 0,
      `the owner closes the report and reads «${t5.slice(0, 120)}»; the count row is gone`);
  }
  // W6: the outcome, for the teacher and for the receiving admin
  {
    const { page } = await masuk(browser, GURU);
    await page.goto(SOAL, { waitUntil: "networkidle" });
    const t6 = norm(await page.locator("[data-lapor-kunci]").first().innerText());
    periksa("E7-W6a", t6.includes("Kunci tidak diubah") && t6.includes("Kunci soal ini sudah diperiksa dan tetap berlaku"), `the teacher reads the outcome beside its label («${t6.slice(0, 140)}»)`);
    const { page: pa } = await masuk(browser, ADMIN);
    await pa.goto(`${APP}/studio/tinjau`, { waitUntil: "networkidle" });
    const t6b = norm(await pa.locator("[data-laporan-kunci]").innerText());
    periksa("E7-W6b", t6b.includes("Kunci tidak diubah") && t6b.includes("Kunci tetap berlaku"), `the receiving admin reads the closed report with its label («${t6b.slice(0, 140)}»)`);
    await pa.screenshot({ path: join(OUT, "06-admin-ditutup.png"), fullPage: true }).catch(() => null);
  }
  // W7: narrow screens
  for (const lebar of [390, 320]) {
    const { page } = await masuk(browser, GURU, lebar);
    await page.goto(SOAL, { waitUntil: "networkidle" });
    const a = await lebarAman(page);
    const { page: pb } = await masuk(browser, ADMIN, lebar);
    await pb.goto(`${APP}/studio/tinjau`, { waitUntil: "networkidle" });
    const b = await lebarAman(pb);
    periksa(`E7-W7-${lebar}`, a && b, `at ${lebar}px no horizontal scroll on the teacher's page (${a}) and the admin's section (${b})`);
    await page.screenshot({ path: join(OUT, `07-guru-${lebar}.png`), fullPage: true }).catch(() => null);
    await pb.screenshot({ path: join(OUT, `07-admin-${lebar}.png`), fullPage: true }).catch(() => null);
  }
} finally {
  await browser.close();
}
console.log(`${hasil.filter((h) => h.ok).length}/${hasil.length} passed`);
process.exit(gagal ? 1 : 0);

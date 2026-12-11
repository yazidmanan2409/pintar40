// E4d, the acceptance walk (migration 20270131160000): a teacher in a RECEIVING school reaches the screens that read the owner's content tables directly.
// The school's class holds the canonical release distributed to it. SQL only PREPARES the fixture and READS what the database holds, never acts. Needs the local
// stack with the synthetic seed AND the harness, the production app on APP_URL, and the same env as the E4a walk.
//
//   E4D-W1  the Ulang page of the class's Uji Penguasaan draws the chapter and its lessons (the refusal page is gone for the receiver)
//   E4D-W2  Uji Cepat's chapter picker lists the distributed chapter
//   E4D-W3  the class page's «pindahkan» link goes to Pustaka (never the owner's package page) and carries no owner course
//   E4D-W4  the home's running assessments name the assessment (a blank title and no mode before)
import { chromium } from "playwright";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const APP = process.env.APP_URL ?? "http://127.0.0.1:3999";
const SB = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const DB = process.env.SUPABASE_DB_URL;
const OUT = process.env.OUT_DIR ?? "audit-out/e4d-penerima";
const SLOW = 30000;
const require = createRequire(join(process.env.APP_DIR ?? process.cwd(), "package.json"));
const { createServerClient } = require("@supabase/ssr");

const GURU = { key: "guru", tujuan: "MENGAJAR", email: "alpha-guru@synthetic.pintar.test", password: "Sintetis-AlphaGuru-52!" };
mkdirSync(OUT, { recursive: true });
const sql = (q, input) => execFileSync("psql", [DB, "-At", "-v", "ON_ERROR_STOP=1", ...(input ? [] : ["-c", q])], { encoding: "utf8", input }).trim();
const norm = (x) => (x ?? "").replace(/\s+/g, " ").trim();
const hasil = [];
let gagal = false;
const periksa = (id, ok, kata) => { hasil.push({ id, ok, kata }); if (!ok) gagal = true; console.log(`${ok ? "PASS" : "FAIL"} ${id} ${kata}`); return ok; };

if (sql("select to_regprocedure('selftest.f05_race_fixture()') is not null") !== "t") {
  console.error("the selftest harness is not defined on this database: run `npx tsx selftest/run.ts` once first");
  process.exit(3);
}



// ── the fixture: the canonical v1.0 and its published correction, both distributed to alpha; class H holds v1.0 (legacy data), a real CLASS the teacher teaches
const [la] = sql(`select selftest.f05_race_fixture()`).split("|");
const kanon = sql(`select p.canon || '|' || p.course || '|' || p.rel || '|' || p.defn from selftest.canonical_package() p`).split("|");
const [, kursus, rel1, defn] = kanon;
const kelasA = sql(`select la.node_id from public.learning_assignments la where la.id = '${la}'`);
const kelasH = sql(`insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    select n.institution_id, n.id, 'CLASS', 'Kelas E4D H', n.academic_period_id from public.org_nodes n where n.id = '${kelasA}' returning id`).split("\n")[0];
const hasilH = sql(`select to_jsonb(fa)::text from selftest.f05_fresh_assignment('alpha-admin@synthetic.pintar.test', (select la.institution_id from public.learning_assignments la where la.id = '${la}'), '${kelasH}', '${rel1}', '${kursus}', '${defn}') fa`).split("\n")[0];
const { aa: aaH } = JSON.parse(hasilH);
sql(`do $$ declare v_sys uuid; v_guru uuid; begin
  select a.auth_user_id into v_sys from public.accounts a join public.role_assignments r on r.person_id = a.person_id where r.role = 'SYSTEM_ADMIN' and r.revoked_at is null limit 1;
  select a.person_id into v_guru from public.accounts a join auth.users u on u.id = a.auth_user_id where lower(u.email) = 'alpha-guru@synthetic.pintar.test';
  perform selftest.as_user_uid(v_sys);
  perform public.grant_role(v_guru, 'EDUCATOR', '${kelasH}', now() + interval '30 days');
  perform selftest.as_owner();
end $$`);
const judulBab = sql(`select m.title from public.modules m where m.course_id = '${kursus}' order by m.ordinal limit 1`);
const judulAsesmen = sql(`select d.title from public.assessment_definitions d where d.id = '${defn}'`);
const judulPelajaran = sql(`select l.title from public.lessons l join public.modules m on m.id = l.module_id where m.course_id = '${kursus}' order by m.ordinal, l.ordinal limit 1`);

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
async function masuk(browser, p) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: "id-ID", timezoneId: "Asia/Jakarta" });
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
    const pilih = kunci.find((k) => k === p.tujuan) ?? kunci.find((k) => k.split(":")[0] === p.tujuan) ?? kunci[0];
    await page.locator(`[data-pemilih="konteks"] button[data-konteks="${pilih}"]`).click();
    await page.waitForURL((u) => u.pathname !== "/", { timeout: SLOW }).catch(() => {});
    await page.waitForLoadState("networkidle");
  }
  return { context, page };
}


const browser = await chromium.launch();
try {
  const { page } = await masuk(browser, GURU);
  // W1: the Ulang page of the class's Uji Penguasaan
  await page.goto(`${APP}/mengajar/${kelasH}/ulang?penugasan=${aaH}`, { waitUntil: "networkidle" });
  const formUlang = page.locator("form.pin-ulang");
  const kataUlang = norm(await page.locator("main").innerText());
  periksa("E4D-W1", (await formUlang.count()) === 1 && kataUlang.includes(judulPelajaran) && (await formUlang.locator('input[name="pelajaran"]').count()) > 0,
    `the Ulang page of a receiving school's class: the form ${await formUlang.count()}, the lesson «${judulPelajaran}» drawn ${kataUlang.includes(judulPelajaran)}, the page says «${kataUlang.slice(0, 80)}…»`);
  await page.screenshot({ path: join(OUT, "01-ulang.png"), fullPage: true }).catch(() => null);
  // W2: Uji Cepat's chapter picker
  await page.goto(`${APP}/mengajar/${kelasH}/uji-cepat`, { waitUntil: "networkidle" });
  const kataCepat = norm(await page.locator("main").innerText());
  periksa("E4D-W2", kataCepat.includes(judulBab), `Uji Cepat lists the distributed chapter «${judulBab}»: ${kataCepat.includes(judulBab)} («${kataCepat.slice(0, 100)}…»)`);
  await page.screenshot({ path: join(OUT, "02-uji-cepat.png"), fullPage: true }).catch(() => null);
  // W3: the class page's «pindahkan» link
  await page.goto(`${APP}/mengajar/${kelasH}`, { waitUntil: "networkidle" });
  const tautan = page.locator('a.pin-tautan:has-text("Pindahkan")');
  const hrefs = await tautan.evaluateAll((as) => as.map((a) => a.getAttribute("href")));
  periksa("E4D-W3", hrefs.length >= 1 && hrefs.every((h) => h === "/studio/kanonik#koreksi"), `the «pindahkan» link of a receiving school's class goes to ${JSON.stringify(hrefs)} (Pustaka, not the owner's package page)`);
  await page.screenshot({ path: join(OUT, "03-kelas.png"), fullPage: true }).catch(() => null);
  // W5: where the teacher lands when they follow that link (read, not asserted beyond: it is Pustaka's own section or Studio's own refusal)
  await page.goto(`${APP}/studio/kanonik`, { waitUntil: "networkidle" });
  const mendarat = new URL(page.url()).pathname;
  const adaKoreksi = (await page.locator("#koreksi").count()) > 0;
  const kataMendarat = norm(await page.locator("main").innerText().catch(() => ""));
  periksa("E4D-W5", true, `the teacher following the link lands on ${mendarat}, Pustaka's «Koreksi» section drawn ${adaKoreksi}: «${kataMendarat.slice(0, 120)}…»`);
  // W4: the running assessment is named (the assignment is opened by the fixture's own helper)
  await page.goto(`${APP}/mengajar`, { waitUntil: "networkidle" });
  const kataRumah = norm(await page.locator("main").innerText());
  periksa("E4D-W4", kataRumah.includes(judulAsesmen), `the home names the running assessment «${judulAsesmen}»: ${kataRumah.includes(judulAsesmen)}`);
  await page.screenshot({ path: join(OUT, "04-rumah.png"), fullPage: true }).catch(() => null);
} catch (e) {
  periksa("E4D-WALK", false, `the walk stopped: ${String(e.message ?? e).split("\n")[0].slice(0, 300)}`);
} finally {
  await browser.close();
}
writeFileSync(join(OUT, "e4d-penerima.json"), JSON.stringify({ hasil, waktu: new Date().toISOString() }, null, 1));
console.log(`e4d-penerima: ${hasil.filter((h) => !h.ok).length} FAIL of ${hasil.length}`);
process.exit(gagal ? 1 : 0);

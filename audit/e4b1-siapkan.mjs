// E4b1 and E4b4, the acceptance walk (migration 20270131150000): a teacher in a RECEIVING school opens «Siapkan materi». The class that already holds a
// release of the canonical line is NOT offered the corrected release as a second one: the row is not a link and says why, in Daisy's words, from the
// database's own rule (assign_readiness); a class that holds none is offered it and gives it. SQL only PREPARES the fixture and READS what the
// database holds, never acts. Needs the local stack with the synthetic seed AND the harness, the production app on APP_URL, and the same env as the E4a walk.
//
//   E4B1-W1  class A (a learner started the canonical v1.0): the corrected release is listed but is not a link, carries ASSIGN_LINE_HELD and Daisy's line
//   E4B1-W2  class C (holds nothing): the release is held back for its OWN reason (the canonical package carries no pre-test), never the line's
//   E4B1-W3  the address names the held release for class A: the review step disables the button and names the line (aria-describedby)
//   E4B1-D1  assign_readiness as the teacher says LINE_HELD for A and nothing for C; another school's admin and a learner get the same empty answer;
import { chromium } from "playwright";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const APP = process.env.APP_URL ?? "http://127.0.0.1:3999";
const SB = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const DB = process.env.SUPABASE_DB_URL;
const OUT = process.env.OUT_DIR ?? "audit-out/e4b1-siapkan";
const SLOW = 30000;
const require = createRequire(join(process.env.APP_DIR ?? process.cwd(), "package.json"));
const { createServerClient } = require("@supabase/ssr");

const GURU = { key: "guru", tujuan: "MENGAJAR", email: "alpha-guru@synthetic.pintar.test", password: "Sintetis-AlphaGuru-52!" };
const ALPHA = { key: "alpha", tujuan: "MENGELOLA", email: "alpha-admin@synthetic.pintar.test", password: "Sintetis-AlphaAdmin-27!" };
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


// ── the fixture: the canonical v1.0 and its published correction, both distributed to alpha; class A (a learner STARTS it); class C holds nothing
const [la, aa, rel2, adminUid, murid] = sql(`select selftest.f05_race_fixture()`).split("|");
const kanon = sql(`select p.canon || '|' || p.course || '|' || p.rel || '|' || p.defn from selftest.canonical_package() p`).split("|");
const [canon, kursus, rel1, defn] = kanon;
sql(`do $$ begin
  perform selftest.as_user_uid('${murid}'::uuid);
  perform public.start_learning_session('${aa}'::uuid);
  perform selftest.as_owner();
end $$`);
const kelasA = sql(`select la.node_id from public.learning_assignments la where la.id = '${la}'`);
// the fixture's node is a COHORT (Mengajar opens classes): class H is a class under it that HOLDS the canonical v1.0, as legacy data and the old screen could leave it
const kelasH = sql(`insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    select n.institution_id, n.id, 'CLASS', 'Kelas E4B1 H', n.academic_period_id from public.org_nodes n where n.id = '${kelasA}' returning id`).split("\n")[0];
sql(`do $$ declare v_alpha uuid; begin
    select la.institution_id into v_alpha from public.learning_assignments la where la.id = '${la}';
    perform (select fa.la from selftest.f05_fresh_assignment('alpha-admin@synthetic.pintar.test', v_alpha, '${kelasH}', '${rel1}', '${kursus}', '${defn}') fa);
  end $$`);
const kelasC = sql(`insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
    select n.institution_id, n.id, 'CLASS', 'Kelas E4B1 C', n.academic_period_id from public.org_nodes n where n.id = '${kelasA}' returning id`).split("\n")[0];
sql(`do $$ declare v_sys uuid; v_guru uuid; begin
  select a.auth_user_id into v_sys from public.accounts a join public.role_assignments r on r.person_id = a.person_id where r.role = 'SYSTEM_ADMIN' and r.revoked_at is null limit 1;
  select a.person_id into v_guru from public.accounts a join auth.users u on u.id = a.auth_user_id where lower(u.email) = 'alpha-guru@synthetic.pintar.test';
  perform selftest.as_user_uid(v_sys);
  perform public.grant_role(v_guru, 'EDUCATOR', '${kelasH}', now() + interval '30 days');
  perform public.grant_role(v_guru, 'EDUCATOR', '${kelasC}', now() + interval '30 days');
  perform selftest.as_owner();
end $$`);
const guruUid = sql(`select a.auth_user_id from public.accounts a join auth.users u on u.id = a.auth_user_id where lower(u.email) = 'alpha-guru@synthetic.pintar.test'`);
const sebagai = (uid, tail) => `begin; set local role authenticated; select set_config('request.jwt.claims', json_build_object('sub','${uid}','role','authenticated','session_id', md5('e4b1-walk-${uid}')::uuid)::text, true);\n${tail}\nrollback;`;
const baca = (uid, kelas, rel) => sql("", sebagai(uid, `select public.assign_readiness('${kelas}', '${rel}')::text;`)).split("\n").filter((x) => x.startsWith("["))[0];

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
  await page.goto(`${APP}/mengajar/${kelasH}/siapkan`, { waitUntil: "networkidle" });
  const barisTahan = page.locator('.pin-row[data-tertahan="ASSIGN_LINE_HELD"]');
  const adaTahan = await barisTahan.count();
  const teks = adaTahan ? norm(await barisTahan.first().innerText()) : norm(await page.locator("main").innerText());
  const tautan = await page.locator(`a[href*="terbitan=${rel2}"]`).count();
  periksa("E4B1-W1", adaTahan === 1 && tautan === 0 && teks.includes("sudah memakai terbitan lain"),
    `class H (holds v1.0): the corrected release is listed, not a link (${tautan} links), carrying ASSIGN_LINE_HELD and Daisy's line (rows ${adaTahan}: «${teks.slice(0, 90)}…»)`);
  await page.screenshot({ path: join(OUT, "01-kelas-a-tertahan.png"), fullPage: true }).catch(() => null);

  await page.goto(`${APP}/mengajar/${kelasC}/siapkan`, { waitUntil: "networkidle" });
  const barisC = page.locator('.pin-row[data-tertahan]');
  const kodeC = (await barisC.count()) ? await barisC.first().getAttribute("data-tertahan") : null;
  const teksC = (await barisC.count()) ? norm(await barisC.first().innerText()) : "";
  // the canonical package carries no pre-test, so the class that holds nothing is told THAT, not that it holds the line
  periksa("E4B1-W2", kodeC === "ASSIGN_PRE_TEST_MISSING" && !teksC.includes("sudah memakai terbitan lain"),
    `class C (holds nothing): the release is held back for its own reason, not the line's (${kodeC}: «${teksC.slice(0, 80)}…»)`);
  await page.screenshot({ path: join(OUT, "02-kelas-c.png"), fullPage: true }).catch(() => null);

  await page.goto(`${APP}/mengajar/${kelasH}/siapkan?terbitan=${rel2}`, { waitUntil: "networkidle" });
  const tombol = page.locator('main button[type=submit]').last();
  const rujuk = (await tombol.count()) ? await tombol.getAttribute("aria-describedby") : null;
  const baris = rujuk ? norm(await page.locator(`#${rujuk}`).innerText().catch(() => "")) : "";
  periksa("E4B1-W3", (await tombol.count()) > 0 && (await tombol.isDisabled()) && rujuk === "siap-alasan-pilih" && baris.includes("sudah memakai terbitan lain"),
    `the address names the held release for class A: the button is disabled and names the line («${baris.slice(0, 70)}…»)`);
  await page.screenshot({ path: join(OUT, "03-kelas-a-alamat.png"), fullPage: true }).catch(() => null);

  const dGuruA = baca(guruUid, kelasH, rel2), dGuruC = baca(guruUid, kelasC, rel2);
  const lainAdmin = sql(`select a.auth_user_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'beta-admin@synthetic.pintar.test'`);
  const dLain = baca(lainAdmin, kelasH, rel2), dMurid = baca(murid, kelasH, rel2);
  periksa("E4B1-D1", JSON.parse(dGuruA || "[]").join() === "ASSIGN_LINE_HELD,ASSIGN_PRE_TEST_MISSING" && JSON.parse(dGuruC || "[]").join() === "ASSIGN_PRE_TEST_MISSING" && dLain === "[]" && dMurid === "[]",
    `assign_readiness as the teacher: class A ${dGuruA}, class C ${dGuruC}; another school's admin ${dLain} and a learner ${dMurid} get the same empty answer`);
} catch (e) {
  periksa("E4B1-WALK", false, `the walk stopped: ${String(e.message ?? e).split("\n")[0].slice(0, 300)}`);
} finally {
  await browser.close();
}
writeFileSync(join(OUT, "e4b1-siapkan.json"), JSON.stringify({ hasil, waktu: new Date().toISOString() }, null, 1));
console.log(`e4b1-siapkan: ${hasil.filter((h) => !h.ok).length} FAIL of ${hasil.length}`);
process.exit(gagal ? 1 : 0);

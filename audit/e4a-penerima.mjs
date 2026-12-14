// E4a REBUILD, the acceptance walk (Bob 23:42Z; Sharon's E4A-RECEIVER-READ-DESIGN-RULING): ONE real receiving-school journey in a browser,
// with the database assertions in the same run. SQL only PREPARES the fixture and READS what the database holds, never acts.
//
//   E4A-W1  the receiving school's admin (alpha-admin), in the school's own context, opens the place the school can already reach,
//           Pustaka (/studio/kanonik), and finds «Koreksi» for ITS OWN classes
//   E4A-W2  its class with a started learner shows the form DISABLED with the RELEASE_MOVE_STARTED words beside it, the select and the
//           button naming that line (aria-describedby)
//   E4A-W3  nothing of the owner school (its name, the library's course title) is drawn inside that section
//   E4A-W4  its class nobody started offers the corrected release and the admin presses «Pindahkan»: the assignment is on R2 afterwards
//   E4A-D1  release_move_options, called as that admin, returns ONLY release_id, version_label, published_at and codes
//   E4A-D2  that admin reads ZERO rows of the owner's courses, items and releases (the owner's line is not opened)
//   E4A-W5  a STALE press whose target was withdrawn meanwhile is answered in the section with Daisy's line, the class keeping its release, though no form is left
//   E4A-W6  the SAME cause on the owner's package page: a school's own package, the stale press answered in the section with no form left
//   E4A-W8  OWN-2: a crafted row id draws no line on the owner's page while its section IS drawn
//   E4A-W7  a forged row id in the address draws nothing, the heading included, on both pages
//   E4A-D3  the same read for an admin of ANOTHER school, a learner and a missing assignment is the same empty answer
//
// Local stack with the synthetic seed AND the harness (the selftest schema is defined by `npx tsx selftest/run.ts`), the production app on
// APP_URL (default http://127.0.0.1:3999), and NEXT_PUBLIC_SUPABASE_URL, NEXT_PUBLIC_SUPABASE_ANON_KEY, SUPABASE_DB_URL.
// It COMMITS its fixture: run it on a stack you will reset (`supabase db reset --local`). Exits 1 on any FAIL.
import { chromium } from "playwright";
import { createRequire } from "node:module";
import { execFileSync } from "node:child_process";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const APP = process.env.APP_URL ?? "http://127.0.0.1:3999";
const SB = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const DB = process.env.SUPABASE_DB_URL;
const OUT = process.env.OUT_DIR ?? "audit-out/e4a-penerima";
const SLOW = 30000;
const require = createRequire(join(process.env.APP_DIR ?? process.cwd(), "package.json"));
const { createServerClient } = require("@supabase/ssr");

const SIKLUS = { key: "siklus", tujuan: "MENGELOLA", email: "siklus-admin@synthetic.pintar.test", password: "Sintetis-SiklusAdmin-33!" };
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

// ── the fixture: the canonical v1.0 and its published correction, both distributed to alpha; class A (a learner STARTS it) and class B (nobody)
const [la, aa, rel2, adminUid, murid] = sql(`select selftest.f05_race_fixture()`).split("|");
const kanon = sql(`select p.canon || '|' || p.course || '|' || p.rel || '|' || p.defn from selftest.canonical_package() p`).split("|");
const [canon, kursus, rel1, defn] = kanon;
sql(`do $$ begin
  perform selftest.as_user_uid('${murid}'::uuid);
  perform public.start_learning_session('${aa}'::uuid);
  perform selftest.as_owner();
end $$`);
const kelasA = sql(`select la.node_id from public.learning_assignments la where la.id = '${la}'`);
const laB = sql(`do $$ declare v_node uuid; v_alpha uuid; begin
    select la.institution_id into v_alpha from public.learning_assignments la where la.id = '${la}';
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
      select n.institution_id, n.id, 'CLASS', 'Kelas E4A B', n.academic_period_id from public.org_nodes n where n.id = '${kelasA}' returning id into v_node;
    perform (select fa.la from selftest.f05_fresh_assignment('alpha-admin@synthetic.pintar.test', v_alpha, v_node, '${rel1}', '${kursus}', '${defn}') fa);
  end $$; select la.id from public.learning_assignments la join public.org_nodes n on n.id = la.node_id where n.name = 'Kelas E4A B' and la.status = 'ACTIVE' order by la.created_at desc limit 1`).split("\n").pop();
const pemilikNama = sql(`select i.name from public.institutions i where i.id = '${canon}'`);
const kursusJudul = sql(`select c.title from public.courses c where c.id = '${kursus}'`);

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
  const { page } = await masuk(browser, ALPHA);
  await page.goto(`${APP}/studio/kanonik`, { waitUntil: "networkidle" });
  const bagian = page.locator("#koreksi");
  periksa("E4A-W1", (await bagian.count()) === 1 && new URL(page.url()).pathname === "/studio/kanonik", `Pustaka shows «Koreksi» to the receiving school's admin (url ${new URL(page.url()).pathname})`);
  await page.screenshot({ path: join(OUT, "01-pustaka-koreksi.png"), fullPage: true }).catch(() => null);

  const formA = page.locator(`form[data-koreksi-penerima="${la}"]`);
  const selA = formA.locator("select[name=release]"), tombolA = formA.locator("button[type=submit]");
  const barisA = await bagian.locator(`#koreksi-${la}`).count();
  const mulai = (await bagian.innerText()).includes("sudah ada murid yang mulai mengerjakannya");
  const lineId = await selA.getAttribute("aria-describedby");
  const teksBaris = lineId ? (await page.locator(`#${lineId}`).innerText().catch(() => "")) : "";
  periksa("E4A-W2", barisA === 1 && (await selA.isDisabled()) && (await tombolA.isDisabled()) && mulai
    && (await tombolA.getAttribute("aria-describedby")) === lineId && teksBaris.includes("tidak bisa dipindahkan"),
    `the started class: form disabled, the RELEASE_MOVE_STARTED words beside it («${teksBaris.slice(0, 60)}…»), the select and button naming that line`);
  const teksBagian = await bagian.innerText();
  periksa("E4A-W3", !teksBagian.includes(pemilikNama) && !teksBagian.includes(kursusJudul), `nothing of the owner school («${pemilikNama}») or the library's course title inside «Koreksi»`);

  const formB = page.locator(`form[data-koreksi-penerima="${laB}"]`);
  const siapB = (await formB.count()) === 1 && !(await formB.locator("button[type=submit]").isDisabled()) && !(await formB.locator("select[name=release]").isDisabled());
  await formB.locator("select[name=release]").selectOption(rel2);
  await formB.locator("input[name=alasan]").fill("Perpindahan uji perjalanan E4a");
  await formB.locator("button[type=submit]").click();
  await page.waitForURL((u) => u.searchParams.has("hasil"), { timeout: SLOW }).catch(() => {});
  await page.waitForLoadState("networkidle");
  const pindah = sql(`select la.plp_release_id = '${rel2}' from public.learning_assignments la where la.id = '${laB}'`);
  const balikan = new URL(page.url());
  const kataBalik = norm(await page.locator(`#koreksi-${laB}`).locator("xpath=..").innerText().catch(() => ""));
  periksa("E4A-W4", siapB && pindah === "t", `the class nobody started offered the corrected release and the press moved it (enabled ${siapB}, on R2 ${pindah}, back at ${balikan.pathname}${balikan.search}; the row says «${kataBalik.slice(0, 220)}»)`);
  await page.screenshot({ path: join(OUT, "02-sesudah-pindah.png"), fullPage: true }).catch(() => null);

  // the database, as that admin and as the others, in one rolled-back script
  const sebagai = (uid, tail) => `begin; set local role authenticated; select set_config('request.jwt.claims', json_build_object('sub','${uid}','role','authenticated','session_id', md5('e4a-walk-${uid}')::uuid)::text, true);\n${tail}\nrollback;`;
  const opsi = (id) => `select coalesce(jsonb_agg(to_jsonb(o)), '[]'::jsonb)::text from public.release_move_options('${id}') o;`;
  const d1 = sql("", sebagai(adminUid, opsi(la))).split("\n").filter((x) => x.startsWith("["))[0] ?? "";
  const baris = JSON.parse(d1 || "[]");
  const kunci = baris.length ? Object.keys(baris[0]).sort().join(",") : "";
  periksa("E4A-D1", baris.length === 1 && kunci === "codes,published_at,release_id,version_label" && baris[0].release_id === rel2 && JSON.stringify(baris[0].codes) === '["RELEASE_MOVE_STARTED"]',
    `release_move_options as the receiving admin: ${baris.length} row, fields ${kunci}`);
  const d2 = sql("", sebagai(adminUid, `select (select count(*) from public.courses c where c.institution_id = '${canon}') || '|' || (select count(*) from public.plp_releases r where r.id in ('${rel1}', '${rel2}')) || '|' || (select count(*) from public.items i where i.institution_id = '${canon}');`)).split("\n").filter((x) => /^\d+\|\d+\|\d+$/.test(x))[0];
  periksa("E4A-D2", d2 === "0|0|0", `the receiving admin reads zero rows of the owner's courses, releases and items (${d2})`);
  const lainAdmin = sql(`select a.auth_user_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = 'beta-admin@synthetic.pintar.test'`);
  const d3 = [opsi(la), opsi("00000000-0000-0000-0000-000000000000")].map((q) => sql("", sebagai(lainAdmin, q)).split("\n").filter((x) => x.startsWith("["))[0]);
  const d3m = sql("", sebagai(murid, opsi(la))).split("\n").filter((x) => x.startsWith("["))[0];
  periksa("E4A-D3", d3.every((x) => x === "[]") && d3m === "[]", `another school's admin, a missing assignment and a learner each get the same empty answer (${d3.join(" ")} ${d3m})`);

  // E4A-W5 (Bob 09:22Z, Z-UX's walk on e47a79f6): a STALE press whose target has since been withdrawn. The class keeps its release and the press is ANSWERED in
  // the section, though no option is left for that class any more. Last, because withdrawing R2's distribution empties every class's options.
  const laD = sql(`do $$ declare v_node uuid; v_alpha uuid; begin
      select la.institution_id into v_alpha from public.learning_assignments la where la.id = '${la}';
      insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
        select n.institution_id, n.id, 'CLASS', 'Kelas E4A D', n.academic_period_id from public.org_nodes n where n.id = '${kelasA}' returning id into v_node;
      perform (select fa.la from selftest.f05_fresh_assignment('alpha-admin@synthetic.pintar.test', v_alpha, v_node, '${rel1}', '${kursus}', '${defn}') fa);
    end $$; select la.id from public.learning_assignments la join public.org_nodes n on n.id = la.node_id where n.name = 'Kelas E4A D' and la.status = 'ACTIVE' order by la.created_at desc limit 1`).split("\n").pop();
  await page.goto(`${APP}/studio/kanonik`, { waitUntil: "networkidle" });
  const formD = page.locator(`form[data-koreksi-penerima="${laD}"]`);
  const adaD = (await formD.count()) === 1;
  if (adaD) {
    await formD.locator("select[name=release]").selectOption(rel2);
    await formD.locator("input[name=alasan]").fill("Perpindahan basi E4a");
    sql(`do $$ declare v_sys uuid; v_dist uuid; begin
        select a.auth_user_id into v_sys from public.accounts a join public.role_assignments r on r.person_id = a.person_id where r.role = 'SYSTEM_ADMIN' and r.revoked_at is null limit 1;
        select d.id into v_dist from public.release_distributions d where d.plp_release_id = '${rel2}' and d.status = 'ACTIVE'
           and d.institution_id = (select la.institution_id from public.learning_assignments la where la.id = '${la}');
        perform selftest.as_user_uid(v_sys);
        perform public.withdraw_release_distribution(v_dist, 'uji E4a W5');
        perform selftest.as_owner();
      end $$`);
    await formD.locator("button[type=submit]").click();
    await page.waitForURL((u) => u.searchParams.has("hasil"), { timeout: SLOW }).catch(() => {});
    await page.waitForLoadState("networkidle");
  }
  const urlD = new URL(page.url());
  const bagianD = page.locator("#koreksi");
  const kataD = (await bagianD.count()) ? norm(await bagianD.innerText()) : "";
  const tetapD = sql(`select la.plp_release_id = '${rel1}' from public.learning_assignments la where la.id = '${laD}'`);
  periksa("E4A-W5", adaD && urlD.searchParams.get("hasil") === "gagal" && urlD.searchParams.get("kode") === "RELEASE_MOVE_TARGET_UNAVAILABLE" && tetapD === "t"
    && (await bagianD.count()) === 1 && kataD.includes("sudah tidak dapat dipilih untuk kelas ini") && (await page.locator(`form[data-koreksi-penerima="${laD}"]`).count()) === 0,
    `a stale press whose target was withdrawn: back with ${urlD.search.slice(0, 60)}, the class kept its release (${tetapD}), and «Koreksi» says «${kataD.slice(0, 90)}…» with no form left`);
  await page.screenshot({ path: join(OUT, "03-basi-tanpa-pilihan.png"), fullPage: true }).catch(() => null);

  // E4A-W6 (Sharon's Addendum 2, condition 1): the SAME cause on the OWNER's package page. A school's own package with a second published release; its class on the
  // first; the second is withdrawn (SUPERSEDED) after the page was loaded; the stale press is answered in the section though the class has no option left.
  const w6 = sql(`do $$ declare v_inst uuid; r record; v_node uuid; v_rel2 uuid; v_author uuid; begin
      select i.id into v_inst from public.institutions i where i.slug like 'synth-siklus-%' order by i.created_at desc limit 1;
      select * into r from selftest.f13_release(v_inst, selftest.f13_paket('E4A pemilik ' || gen_random_uuid()::text, 3, 2, false));
      perform selftest.pass_mark(v_inst, r.course);
      select x.author_person_id into v_author from public.plp_releases x where x.id = r.release;
      insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
        select n.institution_id, n.parent_id, 'CLASS', 'Kelas E4A P', n.academic_period_id
          from public.org_nodes n where n.institution_id = v_inst and n.kind = 'CLASS' and n.is_active and n.academic_period_id is not null order by n.created_at limit 1 returning id into v_node;
      perform selftest.as_user('siklus-admin@synthetic.pintar.test');
      perform public.assign_release(r.release, v_node, now(), null);
      perform selftest.as_owner();
      set local session_replication_role = replica;
      insert into public.plp_releases (institution_id, course_id, version_label, author_person_id, status, published_at)
        values (v_inst, r.course, '2.0.0', v_author, 'PUBLISHED', now()) returning id into v_rel2;
      set local session_replication_role = origin;
      perform set_config('e4a.w6', r.course || '|' || r.release || '|' || v_rel2, false);
    end $$; select current_setting('e4a.w6')`).split("\n").pop();
  const [kursusP, relP1, relP2] = w6.split("|");
  const laP = sql(`select la.id from public.learning_assignments la join public.org_nodes n on n.id = la.node_id where n.name = 'Kelas E4A P' and la.status = 'ACTIVE' order by la.created_at desc limit 1`);
  const { page: pageS } = await masuk(browser, SIKLUS);
  await pageS.goto(`${APP}/studio/paket/${kursusP}`, { waitUntil: "networkidle" });
  // OWN-2: with the section DRAWN (the form is on the page), a crafted address naming a row the page does not list draws no line either
  await pageS.goto(`${APP}/studio/paket/${kursusP}?bagian=koreksi&hasil=gagal&kode=RELEASE_MOVE_TARGET_UNAVAILABLE&baris=00000000-0000-4000-8000-000000000000`, { waitUntil: "networkidle" });
  const kataPalsuP = (await pageS.locator("#koreksi").count()) ? norm(await pageS.locator("#koreksi").innerText()) : "";
  const palsuBerformP = (await pageS.locator(`form#koreksi-${laP}`).count()) === 1 && !kataPalsuP.includes("sudah tidak dapat dipilih");
  await pageS.goto(`${APP}/studio/paket/${kursusP}`, { waitUntil: "networkidle" });
  const formP = pageS.locator(`form#koreksi-${laP}`);
  const adaP = (await formP.count()) === 1;
  if (adaP) {
    await formP.locator("select[name=release]").selectOption(relP2);
    await formP.locator("input[name=alasan]").fill("Perpindahan basi pemilik E4a");
    sql(`begin; set local session_replication_role = replica;
        update public.plp_releases set status = 'SUPERSEDED', replaced_at = now(), replaced_by_release_id = '${relP1}' where id = '${relP2}'; commit;`);
    await formP.locator("button[type=submit]").click();
    await pageS.waitForURL((u) => u.searchParams.has("hasil"), { timeout: SLOW }).catch(() => {});
    await pageS.waitForLoadState("networkidle");
  }
  const urlP = new URL(pageS.url());
  const bagianP = pageS.locator("#koreksi");
  const kataP = (await bagianP.count()) ? norm(await bagianP.innerText()) : "";
  const tetapP = sql(`select la.plp_release_id = '${relP1}' from public.learning_assignments la where la.id = '${laP}'`);
  periksa("E4A-W6", adaP && urlP.searchParams.get("hasil") === "gagal" && urlP.searchParams.get("kode") === "RELEASE_MOVE_TARGET_UNAVAILABLE" && tetapP === "t"
    && (await bagianP.count()) === 1 && kataP.includes("sudah tidak dapat dipilih untuk kelas ini") && (await pageS.locator(`form#koreksi-${laP}`).count()) === 0,
    `the owner's package page, a stale press whose target was withdrawn: back with ${urlP.search.slice(0, 70)}, the class kept its release (${tetapP}), and «Koreksi» says «${kataP.slice(0, 90)}…» with no form left`);
  await pageS.screenshot({ path: join(OUT, "04-basi-pemilik.png"), fullPage: true }).catch(() => null);
  // a forged row id in the address draws NOTHING, the heading included
  await pageS.goto(`${APP}/studio/paket/${kursusP}?bagian=koreksi&hasil=gagal&kode=RELEASE_MOVE_TARGET_UNAVAILABLE&baris=00000000-0000-4000-8000-000000000000`, { waitUntil: "networkidle" });
  const palsuP = (await pageS.locator("#koreksi").count()) === 0;
  await page.goto(`${APP}/studio/kanonik?bagian=koreksi&hasil=gagal&kode=RELEASE_MOVE_TARGET_UNAVAILABLE&baris=00000000-0000-4000-8000-000000000000`, { waitUntil: "networkidle" });
  const palsuK = (await page.locator('#koreksi:has-text("sudah tidak dapat dipilih")').count()) === 0;
  periksa("E4A-W8", palsuBerformP, `OWN-2: with the owner's «Koreksi» section drawn (its form on the page), a crafted address naming a row the page does not list draws no line`);
  periksa("E4A-W7", palsuP && palsuK, `a forged row id in the address draws no heading and no line (owner's page ${palsuP}, Pustaka ${palsuK})`);
} catch (e) {
  periksa("E4A-WALK", false, `the walk stopped: ${String(e.message ?? e).split("\n")[0].slice(0, 300)}`);
} finally {
  await browser.close();
}
writeFileSync(join(OUT, "e4a-penerima.json"), JSON.stringify({ hasil, waktu: new Date().toISOString() }, null, 1));
console.log(`e4a-penerima: ${hasil.filter((h) => !h.ok).length} FAIL of ${hasil.length}`);
process.exit(gagal ? 1 : 0);

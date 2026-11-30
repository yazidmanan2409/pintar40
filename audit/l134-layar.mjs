#!/usr/bin/env node
/**
 * AR-79 · AR-B L-134, THE SCREENS, rendered (Sharon's ruling revised (a); Daisy's ARB-KATA §L-134). In the seeded
 * learning-cycle school:
 *
 *   L134-K1  the learner finishes the Pemetaan Awal by the screens; its teacher's record of the learner reads
 *            «Sudah mengumpulkan», and nothing says it cannot be counted (the control)
 *   L134-K2  an integrity reviewer sets that sitting aside (an override row, as the product records it); the same record,
 *            at 1280, 390 and 320 px, reads «Sudah mengumpulkan · Tidak dapat dihitung», and nowhere on the page is a
 *            review, a reviewer or the reason; nothing scrolls sideways
 *
 * The fixture rows it adds are left in the local database (a reset clears them).
 *
 * Usage: APP_URL=… APP_DIR=… OUT_DIR=… SUPABASE_URL=… SUPABASE_ANON_KEY=… SUPABASE_DB_URL=… node l134-layar.mjs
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
const OUT = process.env.OUT_DIR ?? "audit-out/l134-layar";
const SLOW = 30000;
const require = createRequire(join(process.env.APP_DIR ?? process.cwd(), "package.json"));
const { createServerClient } = require("@supabase/ssr");
const MURID = { email: "siklus-email@synthetic.pintar.test", password: "Sintetis-SiklusEmail-84!" };
const GURU = { email: "siklus-guru@synthetic.pintar.test", password: "Sintetis-SiklusGuru-11!" };
const ADMIN = "siklus-admin@synthetic.pintar.test";
const ALASAN = "L134 alasan peninjau: jawaban disalin dari murid lain";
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
function sql(q) {
  const r = spawnSync("psql", ["-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", DB], { encoding: "utf8", input: q });
  if (r.status !== 0) throw new Error(`sql: ${(r.stderr || "").trim().split("\n").pop()}`);
  return r.stdout.trim().split("\n").filter(Boolean).pop() ?? "";
}
const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;
async function kue(p) {
  const jar = new Map();
  const client = createServerClient(SB, ANON, {
    cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (cs) => cs.forEach(({ name, value }) => jar.set(name, value)) },
  });
  const { data, error } = await client.auth.signInWithPassword({ email: p.email, password: p.password });
  if (error || !data.session) throw new Error(`sign-in failed for ${p.email}: ${error?.message ?? "no session"}`);
  const host = new URL(APP).hostname;
  return [...jar].map(([name, value]) => ({ name, value, domain: host, path: "/", httpOnly: false, secure: false, sameSite: "Lax" }));
}
async function masuk(browser, p, lebar = 1280) {
  const context = await browser.newContext({ viewport: { width: lebar, height: lebar < 640 ? 780 : 860 }, locale: "id-ID", timezoneId: "Asia/Jakarta" });
  await context.addCookies(await kue(p));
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
const teks = async (page) => (await page.locator("main").innerText()).replace(/\s+/g, " ");

const browser = await chromium.launch();
const pMurid = sql(`select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = ${lit(MURID.email)}`);
const tugas = sql(`select la.id from public.learning_assignments la join public.assessment_assignments aa on aa.learning_assignment_id = la.id
  join public.assessment_definitions d on d.id = aa.assessment_definition_id join public.institutions i on i.id = la.institution_id
  where i.slug like 'synth-siklus-%' and d.mode = 'POST_TEST' and d.allows_pause and aa.status = 'OPEN' limit 1`);
let sesi = "", kelas = "";
const halamanCatatan = () => `${APP}/mengajar/${kelas}/murid/${pMurid}`;

await step("L134-K1", "the learner finishes the Pemetaan Awal; its teacher's record reads «Sudah mengumpulkan», and nothing says it cannot be counted", async (rec) => {
  if (!harus(rec, /^[0-9a-f-]{36}$/.test(tugas) && /^[0-9a-f-]{36}$/.test(pMurid), `the seeded cycle: the learner and the chapter (${tugas || "none"})`)) return;
  const s = await masuk(browser, MURID);
  await s.page.goto(`${APP}/belajar/${tugas}/pemetaan`, { waitUntil: "networkidle" });
  const mulai = s.page.getByRole("button", { name: /^Mulai Pemetaan Awal$/ });
  if (await mulai.count()) await mulai.click();
  for (let n = 0; n < 40; n++) {
    const stem = s.page.locator("h2.pin-stem").first();
    await stem.waitFor({ state: "visible", timeout: SLOW });
    const sebelum = await stem.innerText();
    await s.page.locator("ul.pin-opsi button.pin-op").first().click();
    await s.page.waitForFunction(() => document.querySelector("ul.pin-opsi button.pin-op")?.getAttribute("aria-pressed") === "true", null, { timeout: SLOW });
    const lanjut = s.page.getByRole("button", { name: "Berikutnya", exact: true });
    if (await lanjut.count()) {
      await lanjut.click();
      await s.page.waitForFunction((prev) => document.querySelector("h2.pin-stem")?.innerText !== prev, sebelum, { timeout: SLOW });
      continue;
    }
    await s.page.getByRole("button", { name: "Selesaikan pemetaan", exact: true }).click();
    await s.page.waitForURL((u) => !u.pathname.endsWith("/pemetaan"), { timeout: 60000 });
    break;
  }
  await s.context.close();
  const baris = sql(`select s.id || '|' || s.class_node_id || '|' || s.status from public.assessment_sessions s
    join public.assessment_assignments aa on aa.id = s.assessment_assignment_id join public.assessment_definitions d on d.id = aa.assessment_definition_id
    where s.person_id = ${lit(pMurid)} and aa.learning_assignment_id = ${lit(tugas)} and d.mode = 'PRE_TEST' order by s.created_at desc limit 1`);
  [sesi, kelas] = baris.split("|");
  if (!harus(rec, /\|(SUBMITTED|FINALIZED)$/.test(baris), `the Pemetaan Awal is handed in (${baris})`)) return;
  const g = await masuk(browser, GURU);
  await g.page.goto(halamanCatatan(), { waitUntil: "networkidle" });
  const t = await teks(g.page);
  harus(rec, t.includes("Sudah mengumpulkan") && !t.includes("Tidak dapat dihitung"), "the teacher's record: «Sudah mengumpulkan», and nothing says it cannot be counted");
  await shot(g.page, rec, "k1-sebelum-1280");
  await g.context.close();
});

await step("L134-K2", "set aside by an integrity review: «Sudah mengumpulkan · Tidak dapat dihitung», never why, at 1280, 390 and 320 px", async (rec) => {
  if (!harus(rec, Boolean(sesi && kelas), "the sitting from K1")) return;
  // the reviewer's act, as the product records it (an override row), past the guards like the selftest fixtures
  sql(`begin; set local session_replication_role = replica;
    insert into public.evidence_class_overrides (session_id, institution_id, from_class, to_class, reason, decided_by_person_id)
    select s.id, s.institution_id, s.evidence_class,
           case when s.evidence_class = 'PREVIEW' then 'SYNTHETIC'::public.evidence_class else 'PREVIEW'::public.evidence_class end,
           ${lit(ALASAN)}, (select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = ${lit(ADMIN)})
      from public.assessment_sessions s where s.id = ${lit(sesi)}; commit;`);
  for (const lebar of LEBAR) {
    const g = await masuk(browser, GURU, lebar);
    await g.page.goto(halamanCatatan(), { waitUntil: "networkidle" });
    const t = await teks(g.page);
    const baris = (await g.page.locator("#pin-murid-tugas ~ dl, section[aria-labelledby='pin-murid-tugas'] dl").first().innerText().catch(() => "")).replace(/\s+/g, " ");
    harus(rec, /Sudah mengumpulkan · Tidak dapat dihitung/.test(baris), `${lebar}: the assessment reads «Sudah mengumpulkan · Tidak dapat dihitung» (${baris.slice(0, 160)})`);
    harus(rec, !/integrit|ditinjau|peninjau|disalin|dibatalkan oleh|alasan peninjau/i.test(t) && !t.includes(ALASAN), `${lebar}: no review, reviewer or reason anywhere on the page`);
    harus(rec, !(await melebar(g.page)), `${lebar}: nothing scrolls sideways`);
    await shot(g.page, rec, `k2-tidak-dihitung-${lebar}`);
    await g.context.close();
  }
});

await browser.close();
writeFileSync(join(OUT, "laporan.json"), JSON.stringify({ langkah }, null, 2));
console.log(gagal ? "RED" : "GREEN");
process.exit(gagal ? 1 : 0);

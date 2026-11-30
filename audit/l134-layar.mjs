#!/usr/bin/env node
/**
 * AR-79 · AR-B L-134, THE SCREENS, rendered (Sharon's ruling revised (a); Daisy's ARB-KATA §L-134). In the seeded
 * learning-cycle school:
 *
 *   L134-K1  the learner finishes the Pemetaan Awal by the screens; its teacher's record of the learner reads
 *            «Sudah mengumpulkan», and nothing says it cannot be counted (the control)
 *   L134-K2  the integrity reviewer (the Kepala program studi, CAN_REVIEW_INTEGRITY) sets that sitting aside AS THE
 *            PRODUCT DOES: signed in, an insert into evidence_class_overrides through PostgREST, so the trigger decides
 *            (C134-1, Sharon 30f55d27: the sitting starts OFFICIAL, forced as setup only; OFFICIAL -> PREVIEW); a
 *            promotion back is refused by the trigger; the same record, at 1280, 390 and 320 px, reads «Sudah
 *            mengumpulkan · Tidak dapat dihitung», and nowhere on the page is a review, a reviewer or the reason; nothing
 *            scrolls sideways
 *   L134-K3  (Daisy 2b468783) the learner hands in the Uji Penguasaan; the reviewer sets it aside the same way; the record
 *            shows the next step (mengajar.murid1.tidak_dihitung.lanjut) exactly once, at 1280 and 390 px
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
const { createClient } = require("@supabase/supabase-js");
const MURID = { email: "siklus-email@synthetic.pintar.test", password: "Sintetis-SiklusEmail-84!" };
const GURU = { email: "siklus-guru@synthetic.pintar.test", password: "Sintetis-SiklusGuru-11!" };
const PENINJAU = { email: "siklus-kaprodi@synthetic.pintar.test", password: "Sintetis-SiklusKaprodi-22!" };
const LANJUT = "Bila perlu, murid dapat mengerjakan ulang Uji Penguasaan dengan persetujuan seperti biasa.";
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
/** C134-1: the sitting's starting class, forced to OFFICIAL as setup (never the override itself) */
const resmi = (id) => sql(`begin; set local session_replication_role = replica;
  update public.assessment_sessions set evidence_class = 'OFFICIAL' where id = ${lit(id)}; commit;`);
/** C134-1: the reviewer's act as the product makes it: signed in, an insert through PostgREST; the trigger decides */
async function sisihkan(rec, id) {
  const k = createClient(SB, ANON, { auth: { persistSession: false } });
  const { error: e0 } = await k.auth.signInWithPassword(PENINJAU);
  if (!harus(rec, !e0, `the reviewer signs in (${e0?.message ?? "ok"})`)) return false;
  const { data, error } = await k.from("evidence_class_overrides").insert({ session_id: id, to_class: "PREVIEW", reason: ALASAN }).select("from_class, to_class");
  const ok = harus(rec, !error && data?.[0]?.from_class === "OFFICIAL" && data?.[0]?.to_class === "PREVIEW",
    `the reviewer sets the sitting aside through the trigger: ${error ? error.message : JSON.stringify(data)}`);
  const naik = await k.from("evidence_class_overrides").insert({ session_id: id, to_class: "OFFICIAL", reason: "L134 naik" }).select("id");
  harus(rec, Boolean(naik.error) && /only reduce eligibility/.test(naik.error?.message ?? ""), `a promotion back is refused by the trigger: ${naik.error?.message ?? "written"}`);
  await k.auth.signOut();
  return ok;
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
  resmi(sesi);
  const g = await masuk(browser, GURU);
  await g.page.goto(halamanCatatan(), { waitUntil: "networkidle" });
  const t = await teks(g.page);
  harus(rec, t.includes("Sudah mengumpulkan") && !t.includes("Tidak dapat dihitung"), "the teacher's record: «Sudah mengumpulkan», and nothing says it cannot be counted");
  await shot(g.page, rec, "k1-sebelum-1280");
  await g.context.close();
});

await step("L134-K2", "set aside by an integrity review: «Sudah mengumpulkan · Tidak dapat dihitung», never why, at 1280, 390 and 320 px", async (rec) => {
  if (!harus(rec, Boolean(sesi && kelas), "the sitting from K1")) return;
  if (!(await sisihkan(rec, sesi))) return;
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

await step("L134-K3", "an Uji Penguasaan set aside: the record shows the next step once, at 1280 and 390 px", async (rec) => {
  const s = await masuk(browser, MURID);
  await s.page.goto(`${APP}/belajar/${tugas}/penguasaan`, { waitUntil: "networkidle" });
  const mulai = s.page.getByRole("button", { name: /^Mulai Uji Penguasaan$/ });
  if (await mulai.count()) await mulai.click();
  for (let n = 0; n < 60; n++) {
    const stem = s.page.locator("h2.pin-stem").first();
    await stem.waitFor({ state: "visible", timeout: SLOW });
    const sebelum = await stem.innerText();
    await s.page.locator(".pin-bantuan-soal").getByRole("button", { name: /Sudah cukup/ }).click().catch(() => {});
    await s.page.locator("ul.pin-opsi button.pin-op").first().click();
    const simpan = s.page.getByRole("button", { name: /^(Kunci|Simpan) jawaban ini$/ });
    if (await simpan.count()) { await simpan.click(); await s.page.getByRole("button", { name: "Tersimpan", exact: true }).waitFor({ timeout: SLOW }).catch(() => {}); }
    const lanjut = s.page.getByRole("button", { name: "Berikutnya", exact: true });
    if (await lanjut.count() && await lanjut.isEnabled().catch(() => false)) {
      await lanjut.click();
      await s.page.waitForFunction((prev) => document.querySelector("h2.pin-stem")?.innerText !== prev, sebelum, { timeout: SLOW });
      continue;
    }
    await s.page.getByRole("button", { name: "Kumpulkan", exact: true }).first().click();
    const tanya = s.page.locator('[aria-labelledby="kumpulkan-tanya"]');
    if (await tanya.waitFor({ state: "visible", timeout: 5000 }).then(() => true, () => false)) await tanya.getByRole("button", { name: "Kumpulkan", exact: true }).click();
    await s.page.waitForURL((u) => !u.pathname.endsWith("/penguasaan"), { timeout: 60000 });
    break;
  }
  await s.context.close();
  const baris = sql(`select s.id || '|' || s.status from public.assessment_sessions s
    join public.assessment_assignments aa on aa.id = s.assessment_assignment_id join public.assessment_definitions d on d.id = aa.assessment_definition_id
    where s.person_id = ${lit(pMurid)} and aa.learning_assignment_id = ${lit(tugas)} and d.mode = 'POST_TEST' order by s.created_at desc limit 1`);
  const [uji] = baris.split("|");
  if (!harus(rec, /\|(SUBMITTED|FINALIZED)$/.test(baris), `the Uji Penguasaan is handed in (${baris})`)) return;
  resmi(uji);
  if (!(await sisihkan(rec, uji))) return;
  for (const lebar of [1280, 390]) {
    const g = await masuk(browser, GURU, lebar);
    await g.page.goto(halamanCatatan(), { waitUntil: "networkidle" });
    const t = await teks(g.page);
    harus(rec, t.split(LANJUT).length - 1 === 1, `${lebar}: the next step is shown exactly once (${t.split(LANJUT).length - 1})`);
    harus(rec, !/integrit|ditinjau|peninjau|disalin|dibatalkan oleh|alasan peninjau/i.test(t) && !t.includes(ALASAN), `${lebar}: no review, reviewer or reason anywhere on the page`);
    harus(rec, !(await melebar(g.page)), `${lebar}: nothing scrolls sideways`);
    await shot(g.page, rec, `k3-uji-lanjut-${lebar}`);
    await g.context.close();
  }
});

await browser.close();
writeFileSync(join(OUT, "laporan.json"), JSON.stringify({ langkah }, null, 2));
console.log(gagal ? "RED" : "GREEN");
process.exit(gagal ? 1 : 0);

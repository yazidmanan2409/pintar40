// W6.10 (Batch 8; D-186): THE CLAUSES PROVEN ONLY OVER HTTP OR IN THE DATABASE, WALKED IN A REAL BROWSER against the
// seed. Every act is a click or a key. Time is the browser's simulated clock (Playwright's page.clock), never a wait;
// where the server keeps the time (the 60-minute lock), the session is aged in the database exactly as BOB29-A03 does,
// and that is said in the step.
//
//   J2.1   an address PINTAR does not know, on «Masuk»: the same sentence as a known address with a wrong password; the
//          page stays; no account is made
//   J2.9   «Keluar dari semua perangkat» on one computer ends the same person's session on another
//   J2.20  a shared computer left idle: the warning at four minutes, «PINTAR terkunci» at five; a wrong PIN says how many
//          tries are left and the right one returns to the page (J2.10's lock); three wrong PINs end the session (J2.10);
//          a session locked 60 minutes is ended on its next page (J2.10)
//
// Local or CI stack with the synthetic seed: APP_URL, SUPABASE_URL / NEXT_PUBLIC_SUPABASE_URL, the anon key, APP_DIR,
// SUPABASE_DB_URL. Writes OUT_DIR/b8-jalan.json and screenshots; exits 1 on any FAIL.
import { chromium } from "playwright";
import { createRequire } from "node:module";
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { spawnSync } from "node:child_process";
// J2.18: the resend countdown helpers proven on staging (red on two plants, then green, 6 Oct), used as they are
import { mintaKodePemulihan, periksaHitungMundur } from "./staging/kode-ulang.mjs";

const APP = process.env.APP_URL ?? "http://127.0.0.1:3999";
const SB = process.env.SUPABASE_URL ?? process.env.NEXT_PUBLIC_SUPABASE_URL;
const ANON = process.env.SUPABASE_ANON_KEY ?? process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
const DB = process.env.SUPABASE_DB_URL;
const OUT = process.env.OUT_DIR ?? "audit-out/b8-jalan";
const HANYA = (process.env.B8_HANYA ?? "").split(",").filter(Boolean);
const SLOW = 30000;
const require = createRequire(join(process.env.APP_DIR ?? process.cwd(), "package.json"));
const { createServerClient } = require("@supabase/ssr");

const GURU = { email: "alpha-guru@synthetic.pintar.test", password: "Sintetis-AlphaGuru-52!", pin: "2817" };
const HOD = { email: "alpha-hod@synthetic.pintar.test", password: "Sintetis-AlphaHod-48!" };
const ADMIN = { email: "alpha-admin@synthetic.pintar.test", password: "Sintetis-AlphaAdmin-27!" };
const PENILAI = { email: "penilai@evaluasi.pintar.test", password: "Penilai-Evaluasi-4417!" };
// the learning-cycle school's learner, whose class holds an open Uji Penguasaan that allows a pause (allows_pause) and
// (RESTATED, D2-R R-d) offers no help, before or after its hesitation window; b5-ujung reads only this learner's lessons, and this walk runs last
const MURID = { email: "siklus-email@synthetic.pintar.test", password: "Sintetis-SiklusEmail-84!" };
// J1.6, restated under R-1 (A2b): the learning-cycle school's admin and teacher, and another school's learner
const ADMIN_SIKLUS = { email: "siklus-admin@synthetic.pintar.test", password: "Sintetis-SiklusAdmin-33!" };
const GURU_SIKLUS = { email: "siklus-guru@synthetic.pintar.test", password: "Sintetis-SiklusGuru-11!" };
const MURID_LAIN = { email: "alpha-siswa-1@synthetic.pintar.test", password: "Sintetis-AlphaSiswa1-76!" };

mkdirSync(OUT, { recursive: true });
const langkah = [];
let gagal = false;
async function step(id, judul, fn) {
  if (HANYA.length && !HANYA.includes(id)) return;
  const rec = { id, judul, verdict: "PASS", catatan: [], shots: [] };
  try { await fn(rec); } catch (e) { rec.verdict = "FAIL"; rec.catatan.push(`error: ${String(e.message ?? e).split("\n")[0].slice(0, 300)}`); }
  if (rec.verdict !== "PASS") gagal = true;
  langkah.push(rec);
  console.log(`${rec.verdict.padEnd(5)} ${id} ${judul}\n      ${rec.catatan.join("\n      ")}`);
}
const harus = (rec, ok, kata) => { rec.catatan.push(`${ok ? "ok" : "!!"} ${kata}`); if (!ok) rec.verdict = "FAIL"; return ok; };
async function shot(page, rec, nama) {
  const f = `${String(langkah.length + 1).padStart(2, "0")}-${nama}.png`;
  await page.screenshot({ path: join(OUT, f) }).catch(() => null);
  rec.shots.push(f);
}
function sql(q) {
  const r = spawnSync("psql", ["-At", "-v", "ON_ERROR_STOP=1", "-c", q, DB], { encoding: "utf8" });
  if (r.status !== 0) throw new Error(`sql: ${(r.stderr || "").trim().split("\n").pop()}`);
  return r.stdout.trim();
}
const lit = (s) => `'${String(s).replace(/'/g, "''")}'`;
/** A psql script (several statements, its own transaction), its non-empty output lines. */
function sqlSkrip(q) {
  const r = spawnSync("psql", ["-X", "-q", "-At", "-v", "ON_ERROR_STOP=1", DB], { encoding: "utf8", input: q });
  if (r.status !== 0) throw new Error(`sql: ${(r.stderr || "").trim().split("\n").pop()}`);
  return r.stdout.trim().split("\n").filter(Boolean);
}
async function cookies(p) {
  const jar = new Map();
  const client = createServerClient(SB, ANON, {
    cookies: { getAll: () => [...jar].map(([name, value]) => ({ name, value })), setAll: (cs) => cs.forEach(({ name, value }) => jar.set(name, value)) },
  });
  const { data, error } = await client.auth.signInWithPassword({ email: p.email, password: p.password });
  if (error || !data.session) throw new Error(`sign-in failed for ${p.email}: ${error?.message ?? "no session"}`);
  const host = new URL(APP).hostname;
  return { kue: [...jar].map(([name, value]) => ({ name, value, domain: host, path: "/", httpOnly: false, secure: false, sameSite: "Lax" })), sesi: data.session };
}
/** A signed-in browser on a computer declared PERSONAL or SHARED; with jam, the page's clock is simulated from the start. */
async function masuk(browser, p, { mode = "PERSONAL", jam = false, tur = false, sentuh = false, lebar = 1280 } = {}) {
  const context = await browser.newContext({ viewport: { width: lebar, height: lebar < 640 ? 780 : 860 }, locale: "id-ID", timezoneId: "Asia/Jakarta", hasTouch: sentuh });
  const { kue, sesi } = await cookies(p);
  await context.addCookies(kue);
  const page = await context.newPage();
  if (jam) await page.clock.install();
  await page.goto(`${APP}/`, { waitUntil: "networkidle" });
  if (new URL(page.url()).pathname === "/perangkat") {
    await page.locator(`input[type="radio"][name="mode"][value="${mode}"]`).check();
    await page.getByRole("button", { name: "Simpan pilihan" }).click();
    await page.waitForURL((u) => u.pathname !== "/perangkat", { timeout: SLOW }).catch(() => {});
    await page.waitForLoadState("networkidle");
  }
  // AR-B L-112: with tur, the welcome tour is left open, as a person who has not touched it yet meets it
  const lewati = page.getByRole("button", { name: /Lewati tur|Lewati|Tutup tur/ }).first();
  if (!tur && await lewati.isVisible().catch(() => false)) await lewati.click().catch(() => {});
  return { context, page, sesi };
}
const jalan = (page) => new URL(page.url()).pathname;
/** The Auth session id inside a session's access token. */
const sesiId = (sesi) => JSON.parse(Buffer.from(sesi.access_token.split(".")[1], "base64url").toString()).session_id;

const browser = await chromium.launch();
let sesiMurid = null;   // J6.4 leaves the Uji Penguasaan open for J6.7
let pemetaanMurid = null;   // J6.4b hands J6.4 its signed-in page: the open Pemetaan Awal belongs to that device session

await step("J2.1", "an address PINTAR does not know, on «Masuk»: the same answer as a wrong password, and nothing is made", async (rec) => {
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "id-ID" });
  const page = await context.newPage();
  const asing = `tidak-ada-${Date.now()}@synthetic.pintar.test`;
  const coba = async (identitas, password) => {
    await page.goto(`${APP}/masuk`, { waitUntil: "networkidle" });
    await page.locator("#identitas").fill(identitas);
    await page.locator("#password").fill(password);
    await page.getByRole("button", { name: "Masuk", exact: true }).click();
    const alert = page.locator("#pw-err");   // LayarMasuk's one refusal line, tied to both fields
    await alert.waitFor({ timeout: SLOW });
    await page.waitForTimeout(300);
    return { teks: (await alert.innerText()).trim(), di: jalan(page) };
  };
  const tak = await coba(asing, "Salah-Sekali-1!");
  const salah = await coba(GURU.email, "Salah-Sekali-1!");
  harus(rec, tak.teks.length > 0 && tak.teks === salah.teks, `an unknown address and a wrong password answer the same sentence («${tak.teks.slice(0, 120)}»${tak.teks === salah.teks ? "" : ` vs «${salah.teks.slice(0, 120)}»`})`);
  harus(rec, tak.di === "/masuk" && salah.di === "/masuk", `both stay on /masuk (${tak.di}, ${salah.di})`);
  harus(rec, sql(`select count(*) from auth.users where lower(email) = lower(${lit(asing)})`) === "0", "no Auth user exists for the unknown address");
  await shot(page, rec, "masuk-asing");
  await context.close();
});

await step("J2.9", "«Keluar dari semua perangkat» on one computer ends the same person's session on another", async (rec) => {
  const laptop = await masuk(browser, HOD);
  const ponsel = await masuk(browser, HOD);
  await laptop.page.goto(`${APP}/akun`, { waitUntil: "networkidle" });
  harus(rec, jalan(laptop.page) === "/akun", `the laptop is signed in (${jalan(laptop.page)})`);
  await ponsel.page.goto(`${APP}/akun`, { waitUntil: "networkidle" });
  await ponsel.page.getByRole("button", { name: "Keluar dari semua perangkat" }).click();
  await ponsel.page.getByRole("button", { name: "Keluar dari semua", exact: true }).click();
  await ponsel.page.waitForURL((u) => u.pathname === "/masuk", { timeout: SLOW }).catch(() => {});
  harus(rec, jalan(ponsel.page) === "/masuk", `the phone pressed it and is on ${jalan(ponsel.page)}`);
  await laptop.page.goto(`${APP}/akun`, { waitUntil: "networkidle" });
  harus(rec, jalan(laptop.page) === "/masuk", `the laptop's next page is ${jalan(laptop.page)}, not its account`);
  harus(rec, sql(`select count(*) from public.device_sessions where session_id = ${lit(sesiId(laptop.sesi))} and ended_at is null`) === "0", "the laptop's own device session is ended in the database");
  await shot(laptop.page, rec, "keluar-semua");
  await laptop.context.close(); await ponsel.context.close();
});

await step("J2.20", "a shared computer left idle: warned at four minutes, locked at five; PIN wrong then right; three wrong end it; 60 minutes locked ends it", async (rec) => {
  // 1. the warning and the lock, on the browser's clock
  let s = await masuk(browser, GURU, { mode: "SHARED", jam: true });
  await s.page.goto(`${APP}/mengajar`, { waitUntil: "networkidle" });
  harus(rec, jalan(s.page) === "/mengajar", `the teacher works on a shared computer (${jalan(s.page)})`);
  await s.page.clock.fastForward("04:10");
  const jaga = s.page.locator(".pin-jaga");
  await jaga.waitFor({ timeout: 10000 }).catch(() => {});
  harus(rec, await jaga.isVisible().catch(() => false), `after four minutes idle the warning shows («${(await jaga.innerText().catch(() => "")).trim().slice(0, 100)}»)`);
  await s.page.clock.fastForward("01:00");
  await s.page.waitForURL((u) => u.pathname === "/terkunci", { timeout: SLOW }).catch(() => {});
  harus(rec, jalan(s.page) === "/terkunci", `after five minutes the page is ${jalan(s.page)}`);
  // 2. a wrong PIN, then the right one
  await s.page.locator("#pin").fill("0000");
  await s.page.getByRole("button", { name: "Lanjutkan" }).click();
  const err = s.page.locator("#kunci-err");
  await err.waitFor({ timeout: SLOW });
  const sisa = (await err.innerText()).trim();
  harus(rec, /2/.test(sisa), `a wrong PIN says how many tries are left («${sisa.slice(0, 100)}»)`);
  await s.page.locator("#pin").fill(GURU.pin);
  await s.page.getByRole("button", { name: "Lanjutkan" }).click();
  await s.page.waitForURL((u) => u.pathname === "/mengajar", { timeout: SLOW }).catch(() => {});
  harus(rec, jalan(s.page) === "/mengajar", `the right PIN returns to the page (${jalan(s.page)})`);
  // 3. three wrong PINs end the session
  await s.page.clock.fastForward("05:10");
  await s.page.waitForURL((u) => u.pathname === "/terkunci", { timeout: SLOW }).catch(() => {});
  for (let i = 0; i < 3; i++) {
    await s.page.locator("#pin").fill("0000");
    await s.page.getByRole("button", { name: "Lanjutkan" }).click();
    await s.page.waitForTimeout(800);
  }
  const akhir = (await s.page.locator('[role="status"]').first().innerText().catch(() => "")).trim();
  // RESTATED FOR AR-B L-117 (Daisy's ARB-KATA): three wrong PINs say so, in kunci.berakhir.pin's words (the 60-minute
  // end keeps kunci.berakhir, «… sudah berakhir …»)
  harus(rec, akhir.includes("PIN tidak cocok tiga kali, jadi sesi di komputer ini diakhiri."), `after three wrong PINs the screen says the session was ended by them («${akhir.slice(0, 100)}»)`);
  await s.page.goto(`${APP}/mengajar`, { waitUntil: "networkidle" });
  harus(rec, jalan(s.page) === "/masuk", `and the next page is ${jalan(s.page)}`);
  await shot(s.page, rec, "tiga-pin");
  await s.context.close();
  // 4. 60 minutes locked: the server's own clock, aged in the database as BOB29-A03 does
  s = await masuk(browser, GURU, { mode: "SHARED", jam: true });
  await s.page.goto(`${APP}/mengajar`, { waitUntil: "networkidle" });
  await s.page.clock.fastForward("05:10");
  await s.page.waitForURL((u) => u.pathname === "/terkunci", { timeout: SLOW }).catch(() => {});
  const sid = sesiId(s.sesi);
  harus(rec, Boolean(sid), "the locked session is known");
  sql(`update public.device_sessions set locked_at = now() - interval '61 minutes', last_activity_at = now() - interval '70 minutes' where session_id = ${lit(sid)}`);
  await s.page.goto(`${APP}/mengajar`, { waitUntil: "networkidle" });
  const u = new URL(s.page.url());
  harus(rec, u.pathname === "/masuk" && u.searchParams.get("sesi") === "berakhir", `a session locked 60 minutes is ended on its next page (${u.pathname}${u.search})`);
  harus(rec, sql(`select ended_reason from public.device_sessions where session_id = ${lit(sid)}`) === "KUNCI_HABIS", "the database records why it ended (KUNCI_HABIS)");
  await shot(s.page, rec, "enam-puluh-menit");
  await s.context.close();
});

// J6.4b (D2-R, R-d, ruling 89; Bob, 24 Nov 06:06Z): a new case beside J6.4's restatement. The Pemetaan Awal is not a
// certifying sitting, so it still offers help: on its first question, nothing before the window, the offer after it, and
// the offer opens to its first level. The question is then answered and the signed-in page handed to J6.4, which goes
// on with the same sitting on the same device session (reached from another, the page asks «Lanjutkan di sini» first).
// ─────────────────────────────────────────────────────────────────────────────────────────────────────────────────
// AR-B L-112 (HIGH, PR-23) with L-114: THE IDLE LOCK COUNTS ONLY REAL INPUT (Sharon's AUDIT79-L112.md and pre-review B1;
// her pre-build answers 1-2, 05:51Z: `scroll` dropped; media counts only alongside a real input in the window). A learner
// on a computer declared SHARED, on /belajar, on the browser's own clock run tick by tick (page.clock.runFor, every
// 5-second check fires), so the page lives through the idle minutes as it would. RED FIRST on a1536604.
const MURID_JAGA = MURID_LAIN;
const ORANG_JAGA = `(select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where lower(u.email) = lower(${lit(MURID_JAGA.email)}))`;
async function jagaBelajar({ tur = false, lebar = 1280 } = {}) {
  // the tour's record is append-only for the app (enforce_tour_state_write); the harness clears it as the seed would, triggers off
  if (tur) sqlSkrip(`set session_replication_role = replica; delete from public.person_tour_state where person_id = ${ORANG_JAGA}; set session_replication_role = origin;`);
  const s = await masuk(browser, MURID_JAGA, { mode: "SHARED", jam: true, tur, lebar });
  if (jalan(s.page) !== "/belajar") await s.page.goto(`${APP}/belajar`, { waitUntil: "networkidle" });
  return s;
}
/** Runs the page's clock on, every timer firing, then reads whether the page went to «PINTAR terkunci». */
async function jalankan(s, waktu) {
  await s.page.clock.runFor(waktu);
  await s.page.waitForURL((u) => u.pathname === "/terkunci", { timeout: 4000 }).catch(() => {});
  return jalan(s.page) === "/terkunci";
}
const kunciDiServer = (s) => sql(`select (locked_at is not null)::text from public.device_sessions where session_id = ${lit(sesiId(s.sesi))}`);
/** L-114: nothing of the tour (scrim, ring, card) lies over the warning: every tour layer whose box meets the warning's
 *  stacks below it. elementFromPoint is not enough: the scrim takes no pointer events, so it is skipped by it. */
const jagaDiAtas = (page) => page.evaluate(() => {
  const j = document.querySelector(".pin-jaga");
  if (!j) return "tidak ada";
  const r = j.getBoundingClientRect();
  const zj = Number(getComputedStyle(j).zIndex) || 0;
  const di = [...document.querySelectorAll('[class*="pin-tur-"]')].filter((x) => {
    const b = x.getBoundingClientRect();
    const st = getComputedStyle(x);
    const z = Number(st.zIndex);
    return st.position === "fixed" && st.visibility !== "hidden" && st.display !== "none" && b.width > 0 && b.height > 0
      && b.left < r.right && b.right > r.left && b.top < r.bottom && b.bottom > r.top && Number.isFinite(z) && z >= zj;
  });
  return di.length === 0 ? "jaga" : di.map((x) => `${x.getAttribute("class")}@${getComputedStyle(x).zIndex}>=${zj}`).join(", ");
});
/** The reader scrolls down to read (a real wheel at the start), so the page sits scrolled when the warning arrives. */
async function gulir(page) { await page.mouse.move(640, 500); await page.mouse.wheel(0, 700); await page.waitForTimeout(400); }

await step("L112-K1", "the tour open on a shared computer, no input: at 1280, 390 and 320 px the warning shows above the tour (L-114) and the lock comes at five minutes; the tour comes back after it (K7)", async (rec) => {
  for (const lebar of [1280, 390, 320]) {
    const s = await jagaBelajar({ tur: true, lebar });
    const kartu = s.page.locator(".pin-tur-kartu, .pin-tur-lembar").first();
    harus(rec, jalan(s.page) === "/belajar" && await kartu.isVisible().catch(() => false), `${lebar} px: the learner is on /belajar with the welcome tour open (${jalan(s.page)})`);
    await gulir(s.page);   // read a little, the pointer left resting on the page
    await s.page.clock.runFor("04:10");
    const jaga = s.page.locator(".pin-jaga");
    harus(rec, await jaga.isVisible().catch(() => false), `${lebar} px: after four minutes with no input the warning shows`);
    const atas = await jagaDiAtas(s.page);
    harus(rec, atas === "jaga", `${lebar} px: nothing of the tour lies over the warning (${atas})`);
    await shot(s.page, rec, `tur-peringatan-${lebar}`);
    const kunci = await jalankan(s, "01:10");
    harus(rec, kunci, `${lebar} px: at five minutes and twenty seconds with no input the page is ${jalan(s.page)}, not left open`);
    harus(rec, kunciDiServer(s) === "true", `${lebar} px: the session is locked in the database too`);
    harus(rec, sql(`select coalesce(bool_or(completed_at is not null), false)::text from public.person_tour_state where person_id = ${ORANG_JAGA}`) === "false", `${lebar} px: the lock marks nothing: the tour is still unfinished`);
    await s.context.close();
  }
  // K7: the tour the lock closed comes back at the next sign-in
  const lagi = await jagaBelajar();
  harus(rec, await lagi.page.locator(".pin-tur-kartu, .pin-tur-lembar").first().isVisible().catch(() => false),
    "K7: at the next sign-in the unfinished tour is offered again");
  await lagi.context.close();
});

await step("L112-K2", "the tour skipped, no input: the lock comes at five minutes (the control)", async (rec) => {
  const s = await jagaBelajar();
  harus(rec, jalan(s.page) === "/belajar", `the learner is on /belajar (${jalan(s.page)})`);
  harus(rec, !(await jalankan(s, "04:50")), "not locked before five minutes");
  harus(rec, await jalankan(s, "00:30"), `locked at five minutes twenty (${jalan(s.page)})`);
  await s.context.close();
});

// K3: what a page does by itself, or what page code makes up, counts as nothing (each in its own session, at 200 s)
const SENDIRI = [
  ["scrollBy", () => { document.body.style.minHeight = "4000px"; window.scrollBy(0, 600); }],
  ["scrollIntoView", () => { document.body.style.minHeight = "4000px"; (document.querySelector("footer") ?? document.body.lastElementChild)?.scrollIntoView(); }],
  ["focus", () => { const b = document.querySelector("main a, main button"); b?.focus(); }],
  ["perubahan tinggi", () => { const d = document.createElement("div"); d.style.height = "900px"; document.querySelector("main")?.prepend(d); }],
  ["scroll buatan", () => { window.dispatchEvent(new Event("scroll")); document.dispatchEvent(new Event("scroll")); }],
  ["tombol buatan", () => { window.dispatchEvent(new KeyboardEvent("keydown", { key: "a", bubbles: true })); document.body.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true })); }],
];
await step("L112-K3", "scrollBy, scrollIntoView, focus, a height change, a made-up scroll and a made-up key each count as nothing: still locked at five minutes", async (rec) => {
  for (const [nama, fn] of SENDIRI) {
    const s = await jagaBelajar();
    await s.page.clock.runFor("03:20");
    await s.page.evaluate(fn);
    await s.page.waitForTimeout(300);
    const kunci = await jalankan(s, "01:50");
    harus(rec, kunci, `${nama} at 200 s: locked at 310 s (${jalan(s.page)})`);
    await s.context.close();
  }
});

await step("L112-K4", "a real wheel or a real key counts: open at five minutes, locked five minutes after it", async (rec) => {
  for (const [nama, fn] of [
    ["roda", async (p) => { await p.mouse.move(640, 400); await p.mouse.wheel(0, 120); }],
    ["tombol", async (p) => { await p.keyboard.press("Shift"); }],
  ]) {
    const s = await jagaBelajar();
    await s.page.clock.runFor("03:20");
    await fn(s.page);
    await s.page.waitForTimeout(300);
    harus(rec, !(await jalankan(s, "01:50")), `${nama} at 200 s: still open at 310 s (${jalan(s.page)})`);
    harus(rec, await jalankan(s, "03:20"), `${nama} at 200 s: locked at 510 s (${jalan(s.page)})`);
    await s.context.close();
  }
});

await step("L112-K5", "a pointer that does not move counts as nothing; one that moves five pixels counts", async (rec) => {
  const diam = await jagaBelajar();
  await diam.page.mouse.move(300, 300);
  await diam.page.clock.runFor("03:20");
  await diam.page.mouse.move(300, 300);
  await diam.page.waitForTimeout(300);
  harus(rec, await jalankan(diam, "01:50"), `a move of 0 px at 200 s: locked at 310 s (${jalan(diam.page)})`);
  await diam.context.close();
  const gerak = await jagaBelajar();
  await gerak.page.mouse.move(300, 300);
  await gerak.page.clock.runFor("03:20");
  await gerak.page.mouse.move(305, 300);
  await gerak.page.waitForTimeout(300);
  harus(rec, !(await jalankan(gerak, "01:50")), `a move of 5 px at 200 s: still open at 310 s (${jalan(gerak.page)})`);
  await gerak.context.close();
});

await step("L112-K6", "the warning never feeds itself, and page code cannot answer it: only a real press of «Saya masih di sini» does", async (rec) => {
  // (a) a scrolled page: the warning arriving at the top moves the page under it, and that counts as nothing
  const a = await jagaBelajar();
  await gulir(a.page);
  harus(rec, !(await jalankan(a, "04:10")) && await a.page.locator(".pin-jaga").isVisible().catch(() => false), "a scrolled page, no input: the warning shows at four minutes");
  harus(rec, await jalankan(a, "01:10"), `and the lock comes at five (${jalan(a.page)}), the warning's own arrival not counted`);
  await a.context.close();
  // (b) page code pressing the button counts as nothing
  const b = await jagaBelajar();
  await b.page.clock.runFor("04:10");
  harus(rec, await b.page.getByRole("button", { name: "Saya masih di sini" }).isVisible().catch(() => false), "the warning shows with «Saya masih di sini»");
  await b.page.evaluate(() => { [...document.querySelectorAll(".pin-jaga button")].forEach((x) => x.click()); });
  await b.page.waitForTimeout(300);
  harus(rec, await jalankan(b, "01:10"), `a click made by page code: locked at 320 s (${jalan(b.page)})`);
  await b.context.close();
  // (c) a person pressing it (a tap: no pointer travels to it first)
  const c = await masuk(browser, MURID_JAGA, { mode: "SHARED", jam: true, sentuh: true });
  if (jalan(c.page) !== "/belajar") await c.page.goto(`${APP}/belajar`, { waitUntil: "networkidle" });
  await c.page.clock.runFor("04:10");
  const tombol = c.page.getByRole("button", { name: "Saya masih di sini" });
  const kotak = await tombol.boundingBox();
  harus(rec, Boolean(kotak), "the warning's button is on screen");
  if (kotak) await c.page.touchscreen.tap(kotak.x + kotak.width / 2, kotak.y + kotak.height / 2);
  await c.page.waitForTimeout(300);
  harus(rec, !(await c.page.locator(".pin-jaga").isVisible().catch(() => false)), "a real tap on «Saya masih di sini» clears the warning");
  harus(rec, !(await jalankan(c, "01:10")), `still open at 320 s (${jalan(c.page)})`);
  harus(rec, await jalankan(c, "04:10"), `then, with no input, locked five minutes after the tap (${jalan(c.page)})`);
  await c.context.close();
});

await step("L112-K9", "Daisy's check: with the tour open, the warning is announced and «Saya masih di sini» is reached from inside the tour and answers it; the tour stays on the same card", async (rec) => {
  const s = await jagaBelajar({ tur: true });
  const kartu = s.page.locator(".pin-tur-kartu");
  harus(rec, await kartu.isVisible().catch(() => false), "the tour is open");
  const hitung = async () => (await s.page.locator(".pin-tur-kartu .pin-tur-hitung").innerText().catch(() => "")).trim();
  const sebelum = await hitung();
  await s.page.clock.runFor("04:10");
  // announced: an alert in the accessibility tree (W3.14), with its button exposed, while the tour is open
  const alert = s.page.getByRole("alert").filter({ hasText: "PINTAR akan terkunci" });
  harus(rec, await alert.isVisible().catch(() => false), "the warning is an alert, announced, with the tour open");
  const pohon = await alert.ariaSnapshot().catch(() => "");
  harus(rec, /button "Saya masih di sini"/.test(pohon), `the alert exposes its button to assistive technology (${pohon.replace(/\s+/g, " ").slice(0, 160)})`);
  // the tour is a non-modal dialog (W3.15): nothing inert, nothing hidden, the button in the page's Tab order
  const bisa = await s.page.evaluate(() => {
    const b = [...document.querySelectorAll(".pin-jaga button")][0];
    return Boolean(b) && b.tabIndex >= 0 && !b.closest("[inert], [aria-hidden='true']") && !document.querySelector("[inert]");
  });
  harus(rec, bisa, "the button is in the Tab order and nothing on the page is inert or hidden by the tour");
  // from inside the tour: focus is on the tour's heading; the screen reader's cursor (or Shift+Tab) moves to the button
  await s.page.locator("#pin-tur-judul").focus();
  harus(rec, await s.page.evaluate(() => Boolean(document.activeElement?.closest(".pin-tur-kartu"))), "focus starts inside the tour");
  await s.page.getByRole("button", { name: "Saya masih di sini" }).focus();
  await s.page.keyboard.press("Enter");
  await s.page.waitForTimeout(300);
  harus(rec, !(await s.page.locator(".pin-jaga").isVisible().catch(() => false)), "activating «Saya masih di sini» by the keyboard answers the warning");
  harus(rec, !(await jalankan(s, "01:10")), `the session stays open past five minutes (${jalan(s.page)})`);
  harus(rec, await kartu.isVisible().catch(() => false) && (await hitung()) === sebelum, `the tour is still open on the same card (${sebelum} → ${await hitung()})`);
  await shot(s.page, rec, "tur-masih");
  // and a keyboard user's first key out of the tour answers it too (any real key is activity, L-112)
  const t = await jagaBelajar({ tur: true });
  await t.page.clock.runFor("04:10");
  await t.page.locator("#pin-tur-judul").focus();
  await t.page.keyboard.press("Shift+Tab");
  await t.page.waitForTimeout(300);
  harus(rec, !(await t.page.locator(".pin-jaga").isVisible().catch(() => false)) && !(await jalankan(t, "01:10")), `a single Shift+Tab from inside the tour answers the warning and keeps the session (${jalan(t.page)})`);
  harus(rec, await t.page.locator(".pin-tur-kartu").isVisible().catch(() => false), "the tour stays open");
  await t.context.close();
  await s.context.close();
});

await step("L112-K8", "a video left playing adds nothing past the last real input (Sharon, M1): the warning comes at the usual time and the lock about five minutes after the press", async (rec) => {
  const s = await jagaBelajar();
  await s.page.mouse.move(300, 300);
  await s.page.mouse.down(); await s.page.mouse.up();   // the press that would start it
  await s.page.evaluate(() => {
    const v = document.createElement("video");
    Object.defineProperty(v, "paused", { get: () => false });
    Object.defineProperty(v, "ended", { get: () => false });
    document.body.appendChild(v);
  });
  harus(rec, !(await jalankan(s, "04:10")) && await s.page.locator(".pin-jaga").isVisible().catch(() => false), `the video playing, no input: the warning shows at the usual four minutes (${jalan(s.page)})`);
  harus(rec, await jalankan(s, "01:10"), `and the lock comes at about five minutes after the press (${jalan(s.page)})`);
  await s.context.close();
});

await step("J6.4b", "on the Pemetaan Awal, help is offered after the question's hesitation window, not before, and opens to its first level", async (rec) => {
  const s = await masuk(browser, MURID);
  const tugas = sql(`select la.id from public.learning_assignments la join public.assessment_assignments aa on aa.learning_assignment_id = la.id
    join public.assessment_definitions d on d.id = aa.assessment_definition_id join public.institutions i on i.id = la.institution_id
    where i.slug like 'synth-siklus-%' and d.mode = 'POST_TEST' and d.allows_pause and aa.status = 'OPEN' limit 1`);
  if (!harus(rec, /^[0-9a-f-]{36}$/.test(tugas), `the class holds the chapter J6.4 uses (${tugas || "none"})`)) { await s.context.close(); return; }
  const jendela = Number(sql(`select d.hesitation_window_seconds from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id
    where aa.learning_assignment_id = ${lit(tugas)} and d.mode = 'PRE_TEST' limit 1`));
  const tunggu = Number.isFinite(jendela) && jendela > 0 ? jendela : 25;
  await s.page.goto(`${APP}/belajar/${tugas}/pemetaan`, { waitUntil: "networkidle" });
  const mulaiPa = s.page.getByRole("button", { name: /^Mulai Pemetaan Awal$/ });
  if (await mulaiPa.count()) { await mulaiPa.click(); }
  await s.page.locator("h2.pin-stem").first().waitFor({ state: "visible", timeout: SLOW });
  const bantuan = s.page.locator(".pin-bantuan-soal");
  await s.page.waitForTimeout(Math.max(0, (tunggu - 8) * 1000));
  harus(rec, !(await bantuan.isVisible().catch(() => false)), `no help is offered before the ${tunggu}-second window`);
  const ada = await bantuan.waitFor({ state: "visible", timeout: 40000 }).then(() => true, () => false);
  harus(rec, ada, `help is offered after the ${tunggu}-second window`);
  if (ada) {
    await bantuan.locator("button.pin-btn:not(.pin-quiet)").first().click();
    const buka = await bantuan.locator("p .pin-lvl").first().waitFor({ state: "visible", timeout: SLOW }).then(() => true, () => false);
    harus(rec, buka, "the offer opens to its first level");
    harus(rec, buka && (await bantuan.locator("p").last().innerText()).trim().length > 0, "the opened level has its text");
    await shot(s.page, rec, "pemetaan-bantuan");
  }
  // answered, so J6.4 picks the sitting up where it was left
  await s.page.locator("ul.pin-opsi button.pin-op").first().click();
  await s.page.waitForFunction(() => document.querySelector("ul.pin-opsi button.pin-op")?.getAttribute("aria-pressed") === "true", null, { timeout: SLOW });
  await s.page.waitForLoadState("networkidle");
  pemetaanMurid = s;
});

// RESTATED (D2-R, R-d, ruling 89): a certifying sitting offers no help, so the Uji Penguasaan's orientation says so and no
// help appears at any time, the question's window included; the sitting is left open for J6.7 as before
await step("J6.4", "the learner finishes the Pemetaan Awal by the screens, starts the Uji Penguasaan, is told before it starts that it offers no help, and is offered none, before or after the question's hesitation window", async (rec) => {
  // the same signed-in page as J6.4b when it ran, so the Pemetaan Awal it opened is this device session's
  const s = pemetaanMurid ?? await masuk(browser, MURID);
  const tugas = sql(`select la.id from public.learning_assignments la join public.assessment_assignments aa on aa.learning_assignment_id = la.id
    join public.assessment_definitions d on d.id = aa.assessment_definition_id join public.institutions i on i.id = la.institution_id
    where i.slug like 'synth-siklus-%' and d.mode = 'POST_TEST' and d.allows_pause and aa.status = 'OPEN' limit 1`);
  if (!harus(rec, /^[0-9a-f-]{36}$/.test(tugas), `the class holds an Uji Penguasaan that allows a pause (${tugas || "none"})`)) return;
  const jendela = Number(sql(`select d.hesitation_window_seconds from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id
    where aa.learning_assignment_id = ${lit(tugas)} and d.mode = 'POST_TEST' and d.allows_pause limit 1`));
  // the Pemetaan Awal, every question answered with its first option, then «Selesaikan pemetaan»
  await s.page.goto(`${APP}/belajar/${tugas}/pemetaan`, { waitUntil: "networkidle" });
  const mulaiPa = s.page.getByRole("button", { name: /^Mulai Pemetaan Awal$/ });
  if (await mulaiPa.count()) { await mulaiPa.click(); }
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
  harus(rec, !jalan(s.page).endsWith("/pemetaan"), `the Pemetaan Awal is finished (now on ${jalan(s.page)})`);
  // the Uji Penguasaan
  await s.page.goto(`${APP}/belajar/${tugas}/penguasaan`, { waitUntil: "networkidle" });
  const mulaiUp = s.page.getByRole("button", { name: /^Mulai Uji Penguasaan$/ });
  const TANPA = "Selama Uji Penguasaan, petunjuk, contoh, dan arah berpikir tidak tersedia."; // posttest.tanpa_bantuan
  if (await mulaiUp.count()) {
    harus(rec, (await s.page.locator("[data-tanpa-bantuan]").innerText().catch(() => "")).includes(TANPA), `before it starts the Uji Penguasaan says «${TANPA}»`);
    await mulaiUp.click();
  }
  await s.page.locator("h2.pin-stem").first().waitFor({ state: "visible", timeout: SLOW });
  harus(rec, jalan(s.page).endsWith("/penguasaan"), `the Uji Penguasaan is open (${jalan(s.page)})`);
  // no help: not before the question's window, and not after it either (the database withholds the window on a certifying
  // sitting, D2R-D03); the definition's own window is still read, so the wait covers it whatever it is set to
  const bantuan = s.page.locator(".pin-bantuan-soal");
  const tunggu = Number.isFinite(jendela) && jendela > 0 ? jendela : 25;
  await s.page.waitForTimeout(Math.max(0, (tunggu - 8) * 1000));
  harus(rec, !(await bantuan.isVisible().catch(() => false)), `no help is offered before ${tunggu} s`);
  await s.page.waitForTimeout(18 * 1000);
  harus(rec, !(await bantuan.isVisible().catch(() => false)), `no help is offered after the ${tunggu}-second window either`);
  await shot(s.page, rec, "tanpa-bantuan");
  sesiMurid = { ...s, tugas };
});

await step("J6.7", "the learner pauses the Uji Penguasaan with «Simpan & Jeda» and carries on with «Lanjutkan mengerjakan»", async (rec) => {
  if (!harus(rec, Boolean(sesiMurid), "the Uji Penguasaan from J6.4 is open")) return;
  const { page, tugas } = sesiMurid;
  const keadaan = () => sql(`select s.status from public.assessment_sessions s join public.assessment_assignments aa on aa.id = s.assessment_assignment_id
    join public.assessment_definitions d on d.id = aa.assessment_definition_id join public.enrollments e on e.id = s.enrollment_id
    join public.accounts a on a.person_id = e.person_id join auth.users u on u.id = a.auth_user_id
    where aa.learning_assignment_id = ${lit(tugas)} and d.mode = 'POST_TEST' and u.email = ${lit(MURID.email)} order by s.created_at desc limit 1`);
  // a sitting is under way once an answer is saved (CREATED until then)
  await page.locator(".pin-bantuan-soal").getByRole("button", { name: /Sudah cukup/ }).click().catch(() => {});
  await page.locator("ul.pin-opsi button.pin-op").first().click();
  const simpan = page.getByRole("button", { name: /^(Kunci|Simpan) jawaban ini$/ });
  if (await simpan.count()) { await simpan.click(); await page.getByRole("button", { name: "Tersimpan", exact: true }).waitFor({ timeout: SLOW }).catch(() => {}); }
  harus(rec, keadaan() === "IN_PROGRESS", `before: the sitting is ${keadaan()}`);
  await page.getByRole("button", { name: "Simpan & Jeda", exact: true }).click();
  await page.getByRole("button", { name: "Lanjutkan mengerjakan", exact: true }).waitFor({ timeout: SLOW }).catch(() => {});
  harus(rec, (await page.getByRole("button", { name: "Lanjutkan mengerjakan", exact: true }).count()) === 1, "after «Simpan & Jeda» the button reads «Lanjutkan mengerjakan»");
  const jeda = keadaan();
  harus(rec, jeda === "PAUSED", `the database holds the sitting as ${jeda}`);
  await page.getByRole("button", { name: "Lanjutkan mengerjakan", exact: true }).click();
  await page.getByRole("button", { name: "Simpan & Jeda", exact: true }).waitFor({ timeout: SLOW }).catch(() => {});
  harus(rec, keadaan() === "IN_PROGRESS", `after «Lanjutkan mengerjakan» the sitting is ${keadaan()} and the question is still there`);
  await shot(page, rec, "jeda");
  await sesiMurid.context.close();
});

// RESTATED under R-1 (THE PLAN §5.3; A2b, PLAN-A2B-C2W.md §2.3; the Chief Architect, 16 Nov 16:21; Sharon's conditions,
// 16 Nov): a school's planned window is work-scoped. It no longer sends its people to the maintenance page (that is a
// person-level window's, platform-wide or an emergency); the school's work is refused in place, MAINTENANCE_PLACE, and
// every other school works as before. 4.0's J1.6 asserted the redirect for a school window, which R-1 replaced; the
// redirect itself is the platform-wide window's and is held by the selftest (M148, A2B-SP2). Moved to the
// learning-cycle school, whose learner has assessments (Alpha has none to start). Nothing is weakened: the teacher is
// told in advance as before, and each R-1 behaviour is asserted positively.
await step("J1.6", "maintenance as people meet it (R-1): the school's teacher is told in advance; while its window runs the school's learner and teacher are not sent away, a new start there is refused PR040 MAINTENANCE_PLACE, and another school's learner is unaffected; it works again when it ends", async (rec) => {
  const a = await masuk(browser, ADMIN_SIKLUS);
  const g = await masuk(browser, GURU_SIKLUS);
  const m = await masuk(browser, MURID);
  const lain = await masuk(browser, MURID_LAIN);
  const siklus = sql(`select i.id from public.institutions i join public.role_assignments r on r.institution_id = i.id
    join public.accounts ac on ac.person_id = r.person_id join auth.users u on u.id = ac.auth_user_id
    where u.email = ${lit(ADMIN_SIKLUS.email)} and r.role = 'INSTITUTION_ADMIN' and r.revoked_at is null limit 1`);
  const jkt = (menit) => new Intl.DateTimeFormat("sv-SE", { timeZone: "Asia/Jakarta", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit" })
    .format(new Date(Date.now() + menit * 60000)).replace(" ", "T");
  const alasan = `W6.10 J1.6 ${Date.now()}`;
  // the school admin schedules a window over the school that starts in 30 minutes, its reason chosen on the screen
  await a.page.goto(`${APP}/konfigurasi/pemeliharaan`, { waitUntil: "networkidle" });
  const jadwal = a.page.locator('section[aria-labelledby="pin-pm-jadwal"]');
  await jadwal.locator(`input[name="pm_sekolah"][value="${siklus}"]`).check();
  await jadwal.locator("#cfg-pm-mulai").fill(jkt(30));
  await jadwal.locator("#cfg-pm-selesai").fill(jkt(90));
  await jadwal.getByRole("button", { name: "Periksa waktu ini" }).click();
  await a.page.waitForURL((u) => u.searchParams.get("pm_cek") === "1", { timeout: SLOW });
  const langkah2 = a.page.locator('[data-tabrakan="1"]');
  await langkah2.waitFor({ timeout: SLOW });
  // A2b D2: the reason is chosen from the list; «Lainnya» keeps the walk's text as the stored reason
  await langkah2.getByRole("radio", { name: "Lainnya", exact: true }).check();
  await langkah2.locator('input[name="alasan"]').fill(alasan);
  await langkah2.getByRole("button", { name: "Jadwalkan pemeliharaan" }).click();
  await a.page.waitForURL((u) => u.searchParams.has("hasil"), { timeout: SLOW }).catch(() => {});
  const jendela = sql(`select id from public.maintenance_windows where reason = ${lit(alasan)} order by created_at desc limit 1`);
  if (!harus(rec, Boolean(jendela), "the window is scheduled")) return;
  try {
    // the teacher, in advance
    await g.page.goto(`${APP}/mengajar`, { waitUntil: "networkidle" });
    const pita = g.page.locator('[data-pemeliharaan="1"]').first();
    harus(rec, await pita.isVisible().catch(() => false), `the teacher is told in advance («${(await pita.innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 140)}»)`);
    // the admin starts it now
    await a.page.goto(`${APP}/konfigurasi/pemeliharaan`, { waitUntil: "networkidle" });
    await a.page.locator(`li[data-jendela="${jendela}"] [data-buka-ubah]`).click();
    await a.page.waitForURL((u) => u.searchParams.get("ubah") === jendela, { timeout: SLOW });
    const terbuka = a.page.locator(`li[data-jendela="${jendela}"][data-terbuka]`);
    await terbuka.locator('input[name="alasan"]').fill("Mulai lebih awal (W6.10)");
    await terbuka.locator('button[name="aksi"][value="MULAI"]').click();
    await a.page.waitForURL((u) => u.searchParams.has("hasil"), { timeout: SLOW }).catch(() => {});
    harus(rec, sql(`select (starts_at <= now())::text from public.maintenance_windows where id = ${lit(jendela)}`) === "true", "the window has started");
    // (i) R-1: the school's learner and teacher are not sent away; they are told, in place
    await m.page.goto(`${APP}/belajar`, { waitUntil: "networkidle" });
    harus(rec, jalan(m.page) === "/belajar", `while it runs the school's learner stays on their page, not sent to /pemeliharaan (${jalan(m.page)})`);
    harus(rec, await m.page.locator('[data-pemeliharaan="1"]').first().isVisible().catch(() => false), "the school's learner sees the maintenance notice in place");
    await shot(m.page, rec, "pemeliharaan-sekolah-murid");
    await g.page.goto(`${APP}/mengajar`, { waitUntil: "networkidle" });
    harus(rec, jalan(g.page) === "/mengajar", `while it runs the school's teacher stays on their page (${jalan(g.page)})`);
    // (ii) R-1: a new start there is refused PR040 MAINTENANCE_PLACE. THE JOURNEY FIXTURE: the learner needs an
    // assessment they have never started (J6.4 has used the Pemetaan Awal's one attempt and opened the Uji
    // Penguasaan), and no product function makes a second assignment of the same definition. So a copy of the class's
    // Pemetaan Awal assignment, with a new id, ON ITS OWN COPY OF THE DEFINITION (new id), is made in a transaction that
    // is rolled back, and the learner's start is asked of the product's own start_learning_session inside it, under the
    // learner's own claims. The definition is copied because may_start counts the attempts of one definition and
    // version under any assignment within one school and one school year: on the class's own definition the copy
    // carried J6.4's finished sitting and was refused ATTEMPT_LIMIT_REACHED before maintenance was judged (run
    // 43928667230 on dd6803c5). may_start's own answer is read beside the start's, so a refusal says which rule refused.
    const keluarMulai = sqlSkrip(`begin;
set local session_replication_role = replica;
create temp table j16 on commit drop as select aa.* from public.assessment_assignments aa
  join public.assessment_definitions d on d.id = aa.assessment_definition_id
 where aa.institution_id = ${lit(siklus)} and d.mode = 'PRE_TEST' and aa.status = 'OPEN' order by aa.id limit 1;
create temp table j16d on commit drop as select d.* from public.assessment_definitions d where d.id = (select assessment_definition_id from j16);
update j16d set id = gen_random_uuid(), title = title || ' (jalan J1.6)';
update j16d set lineage_root_definition_id = id;
insert into public.assessment_definitions select * from j16d;
update j16 set id = gen_random_uuid(), assessment_definition_id = (select id from j16d);
insert into public.assessment_assignments select * from j16;
set local session_replication_role = origin;
-- A3 (S11; A3-M01): every signed-in request carries its Auth session; a start with none is no writer and is refused
-- first. The learner's claims are given one, as the app's own token gives it
select set_config('j16.sesi', gen_random_uuid()::text, true);
create function pg_temp.j16_mulai() returns text language plpgsql as $c$
declare s text; d text;
begin
  perform set_config('request.jwt.claims', json_build_object('sub', (select id from auth.users where email = ${lit(MURID.email)}), 'role', 'authenticated', 'session_id', (select current_setting('j16.sesi')))::text, true);
  perform public.start_learning_session((select id from j16));
  return 'OK';
exception when others then get stacked diagnostics s = returned_sqlstate, d = pg_exception_detail; return s || ':' || coalesce(d, '');
end $c$;
select 'klaim|' || set_config('request.jwt.claims', json_build_object('sub', (select id from auth.users where email = ${lit(MURID.email)}), 'role', 'authenticated', 'session_id', (select current_setting('j16.sesi')))::text, true);
select 'boleh|' || (select m.reason from public.may_start_assessment((select id from j16)) m);
select 'mulai|' || pg_temp.j16_mulai();
rollback;`);
    const mulai = keluarMulai.find((l) => l.startsWith("mulai|"))?.slice(6) ?? "no answer";
    const boleh = keluarMulai.find((l) => l.startsWith("boleh|"))?.slice(6) ?? "no answer";
    harus(rec, mulai === "PR040:MAINTENANCE_PLACE", `a new start in the school is refused PR040 MAINTENANCE_PLACE (${mulai}; may_start: ${boleh})`);
    // (iii) R-1: another school's learner is unaffected: no notice, no redirect
    await lain.page.goto(`${APP}/belajar`, { waitUntil: "networkidle" });
    harus(rec, jalan(lain.page) === "/belajar" && !(await lain.page.locator('[data-pemeliharaan="1"]').first().isVisible().catch(() => false)),
      `another school's learner is unaffected: on ${jalan(lain.page)}, no maintenance notice`);
    // the admin ends it
    await a.page.goto(`${APP}/konfigurasi/pemeliharaan?ubah=${jendela}#jendela-${jendela}`, { waitUntil: "networkidle" });
    const lagi = a.page.locator(`li[data-jendela="${jendela}"][data-terbuka]`);
    // B4: the act asks first, in place. A2b C-6: a planned window under way opens «Akhiri sekarang» already asking (its
    // confirmation drawn open, the reason inside it); anything else asks when its opener is pressed
    if (!(await lagi.locator("[data-bahaya-tanya]").count())) await lagi.locator("[data-bahaya-buka]").click();
    await lagi.locator('[data-bahaya-tanya] input[name="alasan"]').fill("Selesai (W6.10)");
    await lagi.locator('button[name="aksi"][value="AKHIRI"]').click();
    await a.page.waitForURL((u) => u.searchParams.has("hasil"), { timeout: SLOW }).catch(() => {});
    harus(rec, sql(`select (ended_at is not null)::text from public.maintenance_windows where id = ${lit(jendela)}`) === "true", "the window has ended");
    await g.page.goto(`${APP}/mengajar`, { waitUntil: "networkidle" });
    harus(rec, jalan(g.page) === "/mengajar" && !(await g.page.locator('[data-pemeliharaan="1"]').first().isVisible().catch(() => false)),
      `after it ends the teacher works again, the notice gone (${jalan(g.page)})`);
  } finally {
    // never leave a window open for the rest of the run
    try { if (sql(`select (ended_at is null)::text from public.maintenance_windows where id = ${lit(jendela)}`) === "true") sql(`update public.maintenance_windows set ended_at = now(), end_reason = 'W6.10 cleanup' where id = ${lit(jendela)}`); } catch (e) { rec.catatan.push(`!! cleanup: ${e.message}`); }
    await a.context.close(); await g.context.close(); await m.context.close(); await lain.context.close();
  }
});

await step("J2.18", "«Lupa password»: the resend countdown, for a real account beside a name nobody holds, holds then frees «Kirim ulang kode», and a resend starts it again, alike", async (rec) => {
  const buka = async () => { const c = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "id-ID" }); return { c, page: await c.newPage() }; };
  const nyata = await buka();
  const asing = await buka();
  try {
    await mintaKodePemulihan(nyata.page, APP, GURU.email);
    await mintaKodePemulihan(asing.page, APP, `tidak-ada-${Date.now()}`);
    const r = await periksaHitungMundur([{ nama: "real account", page: nyata.page }, { nama: "nobody", page: asing.page }]);
    for (const j of r.jejak) rec.catatan.push(`.. ${j}`);
    harus(rec, r.ok && r.masalah.length === 0, r.masalah.length ? r.masalah.join("; ") : "the two screens held, counted down, came free and answered a resend alike");
    await shot(nyata.page, rec, "kirim-ulang");
  } finally { await nyata.c.close(); await asing.c.close(); }
});

await step("J1.8", "an evaluation persona is kept out of identity: viewing as each persona the Hub offers, no page asks a device question or shows a password, a PIN, a username, a PINTAR ID or activation", async (rec) => {
  sql("update public.evaluation_sessions set ended_at = now(), ended_reason = 'EXITED' where ended_at is null");
  const s = await masuk(browser, PENILAI);
  await s.page.goto(`${APP}/evaluasi`, { waitUntil: "networkidle" });
  const n = await s.page.locator('form[action*="/api/evaluation/assume"] button').count();
  if (!harus(rec, n >= 1, `the Hub offers ${n} persona(s) to view as`)) return;
  const IDENTITAS = /PINTAR ID|Nama pengguna|Username|Komputer siapa ini|Buat PIN|PIN pribadi|Aktifkan akun/i;
  for (let i = 0; i < n; i++) {
    await s.page.goto(`${APP}/evaluasi`, { waitUntil: "networkidle" });
    const tombol = s.page.locator('form[action*="/api/evaluation/assume"] button').nth(i);
    const siapa = (await tombol.innerText()).replace(/\s+/g, " ").trim().slice(0, 60);
    await tombol.click();
    await s.page.waitForURL((u) => u.pathname !== "/evaluasi", { timeout: SLOW });
    await s.page.waitForLoadState("networkidle");
    const rumah = jalan(s.page);
    const temuan = [];
    for (const ke of ["/", rumah, "/akun", "/perangkat"]) {
      await s.page.goto(`${APP}${ke}`, { waitUntil: "networkidle" });
      const di = jalan(s.page);
      const teks = (await s.page.locator("main").innerText().catch(() => "")).replace(/\s+/g, " ");
      const sandi = await s.page.locator('input[type="password"], #pin, input[name="pin"], input[name="username"]').count();
      const keAktivasi = await s.page.locator('a[href^="/aktifkan"]').count();
      if (di === "/perangkat") temuan.push(`${ke} asks the device question`);
      if (sandi > 0) temuan.push(`${ke} → ${di} draws ${sandi} identity field(s)`);
      if (keAktivasi > 0) temuan.push(`${ke} → ${di} links to activation`);
      if (ke === "/akun") {
        // the account page refuses, and says why (its own sentence names what a persona has none of)
        if (!/tidak tersedia dalam MODE PERAGAAN/.test(teks)) temuan.push(`/akun → ${di} is not the demonstration refusal: «${teks.slice(0, 160)}»`);
        continue;
      }
      const m = IDENTITAS.exec(teks);
      if (m) temuan.push(`${ke} → ${di} says «${m[0]}»: «${teks.slice(Math.max(0, m.index - 80), m.index + 120)}»`);
    }
    harus(rec, temuan.length === 0, `as «${siapa}» (home ${rumah}): ${temuan.length ? temuan.join("; ") : "no device question, identity field or link to activation on /, the home or /perangkat, and /akun refuses with its reason"}`);
    await s.page.goto(`${APP}/belajar`, { waitUntil: "networkidle" });
    const band = s.page.locator('[role="region"][aria-label="MODE PERAGAAN"]');
    if (await band.count()) {
      await band.getByRole("button", { name: "Keluar dari peragaan" }).click();
      await s.page.waitForURL((u) => u.pathname === "/evaluasi", { timeout: SLOW }).catch(() => {});
    } else {
      sql("update public.evaluation_sessions set ended_at = now(), ended_reason = 'EXITED' where ended_at is null");
    }
  }
  await shot(s.page, rec, "persona");
  await s.context.close();
});

// LAST: it changes the head of department's recovery and ends their sessions; nothing after it needs them
await step("J2.12", "the PIN recovery ladder (an hour, four hours, suspended) by the screens, then the school admin's assisted reset on Keamanan akun ends the person's session", async (rec) => {
  const id = sql(`select p.pintar_id from auth.users u join public.accounts a on a.auth_user_id = u.id join public.persons p on p.id = a.person_id where u.email = ${lit(HOD.email)}`);
  if (!harus(rec, /^[A-Z0-9]{8}$/.test(id), `the head of department's PINTAR ID is known (${id})`)) return;
  const lewat = () => sql(`update public.recovery_ladder set locked_until = clock_timestamp() - interval '1 second' where typed_id = ${lit(id)}`);
  const tetap = await masuk(browser, HOD);
  await tetap.page.goto(`${APP}/pimpinan`, { waitUntil: "networkidle" });
  harus(rec, jalan(tetap.page) === "/pimpinan", `the head of department is signed in elsewhere (${jalan(tetap.page)})`);
  const c = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "id-ID" });
  const page = await c.newPage();
  await page.goto(`${APP}/masuk/lupa`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Pakai PINTAR ID dan PIN" }).click();
  // three wrong PINs. The device's own pace («Tunggu N detik/menit») is a separate safeguard, not the ladder this step
  // walks: it is cleared before each try (as BOB28-A02 asks each try from its own address), and if it still answers, it
  // is waited out and the try made again
  const tiga = async () => {
    let teks = "";
    for (let i = 0; i < 3; i++) {
      for (let ulang = 0; ulang < 4; ulang++) {
        sql("delete from public.identity_attempts where scope = 'RECOVERY_PIN'");
        if (!(await page.locator("#pin").isVisible().catch(() => false))) {
          await shot(page, rec, "tangga-tanpa-pin");
          rec.catatan.push(`.. no PIN field on the screen: «${(await page.locator("main").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 200)}» buttons: ${(await page.locator("main button").evaluateAll((xs) => xs.map((x) => x.textContent.trim()))).join(" | ")}`);
          throw new Error("the PIN field is gone");
        }
        await page.locator("#id").fill(id, { timeout: SLOW });
        await page.locator("#pin").fill("0000", { timeout: SLOW });
        await page.getByRole("button", { name: "Lanjut", exact: true }).click({ timeout: SLOW });
        await page.locator("#pin-err").waitFor({ timeout: SLOW });
        await page.waitForTimeout(300);
        teks = (await page.locator("#pin-err").innerText()).trim();
        // only the device's own pace; the ladder's lock speaks of its hours too, and is what this step counts
        const tunggu = /^Terlalu banyak percobaan dari perangkat ini/.test(teks) ? /Tunggu (\d+) (detik|menit)/.exec(teks) : null;
        if (!tunggu) break;
        rec.catatan.push(`.. the device's pace: «${teks.slice(0, 80)}», waited`);
        await page.waitForTimeout((Number(tunggu[1]) * (tunggu[2] === "menit" ? 60 : 1) + 1) * 1000);
      }
    }
    return teks;
  };
  const tangga = () => sql(`select level || '|' || coalesce((locked_until > now())::text, 'f') || '|' || (suspended_at is not null)::text from public.recovery_ladder where typed_id = ${lit(id)}`);
  const satu = await tiga();
  const t1 = tangga();
  harus(rec, t1 === "1|true|false", `three wrong PINs lock it for the first rung (ladder ${t1}): «${satu.slice(0, 120)}»`);
  lewat();
  const dua = await tiga();
  const t2 = tangga();
  harus(rec, t2 === "2|true|false", `after that lock passes, three more lock it for the second, longer rung (ladder ${t2}): «${dua.slice(0, 120)}»`);
  lewat();
  const tigaKali = await tiga();
  const t3 = tangga();
  harus(rec, t3.endsWith("|true") && t3.split("|")[2] === "true", `three more suspend it (ladder ${t3}): «${tigaKali.slice(0, 120)}»`);
  harus(rec, await page.getByRole("button", { name: /email/i }).first().isVisible().catch(() => false) || /email/i.test(tigaKali), "the screen points to email recovery, which always works");
  await shot(page, rec, "tangga-pin");
  await c.close();
  // the school admin's assisted reset
  const a = await masuk(browser, ADMIN);
  await a.page.goto(`${APP}/konfigurasi/keamanan`, { waitUntil: "networkidle" });
  const kotak = a.page.locator('section[aria-labelledby="pin-keamanan-pin"]');
  await kotak.locator('input[name="id"]').fill(id);
  await kotak.getByRole("button", { name: "Lihat", exact: true }).click();
  await kotak.locator('input[name="alasan"]').waitFor({ timeout: SLOW });
  rec.catatan.push(`.. the record: «${(await kotak.locator("p").first().innerText()).replace(/\s+/g, " ").slice(0, 140)}»`);
  await kotak.locator('input[name="alasan"]').fill("Pemiliknya meminta bantuan (W6.10)");
  await kotak.getByRole("button", { name: "Atur ulang pemulihan PIN" }).click();
  const hasil = a.page.getByText(/sudah diatur ulang/);
  await hasil.waitFor({ timeout: SLOW }).catch(() => {});
  harus(rec, await hasil.isVisible().catch(() => false), "the admin is told the recovery is reset and every session of its owner ended");
  await shot(a.page, rec, "atur-ulang");
  await tetap.page.goto(`${APP}/pimpinan`, { waitUntil: "networkidle" });
  harus(rec, jalan(tetap.page) === "/masuk", `the head of department's other session is ended (${jalan(tetap.page)})`);
  await a.context.close(); await tetap.context.close();
});

// «Mulai» (MULAI-REFUSAL-UNIT-SPEC): one refused press WITH JavaScript, as a learner's browser makes it. A fresh Uji Cepat
// to the learning-cycle class; its start screen drawn; the only attempt used elsewhere through the product; then pressed.
await step("MULAI-J1", "a «Mulai» the database refuses, pressed with JavaScript, says why on the screen it came from, never an error page", async (rec) => {
  const sebagaiOrang = (email, perintah) => sqlSkrip(`begin;
select set_config('request.jwt.claims', json_build_object('sub', u.id, 'role', 'authenticated', 'session_id', md5('jalan-sesi:' || u.id::text)::uuid)::text, true) is not null from auth.users u where u.email = ${lit(email)};
set local role authenticated;
${perintah}
commit;`);
  const [kelas, modul] = sql(`select la.node_id || ',' || d.module_id from public.learning_assignments la
    join public.assessment_assignments aa on aa.learning_assignment_id = la.id join public.assessment_definitions d on d.id = aa.assessment_definition_id
    join public.institutions i on i.id = la.institution_id where i.slug like 'synth-siklus-%' and d.mode = 'PRE_TEST' and la.status = 'ACTIVE' order by la.id limit 1`).split(",");
  if (!harus(rec, /^[0-9a-f-]{36}$/.test(kelas ?? "") && /^[0-9a-f-]{36}$/.test(modul ?? ""), "the learning-cycle class and its chapter are there")) return;
  const q = /\([0-9a-f-]{36},([0-9a-f-]{36})\)/.exec(sebagaiOrang(GURU_SIKLUS.email, `select public.launch_quick_assessment(${lit(kelas)}::uuid, ${lit(modul)}::uuid, 3, 15)::text;`).join(" "))?.[1] ?? "";
  if (!harus(rec, q !== "", "the teacher opens an Uji Cepat to the class")) return;
  const s = await masuk(browser, MURID);
  await s.page.goto(`${APP}/belajar/asesmen/${q}`, { waitUntil: "networkidle" });
  const mulai = s.page.getByRole("button", { name: /^Mulai / });
  if (!harus(rec, (await mulai.count()) === 1, "its start screen offers «Mulai»")) { await s.context.close(); return; }
  // one answer (a sitting with none cannot be handed in), then handed in
  sebagaiOrang(MURID.email, `do $j$ declare v uuid; r record; begin v := public.start_learning_session(${lit(q)});
  for r in select id from public.presented_items where session_id = v order by position limit 1 loop
    begin perform public.record_answer(r.id, 1, '{"posisi": 1}'::jsonb); exception when others then perform public.record_answer(r.id, 1, '{"posisi": [1]}'::jsonb); end;
  end loop;
  perform public.finish_my_session(v, null); end $j$;`);
  await mulai.click();
  const judul = s.page.locator(".pin-refusal h1");
  await judul.waitFor({ state: "visible", timeout: SLOW }).catch(() => {});
  const kata = (await judul.innerText().catch(() => "")).trim();
  harus(rec, kata === "Kesempatan untuk asesmen ini sudah terpakai semua.", `the screen says why («${kata || (await s.page.locator("main").innerText().catch(() => "")).slice(0, 120)}»)`);
  harus(rec, jalan(s.page) === `/belajar/asesmen/${q}` && new URL(s.page.url()).searchParams.get("mulai") === "ditolak", `it stays on the screen it came from (${jalan(s.page)})`);
  harus(rec, (await s.page.getByRole("button", { name: /^Mulai / }).count()) === 0, "and «Mulai» is not drawn again");
  await shot(s.page, rec, "mulai-ditolak");
  await s.context.close();
});

// THE ASSESSMENT PAGE ACROSS DEVICES, TABS AND PEOPLE (assessment continuity; acceptance cases 1, 2, 9 to 11, 15). The
// learning-cycle class's two learners: the email learner and the classroom card 7002. Each step opens its own Uji Cepat
// through the product. Every step compares the screen with public.responses.
const KARTU = { nomor: "7002", pin: "1357", email: "card-7002@cards.synthetic.pintar.test" };
function ujiCepatBaru() {
  const [kelas, modul] = sql(`select la.node_id || ',' || d.module_id from public.learning_assignments la
    join public.assessment_assignments aa on aa.learning_assignment_id = la.id join public.assessment_definitions d on d.id = aa.assessment_definition_id
    join public.institutions i on i.id = la.institution_id where i.slug like 'synth-siklus-%' and d.mode = 'PRE_TEST' and la.status = 'ACTIVE' order by la.id limit 1`).split(",");
  const keluaran = sqlSkrip(`begin;
select set_config('request.jwt.claims', json_build_object('sub', u.id, 'role', 'authenticated', 'session_id', md5('jalan-sesi:' || u.id::text)::uuid)::text, true) is not null from auth.users u where u.email = ${lit(GURU_SIKLUS.email)};
set local role authenticated;
select public.launch_quick_assessment(${lit(kelas)}::uuid, ${lit(modul)}::uuid, 3, 15)::text;
commit;`).join(" ");
  return /\([0-9a-f-]{36},([0-9a-f-]{36})\)/.exec(keluaran)?.[1] ?? "";
}
/** «question:number:position:final» of every answer row of this person's sitting of `q`, in the order written. */
const baris = (q, email) => sql(`select coalesce(string_agg(x.position || ':' || r.client_seq || ':' || (r.value->>'pilihan') || ':' || case when r.is_final then 'f' else 'n' end, ' ' order by x.position, r.generasi, r.client_seq), '')
  from public.responses r join public.presented_items x on x.id = r.presented_item_id join public.assessment_sessions s on s.id = x.session_id
  join public.accounts a on a.person_id = s.person_id join auth.users u on u.id = a.auth_user_id where s.assessment_assignment_id = ${lit(q)} and u.email = ${lit(email)}`);
/** Whether `baris` holds a row of question 2: matched where an entry starts, never inside another number. */
const adaSoal2 = (t) => /(^| )2:/.test(t);
/** The counted answer's letter for question `n`, as scoring reads it. */
const dihitung = (q, email, n) => sql(`select coalesce((select fr.value->>'pilihan' from public.assessment_sessions s join public.accounts a on a.person_id = s.person_id join auth.users u on u.id = a.auth_user_id,
  lateral public.session_final_responses(s.id) fr join public.presented_items x on x.id = fr.presented_item_id where s.assessment_assignment_id = ${lit(q)} and u.email = ${lit(email)} and x.position = ${n}), '')`);
const tertahan = (page) => page.evaluate(() => Object.keys(window.localStorage).filter((k) => k.startsWith("pintar.outbox.")).length);
const tunggu = async (fn) => { for (let k = 0; k < 40 && !(await fn()); k += 1) await new Promise((r) => setTimeout(r, 250)); return fn(); };
const adaSoal = (page) => page.locator("h2.pin-stem").first().waitFor({ state: "visible", timeout: SLOW });
const opsi = (page, i) => page.locator("ul.pin-opsi button.pin-op").nth(i);
const terpilih = async (page) => {
  const semua = await page.locator("ul.pin-opsi button.pin-op").evaluateAll((els) => els.map((e) => e.getAttribute("aria-pressed") === "true"));
  return semua.indexOf(true);
};
async function simpan(page, i) {
  await opsi(page, i).click();
  await page.getByRole("button", { name: "Simpan jawaban ini", exact: true }).click();
}
const tersimpanTampil = (page) => page.getByRole("button", { name: "Tersimpan", exact: true }).waitFor({ state: "visible", timeout: SLOW }).then(() => true, () => false);
async function pindah(page, tombol) {
  const lama = await page.locator("h2.pin-stem").first().innerText();
  await page.getByRole("button", { name: tombol, exact: true }).click();
  await page.waitForFunction((p) => document.querySelector("h2.pin-stem")?.innerText !== p, lama, { timeout: SLOW });
}
const berikut = (page) => pindah(page, "Berikutnya");
/** The player of `q`: started, or taken back on this session with «Lanjutkan di sini». */
async function bukaPemain(page, q) {
  await page.goto(`${APP}/belajar/asesmen/${q}`, { waitUntil: "networkidle" });
  const mulai = page.getByRole("button", { name: /^Mulai / });
  const lanjut = page.getByRole("button", { name: "Lanjutkan di sini", exact: true });
  if (await mulai.count()) await mulai.first().click();
  else if (await lanjut.count()) await lanjut.first().click();
  await adaSoal(page);
}
/** Every request that writes fails as a lost network would, on this page alone. */
const putus = (page) => page.route("**/*", (r) => (r.request().method() === "POST" ? r.abort("internetdisconnected") : r.continue()));
async function sambung(page) {
  await page.unroute("**/*");
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
}
async function masukKartu(page) {
  await page.goto(`${APP}/masuk`, { waitUntil: "networkidle" });
  await page.getByRole("button", { name: "Gunakan kartu kelas" }).click();
  await page.locator("#kartu").fill(KARTU.nomor);
  await page.locator("#pin").fill(KARTU.pin);
  await page.getByRole("button", { name: "Masuk dengan kartu" }).click();
  await page.waitForURL((u) => u.pathname !== "/masuk", { timeout: SLOW });
  await page.waitForLoadState("networkidle");
}
async function masukEmail(page, p) {
  await page.goto(`${APP}/masuk`, { waitUntil: "networkidle" });
  await page.locator("#identitas").fill(p.email);
  await page.locator("#password").fill(p.password);
  await page.getByRole("button", { name: "Masuk", exact: true }).click();
  await page.waitForURL((u) => u.pathname !== "/masuk", { timeout: SLOW });
  if (jalan(page) === "/perangkat") {
    await page.locator('input[type="radio"][name="mode"][value="SHARED"]').check();
    await page.getByRole("button", { name: "Simpan pilihan" }).click();
    await page.waitForURL((u) => u.pathname !== "/perangkat", { timeout: SLOW });
  }
  await page.waitForLoadState("networkidle");
}
async function keluar(page) {
  await page.goto(`${APP}/belajar`, { waitUntil: "networkidle" });
  const lewati = page.getByRole("button", { name: /Lewati tur|Lewati|Tutup tur/ }).first();
  if (await lewati.isVisible().catch(() => false)) await lewati.click().catch(() => {});
  await page.getByRole("button", { name: "Keluar", exact: true }).first().click();
  await page.waitForURL((u) => u.pathname === "/", { timeout: SLOW });   // the sign-out route answers with the first page
}
const lihat = (page) => page.evaluate(() => { window.dispatchEvent(new Event("focus")); document.dispatchEvent(new Event("visibilitychange")); });
const layar = async (page) => (await page.locator("body").innerText()).replace(/\s+/g, " ");

await step("SESI-J1", "two devices: an answer held on the first is not sent over the newer one saved on the second, and the first says so", async (rec) => {
  const q = ujiCepatBaru();
  if (!harus(rec, q !== "", "the teacher opens an Uji Cepat to the class")) return;
  const d1 = await masuk(browser, MURID), d2 = await masuk(browser, MURID);
  await bukaPemain(d1.page, q);
  await simpan(d1.page, 0);
  harus(rec, await tersimpanTampil(d1.page), "question 1 saved on the first device");
  await berikut(d1.page);
  await putus(d1.page);
  await simpan(d1.page, 0);
  await d1.page.locator("[data-luring]").waitFor({ timeout: SLOW }).catch(() => {});
  harus(rec, (await tertahan(d1.page)) === 1 && !adaSoal2(baris(q, MURID.email)), `question 2 held on the first device, no row (${baris(q, MURID.email)})`);
  await bukaPemain(d2.page, q);   // opens at question 2, the first without a saved answer
  await simpan(d2.page, 1);
  harus(rec, await tersimpanTampil(d2.page), "question 2 saved on the second device, another answer");
  const benar = dihitung(q, MURID.email, 2);
  await sambung(d1.page);
  const kabar = d1.page.locator("[data-diganti]");
  harus(rec, await kabar.waitFor({ timeout: SLOW }).then(() => true, () => false), "the first device says a later answer is saved");
  harus(rec, (await kabar.innerText().catch(() => "")).includes("Soal 2:"), `and names question 2 («${(await kabar.innerText().catch(() => "")).slice(0, 160)}»)`);
  harus(rec, (await tertahan(d1.page)) === 0 && dihitung(q, MURID.email, 2) === benar, `the newer answer is still the one counted (${baris(q, MURID.email)})`);
  await shot(d1.page, rec, "jawaban-lebih-baru");
  // taken back on the first device: the notice is still there, the server's answer is the one shown
  await bukaPemain(d1.page, q);   // opens at question 3
  await pindah(d1.page, "Kembali");
  harus(rec, (await kabar.count()) === 1, "the notice is still there after the page is opened again");
  harus(rec, (await terpilih(d1.page)) === 1 && (await tersimpanTampil(d1.page)), "question 2 shows the answer that is counted, as saved");
  await berikut(d1.page);
  await d1.page.getByRole("button", { name: "Kumpulkan", exact: true }).click();
  harus(rec, await d1.page.evaluate(() => Boolean(document.activeElement?.hasAttribute("data-diganti"))), "the first «Kumpulkan» stops at the notice and moves focus to it");
  await d1.page.getByRole("button", { name: "Mengerti", exact: true }).click();
  await d1.page.getByRole("button", { name: "Kumpulkan", exact: true }).click();
  await d1.page.getByRole("button", { name: "Kumpulkan", exact: true }).last().click();
  harus(rec, await d1.page.waitForURL((u) => u.pathname !== `/belajar/asesmen/${q}` || u.search !== "", { timeout: 60000 }).then(() => true, () => false) || (await d1.page.locator("h2.pin-stem").count()) === 0, "after «Mengerti» the hand-in goes through");
  harus(rec, dihitung(q, MURID.email, 2) === benar, `question 2 as counted after the hand-in (${baris(q, MURID.email)})`);
  await d1.context.close(); await d2.context.close();
});

await step("SESI-J2", "two tabs: the newer answer stays, and the first tab never shows its own as saved", async (rec) => {
  const q = ujiCepatBaru();
  if (!harus(rec, q !== "", "the teacher opens an Uji Cepat to the class")) return;
  const d = await masuk(browser, MURID);
  await bukaPemain(d.page, q);
  const lain = await d.context.newPage();   // both open before anything is held: a page sends what is held when it opens
  await bukaPemain(lain, q);
  await putus(d.page);
  await simpan(d.page, 0);
  await d.page.locator("[data-luring]").waitFor({ timeout: SLOW }).catch(() => {});
  harus(rec, (await tertahan(d.page)) === 1 && baris(q, MURID.email) === "", "the first tab holds its answer");
  // the browser says it is back while requests still do not get through: the page tries, fails, and stays offline
  await d.page.evaluate(() => window.dispatchEvent(new Event("online")));
  await d.page.waitForTimeout(2000);
  harus(rec, (await d.page.locator("[data-luring]").count()) === 1 && (await tertahan(d.page)) === 1, "a resend that cannot get through keeps the offline line");
  await simpan(lain, 1);
  harus(rec, await tersimpanTampil(lain), "the second tab saves another answer");
  const benar = dihitung(q, MURID.email, 1);
  await sambung(d.page);
  harus(rec, await d.page.locator("[data-diganti]").waitFor({ timeout: SLOW }).then(() => true, () => false), "the first tab says a later answer is saved");
  await d.page.waitForTimeout(1500);
  harus(rec, (await terpilih(d.page)) === 1, "the first tab shows the answer that is counted, not its own");
  harus(rec, (await tertahan(d.page)) === 0 && dihitung(q, MURID.email, 1) === benar && !baris(q, MURID.email).startsWith("1:1:"), `the newer answer stays counted and the older is never written (${baris(q, MURID.email)})`);
  await d.context.close();
});

await step("SESI-J6", "two tabs: a choice on a tab that has not seen the newer answer takes a new number, does not replace it, and says so; chosen again, it counts", async (rec) => {
  const q = ujiCepatBaru();
  if (!harus(rec, q !== "", "the teacher opens an Uji Cepat to the class")) return;
  const d = await masuk(browser, MURID);
  await bukaPemain(d.page, q);
  const lain = await d.context.newPage();
  await bukaPemain(lain, q);
  await simpan(lain, 1);
  harus(rec, await tersimpanTampil(lain), "the second tab saves an answer");
  const benar = dihitung(q, MURID.email, 1);
  harus(rec, (await terpilih(d.page)) === -1, "the first tab has not read it");
  await simpan(d.page, 0);
  harus(rec, await d.page.locator("[data-diganti]").waitFor({ timeout: SLOW }).then(() => true, () => false), "the first tab says a later answer is saved");
  await tunggu(async () => (await terpilih(d.page)) === 1);   // the read after the refusal brings it
  harus(rec, (await terpilih(d.page)) === 1, "it shows the answer that is counted, not its own");
  harus(rec, dihitung(q, MURID.email, 1) === benar && /(^| )1:2:[^:]+:n/.test(baris(q, MURID.email)), `stored under a new number and not counted (${baris(q, MURID.email)})`);
  await simpan(d.page, 0);
  harus(rec, await tersimpanTampil(d.page), "chosen again over what is shown, it is saved");
  harus(rec, dihitung(q, MURID.email, 1) !== benar, `and counted (${baris(q, MURID.email)})`);
  await d.context.close();
});

await step("SESI-J7", "a reload between choosing and sending: the held choice and a second one chosen after the reload are both sent, and the second counts", async (rec) => {
  const q = ujiCepatBaru();
  if (!harus(rec, q !== "", "the teacher opens an Uji Cepat to the class")) return;
  const d = await masuk(browser, MURID);
  await bukaPemain(d.page, q);
  await putus(d.page);
  await simpan(d.page, 0);
  await d.page.locator("[data-luring]").waitFor({ timeout: SLOW }).catch(() => {});
  harus(rec, (await tertahan(d.page)) === 1 && baris(q, MURID.email) === "", "the first choice is held, no row");
  await d.page.reload({ waitUntil: "networkidle" });   // pages load; only what writes still fails
  await adaSoal(d.page);
  await simpan(d.page, 1);
  await d.page.waitForTimeout(1500);
  harus(rec, baris(q, MURID.email) === "", "the second choice is held too");
  await sambung(d.page);
  harus(rec, await tersimpanTampil(d.page), "once connected, it shows as saved");
  await d.page.waitForTimeout(1500);
  const huruf = (await terpilih(d.page));
  harus(rec, huruf === 1 && (await tertahan(d.page)) === 0, "the second choice is the one shown, nothing left held");
  harus(rec, /(^| )1:2:[^:]+:f/.test(baris(q, MURID.email)) && (await d.page.locator("[data-diganti]").count()) === 0, `the second choice counts, with no «later answer» notice (${baris(q, MURID.email)})`);
  await d.context.close();
});

/** The reply to every request of this page that carries an answer is lost on the way back, until the returned function
 *  is called: PINTAR has the answer, the page never hears, however often it sends it. The page's other requests (the
 *  question seen, how the sitting stands, what is saved) are not touched, whichever of them goes first. */
async function balasanHilang(page) {
  let hilang = true;
  await page.route("**/*", async (r) => {
    // the page's own probe for the network never gets through, so its resend cannot run ahead of the read
    if (r.request().method() === "HEAD") return r.abort("internetdisconnected");
    // «posisi» is the chosen option: of this page's requests only the save carries it
    if (!hilang || r.request().method() !== "POST" || !r.request().postData()?.includes('"posisi"')) return r.continue();
    await r.fetch();
    await r.abort("connectionreset");
  });
  return () => { hilang = false; };
}
/** A Pemetaan Awal of the learning-cycle school that this learner can still answer (a tap saves at once there; no «Simpan»).
 *  A finished one is refused here, out loud: its page draws no question, and a wait for one says nothing of the cause. */
const petaAwal = (siapa) => {
  const [id, keadaan] = sql(`select aa.id || ' ' || coalesce((select s.status::text from public.assessment_sessions s where s.assessment_assignment_id = aa.id and s.person_id = a.person_id order by s.created_at desc limit 1), '-')
  from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id and d.mode = 'PRE_TEST'
  join public.learning_assignments la on la.id = aa.learning_assignment_id and la.status = 'ACTIVE' join public.memberships m on m.node_id = la.node_id and m.valid_to is null
  join public.enrollments e on e.id = m.enrollment_id join public.accounts a on a.person_id = e.person_id join auth.users u on u.id = a.auth_user_id
  where u.email = ${lit(siapa.email)} and not d.is_ad_hoc order by aa.id limit 1`).split(" ");
  if (!id || !["-", "CREATED", "IN_PROGRESS", "PAUSED"].includes(keadaan)) throw new Error(`no open Pemetaan Awal for this learner (${siapa.email}: ${id ? keadaan : "none given"})`);
  return id;
};
/** every counted answer of the learner's sitting, as «position:option» */
const terhitung = (q, email) => sql(`select coalesce(string_agg(x.position || ':' || (fr.value->>'pilihan'), ' ' order by x.position), '') from public.assessment_sessions s
  join public.accounts a on a.person_id = s.person_id join auth.users u on u.id = a.auth_user_id, lateral public.session_final_responses(s.id) fr
  join public.presented_items x on x.id = fr.presented_item_id where s.assessment_assignment_id = ${lit(q)} and u.email = ${lit(email)}`);

for (const [jenis, ketuk] of [["cepat", false], ["peta", true]]) {
  // Run as a whole, J6.4 above finishes MURID's Pemetaan Awal, and the seed holds one for that class: the mapping variants
  // are sat by the class's teacher, who is enrolled in it too and whose own sitting no step before these takes
  const siapa = ketuk ? GURU_SIKLUS : MURID;
  const pilihDanSimpan = async (page, i) => { if (ketuk) await opsi(page, i).click(); else await simpan(page, i); };
  const buka = () => (ketuk ? petaAwal(siapa) : ujiCepatBaru());
  const bukaHalaman = async (page, q) => {
    if (!ketuk) return bukaPemain(page, q);
    await page.goto(`${APP}/belajar/${sql(`select learning_assignment_id from public.assessment_assignments where id = ${lit(q)}`)}/pemetaan`, { waitUntil: "networkidle" });
    const mulai = page.getByRole("button", { name: /^Mulai|^Lanjutkan/ });
    if (await mulai.count() && !(await page.locator("h2.pin-stem").count())) await mulai.first().click();
    await adaSoal(page);
  };

  await step(`SESI-J8-${jenis}`, "a choice whose reply is lost, then the tab looked at again: the page stands and shows it", async (rec) => {
    const q = buka();
    if (!harus(rec, q !== "", "a sitting is open to the learner")) return;
    const d = await masuk(browser, siapa);
    const galat = [];
    d.page.on("pageerror", (e) => galat.push(e.message));
    await bukaHalaman(d.page, q);
    await balasanHilang(d.page);
    await pilihDanSimpan(d.page, 0);
    harus(rec, await tunggu(() => baris(q, siapa.email) !== ""), `PINTAR has the answer (${baris(q, siapa.email)})`);
    await lihat(d.page);
    await d.page.waitForTimeout(2500);
    harus(rec, (await d.page.locator("h2.pin-stem").count()) === 1 && (await d.page.locator("ul.pin-opsi button.pin-op").count()) > 1, "the question and its options are still on the page");
    harus(rec, (await terpilih(d.page)) === 0 && galat.length === 0, `the choice is shown, and the page threw nothing (${galat.join(" | ").slice(0, 160)})`);
    await d.context.close();
  });

  await step(`SESI-J10-${jenis}`, "a choice turned away because a newer one is saved is never said to be late, now or after a reload", async (rec) => {
    const q = buka();
    if (!harus(rec, q !== "", "a sitting is open to the learner")) return;
    const d = await masuk(browser, siapa);
    await bukaHalaman(d.page, q);
    const lain = await d.context.newPage();
    await bukaHalaman(lain, q);
    harus(rec, (await lain.locator("h2.pin-stem").first().innerText()) === (await d.page.locator("h2.pin-stem").first().innerText()), "both tabs show the same question");
    const sebelum = terhitung(q, siapa.email);
    await pilihDanSimpan(lain, 1);
    harus(rec, await tunggu(() => terhitung(q, siapa.email) !== sebelum), "the second tab's answer is saved");
    const benar = terhitung(q, siapa.email);
    const dulu = baris(q, siapa.email);
    await pilihDanSimpan(d.page, 0);
    await tunggu(() => baris(q, siapa.email) !== dulu);   // the reload below must find it stored
    await d.page.waitForTimeout(3000);
    harus(rec, terhitung(q, siapa.email) === benar, `the newer answer stays counted (${baris(q, siapa.email)})`);
    harus(rec, (await d.page.locator("[data-tidak-dinilai]").count()) === 0, "nothing says the answer was late");
    await d.page.reload({ waitUntil: "networkidle" });
    await d.page.waitForTimeout(1500);
    harus(rec, (await d.page.locator("[data-tidak-dinilai]").count()) === 0, "after a reload nothing says an answer was late");
    harus(rec, (await d.page.locator("[data-tidak-dipakai]").count()) === 1, "after a reload the page still says a choice was not counted because a newer one is saved");
    await d.context.close();
  });
}

await step("SESI-J9", "a choice made and not saved, then a newer one saved in another tab: the unsaved one gives way and «Kumpulkan» never counts it", async (rec) => {
  const q = ujiCepatBaru();
  if (!harus(rec, q !== "", "the teacher opens an Uji Cepat to the class")) return;
  const d = await masuk(browser, MURID);
  await bukaPemain(d.page, q);
  const lain = await d.context.newPage();
  await bukaPemain(lain, q);
  await opsi(d.page, 0).click();
  await simpan(lain, 1);
  harus(rec, await tersimpanTampil(lain), "the second tab saves another answer");
  const benar = dihitung(q, MURID.email, 1);
  await lihat(d.page);
  await tunggu(async () => (await terpilih(d.page)) === 1 && (await d.page.locator("[data-diganti]").count()) === 1);
  harus(rec, (await terpilih(d.page)) === 1, "looked at again, the first tab shows the saved answer");
  harus(rec, (await d.page.locator("[data-diganti]").count()) === 1, "and says its earlier choice was not sent");
  await pindah(d.page, "Berikutnya"); await pindah(d.page, "Berikutnya");
  const kumpul = async () => {
    await d.page.getByRole("button", { name: "Kumpulkan", exact: true }).click();
    await d.page.getByRole("button", { name: "Kumpulkan", exact: true }).last().click();
  };
  await kumpul();
  if (await d.page.getByRole("button", { name: "Mengerti", exact: true }).count()) { await d.page.getByRole("button", { name: "Mengerti", exact: true }).click(); await kumpul(); }
  await d.page.waitForTimeout(3000);
  harus(rec, dihitung(q, MURID.email, 1) === benar, `after the hand-in the newer answer is the one counted (${baris(q, MURID.email)})`);
  await d.context.close();
});

await step("SESI-J11", "a second choice made while the page's own earlier save was on its way is not dropped when the read finds that save", async (rec) => {
  const q = ujiCepatBaru();
  if (!harus(rec, q !== "", "the teacher opens an Uji Cepat to the class")) return;
  const d = await masuk(browser, MURID);
  await bukaPemain(d.page, q);
  const sampaikan = await balasanHilang(d.page);
  await simpan(d.page, 0);
  harus(rec, await tunggu(() => dihitung(q, MURID.email, 1) !== ""), `PINTAR has the first choice (${baris(q, MURID.email)})`);
  const pertama = dihitung(q, MURID.email, 1);
  await opsi(d.page, 1).click();
  await lihat(d.page);
  await d.page.waitForTimeout(2500);
  harus(rec, (await terpilih(d.page)) === 1 && (await d.page.locator("[data-diganti]").count()) === 0, "the second choice stays on screen, with no notice");
  sampaikan();
  await d.page.getByRole("button", { name: "Simpan jawaban ini", exact: true }).click();
  harus(rec, await tunggu(() => dihitung(q, MURID.email, 1) !== pertama), `saved, the second choice is the one counted (${baris(q, MURID.email)})`);
  harus(rec, (await d.page.locator("[data-diganti], [data-tidak-dipakai]").count()) === 0, "and nothing is said about it");
  await d.context.close();
});

await step("SESI-J12", "a choice not saved, a newer one saved elsewhere, and «Kumpulkan» pressed before any read: the older one is never sent, never counts, and the page says so", async (rec) => {
  const q = ujiCepatBaru();
  if (!harus(rec, q !== "", "the teacher opens an Uji Cepat to the class")) return;
  const d = await masuk(browser, MURID);
  await bukaPemain(d.page, q);
  const lain = await d.context.newPage();
  await bukaPemain(lain, q);
  await opsi(d.page, 0).click();
  await simpan(lain, 1);
  harus(rec, await tersimpanTampil(lain), "the second tab saves another answer");
  const benar = dihitung(q, MURID.email, 1);
  await pindah(d.page, "Berikutnya"); await pindah(d.page, "Berikutnya");
  const kumpul = async () => {
    await d.page.getByRole("button", { name: "Kumpulkan", exact: true }).click();
    await d.page.getByRole("button", { name: "Kumpulkan", exact: true }).last().click();
  };
  await kumpul();
  const kotak = d.page.locator("[data-diganti]");
  harus(rec, await kotak.waitFor({ timeout: SLOW }).then(() => true, () => false), "the first «Kumpulkan» stops at a notice");
  harus(rec, (await kotak.innerText()).includes("tidak dikirim"), `which says the earlier choice was not sent («${(await kotak.innerText()).replace(/\s+/g, " ")}»)`);
  harus(rec, dihitung(q, MURID.email, 1) === benar, `the newer answer stays counted (${baris(q, MURID.email)})`);
  await d.page.getByRole("button", { name: "Mengerti", exact: true }).click();
  await kumpul();
  await d.page.waitForTimeout(3000);
  harus(rec, dihitung(q, MURID.email, 1) === benar, `after the hand-in too (${baris(q, MURID.email)})`);
  await d.context.close();
});

await step("SESI-J13", "the reply to a save is lost, a newer answer is saved elsewhere, and the held one gives way after a reload: said as not used, never as not sent", async (rec) => {
  const q = ujiCepatBaru();
  if (!harus(rec, q !== "", "the teacher opens an Uji Cepat to the class")) return;
  const d = await masuk(browser, MURID);
  await bukaPemain(d.page, q);
  const sampaikan = await balasanHilang(d.page);
  await simpan(d.page, 0);
  harus(rec, await tunggu(() => dihitung(q, MURID.email, 1) !== "") && (await tertahan(d.page)) === 1, `PINTAR has the first choice and the page does not know (${baris(q, MURID.email)})`);
  const pertama = dihitung(q, MURID.email, 1);
  // another device: a tab of this one would share the held answer and send it itself
  const d2 = await masuk(browser, MURID);
  await bukaPemain(d2.page, q);
  if (await d2.page.getByRole("button", { name: "Kembali", exact: true }).isEnabled().catch(() => false)) await pindah(d2.page, "Kembali");
  await simpan(d2.page, 1);
  harus(rec, await tunggu(() => dihitung(q, MURID.email, 1) !== pertama), `the other device's newer answer is counted (${baris(q, MURID.email)})`);
  const benar = dihitung(q, MURID.email, 1);
  sampaikan();
  await bukaPemain(d.page, q);   // taken back on the first device, a fresh load of the page
  const kotak = d.page.locator("[data-diganti]");
  harus(rec, await kotak.waitFor({ timeout: SLOW }).then(() => true, () => false), "after a reload the first device gives the held choice up with a notice");
  const isiKotak = (await kotak.innerText().catch(() => "")).replace(/\s+/g, " ");
  harus(rec, isiKotak.includes("tidak dipakai") && !isiKotak.includes("tidak dikirim"), `which says it was not used, not that it was not sent («${isiKotak}»)`);
  harus(rec, (await tertahan(d.page)) === 0 && dihitung(q, MURID.email, 1) === benar, `and the newer answer stays counted (${baris(q, MURID.email)})`);
  await d.context.close();
  await d2.context.close();
});

await step("SESI-J3", "the session ended under the open page (class card): the page says so with the count, shows no question, and takes nothing", async (rec) => {
  const q = ujiCepatBaru();
  if (!harus(rec, q !== "", "the teacher opens an Uji Cepat to the class")) return;
  const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "id-ID", timezoneId: "Asia/Jakarta" });
  const page = await context.newPage();
  await masukKartu(page);
  await bukaPemain(page, q);
  await simpan(page, 0);
  harus(rec, await tersimpanTampil(page), "question 1 saved");
  await berikut(page);
  const lain = await context.newPage();
  await keluar(lain);
  await simpan(page, 0);
  const panel = page.locator('[data-sesi-berakhir="berakhir"]');
  if (!harus(rec, await panel.waitFor({ timeout: SLOW }).then(() => true, () => false), "the page says the session on this device has ended")) { await context.close(); return; }
  harus(rec, (await panel.locator("[data-belum-tersimpan]").getAttribute("data-belum-tersimpan").catch(() => "")) === "1", "it counts one answer not certainly saved");
  harus(rec, (await page.locator("h2.pin-stem, ul.pin-opsi").count()) === 0, "no question stays on screen");
  await page.keyboard.press("b");
  await page.waitForTimeout(1500);
  harus(rec, (await tertahan(page)) === 1 && !adaSoal2(baris(q, KARTU.email)), `nothing is taken or sent; the held answer stays (${baris(q, KARTU.email)})`);
  await shot(page, rec, "sesi-berakhir");
  await masukKartu(lain);
  await bukaPemain(lain, q);
  await lain.waitForFunction(() => !Object.keys(window.localStorage).some((k) => k.startsWith("pintar.outbox.")), null, { timeout: SLOW }).catch(() => {});
  harus(rec, adaSoal2(baris(q, KARTU.email)) && (await tertahan(lain)) === 0, `after signing in again on this device the held answer is written (${baris(q, KARTU.email)})`);
  await context.close();
});

for (const [nama, sebagaiA, sebagaiB, emailA] of [
  ["class card, then an email learner", masukKartu, (p) => masukEmail(p, MURID), KARTU.email],
  ["shared computer, then a class card", (p) => masukEmail(p, MURID), masukKartu, MURID.email],
]) {
  await step(`SESI-J4-${emailA === KARTU.email ? "kartu" : "bersama"}`, `a second learner signs in on the same browser (${nama}): the first one's page shows nothing of theirs, and nothing is deleted`, async (rec) => {
    const q = ujiCepatBaru();
    if (!harus(rec, q !== "", "the teacher opens an Uji Cepat to the class")) return;
    const emailB = emailA === KARTU.email ? MURID.email : KARTU.email;
    const context = await browser.newContext({ viewport: { width: 1280, height: 860 }, locale: "id-ID", timezoneId: "Asia/Jakarta" });
    const a = await context.newPage();
    await sebagaiA(a);
    await bukaPemain(a, q);
    await simpan(a, 0);
    harus(rec, await tersimpanTampil(a), "the first learner saves question 1");
    await berikut(a);
    const soalA = (await a.locator("h2.pin-stem").first().innerText()).trim();
    await putus(a);
    await simpan(a, 0);
    await a.locator("[data-luring]").waitFor({ timeout: SLOW }).catch(() => {});
    harus(rec, (await tertahan(a)) === 1, "and holds an answer to question 2");
    const b = await context.newPage();
    await keluar(b);
    await sebagaiB(b);
    await a.unroute("**/*");
    await lihat(a);
    const panel = a.locator('[data-sesi-berakhir="bukan_milik"]');
    harus(rec, await panel.waitFor({ timeout: SLOW }).then(() => true, () => false), "the first learner's page, looked at again, says the session ended");
    const teks = await layar(a);
    harus(rec, !teks.includes(soalA) && (await a.locator("h2.pin-stem, ul.pin-opsi, [data-belum-tersimpan], [data-perlu-izin]").count()) === 0, "with no question, count or permission line");
    await a.evaluate(() => window.dispatchEvent(new Event("online")));
    await a.waitForTimeout(1500);
    harus(rec, baris(q, emailB) === "" && !adaSoal2(baris(q, emailA)) && (await tertahan(a)) === 1, `nothing is written for either of them, and the held answer stays (${baris(q, emailA)} | ${baris(q, emailB)})`);
    await shot(a, rec, "bukan-milik");
    await b.goto(`${APP}/belajar`, { waitUntil: "networkidle" });
    await b.waitForTimeout(1500);
    harus(rec, (await b.locator("[data-sisa-jawaban]").count()) === 0, "the second learner is shown nothing about it");
    await keluar(b);
    await sebagaiA(b);
    await bukaPemain(b, q);
    await b.waitForFunction(() => !Object.keys(window.localStorage).some((k) => k.startsWith("pintar.outbox.")), null, { timeout: SLOW }).catch(() => {});
    harus(rec, adaSoal2(baris(q, emailA)) && baris(q, emailB) === "", `the first learner signs in again and the held answer is written (${baris(q, emailA)})`);
    await context.close();
  });
}

await step("SESI-J5", "handed in on another device: the first browser says once what may not be saved, and nobody else is told", async (rec) => {
  const q = ujiCepatBaru();
  if (!harus(rec, q !== "", "the teacher opens an Uji Cepat to the class")) return;
  const d1 = await masuk(browser, MURID, { mode: "SHARED" }), d2 = await masuk(browser, MURID);
  await bukaPemain(d1.page, q);
  await putus(d1.page);
  await simpan(d1.page, 0);
  await d1.page.locator("[data-luring]").waitFor({ timeout: SLOW }).catch(() => {});
  await d1.page.close();
  await bukaPemain(d2.page, q);
  await simpan(d2.page, 1);
  harus(rec, await tersimpanTampil(d2.page), "the second device saves its answer");
  await berikut(d2.page); await berikut(d2.page);
  await d2.page.getByRole("button", { name: "Kumpulkan", exact: true }).click();
  await d2.page.getByRole("button", { name: "Kumpulkan", exact: true }).last().click();
  await d2.page.waitForLoadState("networkidle");
  const sebelum = baris(q, MURID.email);
  const lagi = await d1.context.newPage();
  await lagi.goto(`${APP}/belajar`, { waitUntil: "networkidle" });
  const garis = lagi.locator('[data-sisa="terlambat"]');
  harus(rec, await garis.first().waitFor({ timeout: SLOW }).then(() => true, () => false), "the first browser says an answer can no longer be sent and may not be saved");
  harus(rec, baris(q, MURID.email) === sebelum, `the rows are the second device's (${sebelum})`);
  await shot(lagi, rec, "sisa-jawaban");
  // another learner signs in on this browser in another tab; a navigation inside PINTAR, with no full load, carries nothing over
  const b = await d1.context.newPage();
  await keluar(b);
  await masukKartu(b);
  const lain = lagi.locator('a[href^="/belajar/"]:visible').first();   // another page: a link to this one would not navigate
  const tujuan = await lain.getAttribute("href");
  await lain.click();
  await lagi.waitForURL((u) => u.pathname === tujuan?.split("?")[0], { timeout: SLOW });
  await lagi.waitForTimeout(1500);
  harus(rec, (await lagi.locator("[data-sisa-jawaban]").count()) === 0, `after another learner signs in, the line is gone on the next page (${tujuan})`);
  await d1.context.close(); await d2.context.close();
});

await browser.close();
writeFileSync(join(OUT, "b8-jalan.json"), JSON.stringify(langkah, null, 2));
console.log(`\n${langkah.filter((l) => l.verdict === "PASS").length}/${langkah.length} PASS`);
process.exit(gagal ? 1 : 0);

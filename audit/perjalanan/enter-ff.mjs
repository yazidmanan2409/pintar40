#!/usr/bin/env node
// The four Enter acts in a browser Playwright does not drive (Firefox), over plain WebDriver on 127.0.0.1.
// Z-UX writes this and its expected results; whoever runs it runs it unchanged and returns the whole output and folder.
// NOT YET RUN by its author: no such browser can be had in the author's session.
//
//   geckodriver --port 4444 &
//   SUPABASE_DB_URL=... node audit/perjalanan/enter-ff.mjs --app http://127.0.0.1:3999 --sesi audit/dunia/dunia.json \
//        --firefox <dir>/env/bin/FirefoxApp/firefox [--driver http://127.0.0.1:4444] [--out <folder>] [--tanpa-muat] [--hanya 1,2]
//
// --sesi is the world's account file (synthetic accounts only; this script holds none). Without --tanpa-muat the script
// loads the world itself (audit/dunia/muat.sh, then fixtures mulai-kelas and dua-sekolah), which writes that file.
// The database is read with psql, as the Chromium walks do.
//
// EXPECTED, per act. A one-line reason is typed, then ENTER is sent to that field.
//   on a corrected build   HIJAU: the database is as before; a question is drawn («data-bahaya-tanya»); and after its
//                          confirming button is pressed the database changes (the act still works).
//   on main b6a7f2a90      MERAH: the database changes on ENTER, with no question. In act 1 the planned window STARTS
//                          (Enter presses the row's first button, «Mulai sekarang», though the person came to cancel).
//   anything else          the line says what differs; it is not HIJAU. «unchanged, but no question» is Z-UX's to judge.
// Acts: 1 cancel a planned maintenance · 2 withdraw a published announcement · 3 withdraw a school's permission for a
// PINTAR package · 4 take a published package out of circulation.
import { execFileSync } from "node:child_process";
import { appendFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const arg = (n, baku) => { const i = process.argv.indexOf(`--${n}`); return i > 0 ? process.argv[i + 1] : baku; };
const APP = arg("app"); const SESI = arg("sesi"); const FIREFOX = arg("firefox"); const DRIVER = arg("driver", "http://127.0.0.1:4444");
const OUT = arg("out", "audit-out/enter-ff"); const HANYA = arg("hanya", "1,2,3,4").split(",");
if (!APP || !SESI || !FIREFOX || !process.env.SUPABASE_DB_URL) { console.error("needs --app --sesi --firefox and SUPABASE_DB_URL"); process.exit(3); }
for (const u of [APP, DRIVER]) if (!/^(http:\/\/)(127\.0\.0\.1|localhost)(:\d+)?/.test(u)) { console.error(`refused: ${u} is not on this machine`); process.exit(3); }
mkdirSync(OUT, { recursive: true });
const tulis = (o) => { appendFileSync(join(OUT, "enter-ff.jsonl"), JSON.stringify(o) + "\n"); console.log(JSON.stringify(o)); };

const psql = (sql) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
const sebagai = (k, sql) => psql(`begin; select dunia.sebagai('${k}'); ${sql}; commit;`);
if (!process.argv.includes("--tanpa-muat")) for (const a of [[], ["--fiksasi", "mulai-kelas"], ["--fiksasi", "dua-sekolah"]]) execFileSync(join(AKAR, "audit", "dunia", "muat.sh"), a, { stdio: "pipe" });
const D = JSON.parse(readFileSync(SESI, "utf8"));
const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
const SEKOLAH = String(D["smp.sekolah"]).replace(/"/g, "");

// ---- WebDriver over HTTP
const KUNCI = "element-6066-11e4-a52e-4f735466cecf";
async function wd(method, path, body) {
  const r = await fetch(DRIVER + path, { method, headers: { "content-type": "application/json" }, body: body ? JSON.stringify(body) : undefined });
  const j = await r.json();
  if (!r.ok) throw new Error(`${method} ${path.replace(/[0-9a-f-]{36}/g, "…")}: ${j.value?.error} ${String(j.value?.message).slice(0, 160)}`);
  return j.value;
}
const tidur = (ms) => new Promise((r) => setTimeout(r, ms));
async function buka() {
  const prefs = {   // nothing leaves this machine: every other address goes to a closed port; reporting is off
    "network.proxy.type": 1, "network.proxy.http": "127.0.0.1", "network.proxy.http_port": 9, "network.proxy.ssl": "127.0.0.1", "network.proxy.ssl_port": 9,
    "network.proxy.no_proxies_on": "127.0.0.1, localhost", "toolkit.telemetry.enabled": false, "datareporting.healthreport.uploadEnabled": false,
    "datareporting.policy.dataSubmissionEnabled": false, "app.update.disabledForTesting": true, "intl.accept_languages": "id-ID, id",
  };
  const v = await wd("POST", "/session", { capabilities: { alwaysMatch: { "moz:firefoxOptions": { binary: FIREFOX, args: ["-headless", "-width=1280", "-height=900"], prefs } } } });
  const s = `/session/${v.sessionId}`;
  const p = {
    versi: `${v.capabilities.browserName} ${v.capabilities.browserVersion}`,
    pergi: async (a) => { await wd("POST", `${s}/url`, { url: a.startsWith("http") ? a : APP + a }); await tidur(1500); await p.lewati(); },
    jalur: async () => new URL(await wd("GET", `${s}/url`)).pathname,
    jalankan: (script, ...args) => wd("POST", `${s}/execute/sync`, { script, args }),
    semua: async (css, using = "css selector") => (await wd("POST", `${s}/elements`, { using, value: css })).map((e) => e[KUNCI]),
    satu: async (css, using = "css selector", batas = 20000) => {
      for (const akhir = Date.now() + batas; Date.now() < akhir; await tidur(300)) { const e = await p.semua(css, using); if (e.length) return e[0]; }
      throw new Error(`not found: ${css}`);
    },
    klik: async (el) => { await p.jalankan("arguments[0].scrollIntoView({block:'center'})", { [KUNCI]: el }); await wd("POST", `${s}/element/${el}/click`, {}); },
    ketik: (el, text) => wd("POST", `${s}/element/${el}/value`, { text }),
    teks: (el) => wd("GET", `${s}/element/${el}/text`),
    tombol: (kata) => p.satu(`//button[contains(normalize-space(.), "${kata}")]`, "xpath"),
    lewati: async () => { const t = await p.semua(`//button[normalize-space(.)="Lewati tur"]`, "xpath"); if (t.length) { await p.klik(t[0]).catch(() => {}); await tidur(500); } },
    foto: async (nama) => writeFileSync(join(OUT, `${nama}.png`), Buffer.from(await wd("GET", `${s}/moz/screenshot/full`), "base64")),
    tutup: () => wd("DELETE", s),
  };
  return p;
}
async function masuk(k) {
  const w = orang(k); const p = await buka();
  await p.pergi("/masuk");
  await p.ketik(await p.satu("#identitas"), w.email); await p.ketik(await p.satu("#password"), `${w.password}\uE007`);
  for (const akhir = Date.now() + 30000; (await p.jalur()).startsWith("/masuk"); await tidur(500)) if (Date.now() > akhir) throw new Error(`${k} did not get past sign-in`);
  await tidur(1500);
  if ((await p.jalur()) === "/perangkat") {
    await p.klik(await p.satu(`//label[contains(normalize-space(.), "Komputer pribadi saya")]`, "xpath")); await p.klik(await p.tombol("Simpan pilihan")); await tidur(2000);
  }
  await p.lewati(); return p;
}

// ---- one act
async function lakukan(no, nama, p, bidang, db) {
  const el = await bidang();
  await p.klik(el); await p.ketik(el, "Sintetis: diketik lalu Enter untuk diperiksa");
  const sebelum = db(); await p.foto(`${no}-1-sebelum`);
  await p.ketik(el, "\uE007"); await tidur(3500);
  const sesudah = db(); await p.foto(`${no}-2-sesudah`);
  const tanya = await p.semua("[data-bahaya-tanya]");
  const r = { act: no, nama, browser: p.versi, db_sebelum: sebelum, db_sesudah_enter: sesudah, database_tetap: sebelum === sesudah, pertanyaan: tanya.length ? (await p.teks(tanya[0])).replace(/\s+/g, " ").slice(0, 200) : null,
    pesan: await p.jalankan("return [...document.querySelectorAll('[role=status],[role=alert]')].map(e=>e.textContent.replace(/\\s+/g,' ').trim()).filter(Boolean).slice(0,3)") };
  if (r.database_tetap && tanya.length) {
    await p.klik(await p.satu("[data-bahaya-tanya] button[type=submit]")); await tidur(3500);
    r.db_sesudah_ya = db(); r.act_berjalan = r.db_sesudah_ya !== sesudah; await p.foto(`${no}-3-sesudah-ya`);
  }
  r.hasil = !r.database_tetap ? "MERAH: the act happened on ENTER" : !r.pertanyaan ? "NOT HIJAU: unchanged, but no question was drawn" : !r.act_berjalan ? "NOT HIJAU: asked, but confirming did not do the act" : "HIJAU";
  tulis(r);
}

const acts = {
  1: ["cancel a planned maintenance", async () => {
    try { sebagai("pintar.admin1", `select public.change_maintenance(w.id, 'AKHIRI', 'Sintetis: dibereskan sebelum diperiksa') from public.maintenance_windows w where to_jsonb(w)->>'ended_at' is null and to_jsonb(w)->>'cancelled_at' is null`); } catch { /* none was open */ }
    sebagai("smp.admin", `select public.schedule_maintenance(false, array['${SEKOLAH}']::uuid[], now() + interval '3 hours', now() + interval '4 hours', 'Pemeliharaan sintetis untuk diperiksa', 'Sintetis: dijadwalkan untuk diperiksa', false)`);
    const p = await masuk("smp.admin"); await p.pergi("/konfigurasi/pemeliharaan");
    await p.klik(await p.satu("[data-buka-ubah]")); await tidur(2000);
    return [p, () => p.satu("form[id^='ubah-'] [name=alasan]"), () => psql(`select coalesce((select 'mulai=' || starts_at::text || ' berakhir=' || coalesce(ended_at::text, '-') from public.maintenance_windows w order by created_at desc limit 1), '-')`)];
  }],
  2: ["withdraw a published announcement", async () => {
    sebagai("smp.admin", `select public.publish_notice(false, array['${SEKOLAH}']::uuid[], 'Pengumuman sintetis untuk diperiksa', now(), now() + interval '1 day')`);
    const p = await masuk("smp.admin"); await p.pergi("/konfigurasi/pemeliharaan");
    await p.klik(await p.satu(`//main//a[@data-buka-ubah and starts-with(normalize-space(.), "Tarik")]`, "xpath")); await tidur(2000);
    return [p, async () => { await p.satu("main form input[name=alasan]"); const a = await p.semua("main form input[name=alasan]"); return a[a.length - 1]; },
      () => psql(`select coalesce((select coalesce(to_jsonb(n)->>'withdrawn_at', 'berlaku') from public.broadcast_notices n order by created_at desc limit 1), '-')`)];
  }],
  3: ["withdraw a school's permission for a PINTAR package", async () => {
    const p = await masuk("pintar.admin1"); await p.pergi("/");
    const pintu = [...(await p.semua(`//*[@data-konteks][contains(., "Kurikulum Nasional") or contains(., "Pustaka")]`, "xpath")), ...(await p.semua(`//*[@data-konteks][contains(., "Seluruh platform")]`, "xpath"))];
    if (pintu.length) { await p.klik(pintu[0]); await tidur(2000); }
    await p.pergi("/studio/kanonik");
    await p.satu("#izin-tarik select"); await p.klik(await p.satu(`#izin-tarik select option:not([value=""])`));
    return [p, () => p.satu("#izin-tarik input[name=alasan]"), () => psql(`select string_agg(coalesce(to_jsonb(d)->>'withdrawn_at', 'berlaku'), ' | ' order by d.id) from public.release_distributions d`)];
  }],
  4: ["take a published package out of circulation", async () => {
    const p = await masuk("smp.admin"); await p.pergi("/studio");
    const tautan = await p.jalankan("return [...document.querySelectorAll(\"main a[href*='/studio/paket/']\")].map(a=>a.getAttribute('href'))");
    let ada = false;
    for (const t of tautan.slice(0, 8)) { await p.pergi(t); if ((await p.semua("#lt-tarik-alasan")).length) { ada = true; break; } }
    if (!ada) throw new Error("no published package offers the withdrawal to this account");
    return [p, () => p.satu("#lt-tarik-alasan"), () => psql(`select string_agg(status::text, ',' order by status::text) from public.plp_releases r where r.institution_id = '${SEKOLAH}'`)];
  }],
};

let gagal = 0;
for (const no of HANYA) {
  const [nama, siapkan] = acts[no]; let p;
  try { const [hal, bidang, db] = await siapkan(); p = hal; await lakukan(no, nama, p, bidang, db); }
  catch (e) { gagal++; tulis({ act: no, nama, hasil: "SCRIPT STOPPED: no verdict", sebab: String(e.message).slice(0, 400) }); }
  finally { await p?.tutup().catch(() => {}); }
}
process.exit(gagal ? 4 : 0);

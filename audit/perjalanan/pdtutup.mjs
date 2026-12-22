// The same participant when nobody acts: at the deadline (the assignment closes in minutes here; the instrument has no time
// limit, so the two are one moment), what is scored, what each person reads, and whether a second try exists.
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, BAHASA, dunia, jalan, muatUlang, pilihBahasa } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/pdtutup";
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
const psql = (sql) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
muatUlang("s3b-pd-tutup", "keluar-pd"); G.migrasi = periksaMigrasi(AKAR);
const D = dunia(); const orang = (k) => (typeof D[k] === "string" ? JSON.parse(D[k]) : D[k]);
const s = orang("keluar.pd"); const kelas = D["s3b.pd.kelas"].replace(/"/g, "");
const j = await jalan({ perjalanan: "pdtutup", lebar: 1280, nama: "peserta PD tertahan: batas waktu, tidak ada yang bertindak", label: ["bukti SYNTHETIC"] });
const { page } = j; const browser = page.context().browser();
const catat = (data) => { appendFileSync(join(j.out, "pdtutup.jsonl"), JSON.stringify(data) + "\n"); console.log("SAMPAI", data.langkah); };
const tenang = async (p) => { await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(900); };
const ke = async (p, a) => { await p.goto(APP + a, { waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(p); };
const masuk = async (p, who) => {
  await p.goto(APP + "/masuk").catch(() => {}); await p.waitForLoadState("networkidle").catch(() => {});
  await pilihBahasa(p).catch(() => {});
  await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p);
  if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio").first().check({ force: true }); await p.locator("main button[type=submit]").first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat", { timeout: 30000 }); await tenang(p); }
  await p.getByRole("button", { name: /^(Lewati tur|Skip tour)$/ }).first().click({ timeout: 2500 }).catch(() => {});
};
const baru = async (who) => { const c = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const p = await c.newPage(); await masuk(p, who); return { c, p }; };
const rekam = async (langkah, p, ekstra = {}) => {
  await p.screenshot({ path: join(j.out, `${langkah}.png`), fullPage: true });
  const l = await p.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const m = document.querySelector("main") ?? document.body;
    return { url: location.pathname.replace(/[0-9a-f-]{36}/g, "<id>") + location.search.replace(/[0-9a-f-]{36}/g, "<id>"), teks: rapi(m.textContent).slice(0, 900),
      tombol: [...m.querySelectorAll("button, a[data-atur-buka]")].map((b) => rapi(b.textContent)).filter(Boolean).slice(0, 25), atur: m.querySelectorAll("[data-atur-buka]").length }; });
  catat({ langkah, ...l, ...ekstra });
};
const PESERTA = { email: "siklus-kaprodi@synthetic.pintar.test", password: "Sintetis-SiklusKaprodi-22!" };
const GURU = { email: "siklus-guru@synthetic.pintar.test", password: "Sintetis-SiklusGuru-11!" };
const path = `/belajar/${s.tugas}/penguasaan`;
const db = (sid) => ({ sesi: psql(`select status::text || ' closure=' || coalesce(closure_kind, '-') || ' attempt=' || coalesce(to_jsonb(a)->>'attempt_number', '-') || ' deadline=' || coalesce(to_char(authoritative_deadline, 'HH24:MI:SS'), 'none') from public.assessment_sessions a where id = '${sid}'`),
  jawaban: psql(`select coalesce(string_agg('q' || pi.position || ' ' || r.value::text || ' ' || r.receipt_mode::text || ' final=' || r.is_final::text, ' | ' order by r.received_at), '-') from public.responses r join public.presented_items pi on pi.id = r.presented_item_id where r.session_id = '${sid}'`),
  hasil: psql(`select coalesce((select 'assessment_results mastery=' || mastery::text from public.assessment_results where session_id = '${sid}' limit 1), '-') || ' ; ' || coalesce((select 'official mastery=' || mastery::text from public.official_results where session_id = '${sid}' limit 1), 'no official')`),
  sesi_semua: psql(`select count(*) from public.assessment_sessions where assessment_assignment_id = '${s.uji}'`),
  penugasan: psql(`select status::text || ' closes=' || to_char(closes_at, 'HH24:MI:SS') || ' now=' || to_char(now(), 'HH24:MI:SS') from public.assessment_assignments where id = '${s.uji}'`) });
const simpan = async (p) => { await p.getByRole("button", { name: /^(Simpan jawaban ini|Save this answer)/ }).first().click(); await tenang(p); await p.waitForTimeout(1500); };
try {
  await masuk(page, PESERTA); await ke(page, path); await page.locator("main").getByRole("button", { name: /^(Mulai|Start)\b/ }).first().click(); await tenang(page);
  const sid = psql(`select id from public.assessment_sessions where assessment_assignment_id = '${s.uji}' order by created_at desc limit 1`);
  await page.locator("main .pin-op").first().click(); await simpan(page);
  await rekam("a-1-satu-tersimpan", page, { db: db(sid) });
  // another device, the first one still signed in and no session ended
  const b = await baru(PESERTA); await ke(b.p, path); await b.p.waitForTimeout(2000); await rekam("b-2-perangkat-lain", b.p, { db: db(sid) });
  await page.getByRole("button", { name: /^(Berikutnya|Next)$/ }).first().click(); await page.waitForTimeout(500); await page.locator("main .pin-op").first().click(); await simpan(page).catch(() => {});
  await rekam("a-3-perangkat-pertama-lanjut", page, { db: db(sid) });
  // the first device is gone
  await page.context().clearCookies(); await masuk(page, PESERTA); await ke(page, path); await page.waitForTimeout(2000); await rekam("a-4-masuk-lagi", page, { db: db(sid) });
  await page.context().clearCookies();
  const tutup = Number(psql(`select ceil(extract(epoch from closes_at - now())) from public.assessment_assignments where id = '${s.uji}'`));
  await b.p.waitForTimeout(Math.max(0, tutup + 20) * 1000);
  await rekam("b-5-lewat-batas-layar-terbuka", b.p, { db: db(sid) });
  // nobody acts: only the database is read until the scheduled job has closed it
  for (let i = 0; i < 26; i++) { if (/^(FINALIZED|EXPIRED)/.test(db(sid).sesi)) break; await b.p.waitForTimeout(20_000); }
  await b.p.waitForTimeout(5000); catat({ langkah: "jadwal-menutup", db: db(sid) });
  const coba = b.p.getByRole("button", { name: /^(Coba lagi|Try again)/ }).first(); if (await coba.count()) { await coba.click(); await tenang(b.p); await b.p.waitForTimeout(2000); await rekam("b-6-coba-lagi", b.p, { db: db(sid) }); }
  for (const [n, x] of [["b-7-beranda", "/belajar"], ["b-8-kursus", `/belajar/${s.tugas}`], ["b-9-penguasaan", path], ["b-10-hasil", `/belajar/${s.tugas}/hasil`], ["b-11-semua-hasil", "/belajar/hasil"], ["b-12-sertifikat", `/belajar/${s.tugas}/sertifikat`]]) { await ke(b.p, x); await b.p.waitForTimeout(1500); await rekam(n, b.p); }
  catat({ langkah: "sesudah-peserta-melihat", db: db(sid) });
  await ke(b.p, path); const mulai = b.p.locator("main").getByRole("button", { name: /^(Mulai|Start|Coba sekali lagi|Ulangi)\b/ }).first();
  if (await mulai.count()) { await mulai.click(); await tenang(b.p); await rekam("b-13-mulai-lagi", b.p, { db: db(sid) }); } else catat({ langkah: "tidak-ada-tombol-mulai", db: db(sid) });
  await b.c.close();
  const pid = psql(`select person_id from public.assessment_sessions where id = '${sid}'`);
  const g = await baru(GURU);
  for (const [n, a] of [["g-1-mengajar", "/mengajar"], ["g-2-kelas", `/mengajar/${kelas}`], ["g-3-siapa", `/mengajar/${kelas}/siapa?penugasan=${s.uji}`], ["g-4-peserta", `/mengajar/${kelas}/murid/${pid}`], ["g-5-bukti", `/mengajar/${kelas}/bukti`]]) { await ke(g.p, a); await rekam(n, g.p); }
  // the professional-learning record, as the facilitator reaches it from the class page
  await ke(g.p, `/mengajar/${kelas}`); const cat = g.p.getByRole("link", { name: /pengembangan profesi|professional/i }).first();
  if (await cat.count()) { await cat.click(); await tenang(g.p); await rekam("g-6-catatan-pengembangan", g.p); for (const [i, l] of (await g.p.locator("main a[href*='/pengembangan'], main a[href*='/pimpinan']").evaluateAll((as) => as.map((x) => x.getAttribute("href")))).slice(0, 3).entries()) { await ke(g.p, l); await rekam(`g-7-catatan-${i + 1}`, g.p); } } else catat({ langkah: "tidak-ada-tautan-catatan" });
  await ke(g.p, `/pengembangan/${kelas}`); await rekam("g-8-pengembangan-kelas", g.p);
  await g.c.close();
} catch (e) { catat({ langkah: "GAGAL-SKRIP", pesan: String(e.message).slice(0, 700) }); await page.screenshot({ path: join(j.out, "gagal.png"), fullPage: true }).catch(() => {}); }
await j.selesai();
process.exit(0);

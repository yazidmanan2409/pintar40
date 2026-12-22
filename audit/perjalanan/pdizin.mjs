// A professional-learning participant who signs in again in the middle of a Uji Penguasaan is told to ask the teacher.
// Walk what the teacher, and the platform admin, actually have on screen to allow it. Records facts only.
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, BAHASA, dunia, jalan, muatUlang, pilihBahasa } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/pdizin";
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
const psql = (sql) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
muatUlang("s3b-pd", "keluar-pd"); G.migrasi = periksaMigrasi(AKAR);
const D = dunia(); const orang = (k) => (typeof D[k] === "string" ? JSON.parse(D[k]) : D[k]);
const s = orang("keluar.pd"); const kelas = D["s3b.pd.kelas"].replace(/"/g, "");
const j = await jalan({ perjalanan: "pdizin", lebar: 1280, nama: "peserta PD masuk lagi: siapa yang bisa mengizinkan", label: ["bukti SYNTHETIC"] });
const { page } = j; const browser = page.context().browser();
const catat = (data) => { appendFileSync(join(j.out, "pdizin.jsonl"), JSON.stringify(data) + "\n"); console.log("SAMPAI", data.langkah); };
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
const izin = (sid) => psql(`select coalesce(lanjut_diminta_pada::text, 'tidak ada permintaan') || ' / ' || status::text || ' / izin=' || (select count(*) from public.pengerjaan_izin_lanjut where session_id = a.id) from public.assessment_sessions a where id = '${sid}'`);
try {
  await masuk(page, PESERTA); await ke(page, path); await page.locator("main").getByRole("button", { name: /^(Mulai|Start)\b/ }).first().click(); await tenang(page);
  const sid = psql(`select id from public.assessment_sessions where assessment_assignment_id = '${s.uji}' order by created_at desc limit 1`);
  await page.locator("main .pin-op").first().click(); await page.getByRole("button", { name: /^(Simpan jawaban ini|Save this answer)/ }).first().click(); await tenang(page); await page.waitForTimeout(1500);
  await rekam("peserta-1-satu-tersimpan", page, { db: izin(sid) });
  // the most ordinary way to be «signed in again»: the browser's session is gone, and the participant signs in
  await page.context().clearCookies(); await masuk(page, PESERTA); await ke(page, path); await page.waitForTimeout(3000);
  await rekam("peserta-2-masuk-lagi", page, { db: izin(sid) });
  const g = await baru(GURU);
  for (const [n, a] of [["guru-1-mengajar", "/mengajar"], ["guru-2-kelas", `/mengajar/${kelas}`], ["guru-3-siapa", `/mengajar/${kelas}/siapa?penugasan=${s.uji}`]]) { await ke(g.p, a); await rekam(n, g.p); }
  await g.c.close();
  const a = await baru(orang("pintar.admin1"));
  for (const [n, x] of [["admin-1-siapa", `/mengajar/${kelas}/siapa?penugasan=${s.uji}`], ["admin-2-konfigurasi", "/konfigurasi"], ["admin-3-kesempatan", "/konfigurasi/kesempatan"]]) { await ke(a.p, x); await rekam(n, a.p); }
  await a.c.close();
  // «Coba lagi», as the refusal asks
  const c = page.getByRole("button", { name: /^(Coba lagi|Try again)/ }).first(); if (await c.count()) { await c.click(); await tenang(page); await page.waitForTimeout(2000); }
  await rekam("peserta-3-coba-lagi", page, { db: izin(sid) });
  await ke(page, "/belajar"); await rekam("peserta-4-beranda", page);
} catch (e) { catat({ langkah: "GAGAL-SKRIP", pesan: String(e.message).slice(0, 700) }); await page.screenshot({ path: join(j.out, "gagal.png"), fullPage: true }).catch(() => {}); }
await j.selesai();
process.exit(0);

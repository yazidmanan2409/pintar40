// The unseen rows of the closure matrix (Bob, 22 Dec 11:10Z): for each, «seen», «not so on screen» or «not reached».
// One world: base + mulai-kelas + ard-integritas. Records facts; judges nothing.
//   AUDIT_LIMA=id,id  runs only those parts
import { appendFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, dunia, jalan, muatUlang } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/lima";
const PILIH = process.env.AUDIT_LIMA?.split(",");
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
const psql = (sql) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
const sebagai = (k, sql) => psql(`begin; select dunia.sebagai('${k}'); ${sql}; commit;`);
muatUlang("ard-integritas", "mulai-kelas"); G.migrasi = periksaMigrasi(AKAR);
const D = dunia(); const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
const id = (k) => String(D[k]).replace(/"/g, "");
const bab = orang("mulai.bab"); const k8m = id("smp.kelas8m");
const j = await jalan({ perjalanan: "lima", lebar: 1280, nama: "baris matriks yang belum dilihat", label: ["bukti SYNTHETIC"] });
const browser = j.page.context().browser();
const catat = (data) => { appendFileSync(join(j.out, "lima.jsonl"), JSON.stringify(data) + "\n"); console.log("SAMPAI", data.langkah); };
const tenang = async (p, tur = true) => { await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(800); if (tur) { await p.getByRole("button", { name: /^(Lewati tur|Skip tour)$/ }).first().click({ timeout: 500 }).catch(() => {}); await p.getByRole("button", { name: /^(Mengerti|Got it)$/ }).first().click({ timeout: 300 }).catch(() => {}); } };
const ke = async (p, a, tur) => { await p.goto(APP + a, { waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(p, tur); };
const baru = async (who, { lebar = 1280, bahasa = "id", tur = true } = {}) => {
  const c = await browser.newContext({ viewport: { width: lebar, height: lebar > 700 ? 900 : 640 }, locale: bahasa === "en" ? "en-GB" : "id-ID" });
  if (bahasa === "en") await c.addCookies(["127.0.0.1", "localhost"].map((h) => ({ name: "pintar-lang", value: "en", url: `http://${h}:${new URL(APP).port}` })));
  const p = await c.newPage(); p.setDefaultTimeout(15000);
  await p.goto(APP + "/masuk").catch(() => {}); await p.waitForLoadState("networkidle").catch(() => {});
  await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p, tur);
  if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: /^(Komputer pribadi saya|My personal computer)/i }).check({ force: true }); await p.getByRole("button", { name: /^(Simpan pilihan|Save my choice)/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat"); await tenang(p, tur); }
  return { c, p };
};
const teks = (p) => p.evaluate(() => (document.querySelector("main")?.innerText ?? document.body.innerText).replace(/\s+/g, " ").replace(/Dr\. dr\..*$/, "").slice(0, 1600));
const hidup = (p) => p.evaluate(() => [...document.querySelectorAll("[role=alert], [role=status], [aria-live=polite], [aria-live=assertive]")].map((e) => (e.innerText ?? "").replace(/\s+/g, " ").trim()).filter(Boolean));
const rekam = async (langkah, p, ekstra = {}, penuh = true) => { await p.screenshot({ path: join(j.out, `${langkah}.png`), fullPage: penuh }); catat({ langkah, url: new URL(p.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>"), teks: await teks(p), ...ekstra }); };
const coba = async (nama, f) => { if (PILIH && !PILIH.includes(nama)) return; try { await f(); } catch (e) { catat({ langkah: `${nama}-GAGAL-SKRIP`, pesan: String(e.message).slice(0, 500) }); } };

// a learner answers one question and hands in: not passed
const jawabSatu = async (kunci) => {
  const s = await baru(orang(kunci)); await ke(s.p, `/belajar/${bab.tugas}/penguasaan`); await s.p.locator("main").getByRole("button", { name: /^Mulai\b/ }).first().click(); await tenang(s.p);
  await s.p.locator("main .pin-op").first().click(); await s.p.getByRole("button", { name: /^Simpan jawaban ini/ }).first().click(); await tenang(s.p);
  for (let i = 0; i < 8; i++) { const b = s.p.getByRole("button", { name: /^Berikutnya$/ }).first(); if (!(await b.count()) || !(await b.isEnabled())) break; await b.click(); await s.p.waitForTimeout(300); }
  await s.p.getByRole("button", { name: /^Kumpulkan/ }).first().click(); await s.p.waitForTimeout(600); const ya = s.p.locator(".pin-pending").getByRole("button", { name: /^Kumpulkan/ }).first(); if (await ya.count()) await ya.click(); await tenang(s.p);
  return s;
};

await coba("c82", async () => {
  const s = await jawabSatu("mulai.m5");
  for (const [n, a] of [["beranda-bab", `/belajar/${bab.tugas}`], ["peta", `/belajar/${bab.tugas}/peta`], ["hasil", `/belajar/${bab.tugas}/hasil`]]) { await ke(s.p, a); await rekam(`c82-${n}`, s.p, { kuat: await s.p.getByText("Sudah kuat").count() }); }
  await s.c.close();
});
await coba("c81", async () => {
  const s = await jawabSatu("mulai.m2"); await s.c.close();
  const sid = psql(`select id from public.assessment_sessions where assessment_assignment_id = '${bab.up}' and person_id = '${orang("mulai.m2").person}' order by created_at desc limit 1`);
  sebagai("mulai.guru", `select public.minta_percobaan('${sid}', 'Sintetis: satu kesempatan lagi untuk diperiksa')`);
  const a = await baru(orang("smp.admin")); await ke(a.p, "/konfigurasi/kesempatan");
  const al = a.p.locator("main textarea").first(); if (await al.count()) await al.fill("Sintetis: disetujui untuk diperiksa");
  await a.p.getByRole("button", { name: /^Setujui/ }).first().click(); await tenang(a.p); const ya = a.p.getByRole("button", { name: /^(Setujui|Ya)/ }).last(); if (await ya.isVisible().catch(() => false)) { await ya.click(); await tenang(a.p); }
  await rekam("c81-1-disetujui", a.p); await a.c.close();
  const s2 = await jawabSatu("mulai.m2"); await s2.c.close();
  const g = await baru(orang("mulai.guru")); await ke(g.p, `/mengajar/${k8m}/siapa?penugasan=${bab.up}`); await rekam("c81-2-siapa", g.p, { db: psql(`select string_agg(status::text || ' ' || coalesce(to_jsonb(a)->>'attempt_number', '?'), ', ' order by created_at) from public.assessment_sessions a where assessment_assignment_id = '${bab.up}' and person_id = '${orang("mulai.m2").person}'`) }); await g.c.close();
});
await coba("l11", async () => {
  for (const k of ["smp.admin", "smp.guru8a", "smp.wakasek", "pintar.admin1"]) { const a = await baru(orang(k)); await ke(a.p, "/studio/integritas"); await rekam(`l11-${k}`, a.p); await a.c.close(); }
});
await coba("l159", async () => {
  const a = await baru(orang("sd.guru4a"), { lebar: 320, tur: false }); await a.p.waitForTimeout(1500);
  for (let i = 1; i < 5; i++) { await a.p.locator(".pin-tur-kartu").getByRole("button", { name: /^Berikutnya$/ }).click(); await a.p.waitForTimeout(700); }
  const ukur = await a.p.evaluate(() => { const k = document.querySelector(".pin-tur-kartu"); const tombol = [...k.querySelectorAll("button")].at(-1).getBoundingClientRect(); const gulir = [k, ...k.querySelectorAll("*")].filter((e) => e.scrollHeight > e.clientHeight + 2 && /auto|scroll|hidden/.test(getComputedStyle(e).overflowY)).map((e) => `${e.className} ${e.scrollHeight}>${e.clientHeight}`);
    const bawahTeks = Math.max(...[...k.querySelectorAll("p, h2, h3, li, label")].map((e) => e.getBoundingClientRect().bottom)); return { teks: k.innerText.replace(/\s+/g, " ").slice(0, 300), tombol_atas: Math.round(tombol.top), bawah_teks: Math.round(bawahTeks), gulir }; });
  await rekam("l159-langkah-5-320", a.p, { ukur }, false); await a.c.close();
});
await coba("c83", async () => {
  const s = await browser.newContext({ viewport: { width: 1280, height: 900 } }); const p = await s.newPage(); await ke(p, "/masuk"); await rekam("c83-masuk", p, {}, false); await s.close();
  const a = await baru(orang("smp.guru8b")); await ke(a.p, "/perangkat"); await rekam("c83-perangkat", a.p, {}, false); await ke(a.p, "/terkunci"); await rekam("c83-terkunci", a.p, {}, false); await a.c.close();
});
await coba("c85", async () => {
  const a = await baru(orang("w16b.admin")); await ke(a.p, "/studio/definisi"); await rekam("c85-definisi-tanpa-paket", a.p, { isian: await a.p.locator("main form input, main form select").count(), tautan: await a.p.locator("main a[href*='unggah'], main a[href*='paket']").count() }); await a.c.close();
});
await coba("c77", async () => {
  const who = orang("smp.admin"); const a = await baru(who); await ke(a.p, `/konfigurasi/staf?orang=${who.person}`);
  await rekam("c77-halaman-sendiri", a.p, { jumlah_admin: psql(`select count(*) from public.role_assignments where institution_id = '${id("smp.sekolah")}' and role = 'INSTITUTION_ADMIN' and revoked_at is null`) }); await a.c.close();
});
await coba("c78", async () => {
  const a = await baru(orang("w18.guru")); await ke(a.p, "/studio/unggah");
  const berkas = join(j.out, "bukan-buku-kerja.xlsx"); writeFileSync(berkas, "ini bukan buku kerja\n");
  await a.p.locator("input[type=file]").first().setInputFiles(berkas); await a.p.waitForTimeout(800);
  const kirim = a.p.locator("main form").filter({ has: a.p.locator("input[type=file]") }).locator("button[type=submit], button:not([type])").last(); if ((await kirim.count()) && (await kirim.isEnabled())) await kirim.click(); await tenang(a.p); await a.p.waitForTimeout(2000);
  await rekam("c78-unggahan-ditolak", a.p, { hidup: await hidup(a.p) }); await a.c.close();
});
await coba("c80", async () => {
  const a = await baru(orang("smp.admin"), { bahasa: "en" }); await ke(a.p, "/konfigurasi/jejak-audit");
  const semua = await a.p.evaluate(() => (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " "));
  await rekam("c80-jejak-en", a.p, { cocok: [...new Set(semua.match(/\b(Section|Grade|Class created|Section created|Grade created)\b[^.·]{0,30}/g) ?? [])].slice(0, 8) }); await a.c.close();
});
await coba("c74", async () => {
  const b = await baru(orang("w16b.admin")); await ke(b.p, "/konfigurasi/transfers"); await rekam("c74-1-penerima-baru", b.p);
  const f = b.p.locator("form[data-pindah-masuk]").first();
  for (const nama of ["tahun", "kelas"]) { const sel = f.locator("select").nth(nama === "tahun" ? 0 : (await f.locator("select").count()) - 1); const o = await sel.locator("option").evaluateAll((os) => os.map((x) => x.value).filter(Boolean)); if (o.length) await sel.selectOption(o[0]); }
  await f.locator("button[type=submit], button:not([type])").last().click(); await tenang(b.p); await ke(b.p, "/konfigurasi/transfers"); await rekam("c74-2-penerima-sesudah-diterima", b.p); await b.c.close();
  const a = await baru(orang("w16a.admin")); await ke(a.p, "/konfigurasi/transfers"); await rekam("c74-3-pengirim", a.p); await a.c.close();
});
await coba("l111", async () => {
  const a = await baru(orang("w18.dekan")); await ke(a.p, "/pimpinan"); await rekam("l111-pimpinan-1280", a.p); await a.c.close();
});
await coba("l08", async () => {
  const g = await baru(orang("mulai.guru")); await ke(g.p, `/mengajar/${k8m}/uji-cepat/hasil`); await rekam("l08-uji-cepat-hasil-kosong", g.p); await g.c.close();
  const a = await baru(orang("w16b.admin")); await ke(a.p, "/studio/tinjau"); await rekam("l08-tinjau-kosong", a.p); await ke(a.p, "/studio"); await rekam("l08-studio-tanpa-paket", a.p); await a.c.close();
});
await coba("c87", async () => {
  const a = await baru(orang("smp.admin")); await ke(a.p, "/lapor");
  const b = a.p.locator("main form button[type=submit], main form button:not([type])").last(); await b.click(); await a.p.waitForTimeout(800);
  await rekam("c87-lapor-kosong", a.p, { gelembung: await a.p.evaluate(() => [...document.querySelectorAll("main form :invalid")].map((e) => `${e.tagName.toLowerCase()} ${e.getAttribute("name")}: ${e.validationMessage}`).slice(0, 4)), bentuk_novalidate: await a.p.evaluate(() => document.querySelector("main form")?.noValidate ?? null), hidup: await hidup(a.p) }); await a.c.close();
});
await j.selesai();
process.exit(0);

// The screens behind Pete's matrix (Bob, 22 Dec 09:45Z): what a person sees, one capture each. Records; judges nothing.
//   AUDIT_MATRIKS=sertifikat  on the world ar-e4c.mjs leaves (W14 certified, key corrected, one review confirmed): the
//                             confirmed line, the revocation warning (never confirmed), a not-passed certifying result
//   AUDIT_MATRIKS=laporan     the base world: Pimpinan and the school summaries; the teacher's withheld figures
//   AUDIT_MATRIKS=tolak       fixture mulai-kelas: three refused actions, and what becomes of the typed reason
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, BAHASA, dunia, jalan, muatUlang } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/matriks";
const BAGIAN = process.env.AUDIT_MATRIKS ?? "laporan";
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
const psql = (sql) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
const sebagai = (k, sql) => psql(`begin; select dunia.sebagai('${k}'); ${sql}; commit;`);
if (BAGIAN === "laporan") muatUlang();
if (BAGIAN === "tolak") muatUlang("mulai-kelas");
G.migrasi = periksaMigrasi(AKAR);
const D = dunia(); const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
const j = await jalan({ perjalanan: `matriks-${BAGIAN}`, lebar: 1280, nama: `layar matriks: ${BAGIAN}`, label: ["bukti SYNTHETIC"] });
const browser = j.page.context().browser();
const catat = (data) => { appendFileSync(join(j.out, "matriks.jsonl"), JSON.stringify(data) + "\n"); console.log("SAMPAI", data.langkah); };
const tenang = async (p) => { await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {}); await p.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {}); await p.waitForTimeout(600); await p.getByRole("button", { name: /^(Lewati tur|Skip tour)$/ }).first().click({ timeout: 400 }).catch(() => {}); };
const ke = async (p, a) => { await p.goto(APP + a, { waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(p); };
const baru = async (who, lebar = 1280) => {
  const c = await browser.newContext({ viewport: { width: lebar, height: 900 }, locale: BAHASA === "en" ? "en-GB" : "id-ID" });
  if (BAHASA === "en") await c.addCookies(["127.0.0.1", "localhost"].map((h) => ({ name: "pintar-lang", value: "en", url: `http://${h}:${new URL(APP).port}` })));
  const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(APP + "/masuk").catch(() => {}); await p.waitForLoadState("networkidle").catch(() => {});
  await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p);
  if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: /^(Komputer pribadi saya|My personal computer)/i }).check({ force: true }); await p.getByRole("button", { name: /^(Simpan pilihan|Save my choice)/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat"); await tenang(p); }
  return { c, p };
};
// what the page says, each banner with its ground colour and icon, and the section headings with how much stands under each
const baca = (p) => p.evaluate(() => {
  const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const m = document.querySelector("main") ?? document.body;
  return { url: location.pathname.replace(/[0-9a-f-]{36}/g, "<id>"), h1: rapi(m.querySelector("h1")?.textContent),
    kotak: [...m.querySelectorAll(".pin-banner, .pin-attention, [data-ditahan], .pin-ditahan, .pin-kosong")].slice(0, 8).map((e) => ({ kelas: e.className, latar: getComputedStyle(e).backgroundColor, ikon: e.querySelector("svg")?.getAttribute("class") ?? e.querySelector("[data-ikon]")?.getAttribute("data-ikon") ?? null, teks: rapi(e.textContent).slice(0, 220) })),
    bagian: [...m.querySelectorAll("h2")].map((h) => { const s = h.closest("section") ?? h.parentElement; return { judul: rapi(h.textContent), isi: rapi(s?.textContent).slice(rapi(h.textContent).length, 240) }; }).slice(0, 10),
    teks: rapi(m.innerText).replace(/Dr\. dr\..*$/, "").slice(0, 1400) };
});
const rekam = async (langkah, p, ekstra = {}) => { await p.screenshot({ path: join(j.out, `${langkah}.png`), fullPage: true }); catat({ langkah, bahasa: BAHASA, ...(await baca(p)), ...ekstra }); };
const coba = async (nama, f) => { try { await f(); } catch (e) { catat({ langkah: `${nama}-GAGAL-SKRIP`, pesan: String(e.message).slice(0, 500) }); } };

if (BAGIAN === "sertifikat") {
  const tugas = orang("w14.bab").tugas;
  for (const [nama, k] of [["ratih", "w14.murid_terbit"], ["citra", "w14.murid_cabut"]]) await coba(nama, async () => {
    const a = await baru(orang(k));
    for (const w of [1280, 390]) { await a.p.setViewportSize({ width: w, height: 900 });
      await ke(a.p, `/belajar/${tugas}/sertifikat`); await rekam(`${nama}-sertifikat-${w}`, a.p);
      if (nama === "citra") for (const h of ["hasil", "lanjut"]) { await ke(a.p, `/belajar/${tugas}/${h}`); await rekam(`${nama}-${h}-${w}`, a.p); } }
    await a.c.close();
  });
  await coba("cabut", async () => {
    const a = await baru(orang("w14.admin"));
    await ke(a.p, "/konfigurasi/sertifikat");
    const pemilih = a.p.locator("[data-pemilih=konteks] button[data-konteks]");
    if (new URL(a.p.url()).pathname === "/" && (await pemilih.count())) { await pemilih.first().click(); await tenang(a.p); await ke(a.p, "/konfigurasi/sertifikat"); }
    await rekam("cabut-1-halaman", a.p);
    const tombol = a.p.locator("main").getByRole("button", { name: /^(Cabut|Revoke)\b/ }).or(a.p.locator("main").getByRole("link", { name: /^(Cabut|Revoke)\b/ })).first();
    const li = a.p.locator("[data-tinjauan]").filter({ has: a.p.locator("button") }).first();
    if (await li.count()) { const al = li.locator("textarea").first(); if (await al.count()) await al.fill("Hasil tidak lagi memenuhi kriteria setelah dihitung ulang (audit)."); }
    await tombol.click(); await tenang(a.p); await rekam("cabut-2-peringatan", a.p, { db: psql("select string_agg(status::text, ',' order by certificate_number) from public.certificates") });
    // the other way in, from the table of certificates
    await ke(a.p, "/konfigurasi/sertifikat");
    await a.p.locator("main table").getByRole("link", { name: /^(Cabut|Revoke)\b/ }).or(a.p.locator("main table").getByRole("button", { name: /^(Cabut|Revoke)\b/ })).first().click(); await tenang(a.p); await rekam("cabut-3-dari-tabel", a.p);
    const al = a.p.locator("main textarea[name=alasan]").last();
    if (await al.count()) { await al.fill("Sertifikat ini keliru diterbitkan (audit)."); const lanjut = al.locator("xpath=ancestor::form").locator("button[type=submit], button").first(); await lanjut.click(); await tenang(a.p); await rekam("cabut-4-peringatan-tabel", a.p, { db: psql("select string_agg(status::text, ',' order by certificate_number) from public.certificates") }); }
    await a.c.close();
  });
}

if (BAGIAN === "laporan") {
  for (const k of ["w18.dekan", "w18.kaprodi", "smp.kepala", "w14.kaprodi"]) await coba(k, async () => {
    const a = await baru(orang(k));
    for (const [n, path] of [["pimpinan", "/pimpinan"], ["dekan", "/dekan/ringkasan"], ["edukator", "/edukator/ringkasan"]]) {
      await ke(a.p, path); await rekam(`${k}-${n}`, a.p);
      if (n === "pimpinan") { const r = await a.p.locator("main a[href*='/dekan/ringkasan']").first().getAttribute("href", { timeout: 2000 }).catch(() => null); if (r) { await ke(a.p, r); await rekam(`${k}-ringkasan-sekolah`, a.p, { tautan: r.replace(/[0-9a-f-]{36}/g, "<id>") }); await ke(a.p, path); } }
      if (n === "pimpinan") { const t = await a.p.locator("main a[href^='/pimpinan/']").evaluateAll((as) => [...new Set(as.map((x) => x.getAttribute("href")))]); for (const [i, l] of t.filter((x) => !x.includes("umpan")).slice(0, 2).entries()) { await ke(a.p, l); await rekam(`${k}-simpul-${i + 1}`, a.p); } }
    }
    await a.c.close();
  });
  if (process.env.AUDIT_MATRIKS_PIMPINAN !== "1") for (const [k, kelas] of [["w18.guru", "w18.kelas_r"], ["w18.guru", "w18.kelas_p"], ["smp.guru8b", "smp.kelas8b"]]) await coba(`${k}-${kelas}`, async () => {
    const id = String(D[kelas]).replace(/"/g, ""); const a = await baru(orang(k));
    await ke(a.p, `/mengajar/${id}`); await rekam(`${kelas}-kelas`, a.p);
    await ke(a.p, `/mengajar/${id}/bukti`); await rekam(`${kelas}-bukti`, a.p);
    const m = await a.p.locator("main a[href*='/murid/']").first().getAttribute("href").catch(() => null)
      ?? (await (async () => { await ke(a.p, `/mengajar/${id}`); return a.p.locator("main a[href*='/murid/']").first().getAttribute("href", { timeout: 3000 }).catch(() => null); })());
    if (m) { await ke(a.p, m); await rekam(`${kelas}-murid`, a.p); }
    await ke(a.p, `/edukator/ringkasan?kelas=${id}`); await rekam(`${kelas}-ringkasan`, a.p);
    await a.c.close();
  });
}

if (BAGIAN === "tolak" || BAGIAN === "lapor") { // «lapor»: the key report alone, on the world «tolak» left
  const bab = orang("mulai.bab"); const k8m = String(D["smp.kelas8m"]).replace(/"/g, ""); const ALASAN = "Alasan yang diketik guru, lebih dari sepuluh huruf.";
  const path = `/belajar/${bab.tugas}/penguasaan`;
  const mulaiDuduk = async (kunci) => { if (psql(`select count(*) from public.assessment_sessions where assessment_assignment_id = '${bab.pa}' and person_id = '${orang(kunci).person}' and status::text = 'FINALIZED'`) === "0") psql(`select dunia.duduk('${kunci}', '${bab.pa}')`); const s = await baru(orang(kunci)); await ke(s.p, path); await s.p.locator("main").getByRole("button", { name: /^(Mulai|Start)\b/ }).first().click(); await tenang(s.p); await s.p.locator("main .pin-op").first().click(); await s.p.getByRole("button", { name: /^(Simpan jawaban ini|Save this answer)/ }).first().click(); await tenang(s.p); return s; };
  const kumpulkan = async (s) => { for (let i = 0; i < 8; i++) { const b = s.p.getByRole("button", { name: /^(Berikutnya|Next)$/ }).first(); if (!(await b.count()) || !(await b.isEnabled())) break; await b.click(); await s.p.waitForTimeout(300); }
    await s.p.getByRole("button", { name: /^(Kumpulkan|Hand in|Submit)/ }).first().click(); await s.p.waitForTimeout(600); const ya = s.p.locator(".pin-pending").getByRole("button", { name: /^(Kumpulkan|Hand in|Submit)/ }).first(); if (await ya.count()) await ya.click(); await tenang(s.p); };
  const guru = await baru(orang("mulai.guru"));
  const isian = () => guru.p.evaluate(() => [...document.querySelectorAll("textarea")].map((t) => ({ name: t.name, isi: t.value })));

  const duaTekan = async (blok) => { await blok.getByRole("button").first().click(); await guru.p.waitForTimeout(500); const ya = blok.getByRole("button").filter({ hasNotText: /^(Batal|Cancel)$/ }).last(); if (await ya.isVisible().catch(() => false)) await ya.click(); await tenang(guru.p); };
  if (BAGIAN === "tolak") await coba("akhiri-penugasan", async () => {
    // the form is opened while nobody is sitting (so it asks for no extra confirmation); a learner starts before the press
    await ke(guru.p, `/mengajar/${k8m}?akhiri=${bab.tugas}#akhiri`);
    await guru.p.locator("textarea#akhiri-alasan").fill(ALASAN); await rekam("akhiri-penugasan-1-diisi", guru.p, { isian: await isian() });
    const s = await mulaiDuduk("mulai.m1");
    await duaTekan(guru.p.locator("form#akhiri [data-akhiri-untuk=ENDED]"));
    await rekam("akhiri-penugasan-2-ditolak", guru.p, { isian: await isian() }); await s.c.close();
  });
  if (BAGIAN === "tolak") await coba("akhiri-sesi", async () => {
    // the teacher opens «Atur» on a running sitting and types; the learner hands in before the press
    const s = await mulaiDuduk("mulai.m3");
    await ke(guru.p, `/mengajar/${k8m}/siapa?penugasan=${bab.up}`);
    const sid = psql(`select id from public.assessment_sessions where assessment_assignment_id = '${bab.up}' and person_id = '${orang("mulai.m3").person}' order by created_at desc limit 1`);
    await ke(guru.p, `/mengajar/${k8m}/siapa?penugasan=${bab.up}&sesi=${sid}#atur`);
    const form = guru.p.locator("form").filter({ has: guru.p.locator("[name=cara]") }).first();
    const buka = guru.p.locator("main summary").filter({ hasText: /Akhiri|End/ }).first(); if (await buka.count()) await buka.click();
    await form.locator("textarea[name=alasan]").fill(ALASAN); const cara = form.locator("input[type=radio][name=cara]").first(); if (await cara.count()) await cara.check({ force: true });
    await rekam("akhiri-sesi-1-diisi", guru.p, { isian: await isian() });
    await kumpulkan(s);
    await duaTekan(form);
    await rekam("akhiri-sesi-2-ditolak", guru.p, { isian: await isian(), db: psql(`select status::text from public.assessment_sessions where id = '${sid}'`) });
    for (const w of [1280, 390]) { await s.p.setViewportSize({ width: w, height: 900 }); for (const h of ["hasil", "lanjut"]) { await ke(s.p, `/belajar/${bab.tugas}/${h}`); await rekam(`murid-belum-lulus-${h}-${w}`, s.p); } }
    await s.c.close();
  });
  await coba("lapor-kunci", async () => {
    // a key report with a note; the teacher's place over the class ends before the press (the one refusal a filled form can meet here)
    await ke(guru.p, `/mengajar/${k8m}/soal?penugasan=${bab.up}`);
    const buka = guru.p.locator("main summary").filter({ hasText: /Kunci|key|Laporkan|Report/i }).first(); if (await buka.count()) await buka.click();
    const form = guru.p.locator("form").filter({ has: guru.p.locator("[name=sebab]") }).first();
    await form.locator("textarea[name=catatan]").fill(ALASAN); const sebab = form.locator("input[type=radio][name=sebab]").first(); if (await sebab.count()) await sebab.check({ force: true }); else await form.locator("select[name=sebab]").selectOption({ index: 1 });
    await rekam("lapor-kunci-1-diisi", guru.p, { isian: await isian() });
    sebagai("smp.admin", `select public.revoke_role(r.id, 'Sintetis: diakhiri untuk diperiksa') from public.role_assignments r where r.person_id = '${orang("mulai.guru").person}' and r.revoked_at is null`);
    await form.locator("button[type=submit]").first().click(); await tenang(guru.p);
    await rekam("lapor-kunci-2-ditolak", guru.p, { isian: await isian() });
  });
  await guru.c.close();
}
await j.selesai();
process.exit(0);

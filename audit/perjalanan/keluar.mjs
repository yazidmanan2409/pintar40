// The session ends while a learner is sitting (Bob 07:32Z). One walk for the «before» record and for the fix: the end
// (signed out everywhere, «Keluar» in another tab, suspension), noticed at a press or at the 45-second check; time
// running out after it; the way back on the same browser; and the counter-case that must not change, a really cut
// network. It records what is drawn, what the browser holds and what the database holds; it judges nothing.
//
//   AUDIT_KELUAR_KASUS=semua-tekan,...   AUDIT_KELUAR_SIAPA=smp|sd|pd   AUDIT_BAHASA=id|en
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, BAHASA, dunia, jalan, muatUlang } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/keluar";
const SIAPA = process.env.AUDIT_KELUAR_SIAPA ?? "smp";
const SEMUA = ["semua-tekan", "semua-periksa", "tab-tekan", "tab-periksa", "tangguh-tekan", "tangguh-periksa", "semua-waktu", "semua-lain", "murid-lain", "jaringan", "jaringan-waktu"];
const PILIH = (process.env.AUDIT_KELUAR_KASUS ?? SEMUA.join(",")).split(",").filter(Boolean);
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
const psql = (sql) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
const sebagai = (k, sql) => psql(`begin; select dunia.sebagai('${k}'); ${sql}; commit;`);
const FIKSASI = { smp: ["mulai-kelas"], bersama: ["mulai-kelas"], kartu: ["mulai-kelas"], sd: ["keluar-sd"], pd: ["s3b-pd", "keluar-pd"] }[SIAPA];
let D;
const orang = (k) => (typeof D[k] === "string" ? JSON.parse(D[k]) : D[k]);
const muat = () => { muatUlang(...FIKSASI); G.migrasi = periksaMigrasi(AKAR); D = dunia(); };

// who sits: the sign-in, the address of the sitting and the teacher who permits
const profil = (n) => {
  if (SIAPA === "kartu") { const m = orang(`w1.murid${n}`); const bab = orang("sd.bab4a"); return { kartu: m.kartu, pin: m.pin, person: m.person, path: `/belajar/${bab.tugas}/penguasaan`, guru: "sd.guru4a" }; }
  if (SIAPA === "sd") { const s = orang("keluar.sd"); return { email: "siklus-email@synthetic.pintar.test", password: "Sintetis-SiklusEmail-84!", person: orang("sd.murid").person, path: `/belajar/asesmen/${s.uji}`, guru: "s4.guru" }; }
  if (SIAPA === "pd") { const s = orang("keluar.pd"); return { email: "siklus-kaprodi@synthetic.pintar.test", password: "Sintetis-SiklusKaprodi-22!", person: orang("s3b.kaprodi").person, path: `/belajar/${s.tugas}/penguasaan`, guru: "s3b.guru" }; }
  const m = orang(`mulai.m${n}`); const bab = typeof D["mulai.bab"] === "string" ? JSON.parse(D["mulai.bab"]) : D["mulai.bab"];
  return { email: m.email, password: m.password, person: m.person, path: `/belajar/${bab.tugas}/penguasaan`, guru: "mulai.guru" };
};

const SIMPAN = /^(Simpan jawaban ini|Save this answer)/; const MAJU = /^(Berikutnya|Next)$/; const DAFTAR = /^(Daftar soal|Question list)/; const MULAI = /^(Mulai|Start|Begin)\b/;

muat();
const j = await jalan({ perjalanan: "keluar", lebar: 1280, nama: `sesi berakhir saat mengerjakan · ${SIAPA}`, label: ["bukti SYNTHETIC"] });
const { page } = j; const ctx = page.context();
const catat = (id, data) => { appendFileSync(join(j.out, "keluar.jsonl"), JSON.stringify({ id, siapa: SIAPA, bahasa: BAHASA, ...data, waktu: new Date().toISOString() }) + "\n"); console.log("SAMPAI", id); };
const tenang = async (p = page) => { await p.waitForLoadState("networkidle").catch(() => {}); await p.waitForTimeout(900); };
const ke = async (path, p = page) => { await p.goto(APP + path, { waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(p); };
const bahasa = async (c) => { for (const h of ["127.0.0.1", "localhost"]) await c.addCookies([{ name: "pintar-lang", value: BAHASA, url: `http://${h}:3999` }]); };

// sign in with email and password, through «Komputer siapa ini?» when the product asks
const isiMasuk = async (p, who) => {
  if (who.kartu) {
    await p.goto(APP + "/masuk").catch(() => {}); await p.waitForLoadState("networkidle").catch(() => {});
    if (!(await p.locator("#kartu").isVisible().catch(() => false))) { await p.getByRole("button", { name: /kartu kelas|class card/i }).first().click(); await p.locator("#kartu").waitFor({ timeout: 15000 }); }
    await p.locator("#kartu").fill(who.kartu); await p.locator("#pin").fill(who.pin); await p.keyboard.press("Enter");
    await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p);
    await p.getByRole("button", { name: /^(Lewati tur|Skip tour)$/ }).first().click({ timeout: 2500 }).catch(() => {});
    return;
  }
  await p.goto(APP + "/masuk").catch(() => {}); await p.waitForLoadState("networkidle").catch(() => {});
  await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p);
  if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: SIAPA === "bersama" ? /^(Komputer bersama|A shared computer)/i : /^(Komputer pribadi saya|My personal computer)/i }).check({ force: true }); await p.getByRole("button", { name: /^(Simpan pilihan|Save my choice)/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat", { timeout: 30000 }); await tenang(p); }
  await p.getByRole("button", { name: /^(Lewati tur|Skip tour)$/ }).first().click({ timeout: 2000 }).catch(() => {});
};
const masuk = async (who) => { await ctx.clearCookies(); await bahasa(ctx); await page.setViewportSize({ width: 1280, height: 900 }); await isiMasuk(page, who); };

// the three ways the session ends from outside, each by the product's own control or function
const akhiri = async (cara, who) => {
  if (cara === "semua") {
    const c = await ctx.browser().newContext({ viewport: { width: 1280, height: 900 } }); await bahasa(c); const p = await c.newPage();
    await isiMasuk(p, who); await ke("/akun", p); await p.getByRole("button", { name: /^(Lewati tur|Skip tour)$/ }).first().click({ timeout: 2000 }).catch(() => {});
    await p.getByRole("button", { name: /(Keluar dari semua perangkat|Sign out of every device)/ }).first().click();
    await p.getByRole("button", { name: /^(Keluar dari semua|Sign out of all)$/ }).first().click(); await tenang(p); await c.close();
  } else if (cara === "tab") {
    const t = await ctx.newPage(); await ke("/akun", t); await t.locator("button.pin-sesi-keluar").first().click(); await tenang(t); await t.close();
  } else sebagai("pintar.admin1", `select public.tangguhkan_akun('${who.person}', 'SECURITY', 'Sintetis: ditangguhkan untuk diperiksa')`);
};
// after a suspension: the Administrator reactivates, and the learner recovers by «Lupa password?» (code from the local mail sink)
const pulihkanAkun = async (who) => {
  sebagai("pintar.admin1", `select public.aktifkan_kembali_akun('${who.person}', 'Sintetis: penangguhan selesai untuk diperiksa')`);
  const MAIL = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324"; const baru = "Sintetis-Pulih-Kembali-86!"; const t0 = new Date(Date.now() - 1000);
  await ctx.clearCookies(); await bahasa(ctx); await ke("/masuk/lupa"); await page.locator("#nama").fill(who.email); await page.locator("#nama").press("Enter"); await tenang();
  let kode = null;
  for (let i = 0; i < 25 && !kode; i++) {
    const r = await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:"${who.email}"`)}`)).json().catch(() => ({}));
    const m = (r.messages ?? []).filter((x) => new Date(x.Created) > t0)[0];
    if (m) { const d = await (await fetch(`${MAIL}/api/v1/message/${m.ID}`)).json(); kode = /class="pin-kode"[^>]*>([\d\s]+)</.exec(d.HTML ?? "")?.[1]?.replace(/\s+/g, "") ?? null; }
    if (!kode) await page.waitForTimeout(1000);
  }
  if (!kode) return { pulih: false };
  await page.locator("#kode").fill(kode); await page.locator("#kode").press("Enter"); await tenang();
  const sandi = page.locator("main input[type=password]"); const n = await sandi.count(); for (let i = 0; i < n; i++) await sandi.nth(i).fill(baru); if (n) { await sandi.nth(n - 1).press("Enter"); await tenang(); await page.waitForTimeout(1500); }
  return { pulih: true, password: baru };
};

const layar = () => page.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const m = document.querySelector("main") ?? document.body;
  const simpan = [...m.querySelectorAll("button")].find((b) => /^(Simpan jawaban ini|Tersimpan|Menyimpan|Save this answer|Saved|Saving)/.test(rapi(b.textContent)));
  return { url: location.pathname.replace(/[0-9a-f-]{36}/, "<id>"), h1: rapi(m.querySelector("h1")?.textContent), tombol_simpan: simpan ? rapi(simpan.textContent) + (simpan.disabled ? " (off)" : "") : null,
    dipilih: [...m.querySelectorAll(".pin-op[aria-pressed=true] .pin-k")].map((e) => e.textContent).join(""),
    pesan: [...m.querySelectorAll("[role=status], [role=alert], .pin-pending, .pin-luring, [data-tenggat-lewat], [data-dijawab]")].map((e) => rapi(e.textContent)).filter((t, i, a) => t && a.indexOf(t) === i),
    teks: rapi(m.textContent).slice(0, 320), geser: document.documentElement.scrollWidth > window.innerWidth }; });
const daftarSoal = async () => { const t = page.getByRole("button", { name: DAFTAR }).first(); if (!(await t.count()) || !(await t.isEnabled())) return null;   // a locked player (time up) opens no list
  if (!(await page.locator("ol.pin-daftar").count())) { await t.click(); await page.waitForTimeout(400); }
  const d = await page.evaluate(() => [...document.querySelectorAll("ol.pin-daftar button")].map((b) => b.getAttribute("aria-label")));
  if (await page.locator("ol.pin-daftar").count()) { await t.click(); await page.waitForTimeout(300); } return d; };

const sitting = (who, nama) => {
  const sid = psql(`select id from public.assessment_sessions where person_id = '${who.person}' and status::text <> 'FINALIZED' order by created_at desc limit 1`);
  const catatan = [];
  const db = () => ({ status: psql(`select status::text from public.assessment_sessions where id = '${sid}'`), jawaban: psql(`select coalesce(string_agg(pi.position::text || ' ' || r.receipt_mode::text, ', ' order by pi.position, r.client_seq), '-') from public.responses r join public.presented_items pi on pi.id = r.presented_item_id where r.session_id = '${sid}'`) });
  const diPeramban = async () => { const peta = Object.fromEntries(psql(`select id::text || ' ' || position::text from public.presented_items where session_id = '${sid}'`).split("\n").map((x) => x.split(" ")));
    const id = await page.evaluate((x) => Object.keys(localStorage).filter((k) => k.startsWith(`pintar.outbox.${x}.`)).map((k) => k.split(".")[3]), sid).catch(() => []); return id.map((i) => Number(peta[i])).sort(); };
  // one record, one picture at 1280, then the same drawn page at 390 and 320 (no reload: the state stays)
  const rekam = async (langkah, ekstra = {}) => {
    const n = String(catatan.length + 1).padStart(2, "0"); const lebar = {};
    for (const w of [1280, 390, 320]) { await page.setViewportSize({ width: w, height: 900 }); await page.waitForTimeout(300); const l = await layar(); lebar[w] = l.geser; await page.screenshot({ path: join(j.out, `${nama}-${n}-${langkah}-${w}.png`), fullPage: true }); }
    await page.setViewportSize({ width: 1280, height: 900 });
    catatan.push({ langkah, jam: new Date().toISOString().slice(11, 19), ...(await layar()), geser_lebar: lebar, peramban: await diPeramban(), db: db(), ...ekstra });
  };
  return { sid, catatan, rekam };
};
const pilih = async () => { await page.locator("main .pin-op").first().click(); await page.waitForTimeout(300); };
const simpanTekan = async () => { const b = page.getByRole("button", { name: SIMPAN }).first(); if ((await b.count()) && (await b.isEnabled())) { await b.click(); await tenang(); await page.waitForTimeout(1500); return "ditekan"; } return "tidak bisa ditekan"; };
const maju = async () => { const b = page.getByRole("button", { name: MAJU }).first(); if ((await b.count()) && (await b.isEnabled())) { await b.click(); await page.waitForTimeout(600); } };
const izinkan = (who, sid) => { try { sebagai(who.guru, `select public.izinkan_lanjut('${sid}', 'Sintetis: diizinkan lanjut untuk diperiksa')`); return "ok"; } catch (e) { return String(e.message).match(/ERROR:[^\n]*/)?.[0] ?? "refused"; } };

const kasus = async (id, f) => { if (!PILIH.includes(id)) return; try { await f(); } catch (e) { catat(id + "-GAGAL-SKRIP", { pesan: String(e.message).slice(0, 600) }); await page.screenshot({ path: join(j.out, id + "-gagal.png"), fullPage: true }).catch(() => {}); } await ctx.setOffline(false); };

const NOMOR = { "semua-tekan": 1, "semua-periksa": 2, "tab-tekan": 3, "tab-periksa": 4, "tangguh-tekan": 5, "tangguh-periksa": 6, "semua-waktu": 7, "jaringan": 1, "semua-lain": 2, "murid-lain": 3, "jaringan-waktu": 4 };
let pertama = true;
for (const id of SEMUA) {
  if (((id === "semua-waktu" || id === "jaringan-waktu") && SIAPA !== "smp") || (id === "murid-lain" && SIAPA !== "smp") || (id.startsWith("tangguh") && SIAPA === "kartu")) continue;
  await kasus(id, async () => {
    // one world per case for the SD learner and the participant (one person each); the class has a learner per case
    if ((SIAPA === "sd" || SIAPA === "pd") && !pertama) muat();
    if (SIAPA !== "sd" && SIAPA !== "pd" && ["jaringan", "jaringan-waktu", "semua-lain", "murid-lain"].includes(id) && !pertama) muat();
    // a class learner who has not finished the Pemetaan Awal finishes it first, through the product (dunia.duduk)
    if (SIAPA === "smp" || SIAPA === "bersama") { const bab = typeof D["mulai.bab"] === "string" ? JSON.parse(D["mulai.bab"]) : D["mulai.bab"]; const n = NOMOR[id];
      if (psql(`select count(*) from public.assessment_sessions where person_id = '${orang(`mulai.m${n}`).person}' and status::text = 'FINALIZED'`) === "0") psql(`select dunia.duduk('mulai.m${n}', '${bab.pa}')`); }
    pertama = false;
    if (SIAPA === "kartu") { const m = orang(`w1.murid${NOMOR[id]}`); await ctx.clearCookies(); await bahasa(ctx); await isiMasuk(page, { kartu: m.kartu, pin: m.pin });
      psql(`select dunia.simpan('keluar.kartu', jsonb_build_object('person', '${m.person}', 'auth', (select auth_user_id from public.accounts where person_id = '${m.person}'))::text)`);
      if (psql(`select count(*) from public.assessment_sessions where person_id = '${m.person}' and status::text = 'FINALIZED'`) === "0") psql(`select dunia.duduk('keluar.kartu', '${orang("sd.bab4a").pa}')`); }
    const who = profil(NOMOR[id]); const [cara, saat] = id.split("-");
    await masuk(who); await ke(who.path);
    let tutup = null;
    if (id === "semua-waktu" || id === "jaringan-waktu") { const la = who.path.split("/")[2]; sebagai("smp.admin", `select public.ubah_jadwal_penugasan('${la}', now() - interval '1 day', now() + interval '200 seconds', 'Sintetis: jadwal diubah untuk diperiksa')`); tutup = Date.now() + 200_000; await ke(who.path); }
    await page.locator("main").getByRole("button", { name: MULAI }).first().click(); await tenang();
    const s = sitting(who, id);
    await pilih(); await simpanTekan(); await maju(); await pilih(); await simpanTekan(); await maju(); await s.rekam("dua-tersimpan", { daftar: await daftarSoal() });
    if (cara === "jaringan") await ctx.setOffline(true); else await akhiri(cara === "murid" ? "semua" : cara, who);
    if (saat === "periksa" || cara === "jaringan") { await page.waitForTimeout(55_000); await s.rekam("setelah-pemeriksaan-45-detik", { daftar: await daftarSoal().catch(() => null) }); }
    await pilih().catch(() => {}); const t3 = await simpanTekan(); await s.rekam("tekan-soal-3", { tekan: t3 }); await maju(); await pilih().catch(() => {}); const t4 = await simpanTekan(); await s.rekam("tekan-soal-4", { tekan: t4, daftar: await daftarSoal().catch(() => null) });
    if (tutup) { await page.waitForTimeout(Math.max(0, tutup - Date.now()) + 50_000); await s.rekam("waktu-habis"); }
    if (cara === "jaringan") {
      await ctx.setOffline(false); await page.waitForTimeout(40_000); await s.rekam("tersambung-lagi", { daftar: await daftarSoal() });
      catat(id, { sesi: s.sid, catatan: s.catatan }); return;
    }
    if (cara === "semua" && saat === "lain") {
      const c = await ctx.browser().newContext({ viewport: { width: 1280, height: 900 } }); await bahasa(c); const p = await c.newPage(); await isiMasuk(p, who);
      const izinLain = izinkan(who, s.sid); await ke(who.path, p); await p.waitForTimeout(3000);
      for (let i = 0; i < 8; i++) { const b = p.getByRole("button", { name: MAJU }).first(); if (!(await b.count()) || !(await b.isEnabled())) break; await b.click(); await p.waitForTimeout(400); }
      await p.getByRole("button", { name: /^(Kumpulkan|Submit)/ }).first().click(); await p.waitForTimeout(700); const ya = p.locator(".pin-pending").getByRole("button", { name: /^(Kumpulkan|Submit)/ }).first(); if (await ya.count()) await ya.click(); await tenang(p); await c.close();
      await masuk(who); await ke(who.path); await page.waitForTimeout(3000); await s.rekam("pertama-penilaian", { izin: izinLain });
      await ke("/belajar"); await s.rekam("pertama-beranda"); await ke(`${who.path.replace(/\/penguasaan$/, "")}/hasil`); await s.rekam("pertama-hasil");
      catat(id, { sesi: s.sid, catatan: s.catatan }); return;
    }
    if (cara === "murid") {
      const lain = orang("mulai.m4"); await masuk({ email: lain.email, password: lain.password }); await ke("/belajar"); await s.rekam("murid-lain-beranda");
      catat(id, { sesi: s.sid, catatan: s.catatan }); return;
    }
    let pulih = null;
    if (cara === "tangguh") { pulih = await pulihkanAkun(who); if (pulih.pulih) who.password = pulih.password; }
    await masuk(who); await s.rekam("masuk-lagi");
    const izin = izinkan(who, s.sid); await ke(who.path); await page.waitForTimeout(4000); await s.rekam("dibuka-setelah-izin", { izin, pulih: pulih?.pulih ?? null, daftar: await daftarSoal().catch(() => null) });
    catat(id, { sesi: s.sid, catatan: s.catatan });
  });
}

await j.selesai();
process.exit(0);

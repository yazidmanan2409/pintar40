// «Mulai» walk (Z-UX): a press the database refuses, made in a real browser with JavaScript. Each case draws the
// learner's «Mulai», changes the state with a product function, presses, and reads what is drawn, in ID and EN at
// 1280, 390 and 320. It records facts; the verdict is read from the record and the captures. Candidate only.
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, dunia, jalan, lewatiTur, masukEmail, muatUlang } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/mulai";
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
if (process.env.AUDIT_TANPA_MUAT !== "1") muatUlang(...(process.env.AUDIT_MULAI_FIKSASI ?? "mulai-kelas").split(","));
G.migrasi = periksaMigrasi(AKAR);
const D = dunia(); const bab = typeof D["mulai.bab"] === "string" ? JSON.parse(D["mulai.bab"]) : D["mulai.bab"] ?? {};
const psql = (sql) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
const sebagai = (k, sql) => psql(`begin; select dunia.sebagai('${k}'); ${sql}; commit;`);
const orang = (k) => (typeof D[k] === "string" ? JSON.parse(D[k]) : D[k]);
const sesi = (k) => psql(`select coalesce(string_agg(status::text, ',' order by created_at), '-') from public.assessment_sessions where person_id = '${orang(k).person}'`);
const la = bab.tugas;
const rilis = la ? psql(`select plp_release_id from public.learning_assignments where id = '${la}'`) : null;
const jadwal = (dari, sampai) => sebagai("smp.admin", `select public.ubah_jadwal_penugasan('${la}', now() ${dari}, now() ${sampai}, 'Sintetis: jadwal diubah untuk diperiksa')`);

const j = await jalan({ perjalanan: "mulai", lebar: 1280, nama: "«Mulai» yang ditolak", label: ["bukti SYNTHETIC, dunia audit + fiksasi mulai-kelas"] });
const { page } = j; const ctx = page.context();
const catat = (id, data) => { appendFileSync(join(j.out, "mulai.jsonl"), JSON.stringify({ id, ...data, waktu: new Date().toISOString() }) + "\n"); console.log("SAMPAI", id); };
const tenang = async (p = page) => { await p.waitForLoadState("networkidle").catch(() => {}); await p.waitForTimeout(900); };
const ke = async (path, p = page) => { await p.goto(APP + path, { waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(p); };
const bahasa = async (l) => { for (const h of ["127.0.0.1", "localhost"]) await ctx.addCookies([{ name: "pintar-lang", value: l, url: `http://${h}:3999` }]); };
const masuk = async (k) => { await ctx.clearCookies(); await bahasa("id"); await page.setViewportSize({ width: 1280, height: 900 }); await ke("/masuk"); await masukEmail(j, orang(k)); await lewatiTur(j).catch(() => {}); };
const tombolMulai = (p = page) => p.locator("main").getByRole("button", { name: /^(Mulai|Start|Begin)\b/ });
const baca = (p = page) => p.evaluate(() => {
  const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const m = document.querySelector("main") ?? document.body;
  const salin = m.cloneNode(true); salin.querySelectorAll("footer, nav").forEach((e) => e.remove());
  return { url: location.pathname + location.search, judul_tab: document.title, h1: rapi(m.querySelector("h1")?.textContent), teks: rapi(salin.textContent).slice(0, 500),
    tautan: [...m.querySelectorAll("section a[href], .pin-refusal a[href]")].map((a) => [rapi(a.textContent), a.getAttribute("href")]),
    tombol: [...m.querySelectorAll("button")].filter((b) => b.offsetParent).map((b) => rapi(b.textContent)).filter(Boolean),
    galat: /tidak bisa ditampilkan|couldn.t be shown|can.t be shown|Something went wrong|Application error/i.test(document.body.innerText),
    geser: document.documentElement.scrollWidth > window.innerWidth,
    fokus: document.activeElement?.tagName + (document.activeElement?.id ? "#" + document.activeElement.id : "") };
});
const tekanTombol = async (tombol, p = page) => {
  const jawaban = []; const dengar = (r) => { if (r.request().method() === "POST" || r.request().isNavigationRequest()) jawaban.push(r.status()); };
  p.on("response", dengar); await tombol.click(); await tenang(p); await p.waitForTimeout(1500); p.off("response", dengar);
  return { status: jawaban, segera: await baca(p) };
};
const tekan = async (p = page) => {
  const jawaban = []; const dengar = (r) => { if (r.request().method() === "POST" || r.request().isNavigationRequest()) jawaban.push(r.status()); };
  p.on("response", dengar); await tombolMulai(p).first().click(); await tenang(p); await p.waitForTimeout(800); p.off("response", dengar);
  return { status: jawaban, segera: await baca(p) };
};
const gambar = async (nama) => {
  const layar = {};
  for (const l of ["id", "en"]) for (const w of [1280, 390, 320]) {
    await bahasa(l); await page.setViewportSize({ width: w, height: 800 }); await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {}); await tenang();
    layar[`${l}-${w}`] = await baca();
    if ((l === "id" && w !== 390) || (l === "en" && w === 390)) await page.screenshot({ path: join(j.out, `${nama}-${l}-${w}.png`), fullPage: true });
  }
  await bahasa("id"); await page.setViewportSize({ width: 1280, height: 900 });
  return layar;
};
const PILIH = (process.env.AUDIT_MULAI_KASUS ?? "").split(",").filter(Boolean);
const kasus = async (id, f) => { if (PILIH.length && !PILIH.includes(id)) return; try { await f(); } catch (e) { catat(id + "-GAGAL-SKRIP", { pesan: String(e.message).slice(0, 600), di: await baca().catch(() => null) }); await page.screenshot({ path: join(j.out, id + "-gagal.png"), fullPage: true }).catch(() => {}); } };
const gambarAwal = async (k, path) => { await masuk(k); await ke(path); const n = await tombolMulai().count(); if (!n) throw new Error(`«Mulai» was not drawn at ${path}: ${JSON.stringify(await baca())}`); return { sebelum: sesi(k), tombol: (await tombolMulai().first().textContent()).trim() }; };

const PEMETAAN = `/belajar/${la}/pemetaan`, PENGUASAAN = `/belajar/${la}/penguasaan`;

await kasus("C1-jadwal", async () => {
  const a = await gambarAwal("mulai.m1", PEMETAAN);
  jadwal("+ interval '1 day'", "+ interval '30 days'");
  const t = await tekan(); const layar = await gambar("c1-jadwal");
  catat("C1-jadwal", { ...a, ...t, sesudah: sesi("mulai.m1"), layar });
  // Back to the drawn page, and a second press
  await page.goBack({ waitUntil: "domcontentloaded" }).catch(() => {}); await tenang();
  const mundur = await baca(); let lagi = null; if (await tombolMulai().count()) lagi = await tekan();
  catat("C1-jadwal-mundur", { mundur, lagi, sesudah: sesi("mulai.m1") });
  // the teacher's side reopens it; the learner reloads the refused page, then opens the screen directly
  jadwal("- interval '1 day'", "+ interval '180 days'");
  await ke(PEMETAAN + "?mulai=ditolak"); const muat_ulang = await baca(); await page.screenshot({ path: join(j.out, "c1-dibuka-lagi.png"), fullPage: true });
  await ke(PEMETAAN); const langsung = await baca();
  catat("C1-jadwal-dibuka-lagi", { may: psql(`begin; select dunia.sebagai('mulai.m1'); select public.may_start_assessment('${bab.pa}'); rollback;`), muat_ulang, langsung });
});

await kasus("C2-terpakai", async () => {
  const a = await gambarAwal("mulai.m2", PENGUASAAN);
  psql(`select dunia.duduk('mulai.m2', '${bab.up}')`);
  const t = await tekan(); const layar = await gambar("c2-terpakai");
  catat("C2-terpakai", { ...a, ...t, sesudah: sesi("mulai.m2"), layar });
});

await kasus("C2b-terpakai-gagal", async () => {
  const a = await gambarAwal("mulai.m2", PENGUASAAN);
  psql(`select dunia.duduk('mulai.m2', '${bab.up}', array['Berapakah x jika 2x + 3 = 11?','Harga 3 buku sama dengan Rp24.000. Jika harga satu buku b rupiah, persamaannya?'])`);
  const t = await tekan(); const layar = await gambar("c2b-terpakai-gagal");
  catat("C2b-terpakai-gagal", { ...a, ...t, sesudah: sesi("mulai.m2"), layar });
});

// a suspended learner's press, with the answers the browser got and what the page's own two buttons then do; the same
// press of a control that is not «Mulai» (the language stays, the session strip's «Keluar») tells whether it is general
await kasus("C4b-ditangguhkan-rinci", async () => {
  const hasil = {};
  for (const [nama, k, path, sasaran] of [["mulai", "mulai.m4", PEMETAAN, () => tombolMulai().first()], ["keluar", "mulai.m6", PEMETAAN, () => page.locator("button.pin-sesi-keluar").first()]]) {
    const a = await gambarAwal(k, path);
    sebagai("pintar.admin1", `select public.tangguhkan_akun('${orang(k).person}', 'SECURITY', 'Sintetis: ditangguhkan untuk diperiksa')`);
    const jawaban = []; const dengar = (r) => { const q = r.request(); if (q.method() === "POST" || q.isNavigationRequest() || r.status() >= 300) jawaban.push([q.method(), new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/, "<id>"), r.status(), r.headers()["content-type"]?.split(";")[0] ?? null, r.headers()["location"] ?? r.headers()["x-action-redirect"] ?? null]); };
    const galatKonsol = []; const dengarG = (m) => { if (m.type() === "error") galatKonsol.push(m.text().slice(0, 200)); };
    page.on("response", dengar); page.on("console", dengarG); await sasaran().click(); await tenang(); await page.waitForTimeout(1500); page.off("response", dengar); page.off("console", dengarG);
    const segera = await baca(); await page.screenshot({ path: join(j.out, `c4b-${nama}.png`), fullPage: true });
    let lanjut = null; const coba = page.getByRole("button", { name: /^(Coba lagi|Try again)$/ }).first();
    if (await coba.count()) { await coba.click(); await tenang(); lanjut = { coba_lagi: await baca() }; const awal = page.getByRole("link", { name: /^(Ke halaman awal|Go to the start page|Back to the start)/i }).first(); if (await awal.count()) { await awal.click(); await tenang(); lanjut.ke_awal = await baca(); } else { await ke(path); lanjut.muat = await baca(); } }
    hasil[nama] = { ...a, jawaban, konsol: galatKonsol, segera, lanjut, sesudah: sesi(k) };
  }
  catat("C4b-ditangguhkan-rinci", hasil);
});

// the same suspended press on a control of another kind, on a sitting already open: is the error page general?
await kasus("C4c-simpan-jawaban", async () => {
  await gambarAwal("mulai.m3", PENGUASAAN); await tekan();
  await page.locator("main").getByRole("button", { name: /^B/ }).first().click(); await page.waitForTimeout(500);
  sebagai("pintar.admin1", `select public.tangguhkan_akun('${orang("mulai.m3").person}', 'SECURITY', 'Sintetis: ditangguhkan untuk diperiksa')`);
  const jawaban = []; const dengar = (r) => { const q = r.request(); if (q.method() === "POST" || q.isNavigationRequest()) jawaban.push([q.method(), new URL(r.url()).pathname.replace(/[0-9a-f-]{36}/, "<id>"), r.status()]); };
  page.on("response", dengar); await page.getByRole("button", { name: /^(Simpan jawaban ini|Save this answer)/ }).first().click(); await tenang(); await page.waitForTimeout(1500); page.off("response", dengar);
  const segera = await baca(); await page.screenshot({ path: join(j.out, "c4c-simpan.png"), fullPage: true });
  catat("C4c-simpan-jawaban", { jawaban, segera });
});

// the same player after the learner signs out every device from a second browser (the product's own button on /akun):
// what the first browser says on «Simpan jawaban», what reaches the database, and whether signing in again sends it
await kasus("C4d-keluar-semua", async () => {
  await gambarAwal("mulai.m2", PENGUASAAN); await tekan();
  const jawabanDb = () => psql(`select (select count(*) from public.academic_responses r where r.session_id in (s.id))::text || '/' || s.status::text from public.assessment_sessions s where s.person_id = '${orang("mulai.m2").person}' and s.status::text <> 'FINALIZED'`);
  const lain = await j.page.context().browser().newContext(); const p2 = await lain.newPage();
  await p2.goto(APP + "/masuk"); await p2.waitForLoadState("networkidle").catch(() => {}); await p2.locator("#identitas").fill(orang("mulai.m2").email); await p2.locator("#password").fill(orang("mulai.m2").password); await p2.keyboard.press("Enter"); await p2.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p2);
  if (new URL(p2.url()).pathname === "/perangkat") { await p2.getByRole("radio", { name: /^Komputer pribadi saya/i }).check({ force: true }); await p2.getByRole("button", { name: /^Simpan pilihan/i }).first().click(); await p2.waitForURL((u) => u.pathname !== "/perangkat", { timeout: 30000 }); await tenang(p2); }
  await p2.goto(APP + "/akun"); await tenang(p2);
  await p2.getByRole("button", { name: /^Lewati tur$/ }).first().click({ timeout: 2000 }).catch(() => {});
  await p2.screenshot({ path: join(j.out, "c4d-peramban-kedua.png"), fullPage: true }); console.log("peramban kedua:", new URL(p2.url()).pathname);
  await p2.getByRole("button", { name: /Keluar dari semua perangkat/ }).first().click(); await p2.getByRole("button", { name: /^Keluar dari semua$/ }).first().click(); await tenang(p2); await lain.close();
  const sebelum = jawabanDb();
  await page.locator("main").getByRole("button", { name: /^B/ }).first().click(); await page.waitForTimeout(400);
  await page.getByRole("button", { name: /^Simpan jawaban ini/ }).first().click(); await tenang(); await page.waitForTimeout(2500);
  const segera = await baca(); await page.screenshot({ path: join(j.out, "c4d-simpan.png"), fullPage: true });
  const sesudahSimpan = jawabanDb(); const antrean = await page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("pintar.outbox.")).length);
  await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(); const muat_ulang = await baca();
  await masuk("mulai.m2").catch(() => {}); await ke(PENGUASAAN); await page.waitForTimeout(4000); const masuk_lagi = await baca();
  await page.screenshot({ path: join(j.out, "c4d-masuk-lagi.png"), fullPage: true });
  catat("C4d-keluar-semua", { jawaban_db: { sebelum, sesudah_simpan: sesudahSimpan, sesudah_masuk_lagi: jawabanDb() }, antrean_di_perangkat: antrean, segera, muat_ulang, masuk_lagi, sesi: sesi("mulai.m2") });
});

// Bob 06:49Z: a learner signed out everywhere mid-sitting. What is on screen, are the answers already given kept, and
// does the learner get back into the same sitting after signing in again (the teacher permits, as the product asks)
await kasus("C4e-keluar-lanjut", async () => {
  await gambarAwal("mulai.m2", PENGUASAAN); await tekan();
  const sid = psql(`select id from public.assessment_sessions where person_id = '${orang("mulai.m2").person}' and status::text <> 'FINALIZED'`);
  const db = () => ({ status: psql(`select status::text from public.assessment_sessions where id = '${sid}'`), jawaban: psql(`select coalesce(string_agg(pi.position::text || ':' || r.value::text || ' ' || r.receipt_mode::text, ' | ' order by pi.position, r.client_seq), '-') from public.responses r join public.presented_items pi on pi.id = r.presented_item_id where r.session_id = '${sid}'`), sesi_murid: sesi("mulai.m2") });
  const antrean = () => page.evaluate(() => Object.keys(localStorage).filter((k) => k.startsWith("pintar.outbox.")).length);
  const catatan = [];
  const rekam = async (langkah) => { const l = await baca(); await page.screenshot({ path: join(j.out, `c4e-${String(catatan.length + 1).padStart(2, "0")}-${langkah}.png`), fullPage: true }); catatan.push({ langkah, h1: l.h1, teks: l.teks.slice(0, 330), tombol: l.tombol.slice(0, 12), url: l.url.replace(/[0-9a-f-]{36}/, "<id>"), db: db(), antrean: await antrean().catch(() => null) }); };
  const jawab = async () => { await page.locator("main").getByRole("button", { name: /^A/ }).first().click(); await page.waitForTimeout(300); await page.getByRole("button", { name: /^Simpan jawaban ini/ }).first().click(); await tenang(); await page.waitForTimeout(1500); };
  const maju = async () => { await page.getByRole("button", { name: /^Berikutnya$/ }).first().click(); await page.waitForTimeout(600); };
  await jawab(); await maju(); await jawab(); await maju(); await rekam("dua-jawaban-tersimpan");
  const lain = await j.page.context().browser().newContext(); const p2 = await lain.newPage();
  await p2.goto(APP + "/masuk"); await p2.waitForLoadState("networkidle").catch(() => {}); await p2.locator("#identitas").fill(orang("mulai.m2").email); await p2.locator("#password").fill(orang("mulai.m2").password); await p2.keyboard.press("Enter"); await p2.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p2);
  if (new URL(p2.url()).pathname === "/perangkat") { await p2.getByRole("radio", { name: /^Komputer pribadi saya/i }).check({ force: true }); await p2.getByRole("button", { name: /^Simpan pilihan/i }).first().click(); await p2.waitForURL((u) => u.pathname !== "/perangkat", { timeout: 30000 }); await tenang(p2); }
  await p2.goto(APP + "/akun"); await tenang(p2); await p2.getByRole("button", { name: /^Lewati tur$/ }).first().click({ timeout: 2000 }).catch(() => {});
  await p2.getByRole("button", { name: /Keluar dari semua perangkat/ }).first().click(); await p2.getByRole("button", { name: /^Keluar dari semua$/ }).first().click(); await tenang(p2); await lain.close();
  await jawab(); await rekam("soal-3-setelah-keluar"); await maju(); await jawab(); await rekam("soal-4-setelah-keluar");
  await page.reload({ waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(); await rekam("muat-ulang");
  await masuk("mulai.m2"); await ke(PENGUASAAN); await page.waitForTimeout(3000); await rekam("masuk-lagi");
  sebagai("mulai.guru", `select public.izinkan_lanjut('${sid}', 'Sintetis: diizinkan lanjut untuk diperiksa')`);
  await ke(PENGUASAAN); await page.waitForTimeout(3000); await rekam("setelah-diizinkan");
  const tombol = page.locator("main").getByRole("button", { name: /^(Lanjutkan|Lanjut di sini|Lanjutkan di sini)/ }).first();
  if (await tombol.count()) { await tombol.click(); await tenang(); await page.waitForTimeout(5000); await rekam("setelah-lanjutkan"); }
  const daftar = page.getByRole("button", { name: /^Daftar soal/ }).first();
  if (await daftar.count()) { await daftar.click(); await page.waitForTimeout(800); await rekam("daftar-soal"); }
  catat("C4e-keluar-lanjut", { sesi: sid, catatan });
});

// P1: a professional-learning participant (a staff member who does not teach the class): a refused press names the
// reason with no second line. Fiksasi s3b-pd; the seed's own synthetic participant.
await kasus("P1-peserta", async () => {
  D["pd.peserta"] = { email: "siklus-kaprodi@synthetic.pintar.test", password: "Sintetis-SiklusKaprodi-22!", person: psql("select x.person_id from public.accounts x join auth.users u on u.id = x.auth_user_id where u.email = 'siklus-kaprodi@synthetic.pintar.test'") };
  const tugas = typeof D["s3b.pd.penugasan"] === "string" ? JSON.parse(D["s3b.pd.penugasan"]) : D["s3b.pd.penugasan"];
  const path = `/belajar/${tugas.learning_assignment}/pemetaan`;
  const a = await gambarAwal("pd.peserta", path); await page.screenshot({ path: join(j.out, "p1-sebelum.png"), fullPage: true });
  sebagai("s3b.admin", `select public.withdraw_release('${D["s3b.pd.release"]}', 'Sintetis: materi ditarik untuk diperiksa')`);
  const t = await tekan(); const layar = await gambar("p1-peserta");
  catat("P1-peserta", { sebelum: a.tombol, ...t, sesi_peserta: psql(`select count(*) from public.assessment_sessions s join public.accounts x on x.person_id = s.person_id join auth.users u on u.id = x.auth_user_id where u.email = 'siklus-kaprodi@synthetic.pintar.test'`), layar });
});

// Bob 06:54Z: the same signed-out sitting to the end. (3) «Kumpulkan», and time running out, while the session is gone;
// (4) coming back on a different browser. Every number is read from the database.
const masukBaru = async (k) => {
  const c = await page.context().browser().newContext({ viewport: { width: 1280, height: 900 } }); const p = await c.newPage();
  await p.goto(APP + "/masuk"); await p.waitForLoadState("networkidle").catch(() => {}); await p.locator("#identitas").fill(orang(k).email); await p.locator("#password").fill(orang(k).password); await p.keyboard.press("Enter"); await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p);
  if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: /^Komputer pribadi saya/i }).check({ force: true }); await p.getByRole("button", { name: /^Simpan pilihan/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat", { timeout: 30000 }); await tenang(p); }
  await p.getByRole("button", { name: /^Lewati tur$/ }).first().click({ timeout: 2000 }).catch(() => {});
  return { c, p };
};
const keluarSemua = async (k) => { const { c, p } = await masukBaru(k); await p.goto(APP + "/akun"); await tenang(p); await p.getByRole("button", { name: /^Lewati tur$/ }).first().click({ timeout: 2000 }).catch(() => {});
  await p.getByRole("button", { name: /Keluar dari semua perangkat/ }).first().click(); await p.getByRole("button", { name: /^Keluar dari semua$/ }).first().click(); await tenang(p); await c.close(); };
const jawab = async (p = page) => { await p.locator("main").getByRole("button", { name: /^A/ }).first().click(); await p.waitForTimeout(300); await p.getByRole("button", { name: /^Simpan jawaban ini/ }).first().click(); await tenang(p); await p.waitForTimeout(1500); };
const maju = async (p = page) => { await p.getByRole("button", { name: /^Berikutnya$/ }).first().click(); await p.waitForTimeout(600); };
const pesanLayar = (p = page) => p.evaluate(() => [...document.querySelectorAll("main [role=status], main [role=alert], main .pin-pending, main .pin-luring, main [data-tenggat-lewat], main p.pin-meta")].map((e) => (e.textContent ?? "").replace(/\s+/g, " ").trim()).filter((t, i, a) => t && a.indexOf(t) === i));
const alur = (k, sid, nama) => {
  const catatan = [];
  const db = () => ({ status: psql(`select status::text from public.assessment_sessions where id = '${sid}'`), jawaban: psql(`select coalesce(string_agg(pi.position::text || ' ' || r.receipt_mode::text || ' ' || to_char(r.received_at, 'HH24:MI:SS'), ', ' order by pi.position, r.client_seq), '-') from public.responses r join public.presented_items pi on pi.id = r.presented_item_id where r.session_id = '${sid}'`) });
  const rekam = async (langkah, p = page, ekstra = {}) => { const l = await baca(p); await p.screenshot({ path: join(j.out, `${nama}-${String(catatan.length + 1).padStart(2, "0")}-${langkah}.png`), fullPage: true });
    catatan.push({ langkah, waktu: new Date().toISOString().slice(11, 19), pesan: await pesanLayar(p).catch(() => []), h1: l.h1, teks: l.teks.slice(0, 260), url: l.url.replace(/[0-9a-f-]{36}/, "<id>"), db: db(), antrean: await p.evaluate(() => Object.keys(localStorage).filter((x) => x.startsWith("pintar.outbox.")).length).catch(() => null), ...ekstra }); };
  return { catatan, db, rekam };
};
const mulaiDuduk = async (k) => { await gambarAwal(k, PENGUASAAN); await tekan(); const sid = psql(`select id from public.assessment_sessions where person_id = '${orang(k).person}' and status::text <> 'FINALIZED'`); await jawab(); await maju(); await jawab(); await maju(); return sid; };
const izinkan = (sid) => { try { sebagai("mulai.guru", `select public.izinkan_lanjut('${sid}', 'Sintetis: diizinkan lanjut untuk diperiksa')`); return "ok"; } catch (e) { return String(e.message).match(/ERROR:[^\n]*/)?.[0] ?? "refused"; } };
const keSoalAkhir = async (p = page) => { for (let i = 0; i < 6; i++) { const b = p.getByRole("button", { name: /^Berikutnya$/ }).first(); if (!(await b.count()) || !(await b.isEnabled())) break; await b.click(); await p.waitForTimeout(500); } };
const kumpulkan = async (p = page) => { const b = p.getByRole("button", { name: /^Kumpulkan/ }).first(); if (!(await b.count()) || !(await b.isEnabled())) return "tombol Kumpulkan tidak bisa ditekan"; await b.click(); await p.waitForTimeout(700); const ya = p.locator(".pin-pending").getByRole("button", { name: /^Kumpulkan/ }).first(); if (await ya.count()) await ya.click(); await tenang(p); await p.waitForTimeout(2500); return "ditekan"; };

await kasus("C4f-kumpul", async () => {
  const sid = await mulaiDuduk("mulai.m2"); const a = alur("mulai.m2", sid, "c4f-kumpul"); await a.rekam("dua-tersimpan");
  await keluarSemua("mulai.m2"); await jawab(); await a.rekam("soal-3"); await maju(); await jawab(); await a.rekam("soal-4");
  await keSoalAkhir(); const k = await kumpulkan(); await a.rekam("kumpulkan-saat-keluar", page, { kumpulkan: k });
  await masuk("mulai.m2"); await a.rekam("masuk-lagi-sebelum-buka"); const izin = izinkan(sid); await a.rekam("diizinkan-sebelum-buka", page, { izin });
  await ke(PENGUASAAN); await page.waitForTimeout(4000); await a.rekam("dibuka-setelah-diizinkan");
  catat("C4f-kumpul", { sesi: sid, catatan: a.catatan });
});

await kasus("C4f-peramban-lain", async () => {
  const sid = await mulaiDuduk("mulai.m5"); const a = alur("mulai.m5", sid, "c4f-lain"); await a.rekam("dua-tersimpan");
  await keluarSemua("mulai.m5"); await jawab(); await maju(); await jawab(); await a.rekam("soal-4-setelah-keluar");
  const b = await masukBaru("mulai.m5"); const izin = izinkan(sid); await b.p.goto(APP + PENGUASAAN); await tenang(b.p); await b.p.waitForTimeout(3000); await a.rekam("peramban-lain-dibuka", b.p, { izin });
  await keSoalAkhir(b.p); const k = await kumpulkan(b.p); await a.rekam("peramban-lain-kumpulkan", b.p, { kumpulkan: k }); await b.c.close();
  await masuk("mulai.m5"); await ke(PENGUASAAN); await page.waitForTimeout(4000); await a.rekam("peramban-pertama-kembali");
  catat("C4f-peramban-lain", { sesi: sid, catatan: a.catatan });
});

await kasus("C4f-waktu-habis", async () => {
  jadwal("- interval '1 day'", "+ interval '150 seconds'"); const tutup = Date.now() + 150_000;
  const sid = await mulaiDuduk("mulai.m3"); const a = alur("mulai.m3", sid, "c4f-waktu"); await a.rekam("dua-tersimpan", page, { tenggat: psql(`select coalesce(authoritative_deadline::text, '-') from public.assessment_sessions where id = '${sid}'`) });
  await keluarSemua("mulai.m3"); await jawab(); await maju(); await jawab(); await a.rekam("dua-lagi-setelah-keluar");
  await page.waitForTimeout(Math.max(0, tutup - Date.now()) + 60_000); await a.rekam("waktu-habis-tanpa-sesi");
  await masuk("mulai.m3"); const izin = izinkan(sid); await a.rekam("masuk-lagi-izin", page, { izin });
  await ke(PENGUASAAN); await page.waitForTimeout(4000); await a.rekam("dibuka-lagi");
  await ke("/belajar"); await page.waitForTimeout(2000); await a.rekam("beranda"); await ke(`/belajar/${la}/hasil`); await page.waitForTimeout(3000); await a.rekam("hasil");
  catat("C4f-waktu-habis", { sesi: sid, catatan: a.catatan });
});

// Bob 06:52Z: a suspended person with JavaScript presses one other button that saves something: the report form
await kasus("C4m-lapor", async () => {
  await masuk("mulai.guru"); await ke("/lapor");
  for (const n of ["lakukan", "harapan", "terjadi"]) await page.locator(`textarea[name=${n}]`).fill("Sintetis: laporan untuk diperiksa.");
  sebagai("pintar.admin1", `select public.tangguhkan_akun('${orang("mulai.guru").person}', 'SECURITY', 'Sintetis: ditangguhkan untuk diperiksa')`);
  const t = await tekanTombol(page.locator("main form.pin-lapor button[type=submit]").first()); await page.screenshot({ path: join(j.out, "c4m-lapor.png"), fullPage: true });
  catat("C4m-lapor", { ...t });
});

// Bob 06:57Z and 07:00Z: one row per answer. (a) saved before the session ended, (b) taken with «Simpan jawaban ini»
// after it ended, (c) chosen after it ended and not taken. What the screen said, what the browser holds, what the
// database holds then and after each return, and what any screen says to the learner or the teacher afterwards.
const layarSoal = async (p = page) => p.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const m = document.querySelector("main") ?? document.body;
  const simpan = [...m.querySelectorAll("button")].find((b) => /^(Simpan jawaban ini|Tersimpan|Menyimpan)/.test(rapi(b.textContent)));
  return { soal: rapi(m.querySelector(".pin-stem")?.textContent).slice(0, 50), dipilih: [...m.querySelectorAll(".pin-op[aria-pressed=true] .pin-k")].map((e) => e.textContent).join(""), tombol_simpan: simpan ? rapi(simpan.textContent) + (simpan.disabled ? " (nonaktif)" : "") : null,
    pesan: [...m.querySelectorAll("[role=status], [role=alert], .pin-pending, .pin-luring, [data-tenggat-lewat], [data-dijawab]")].map((e) => rapi(e.textContent)).filter((t, i, a) => t && a.indexOf(t) === i), h1: rapi(m.querySelector("h1")?.textContent), teks: rapi(m.textContent).slice(0, 220) }; });
// the question list is a toggle that stays open or shut as the page leaves it: open it only when shut, shut it after
const bukaDaftar = async (p) => { if (!(await p.locator("ol.pin-daftar").count())) { const t = p.getByRole("button", { name: /^Daftar soal/ }).first(); if (!(await t.count())) return false; await t.click(); await p.waitForTimeout(400); } return (await p.locator("ol.pin-daftar").count()) > 0; };
const tutupDaftar = async (p) => { if (await p.locator("ol.pin-daftar").count()) { await p.getByRole("button", { name: /^Daftar soal/ }).first().click(); await p.waitForTimeout(300); } };
const daftarSoal = async (p = page) => { if (!(await bukaDaftar(p))) return null;
  const d = await p.evaluate(() => [...document.querySelectorAll("ol.pin-daftar button")].map((b) => b.getAttribute("aria-label") + (b.classList.contains("pin-ans") ? " [ditandai]" : "") + (b.disabled ? " (nonaktif)" : ""))); await tutupDaftar(p); return d; };
const keNomor = async (n, p = page) => { if (!(await bukaDaftar(p))) return; const b = p.locator("ol.pin-daftar button").nth(n - 1); if (await b.isEnabled()) { await b.click(); await p.waitForTimeout(400); } await tutupDaftar(p); };
const pilihA = async (p = page) => { await p.locator("main .pin-op").first().click(); await p.waitForTimeout(400); };
const tekanSimpan = async (p = page) => { await p.getByRole("button", { name: /^Simpan jawaban ini/ }).first().click(); await tenang(p); await p.waitForTimeout(1500); };
const posisi = (sid) => Object.fromEntries(psql(`select id::text || ' ' || position::text from public.presented_items where session_id = '${sid}'`).split("\n").map((x) => x.split(" ")));
const diPeramban = async (sid, p = page) => { const peta = posisi(sid); const id = await p.evaluate((x) => Object.keys(localStorage).filter((k) => k.startsWith(`pintar.outbox.${x}.`)).map((k) => k.split(".")[3]), sid).catch(() => []); return id.map((i) => Number(peta[i])).sort(); };
const diDb = (sid) => ({ status: psql(`select status::text from public.assessment_sessions where id = '${sid}'`), jawaban: psql(`select coalesce(string_agg(pi.position::text || ' ' || r.receipt_mode::text, ', ' order by pi.position, r.client_seq), '-') from public.responses r join public.presented_items pi on pi.id = r.presented_item_id where r.session_id = '${sid}'`) });
const pencatat = (sid, nama) => { const catatan = []; const rekam = async (langkah, p = page, ekstra = {}) => { await p.screenshot({ path: join(j.out, `${nama}-${String(catatan.length + 1).padStart(2, "0")}-${langkah}.png`), fullPage: true }); catatan.push({ langkah, waktu: new Date().toISOString().slice(11, 19), ...(await layarSoal(p)), peramban: await diPeramban(sid, p), db: diDb(sid), ...ekstra }); }; return { catatan, rekam }; };
const sampaiC5 = async (k, nama) => {
  await gambarAwal(k, PENGUASAAN); await tekan(); const sid = psql(`select id from public.assessment_sessions where person_id = '${orang(k).person}' and status::text <> 'FINALIZED'`); const c = pencatat(sid, nama);
  await pilihA(); await tekanSimpan(); await c.rekam("a-soal-1"); await maju(); await pilihA(); await tekanSimpan(); await c.rekam("a-soal-2"); await maju();
  await keluarSemua(k);
  await pilihA(); await tekanSimpan(); await c.rekam("b-soal-3"); await maju(); await pilihA(); await tekanSimpan(); await c.rekam("b-soal-4"); await maju();
  await pilihA(); await c.rekam("c-soal-5-dipilih"); await maju(); await c.rekam("soal-6-kosong", page, { daftar: await daftarSoal() });
  for (const n of [3, 4, 5]) { await keNomor(n); await c.rekam(`kembali-ke-soal-${n}`); }
  return { sid, ...c };
};
const tigaSoal = async (c, p = page, awalan = "") => { for (const n of [1, 2, 3, 4, 5]) { await keNomor(n, p).catch(() => {}); await c.rekam(`${awalan}soal-${n}`, p, n === 1 ? { daftar: await daftarSoal(p) } : {}); } };
const layarGuru = async (k, sid, c) => {
  const g = await masukBaru("mulai.guru"); const hasil = [];
  const orangK = orang(k).person; const alamat = [`/mengajar/${D["smp.kelas8m"]}`, `/mengajar/${D["smp.kelas8m"]}/bukti`, `/mengajar/${D["smp.kelas8m"]}/murid/${orangK}`];
  await g.p.goto(APP + alamat[1]); await tenang(g.p); alamat.push(...(await g.p.evaluate(() => [...new Set([...document.querySelectorAll("main a[href*='siapa?']")].map((a) => a.getAttribute("href")))])).slice(0, 4));
  for (const [i, a] of alamat.entries()) { await g.p.goto(APP + a); await tenang(g.p); const teks = await g.p.evaluate(() => (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ")); await g.p.screenshot({ path: join(j.out, `${c}-guru-${i + 1}.png`), fullPage: true });
    hasil.push({ a: a.replace(/[0-9a-f-]{36}/g, "<id>"), tidak_diterima: (teks.match(/[^.]*(belum tersimpan|belum terkirim|tidak diterima|tidak terkirim|hilang|belum diterima)[^.]*\./gi) ?? []).slice(0, 5), teks: teks.slice(0, 500) }); }
  await g.c.close(); return hasil;
};

await kasus("C4g-a-peramban-sama", async () => {
  const c = await sampaiC5("mulai.m2", "c4g-a");
  await masuk("mulai.m2"); const izin = izinkan(c.sid); await c.rekam("masuk-lagi-sebelum-dibuka", page, { izin }); await ke(PENGUASAAN); await page.waitForTimeout(4000); await c.rekam("dibuka"); await tigaSoal(c, page, "sesudah-");
  catat("C4g-a-peramban-sama", { sesi: c.sid, catatan: c.catatan });
});
await kasus("C4g-b-peramban-lain", async () => {
  const c = await sampaiC5("mulai.m5", "c4g-b");
  const b = await masukBaru("mulai.m5"); const izin = izinkan(c.sid); await b.p.goto(APP + PENGUASAAN); await tenang(b.p); await b.p.waitForTimeout(3000); await c.rekam("peramban-lain-dibuka", b.p, { izin }); await tigaSoal(c, b.p, "lain-");
  await keSoalAkhir(b.p); const k = await kumpulkan(b.p); await c.rekam("peramban-lain-dikumpulkan", b.p, { kumpulkan: k }); await b.c.close();
  await masuk("mulai.m5"); await ke(PENGUASAAN); await page.waitForTimeout(4000); await c.rekam("peramban-pertama-penguasaan"); await ke("/belajar"); await c.rekam("peramban-pertama-beranda"); await ke(`/belajar/${la}/hasil`); await c.rekam("peramban-pertama-hasil");
  catat("C4g-b-peramban-lain", { sesi: c.sid, catatan: c.catatan, guru: await layarGuru("mulai.m5", c.sid, "c4g-b") });
});
await kasus("C4g-d-kumpulkan-dengan-pilihan", async () => {
  psql(`select dunia.duduk('mulai.m6', '${bab.pa}')`);
  await gambarAwal("mulai.m6", PENGUASAAN); await tekan(); const sid = psql(`select id from public.assessment_sessions where person_id = '${orang("mulai.m6").person}' and status::text <> 'FINALIZED'`); const c = pencatat(sid, "c4g-d");
  await pilihA(); await tekanSimpan(); await maju(); await keluarSemua("mulai.m6"); await pilihA(); await c.rekam("c-soal-2-dipilih"); await keSoalAkhir(); const k = await kumpulkan(); await c.rekam("kumpulkan-saat-keluar", page, { kumpulkan: k, daftar: await daftarSoal() });
  await masuk("mulai.m6"); const izin = izinkan(sid); await ke(PENGUASAAN); await page.waitForTimeout(4000); await c.rekam("dibuka-setelah-diizinkan", page, { izin, daftar: await daftarSoal() });
  catat("C4g-d-kumpulkan-dengan-pilihan", { sesi: sid, catatan: c.catatan });
});
await kasus("C4g-c-waktu-habis", async () => {
  jadwal("- interval '1 day'", "+ interval '200 seconds'"); const tutup = Date.now() + 200_000;
  const c = await sampaiC5("mulai.m3", "c4g-c"); await page.waitForTimeout(Math.max(0, tutup - Date.now()) + 45_000); await c.rekam("waktu-habis-tanpa-sesi", page, { daftar: await daftarSoal().catch(() => null) });
  await masuk("mulai.m3"); const izin = izinkan(c.sid); await c.rekam("masuk-lagi", page, { izin }); await ke(PENGUASAAN); await page.waitForTimeout(4000); await c.rekam("dibuka-lagi"); await ke("/belajar"); await page.waitForTimeout(2000); await c.rekam("beranda");
  catat("C4g-c-waktu-habis", { sesi: c.sid, catatan: c.catatan, guru: await layarGuru("mulai.m3", c.sid, "c4g-c") });
});

await kasus("C3-tab-kedua", async () => {
  const a = await gambarAwal("mulai.m3", PENGUASAAN);
  const dua = await ctx.newPage(); await ke(PENGUASAAN, dua); const t2 = await tekan(dua); await dua.close();
  const t = await tekan(); await page.screenshot({ path: join(j.out, "c3-tab-kedua.png"), fullPage: true });
  catat("C3-tab-kedua", { ...a, tab_kedua: t2.segera.url, ...t, sesudah: sesi("mulai.m3") });
});

await kasus("C4-ditangguhkan", async () => {
  const a = await gambarAwal("mulai.m4", PEMETAAN);
  sebagai("pintar.admin1", `select public.tangguhkan_akun('${orang("mulai.m4").person}', 'SECURITY', 'Sintetis: ditangguhkan untuk diperiksa')`);
  const t = await tekan(); await page.screenshot({ path: join(j.out, "c4-ditangguhkan.png"), fullPage: true });
  catat("C4-ditangguhkan", { ...a, ...t, sesudah: sesi("mulai.m4") });
});

await kasus("C5-keluar-sekolah", async () => {
  const a = await gambarAwal("mulai.m5", PENGUASAAN);
  const en = psql(`select id from public.enrollments where person_id = '${orang("mulai.m5").person}' and status = 'ACTIVE'`);
  sebagai("smp.admin", `select public.akhiri_pendaftaran('${en}', 'TRANSFER_EXTERNAL', null, current_date)`);
  const t = await tekan(); const layar = await gambar("c5-keluar-sekolah");
  catat("C5-keluar-sekolah", { ...a, ...t, sesudah: sesi("mulai.m5"), layar });
});

// quick assessments from the class's own teacher
const modul = bab.modul;
const cepat = () => /\(([0-9a-f-]{36}),([0-9a-f-]{36})\)/.exec(sebagai("mulai.guru", `select public.launch_quick_assessment('${D["smp.kelas8m"]}', '${modul}', 3, 15)`))?.[2];
let qa1, qa2;
await kasus("C7-cepat-terpakai", async () => {
  qa1 = cepat(); const path = `/belajar/asesmen/${qa1}`;
  const a = await gambarAwal("mulai.m1", path);
  psql(`select dunia.duduk('mulai.m1', '${qa1}')`);
  const t = await tekan(); const layar = await gambar("c7-cepat-terpakai");
  catat("C7-cepat-terpakai", { ...a, ...t, sesudah: sesi("mulai.m1"), layar });
});

await kasus("C8-cepat-tutup", async () => {
  qa2 = cepat(); const path = `/belajar/asesmen/${qa2}`;
  const a = await gambarAwal("mulai.m7", path);
  psql(`update public.assessment_assignments set closes_at = now() where id = '${qa2}'`);   // time passing (no product act closes one)
  const t = await tekan(); const layar = await gambar("c8-cepat-tutup");
  catat("C8-cepat-tutup", { ...a, ...t, sesudah: sesi("mulai.m7"), layar });
  const kembali = page.locator(".pin-refusal a").first(); if (await kembali.count()) { await kembali.click(); await tenang(); catat("C8-jalan-kembali", { di: await baca() }); }
});

await kasus("C9-id-asing", async () => {
  const qa3 = cepat(); const asing = psql(`select a.id from public.assessment_assignments a where a.institution_id <> (select institution_id from public.learning_assignments where id = '${la}') limit 1`);
  const hasil = {};
  for (const [nama, id] of [["tak-ada", "11111111-2222-4333-8444-555555555555"], ["sekolah-lain", asing]]) {
    await masuk("mulai.m7"); await ke(`/belajar/asesmen/${qa3}`);
    const diganti = await page.evaluate(([lama, baru]) => { let n = 0; for (const i of document.querySelectorAll("main input[type=hidden]")) if (i.value.includes(lama)) { i.value = i.value.split(lama).join(baru); n++; } return n; }, [qa3, id]);
    const t = await tekan(); await page.screenshot({ path: join(j.out, `c9-${nama}.png`), fullPage: true });
    await ke(`/belajar/asesmen/${id}`); const langsung = await baca();
    hasil[nama] = { diganti, ...t, sesudah: sesi("mulai.m7"), langsung };
  }
  catat("C9-id-asing", hasil);
});

await kasus("C10-staf", async () => {
  await masuk("mulai.guru"); const hasil = {};
  for (const [nama, path] of [["kosong", `/belajar/asesmen/${qa2}?mulai=ditolak`], ["murid-selesai", `/belajar/asesmen/${qa1}?mulai=ditolak`], ["pemetaan", PEMETAAN + "?mulai=ditolak"]]) { await ke(path); hasil[nama] = await baca(); }
  await page.screenshot({ path: join(j.out, "c10-staf.png"), fullPage: true });
  catat("C10-staf", hasil);
});

await kasus("C6-penugasan-diakhiri", async () => {
  const a = await gambarAwal("mulai.m1", PEMETAAN);
  sebagai("smp.admin", `select public.akhiri_penugasan('${la}', 'ENDED', 'Sintetis: diakhiri untuk diperiksa', true)`);
  const t = await tekan(); const layar = await gambar("c6-diakhiri");
  catat("C6-penugasan-diakhiri", { ...a, ...t, sesudah: sesi("mulai.m1"), layar });
  const kembali = page.locator(".pin-refusal a").first(); if (await kembali.count()) { await kembali.click(); await tenang(); catat("C6-jalan-kembali", { di: await baca() }); }
});

await kasus("C11-materi-ditarik", async () => {
  // a fresh assignment of the same chapter to 8M, since C6 ended the first one
  const baru = JSON.parse(psql(`begin; select set_config('app.seed_intent', 'synthetic', true); select dunia.berikan(dunia.ambil('w3.bab')::jsonb, 'smp.kelas8m', 'smp.admin', 'mulai.bab2'); commit;`).split("\n").find((x) => x.startsWith("{")));
  const a = await gambarAwal("mulai.m7", `/belajar/${baru.tugas}/pemetaan`);
  sebagai("smp.admin", `select public.withdraw_release('${rilis}', 'Sintetis: materi ditarik untuk diperiksa')`);
  const t = await tekan(); const layar = await gambar("c11-ditarik");
  catat("C11-materi-ditarik", { ...a, ...t, sesudah: sesi("mulai.m7"), layar });
});

await j.selesai();
process.exit(0);

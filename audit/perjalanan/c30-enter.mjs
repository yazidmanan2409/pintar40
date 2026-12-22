// C-30 (L-101): a PLANNED maintenance window that has not begun, opened by the link that cancels it. A reason is typed and
// ENTER pressed. Does maintenance start? Both languages, platform admin and school admin, once with a learner sitting.
// Local stack only. Records facts.
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, dunia, jalan, muatUlang } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/c30";
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
const psql = (sql) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
const sebagai = (k, sql) => psql(`begin; select dunia.sebagai('${k}'); ${sql}; commit;`);
muatUlang("mulai-kelas"); G.migrasi = periksaMigrasi(AKAR);
const D = dunia(); const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
const SEKOLAH = String(D["smp.sekolah"]).replace(/"/g, ""); const bab = orang("mulai.bab");
const j = await jalan({ perjalanan: "c30", lebar: 1280, nama: "Enter pada formulir pembatalan pemeliharaan", label: ["bukti SYNTHETIC"] });
const browser = j.page.context().browser();
const catat = (data) => { appendFileSync(join(j.out, "c30.jsonl"), JSON.stringify(data) + "\n"); console.log("SAMPAI", data.langkah); };
const tenang = async (p) => { await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(900); await p.getByRole("button", { name: /^(Lewati tur|Skip tour)$/ }).first().click({ timeout: 500 }).catch(() => {}); };
const ke = async (p, a) => { await p.goto(APP + a, { waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(p); };
const baru = async (who, bahasa) => {
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: bahasa === "en" ? "en-GB" : "id-ID" });
  if (bahasa === "en") await c.addCookies(["127.0.0.1", "localhost"].map((h) => ({ name: "pintar-lang", value: "en", url: `http://${h}:${new URL(APP).port}` })));
  const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(APP + "/masuk").catch(() => {}); await p.waitForLoadState("networkidle").catch(() => {});
  await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p);
  if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: /^(Komputer pribadi saya|My personal computer)/i }).check({ force: true }); await p.getByRole("button", { name: /^(Simpan pilihan|Save my choice)/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat"); await tenang(p); }
  return { c, p };
};
const layar = (p) => p.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const m = document.querySelector("main") ?? document.body; const a = document.activeElement;
  return { url: location.pathname.replace(/[0-9a-f-]{36}/g, "<id>"), fokus: a && a !== document.body ? `${a.tagName.toLowerCase()} name=${a.getAttribute("name") ?? "-"}` : "-",
    pesan: [...m.querySelectorAll("[role=status], [role=alert], .pin-banner, .pin-luring")].map((e) => rapi(e.textContent)).filter(Boolean).slice(0, 5), teks: rapi(m.innerText).slice(0, 400) }; });
const jendela = () => psql(`select coalesce((select jsonb_build_object('mulai', to_char(starts_at, 'HH24:MI:SS'), 'dimulai', to_jsonb(w)->>'started_at', 'berakhir', to_jsonb(w)->>'ended_at', 'batal', to_jsonb(w)->>'cancelled_at', 'sekarang', to_char(now(), 'HH24:MI:SS'))::text from public.maintenance_windows w order by created_at desc limit 1), '-')`);
const bersihkan = (admin) => { try { sebagai(admin, `select public.change_maintenance(w.id, 'AKHIRI', 'Sintetis: dibereskan sesudah diperiksa') from public.maintenance_windows w where to_jsonb(w)->>'ended_at' is null and to_jsonb(w)->>'cancelled_at' is null`); } catch (e) { catat({ langkah: "bereskan-gagal", pesan: String(e.message).slice(0, 300) }); } };

// the learner with a sitting under way, its page open
psql(`select dunia.duduk('mulai.m1', '${bab.pa}')`);
const murid = await baru(orang("mulai.m1"), "id");
await ke(murid.p, `/belajar/${bab.tugas}/penguasaan`); await murid.p.locator("main").getByRole("button", { name: /^Mulai\b/ }).first().click(); await tenang(murid.p);
await murid.p.locator("main .pin-op").first().click(); await murid.p.getByRole("button", { name: /^Simpan jawaban ini/ }).first().click(); await tenang(murid.p);
const sid = psql(`select id from public.assessment_sessions where assessment_assignment_id = '${bab.up}' order by created_at desc limit 1`);
const dudukDb = () => psql(`select status::text || ' jawaban=' || (select count(*) from public.responses where session_id = a.id) from public.assessment_sessions a where id = '${sid}'`);
await murid.p.screenshot({ path: join(j.out, "murid-1-sebelum.png"), fullPage: true }); catat({ langkah: "murid-1-sebelum", ...(await layar(murid.p)), db: dudukDb() });

let n = 0;
const PLATFORM = process.env.AUDIT_C30_PLATFORM === "1"; // the platform-wide window alone, with a second learner who has not started
const lain = PLATFORM ? await baru(orang("mulai.m4"), "id") : null;
for (const [admin, bahasa] of PLATFORM ? [["pintar.admin1", "id"]] : [["smp.admin", "id"], ["smp.admin", "en"], ["pintar.admin1", "id"], ["pintar.admin1", "en"]]) {
  const tag = `${PLATFORM ? "platform" : admin === "smp.admin" ? "as" : "ap"}-${bahasa}`;
  try {
    bersihkan("pintar.admin1");
    sebagai(admin, `select public.schedule_maintenance(${PLATFORM}, ${PLATFORM ? "'{}'::uuid[]" : `array['${SEKOLAH}']::uuid[]`}, now() + interval '3 hours', now() + interval '4 hours', 'Pemeliharaan sintetis untuk diperiksa', 'Sintetis: dijadwalkan untuk diperiksa', false)`);
    const a = await baru(orang(admin), bahasa);
    await ke(a.p, "/konfigurasi/pemeliharaan");
    if (new URL(a.p.url()).pathname === "/") { const pintu = a.p.locator("[data-pemilih=konteks] button[data-konteks]"); const smp = pintu.filter({ hasText: PLATFORM ? /Seluruh platform|whole platform/i : /SMP Sintetis Cendekia/ }); await ((await smp.count()) ? smp.first() : pintu.first()).click(); await tenang(a.p); await ke(a.p, "/konfigurasi/pemeliharaan"); }
    await a.p.screenshot({ path: join(j.out, `${tag}-0-halaman.png`), fullPage: true }); catat({ langkah: `${tag}-0-halaman`, ...(await layar(a.p)), tautan: await a.p.locator("[data-buka-ubah]").count() }); await a.p.locator("[data-buka-ubah]").first().click(); await tenang(a.p);
    const fokusSesudahBuka = (await layar(a.p)).fokus;
    const bidang = a.p.locator("form[id^='ubah-'] [name=alasan]").first();
    if (fokusSesudahBuka.indexOf("name=alasan") < 0) await bidang.focus();
    await a.p.keyboard.type(bahasa === "en" ? "Cancelled: the work was moved to another day" : "Dibatalkan: pekerjaannya dipindah ke hari lain");
    const tombol = await a.p.locator("form[id^='ubah-'] button").evaluateAll((bs) => bs.map((b) => b.textContent.trim()).filter(Boolean));
    await a.p.screenshot({ path: join(j.out, `${tag}-1-sebelum.png`), fullPage: true });
    catat({ langkah: `${tag}-1-sebelum`, ...(await layar(a.p)), fokus_sesudah_dibuka: fokusSesudahBuka, tombol, db: jendela() });
    await a.p.keyboard.press("Enter"); await tenang(a.p); await a.p.waitForTimeout(1500);
    await a.p.screenshot({ path: join(j.out, `${tag}-2-sesudah.png`), fullPage: true });
    catat({ langkah: `${tag}-2-sesudah`, ...(await layar(a.p)), db: jendela() });
    await a.c.close();
    if (n++ === 0) {
      // the learner: first what the open page does at the next save, then a reload
      await murid.p.getByRole("button", { name: /^Berikutnya$/ }).first().click(); await murid.p.locator("main .pin-op").first().click(); await murid.p.getByRole("button", { name: /^Simpan jawaban ini/ }).first().click().catch(() => {}); await tenang(murid.p); await murid.p.waitForTimeout(3000);
      await murid.p.screenshot({ path: join(j.out, "murid-2-simpan-sesudah.png"), fullPage: true }); catat({ langkah: "murid-2-simpan-sesudah", ...(await layar(murid.p)), db: dudukDb() });
      await murid.p.reload().catch(() => {}); await tenang(murid.p); await murid.p.waitForTimeout(2000);
      await murid.p.screenshot({ path: join(j.out, "murid-3-muat-ulang.png"), fullPage: true }); catat({ langkah: "murid-3-muat-ulang", ...(await layar(murid.p)), db: dudukDb() });
      if (lain) { await ke(lain.p, "/belajar"); await lain.p.screenshot({ path: join(j.out, "murid-lain-beranda.png"), fullPage: true }); catat({ langkah: "murid-lain-beranda", ...(await layar(lain.p)) }); }
    }
  } catch (e) { catat({ langkah: `${tag}-GAGAL-SKRIP`, pesan: String(e.message).slice(0, 600) }); }
}
bersihkan("pintar.admin1");
await j.selesai();
process.exit(0);

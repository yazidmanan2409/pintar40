// C-22 again (Bob, 22 Dec 10:48Z): can a person tell every switcher entry apart before pressing it? Three synthetic people:
// two roles in one school (teacher and school admin), two leading roles in one school (Kepala departemen and Dekan), and
// roles at two schools whose names differ only at the end. 1280 and 320. Also what a screen reader is given for a row on
// «Mengajar». Records facts.
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, dunia, jalan, muatUlang } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/c22b";
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
const psql = (sql) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
muatUlang(); G.migrasi = periksaMigrasi(AKAR);
const SANDI = "Sintetis-Pengalih-44!";
const ORANG = { satu: "satu.sekolah@dunia.pintar.test", pimpin: "dua.pimpin@dunia.pintar.test", dua: "dua.kota@dunia.pintar.test" };
const beri = (email, peran, node) => `select public.grant_role((select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = '${email}'), '${peran}', ${node}, now() + interval '1 year');`;
psql(`begin; select set_config('app.seed_intent', 'synthetic', true); select dunia.jaga();
  select dunia.sekolah('c22a', 'SMP Islam Terpadu Cendekia Nusantara Jakarta Selatan', 'dunia-c22a', 'CNA', 'Asia/Jakarta', 'SMP', 'Kelas 7', '7A');
  select dunia.sekolah('c22b', 'SMP Islam Terpadu Cendekia Nusantara Jakarta Timur', 'dunia-c22b', 'CNB', 'Asia/Jakarta', 'SMP', 'Kelas 7', '7A');
  select dunia.staf('c22.satu', '${ORANG.satu}', '${SANDI}', 'Bagus Satu Sekolah (sintetis)', 'EDUCATOR', dunia.ambil('c22a.kelas')::uuid);
  select dunia.staf('c22.pimpin', '${ORANG.pimpin}', '${SANDI}', 'Citra Dua Pimpinan (sintetis)', 'HEAD_OF_DEPARTMENT', dunia.ambil('c22a.dep')::uuid);
  select dunia.staf('c22.dua', '${ORANG.dua}', '${SANDI}', 'Dewi Dua Kota (sintetis)', 'EDUCATOR', dunia.ambil('c22a.kelas')::uuid);
  select dunia.sebagai('pintar.admin1');
  ${beri(ORANG.satu, "INSTITUTION_ADMIN", "dunia.ambil('c22a.sekolah')::uuid")}
  ${beri(ORANG.pimpin, "DEAN", "dunia.ambil('c22a.sekolah')::uuid")}
  ${beri(ORANG.dua, "EDUCATOR", "dunia.ambil('c22b.kelas')::uuid")}
  commit;`);
const D = dunia(); const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
const j = await jalan({ perjalanan: "c22b", lebar: 1280, nama: "pengalih peran dan sekolah", label: ["bukti SYNTHETIC"] });
const browser = j.page.context().browser();
const catat = (data) => { appendFileSync(join(j.out, "c22b.jsonl"), JSON.stringify(data) + "\n"); console.log("SAMPAI", data.langkah); };
const tenang = async (p) => { await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(800); await p.getByRole("button", { name: /^Lewati tur$/ }).first().click({ timeout: 800 }).catch(() => {}); await p.getByRole("button", { name: /^Mengerti$/ }).first().click({ timeout: 500 }).catch(() => {}); };
const ke = async (p, a) => { await p.goto(APP + a, { waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(p); };
const baru = async (who, lebar) => {
  const c = await browser.newContext({ viewport: { width: lebar, height: lebar > 700 ? 900 : 700 }, locale: "id-ID" }); const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(APP + "/masuk").catch(() => {}); await p.waitForLoadState("networkidle").catch(() => {});
  await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p);
  if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: /^Komputer pribadi saya/i }).check({ force: true }); await p.getByRole("button", { name: /^Simpan pilihan/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat"); await tenang(p); }
  return { c, p };
};
const baca = (p) => p.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim();
  return { url: location.pathname, pilihan: [...document.querySelectorAll("[data-konteks]")].filter((e) => e.checkVisibility?.()).map((e) => rapi(e.innerText)),
    kotak: [...document.querySelectorAll("[data-konteks-blok], [data-konteks-tempat]")].filter((e) => e.checkVisibility?.()).map((e) => rapi(e.innerText)).slice(0, 3),
    lingkup: rapi(document.querySelector("main nav[aria-label*='ingkup'], main [data-lingkup], main .pin-seg")?.innerText), h1: rapi(document.querySelector("main h1")?.textContent) }; });
const rekam = async (langkah, p, ekstra = {}) => { await p.screenshot({ path: join(j.out, `${langkah}.png`), fullPage: false }); catat({ langkah, ...(await baca(p)), ...ekstra }); };
const coba = async (nama, f) => { try { await f(); } catch (e) { catat({ langkah: `${nama}-GAGAL-SKRIP`, pesan: String(e.message).slice(0, 500) }); } };

for (const [nama, email] of Object.entries(ORANG)) for (const w of [1280, 320]) await coba(`${nama}-${w}`, async () => {
  const a = await baru({ email, password: SANDI }, w); await ke(a.p, "/"); await rekam(`${nama}-${w}-1-pilih`, a.p);
  const n = await a.p.locator("[data-konteks]").count();
  for (let i = 0; i < Math.max(n, 1); i++) {
    if (n) { await ke(a.p, "/"); await a.p.locator("[data-konteks]").nth(i).click(); await tenang(a.p); }
    if (w < 700) { await a.p.getByRole("button", { name: /menu/i }).first().click({ timeout: 2000 }).catch(() => {}); await a.p.waitForTimeout(400); }
    await rekam(`${nama}-${w}-2-di-dalam-${i + 1}`, a.p);
  }
  await a.c.close();
});
await coba("baris-mengajar", async () => {
  for (const k of ["w18.guru", "smp.guru8a"]) { const a = await baru(orang(k), 1280); await ke(a.p, "/mengajar");
    const nama = []; for (const l of (await a.p.locator("main a.pin-baris-tautan").all()).slice(0, 4)) nama.push(await l.ariaSnapshot());
    await a.p.screenshot({ path: join(j.out, `mengajar-${k}.png`), fullPage: true }); catat({ langkah: `baris-mengajar-${k}`, nama }); await a.c.close(); }
});
await j.selesai();
process.exit(0);

// Two of Bob's additions (22 Dec 10:38Z). Records facts.
//   C-22  one person, two roles at two schools whose names begin alike, on a narrow phone, ID and EN: can they be told
//         apart before pressing? (two synthetic schools made by the world's own helper; one synthetic staff account)
//   C-28  a class with a learner who has an open transfer, promoted up to the last review and no further: is the learner
//         named, is the consequence said?  (base world W16; nothing is confirmed)
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, dunia, jalan, muatUlang } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/c22c28";
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
const psql = (sql) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
muatUlang(); G.migrasi = periksaMigrasi(AKAR);
const ORANG = { email: "dua.sekolah@dunia.pintar.test", password: "Sintetis-DuaSekolah-43!" };
psql(`begin; select set_config('app.seed_intent', 'synthetic', true); select dunia.jaga();
  select dunia.sekolah('c22a', 'SMP Islam Terpadu Cendekia Nusantara Jakarta Selatan', 'dunia-c22a', 'CNA', 'Asia/Jakarta', 'SMP', 'Kelas 7', '7A');
  select dunia.sekolah('c22b', 'SMP Islam Terpadu Cendekia Nusantara Jakarta Timur', 'dunia-c22b', 'CNB', 'Asia/Jakarta', 'SMP', 'Kelas 7', '7A');
  select dunia.staf('c22.orang', '${ORANG.email}', '${ORANG.password}', 'Ratna Kusumaningtyas Wulandari', 'EDUCATOR', dunia.ambil('c22a.kelas')::uuid);
  select dunia.sebagai('pintar.admin1');
  select public.grant_role((select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = '${ORANG.email}'), 'INSTITUTION_ADMIN', dunia.ambil('c22b.sekolah')::uuid, now() + interval '1 year');
  commit;`);
const D = dunia(); const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
const j = await jalan({ perjalanan: "c22c28", lebar: 1280, nama: "dua sekolah bernama mirip; kenaikan dengan perpindahan terbuka", label: ["bukti SYNTHETIC"] });
const browser = j.page.context().browser();
const catat = (data) => { appendFileSync(join(j.out, "c22c28.jsonl"), JSON.stringify(data) + "\n"); console.log("SAMPAI", data.langkah); };
const tenang = async (p) => { await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(800); await p.getByRole("button", { name: /^(Lewati tur|Skip tour)$/ }).first().click({ timeout: 800 }).catch(() => {}); await p.getByRole("button", { name: /^(Mengerti|Got it)$/ }).first().click({ timeout: 500 }).catch(() => {}); };
const ke = async (p, a) => { await p.goto(APP + a, { waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(p); };
const baru = async (who, lebar, bahasa) => {
  const c = await browser.newContext({ viewport: { width: lebar, height: lebar > 700 ? 900 : 700 }, locale: bahasa === "en" ? "en-GB" : "id-ID" });
  if (bahasa === "en") await c.addCookies(["127.0.0.1", "localhost"].map((h) => ({ name: "pintar-lang", value: "en", url: `http://${h}:${new URL(APP).port}` })));
  const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(APP + "/masuk").catch(() => {}); await p.waitForLoadState("networkidle").catch(() => {});
  await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p);
  if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: /^(Komputer pribadi saya|My personal computer)/i }).check({ force: true }); await p.getByRole("button", { name: /^(Simpan pilihan|Save my choice)/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat"); await tenang(p); }
  return { c, p };
};
// every visible text that is cut by its box, and the choices with their words
const baca = (p) => p.evaluate(() => {
  const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim();
  const potong = [...document.querySelectorAll("body *")].filter((e) => { if (!e.checkVisibility?.()) return false; const c = getComputedStyle(e); return (c.textOverflow === "ellipsis" || c.webkitLineClamp !== "none") && (e.scrollWidth > e.clientWidth + 1 || e.scrollHeight > e.clientHeight + 1); }).map((e) => rapi(e.textContent).slice(0, 90)).slice(0, 8);
  return { url: location.pathname, pilihan: [...document.querySelectorAll("[data-konteks]")].filter((e) => e.checkVisibility?.()).map((e) => rapi(e.innerText)), potong, teks: rapi(document.querySelector("main")?.innerText ?? document.body.innerText).slice(0, 700) };
});
const rekam = async (langkah, p, ekstra = {}, penuh = true) => { await p.screenshot({ path: join(j.out, `${langkah}.png`), fullPage: penuh }); catat({ langkah, ...(await baca(p)), ...ekstra }); };
const coba = async (nama, f) => { try { await f(); } catch (e) { catat({ langkah: `${nama}-GAGAL-SKRIP`, pesan: String(e.message).slice(0, 500) }); } };

if (process.env.AUDIT_C28 !== "1") for (const bahasa of ["id", "en"]) for (const w of [320, 390]) await coba(`c22-${bahasa}-${w}`, async () => {
  const a = await baru(ORANG, w, bahasa); await ke(a.p, "/"); await rekam(`c22-${bahasa}-${w}-1-pilih`, a.p);
  const pilih = a.p.locator("[data-konteks]"); if (await pilih.count()) { await pilih.first().click(); await tenang(a.p); await rekam(`c22-${bahasa}-${w}-2-di-dalam`, a.p, {}, false); }
  const menu = a.p.getByRole("button", { name: /menu/i }).first(); if (await menu.count()) { await menu.click(); await a.p.waitForTimeout(500); await rekam(`c22-${bahasa}-${w}-3-menu`, a.p, { menu: await a.p.evaluate(() => [...document.querySelectorAll("aside, nav, [role=dialog]")].filter((e) => e.checkVisibility?.()).map((e) => (e.innerText ?? "").replace(/\s+/g, " ").trim().slice(0, 300)).filter(Boolean).slice(0, 4)) }, false); }
  await a.c.close();
});

// the review is offered only once every learner has a decision, so the learner with the open transfer is given one first:
// «follows the transfer» and, apart, «up to 8A»
for (const bahasa of ["id", "en"]) for (const [pilihanQori, cari] of [["ikut-pindah", /perpindahan|transfer/i], ["naik", /^(Naik ke|Up to) 8A/i]]) await coba(`c28-${bahasa}-${pilihanQori}`, async () => {
  const a = await baru(orang("w16a.admin"), 1280, bahasa);
  const nama = psql(`select p.display_name from public.transfers t join public.enrollments e on e.id = t.from_enrollment_id join public.persons p on p.id = e.person_id where t.status in ('REQUESTED', 'AUTHORIZED') limit 1`);
  await ke(a.p, "/konfigurasi/rollover");
  const asal = a.p.getByRole("combobox", { name: /^Kelas$|^Class$/i }).first(); const semua = await asal.locator("option").allInnerTexts(); await asal.selectOption({ label: semua.find((o) => /7A/.test(o)) }); await a.p.getByRole("button", { name: /^(Lanjut|Continue|Next)$/i }).first().click(); await tenang(a.p);
  const tujuan = a.p.getByRole("combobox", { name: /Naikkan semua ke|Move everyone up to/i }).first(); await tujuan.waitFor();
  const opsi = await tujuan.locator("option").allInnerTexts(); await tujuan.selectOption({ label: opsi.find((o) => /8A/.test(o)) }); await a.p.getByRole("button", { name: /^(Terapkan|Apply)$/i }).first().click(); await a.p.waitForTimeout(800);
  const baris = a.p.getByRole("combobox", { name: new RegExp(nama) }).first(); const keputusan = await baris.locator("option").allInnerTexts(); const dipilih = keputusan.find((o) => cari.test(o));
  await baris.selectOption({ label: dipilih }); await a.p.waitForTimeout(500);
  await rekam(`c28-${bahasa}-${pilihanQori}-1-pemetaan`, a.p, { nama, keputusan, dipilih });
  await a.p.getByRole("button", { name: /^(Tinjau hasil|Review the outcome)/i }).first().click(); await tenang(a.p); await a.p.waitForTimeout(1500);
  await rekam(`c28-${bahasa}-${pilihanQori}-2-tinjau`, a.p, { nama, dipilih, disebut: await a.p.evaluate((n) => (document.querySelector("main")?.innerText ?? "").includes(n), nama), seluruh: await a.p.evaluate(() => (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ")) });
  await a.c.close();
});
await j.selesai();
process.exit(0);

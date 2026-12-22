// Bob, 22 Dec 10:54Z: a one-line reason, then ENTER, and the act may happen without its «Yakin?» question. Three places:
// withdraw a published announcement; withdraw a school's permission for a package (Pustaka PINTAR); take a published
// package out of circulation. Also the leftovers of the matrix walk. Local synthetic world; the acts are real there.
//   AUDIT_ENTER=id,id runs only those parts
import { appendFileSync, writeFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, dunia, jalan, muatUlang } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/enter";
const PILIH = process.env.AUDIT_ENTER?.split(",");
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
const psql = (sql) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
const sebagai = (k, sql) => psql(`begin; select dunia.sebagai('${k}'); ${sql}; commit;`);
muatUlang("mulai-kelas", "dua-sekolah"); G.migrasi = periksaMigrasi(AKAR);
const D = dunia(); const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
const id = (k) => String(D[k]).replace(/"/g, "");
const bab = orang("mulai.bab"); const k8m = id("smp.kelas8m"); const SEKOLAH = id("smp.sekolah");
const j = await jalan({ perjalanan: "enter", lebar: 1280, nama: "Enter pada alasan satu baris", label: ["bukti SYNTHETIC"] });
const browser = j.page.context().browser();
const catat = (data) => { appendFileSync(join(j.out, "enter.jsonl"), JSON.stringify(data) + "\n"); console.log("SAMPAI", data.langkah); };
const tenang = async (p) => { await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(900); await p.getByRole("button", { name: /^(Lewati tur|Skip tour)$/ }).first().click({ timeout: 500 }).catch(() => {}); await p.getByRole("button", { name: /^(Mengerti|Got it)$/ }).first().click({ timeout: 300 }).catch(() => {}); };
const ke = async (p, a) => { await p.goto(APP + a, { waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(p); };
const baru = async (who, bahasa = "id") => {
  const c = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: bahasa === "en" ? "en-GB" : "id-ID" });
  if (bahasa === "en") await c.addCookies(["127.0.0.1", "localhost"].map((h) => ({ name: "pintar-lang", value: "en", url: `http://${h}:${new URL(APP).port}` })));
  const p = await c.newPage(); p.setDefaultTimeout(15000);
  await p.goto(APP + "/masuk").catch(() => {}); await p.waitForLoadState("networkidle").catch(() => {});
  await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p);
  if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: /^(Komputer pribadi saya|My personal computer)/i }).check({ force: true }); await p.getByRole("button", { name: /^(Simpan pilihan|Save my choice)/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat"); await tenang(p); }
  return { c, p };
};
const teks = (p) => p.evaluate(() => (document.querySelector("main")?.innerText ?? document.body.innerText).replace(/\s+/g, " ").replace(/Dr\. dr\..*$/, "").slice(0, 900));
const hidup = (p) => p.evaluate(() => [...document.querySelectorAll("[role=alert], [role=status], [aria-live=polite], [aria-live=assertive]")].map((e) => (e.innerText ?? "").replace(/\s+/g, " ").trim()).filter(Boolean));
const rekam = async (langkah, p, ekstra = {}, penuh = true) => { await p.screenshot({ path: join(j.out, `${langkah}.png`), fullPage: penuh }); catat({ langkah, url: new URL(p.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>"), teks: await teks(p), ...ekstra }); };
const coba = async (nama, f) => { if (PILIH && !PILIH.includes(nama)) return; try { await f(); } catch (e) { catat({ langkah: `${nama}-GAGAL-SKRIP`, pesan: String(e.message).slice(0, 500) }); } };
// type a reason of proper length into the field and press Enter; say whether a question was drawn and what the database holds
const tekanEnter = async (p, nama, bidang, db) => {
  await bidang.scrollIntoViewIfNeeded(); await bidang.click(); await p.keyboard.type("Sintetis: diketik lalu Enter untuk diperiksa");
  await rekam(`${nama}-1-sebelum`, p, { db: db() }, false);
  await p.keyboard.press("Enter"); await tenang(p); await p.waitForTimeout(2000);
  await rekam(`${nama}-2-sesudah`, p, { db: db(), pertanyaan: await p.locator("[data-bahaya-tanya]").count(), hidup: await hidup(p) }, false);
};

await coba("pengumuman", async () => {
  sebagai("smp.admin", `select public.publish_notice(false, array['${SEKOLAH}']::uuid[], 'Pengumuman sintetis untuk diperiksa', now(), now() + interval '1 day')`);
  const a = await baru(orang("smp.admin")); await ke(a.p, "/konfigurasi/pemeliharaan");
  await a.p.locator("#pin-pm-daftar, main").first().waitFor();
  const buka = a.p.locator("main a[data-buka-ubah]").filter({ hasText: /^Tarik/ }).first(); await buka.click(); await tenang(a.p);
  await tekanEnter(a.p, "e1-pengumuman", a.p.locator("main form input[name=alasan]").last(), () => psql(`select coalesce((select jsonb_build_object('ditarik', to_jsonb(n)->>'withdrawn_at', 'pesan', n.message)::text from public.broadcast_notices n order by created_at desc limit 1), '-')`));
  await a.c.close();
});
await coba("izin", async () => {
  // the library's own context, as Admin platform (fixture dua-sekolah has published one package and granted it to two schools)
  const a = await baru(orang("pintar.admin1")); await ke(a.p, "/");
  const pintu = a.p.locator("[data-konteks]"); const pustaka = pintu.filter({ hasText: /Kurikulum Nasional|Pustaka/ }); await ((await pustaka.count()) ? pustaka.first() : pintu.filter({ hasText: /Seluruh platform/ }).first()).click(); await tenang(a.p);
  await ke(a.p, "/studio/kanonik"); await rekam("e2-0-halaman", a.p, { pintu: await pintu.allInnerTexts().catch(() => []) });
  const f = a.p.locator("#izin-tarik"); const sel = f.locator("select").first(); const o = await sel.locator("option").evaluateAll((os) => os.map((x) => x.value).filter(Boolean)); await sel.selectOption(o[0]);
  await tekanEnter(a.p, "e2-izin", f.locator("input[name=alasan]"), () => psql(`select string_agg(coalesce(to_jsonb(d)->>'withdrawn_at', 'berlaku'), ' | ') from public.release_distributions d`));
  await a.c.close();
});
await coba("paket", async () => {
  const a = await baru(orang("smp.admin")); await ke(a.p, "/studio");
  const tautan = await a.p.locator("main a[href*='/studio/paket/']").evaluateAll((as) => as.map((x) => x.getAttribute("href")));
  let ada = null; for (const t of tautan.slice(0, 8)) { await ke(a.p, t); if (await a.p.locator("#lt-tarik-alasan").count()) { ada = t; break; } }
  if (!ada) throw new Error("no published package offers the withdrawal to this account");
  await tekanEnter(a.p, "e3-paket", a.p.locator("#lt-tarik-alasan"), () => psql(`select string_agg(status::text, ',' order by status::text) from public.plp_releases r where r.institution_id = '${SEKOLAH}'`));
  await a.c.close();
});

// ---- leftovers of the matrix walk
await coba("c78", async () => {
  const a = await baru(orang("w18.guru")); await ke(a.p, "/studio/unggah");
  const berkas = join(j.out, "bukan-buku-kerja.xlsx"); writeFileSync(berkas, "ini bukan buku kerja\n");
  await a.p.locator("input[type=file]").first().setInputFiles(berkas); await a.p.waitForTimeout(500);
  await a.p.getByRole("button", { name: /^Periksa buku kerja/ }).first().click(); await tenang(a.p); await a.p.waitForTimeout(3000);
  await rekam("c78-unggahan-ditolak", a.p, { hidup: await hidup(a.p) }); await a.c.close();
});
await coba("c80", async () => {
  sebagai("smp.admin", `select public.create_kelas((select parent_id from public.org_nodes where id = '${k8m}'), '8Z')`);
  const a = await baru(orang("smp.admin"), "en"); await ke(a.p, "/konfigurasi/audit");
  const semua = await a.p.evaluate(() => (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " "));
  await rekam("c80-jejak-en", a.p, { cocok: [...new Set(semua.match(/.{0,20}\b(Section|Grade|Class created)\b.{0,30}/g) ?? [])].slice(0, 8) }); await a.c.close();
});
await coba("l08", async () => {
  const aa = /\(([0-9a-f-]{36}),/.exec(sebagai("mulai.guru", `select public.launch_quick_assessment('${k8m}', '${bab.modul}', 3, 15)`))?.[1];
  const g = await baru(orang("mulai.guru")); await ke(g.p, `/mengajar/${k8m}/uji-cepat/hasil?penugasan=${aa}`); await rekam("l08-uji-cepat-hasil-belum-ada", g.p); await g.c.close();
});
await j.selesai();
process.exit(0);

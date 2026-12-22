// The rest of the seven looks: the held row with a closed window (H1-03), a link to a section followed by a real press at
// phone widths (H1-03), a refusal's announcement (H1-02, L-06), and the professional-learning record as the head of the
// class's own department and as a Dekan (C-17). World: base + ard-ditahan-tutup + s3b-pd + keluar-pd. Records facts.
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, dunia, jalan, muatUlang } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/tujuh2";
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
const psql = (sql) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
muatUlang("ard-ditahan-tutup", "s3b-pd", "keluar-pd"); G.migrasi = periksaMigrasi(AKAR);
const D = dunia(); const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
const id = (k) => String(D[k]).replace(/"/g, "");
const KADEP = { email: "kadep.gurus3b@dunia.pintar.test", password: "Sintetis-KadepPD-41!" };
const DEKAN = { email: "dekan.siklus@dunia.pintar.test", password: "Sintetis-DekanSiklus-42!" };
const j = await jalan({ perjalanan: "tujuh2", lebar: 1280, nama: "sisa tujuh pandangan", label: ["bukti SYNTHETIC"] });
const browser = j.page.context().browser();
const catat = (data) => { appendFileSync(join(j.out, "tujuh2.jsonl"), JSON.stringify(data) + "\n"); console.log("SAMPAI", data.langkah); };
const tenang = async (p) => { await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(800); await p.getByRole("button", { name: /^Lewati tur$/ }).first().click({ timeout: 500 }).catch(() => {}); };
const ke = async (p, a) => { await p.goto(APP + a, { waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(p); };
const baru = async (who, lebar = 1280) => {
  const c = await browser.newContext({ viewport: { width: lebar, height: lebar > 700 ? 900 : 700 }, locale: "id-ID" }); const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(APP + "/masuk").catch(() => {}); await p.waitForLoadState("networkidle").catch(() => {});
  await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p);
  if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: /^Komputer pribadi saya/i }).check({ force: true }); await p.getByRole("button", { name: /^Simpan pilihan/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat"); await tenang(p); }
  return { c, p };
};
const teks = (p) => p.evaluate(() => (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").replace(/Dr\. dr\..*$/, "").slice(0, 1400));
const rekam = async (langkah, p, ekstra = {}, penuh = true) => { await p.screenshot({ path: join(j.out, `${langkah}.png`), fullPage: penuh }); catat({ langkah, url: new URL(p.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>"), teks: await teks(p), ...ekstra }); };
const coba = async (nama, f) => { try { await f(); } catch (e) { catat({ langkah: `${nama}-GAGAL-SKRIP`, pesan: String(e.message).slice(0, 500) }); } };

// ---- the held row of a closed window, and the link to it pressed at phone widths
await coba("ditahan-tutup", async () => {
  const k8a = id("smp.kelas8a");
  for (const w of [1280, 390]) { const g = await baru(orang("smp.guru8a"), w); await ke(g.p, "/mengajar"); await rekam(`ditahan-tutup-mengajar-${w}`, g.p);
    const t = await g.p.locator("main a[href*='/siapa']").first().getAttribute("href").catch(() => null); if (t) { await ke(g.p, t); await rekam(`ditahan-tutup-siapa-${w}`, g.p); } await g.c.close(); }
});
await coba("mendarat-tekan", async () => {
  const g = await baru(orang("smp.guru8a"), 390);
  for (const w of [321, 340, 360, 361, 375, 389]) {
    await g.p.setViewportSize({ width: w, height: 640 }); await ke(g.p, "/mengajar");
    const baris = g.p.locator("main a").filter({ hasText: /menunggu keputusan Anda/ }).first(); const tujuan = await baris.getAttribute("href"); await baris.click(); await tenang(g.p); await g.p.waitForTimeout(1200);
    const r = await g.p.evaluate(() => { const t = location.hash ? document.getElementById(location.hash.slice(1)) : null;
      const kepala = [...document.querySelectorAll("body *")].filter((e) => { const c = getComputedStyle(e); if (c.position !== "sticky" && c.position !== "fixed") return false; const k = e.getBoundingClientRect(); return k.top <= 1 && k.height > 0 && k.height < 260 && k.width > innerWidth * 0.6; }).reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0);
      const h = t ? (t.matches("h1,h2,h3") ? t : t.querySelector("h1,h2,h3") ?? t) : document.querySelector("main h1, main h2");
      return { jangkar: location.hash || null, atas: h ? Math.round(h.getBoundingClientRect().top) : null, judul: h?.textContent?.trim().slice(0, 50), kepala: Math.round(kepala), digulir: Math.round(scrollY) }; });
    await rekam(`mendarat-${w}`, g.p, { tujuan: tujuan?.replace(/[0-9a-f-]{36}/g, "<id>"), ...r }, false);
  }
  await g.c.close();
});

// ---- a refusal: what is in the live regions, and how many times the sentence is on the page
await coba("ditolak-peserta", async () => {
  const a = await baru({ email: "siklus-admin@synthetic.pintar.test", password: "Sintetis-SiklusAdmin-33!" }); await ke(a.p, "/konfigurasi");
  if (new URL(a.p.url()).pathname === "/") { await a.p.locator("[data-pemilih=konteks] button[data-konteks]").first().click(); await tenang(a.p); }
  let ada = null; for (const bagian of ["/konfigurasi/peserta", "/konfigurasi/struktur", "/konfigurasi"]) { await ke(a.p, bagian); const f = a.p.locator("form").filter({ has: a.p.locator("select[name=tempat]") }).filter({ has: a.p.locator("select[name=orang]") }).first(); if (await f.count()) { ada = f; break; } }
  if (!ada) throw new Error("no participant form on this world");
  await ada.locator("button").last().click(); await tenang(a.p);
  await rekam("ditolak-peserta", a.p, { hidup: await a.p.evaluate(() => [...document.querySelectorAll("[role=alert], [role=status], [aria-live=polite], [aria-live=assertive]")].map((e) => ({ peran: e.getAttribute("role") ?? e.getAttribute("aria-live"), teks: (e.innerText ?? "").replace(/\s+/g, " ").trim() })).filter((x) => x.teks)) });
  await a.c.close();
});

// ---- C-17: the record as the head of the class's own department, and as a Dekan (two synthetic staff, made for this look)
await coba("c17", async () => {
  const kelas = id("s3b.pd.kelas"); const sek = id("s3b.sekolah");
  const dep = psql(`with recursive t as (select id, parent_id, name from public.org_nodes where id = '${kelas}' union all select n.id, n.parent_id, n.name from public.org_nodes n join t on n.id = t.parent_id) select id from t where name = 'Pengembangan Guru S3b'`);
  const akar = psql(`select id from public.org_nodes where institution_id = '${sek}' and parent_id is null limit 1`);
  psql(`begin; select set_config('app.seed_intent', 'synthetic', true); select dunia.jaga(); select dunia.staf('c17.kadep', '${KADEP.email}', '${KADEP.password}', 'Kadep Pengembangan (sintetis)', 'HEAD_OF_DEPARTMENT', '${dep}'); select dunia.staf('c17.dekan', '${DEKAN.email}', '${DEKAN.password}', 'Dekan Siklus (sintetis)', 'DEAN', '${akar}'); commit;`);
  const t = orang("s3b.pd.penugasan"); psql(`select dunia.duduk('s3b.kaprodi', '${t.post_assignment}')`);
  for (const [n, who] of [["kadep", KADEP], ["dekan", DEKAN]]) {
    const a = await baru(who); await ke(a.p, "/pimpinan"); if (new URL(a.p.url()).pathname === "/") { await a.p.locator("[data-pemilih=konteks] button[data-konteks]").first().click(); await tenang(a.p); }
    await rekam(`c17-${n}-pimpinan`, a.p, { tautan: await a.p.locator("main a[href*='pengembangan']").evaluateAll((as) => as.map((x) => x.textContent.trim())) });
    const l = a.p.locator("main a[href*='pengembangan']").first(); if (await l.count()) { await l.click(); await tenang(a.p); } else await ke(a.p, `/pengembangan/${kelas}`);
    await rekam(`c17-${n}-catatan`, a.p, { lewat_tautan: (await l.count()) >= 0 }); await a.c.close();
  }
});
await j.selesai();
process.exit(0);

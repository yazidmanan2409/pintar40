// Bob's seven looks (22 Dec 09:55Z) and the timed-out school sitting (09:52Z): seen or not reproduced, one capture each.
// World: base + mulai-kelas + s3b-pd + ard-ditahan (a held sitting waiting for 8A's teacher). Records facts.
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, dunia, jalan, muatUlang } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/tujuh";
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
const psql = (sql) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", sql], { encoding: "utf8" }).trim();
const sebagai = (k, sql) => psql(`begin; select dunia.sebagai('${k}'); ${sql}; commit;`);
muatUlang("mulai-kelas", "s3b-pd", "ard-ditahan"); G.migrasi = periksaMigrasi(AKAR);
const D = dunia(); const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
const id = (k) => String(D[k]).replace(/"/g, "");
const bab = orang("mulai.bab"); const k8m = id("smp.kelas8m");
const SIKLUS = { admin: { email: "siklus-admin@synthetic.pintar.test", password: "Sintetis-SiklusAdmin-33!" }, kaprodi: { email: "siklus-kaprodi@synthetic.pintar.test", password: "Sintetis-SiklusKaprodi-22!" } };
const j = await jalan({ perjalanan: "tujuh", lebar: 1280, nama: "tujuh pandangan untuk daftar pemilik", label: ["bukti SYNTHETIC"] });
const browser = j.page.context().browser();
const catat = (data) => { appendFileSync(join(j.out, "tujuh.jsonl"), JSON.stringify(data) + "\n"); console.log("SAMPAI", data.langkah); };
const tenang = async (p, tur = true) => { await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(800); if (tur) await p.getByRole("button", { name: /^Lewati tur$/ }).first().click({ timeout: 500 }).catch(() => {}); };
const ke = async (p, a, tur) => { await p.goto(APP + a, { waitUntil: "domcontentloaded" }).catch(() => {}); await tenang(p, tur); };
const baru = async (who, lebar = 1280, tur = true) => {
  const c = await browser.newContext({ viewport: { width: lebar, height: lebar > 700 ? 900 : 700 }, locale: "id-ID" }); const p = await c.newPage(); p.setDefaultTimeout(20000);
  await p.goto(APP + "/masuk").catch(() => {}); await p.waitForLoadState("networkidle").catch(() => {});
  await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(p, tur);
  if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: /^Komputer pribadi saya/i }).check({ force: true }); await p.getByRole("button", { name: /^Simpan pilihan/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat"); await tenang(p, tur); }
  return { c, p };
};
const teks = (p) => p.evaluate(() => (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").replace(/Dr\. dr\..*$/, "").slice(0, 1200));
const rekam = async (langkah, p, ekstra = {}, penuh = true) => { await p.screenshot({ path: join(j.out, `${langkah}.png`), fullPage: penuh }); catat({ langkah, url: new URL(p.url()).pathname.replace(/[0-9a-f-]{36}/g, "<id>"), teks: await teks(p), ...ekstra }); };
const coba = async (nama, f) => { try { await f(); } catch (e) { catat({ langkah: `${nama}-GAGAL-SKRIP`, pesan: String(e.message).slice(0, 500) }); } };

// ---- a school sitting that will run out without being handed in: started now, read at the end
let sid = null;
await coba("waktu-mulai", async () => {
  psql(`select dunia.duduk('mulai.m1', '${bab.pa}')`);
  sebagai("smp.admin", `select public.ubah_jadwal_penugasan('${bab.tugas}', now() - interval '1 day', now() + interval '200 seconds', 'Sintetis: jadwal diubah untuk diperiksa')`);
  const s = await baru(orang("mulai.m1")); await ke(s.p, `/belajar/${bab.tugas}/penguasaan`); await s.p.locator("main").getByRole("button", { name: /^Mulai\b/ }).first().click(); await tenang(s.p);
  await s.p.locator("main .pin-op").first().click(); await s.p.getByRole("button", { name: /^Simpan jawaban ini/ }).first().click(); await tenang(s.p);
  sid = psql(`select id from public.assessment_sessions where assessment_assignment_id = '${bab.up}' order by created_at desc limit 1`); await s.c.close();
});

// ---- the tour notice (H1-03) on a first visit, and the held row said twice, and where a link lands 321 to 389 px
for (const w of [1280, 320]) await coba(`tur-${w}`, async () => {
  const g = await baru(orang("smp.guru8a"), w, false); await g.p.waitForTimeout(1500);
  const kartu = await g.p.evaluate(() => { const k = document.querySelector(".pin-tur-kartu"); if (!k) return null; const r = k.getBoundingClientRect(); return { kiri: Math.round(r.left), atas: Math.round(r.top), kanan: Math.round(r.right), bawah: Math.round(r.bottom), layar: [innerWidth, innerHeight], terpotong: r.left < 0 || r.right > innerWidth + 1 || r.top < 0 || r.bottom > innerHeight + 1 || k.scrollHeight > k.clientHeight + 1 }; });
  await rekam(`h103-tur-${w}`, g.p, { kartu }, false); await g.c.close();
});
await coba("baris-ditahan", async () => {
  for (const w of [1280, 390]) { const g = await baru(orang("smp.guru8a"), w); await ke(g.p, "/mengajar");
    const baris = await g.p.evaluate(() => [...document.querySelectorAll("main li, main a, main tr")].map((e) => (e.innerText ?? "").replace(/\s+/g, " ").trim()).filter((t) => /Ditahan|menunggu keputusan/i.test(t) && t.length < 400).slice(0, 8));
    await rekam(`h103-baris-ditahan-${w}`, g.p, { baris }); await g.c.close(); }
});
await coba("tautan-mendarat", async () => {
  const g = await baru(orang("smp.guru8a"), 390); const h = await baru(orang("smp.wakasek"), 390);
  for (const w of [321, 340, 360, 361, 375, 389]) for (const [a, p] of [["/mengajar#berjalan", g.p], ["/pimpinan#pin-antre", h.p], ["/pimpinan#kesempatan", h.p]]) {
    await p.setViewportSize({ width: w, height: 700 }); await p.goto("about:blank"); await ke(p, a); await p.waitForTimeout(700);
    const r = await p.evaluate(() => { const t = document.getElementById(location.hash.slice(1)); if (!t) return { tidakAda: true };
      const kepala = [...document.querySelectorAll("body *")].filter((e) => { const c = getComputedStyle(e); if (c.position !== "sticky" && c.position !== "fixed") return false; const k = e.getBoundingClientRect(); return k.top <= 1 && k.height > 0 && k.height < 260 && k.width > innerWidth * 0.6; }).reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0);
      const j = t.matches("h1,h2,h3") ? t : t.querySelector("h1,h2,h3") ?? t; return { atas: Math.round(j.getBoundingClientRect().top), kepala: Math.round(kepala), digulir: Math.round(scrollY) }; });
    catat({ langkah: `h103-mendarat-${w}${a}`, ...r }); if (!r.tidakAda && r.atas < r.kepala - 1) await p.screenshot({ path: join(j.out, `h103-mendarat-${w}-${a.split("#")[1]}.png`) });
  }
  await g.c.close(); await h.c.close();
});

// ---- a refusal announced twice (H1-02, L-06): every live region that holds words after a refusal
const hidup = (p) => p.evaluate(() => [...document.querySelectorAll("[role=alert], [role=status], [aria-live=polite], [aria-live=assertive]")].map((e) => ({ peran: e.getAttribute("role") ?? e.getAttribute("aria-live"), teks: (e.innerText ?? "").replace(/\s+/g, " ").trim() })).filter((x) => x.teks));
await coba("ditolak-jadwal", async () => {
  const a = await baru(orang("smp.admin")); await ke(a.p, "/konfigurasi/pemeliharaan");
  const f = a.p.locator("form").filter({ has: a.p.locator("[name=selesai]") }).filter({ has: a.p.locator("[name=pesan]") }).first();
  await f.locator("[name=mulai]").fill("2027-01-10T10:00"); await f.locator("[name=selesai]").fill("2027-01-10T09:00"); await f.locator("[name=pesan]").fill("Pemeliharaan sintetis"); await f.locator("[name=alasan]").selectOption({ index: 1 }).catch(() => f.locator("[name=alasan]").fill("Sintetis: untuk diperiksa"));
  await f.getByRole("button", { name: /^Jadwalkan/ }).click(); await tenang(a.p); await rekam("h102-ditolak-jadwal", a.p, { hidup: await hidup(a.p) }); await a.c.close();
});
await coba("ditolak-peran", async () => {
  const a = await baru(orang("smp.admin")); await ke(a.p, "/konfigurasi/peran");
  const f = a.p.locator("form").filter({ has: a.p.locator("[name=sampai], [name=berlaku_sampai]") }).first();
  const orangP = f.locator("select").first(); await orangP.selectOption({ index: 1 });
  const peran = f.locator("[name=peran], [name=role]").first(); if (await peran.count()) await peran.selectOption({ index: 1 }).catch(() => {});
  await f.locator("button[type=submit], button:not([type])").first().click(); await tenang(a.p); await rekam("h102-ditolak-peran", a.p, { hidup: await hidup(a.p) }); await a.c.close();
});

// ---- the switcher with a long role and school (C-22)
for (const w of [1280, 390, 320]) await coba(`pengalih-${w}`, async () => {
  const a = await baru(orang("w18.guru"), w); await ke(a.p, "/mengajar");
  if (w < 700) await a.p.getByRole("button", { name: /menu|masuk sebagai|akun/i }).first().click({ timeout: 1500 }).catch(() => {});
  const potong = await a.p.evaluate(() => [...document.querySelectorAll("header *, nav *, aside *, [class*=pin-sesi] *, [class*=pin-nav] *, [class*=pin-konteks] *")].filter((e) => [...e.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 2)).filter((e) => e.checkVisibility?.() && e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflow !== "visible").map((e) => ({ teks: e.textContent.trim().slice(0, 80), lebar: `${e.scrollWidth}>${e.clientWidth}` })).slice(0, 8));
  await rekam(`c22-pengalih-${w}`, a.p, { potong }, false); await a.c.close();
});

// ---- leaders' empty sections (C-02): a head of department early in the year
await coba("c02", async () => {
  const a = await baru(orang("smp.wakasek")); await ke(a.p, "/pimpinan"); await rekam("c02-kadep-pimpinan", a.p);
  const t = await a.p.locator("main a[href*='/dekan/ringkasan']").first().getAttribute("href", { timeout: 3000 }).catch(() => null);
  if (t) { await ke(a.p, t); await rekam("c02-kadep-ringkasan-sekolah", a.p); }
  else { const simpul = await a.p.locator("main a[href^='/pimpinan/']").first().getAttribute("href", { timeout: 3000 }).catch(() => null); await ke(a.p, `/dekan/ringkasan${simpul ? `?simpul=${simpul.split("/")[2]}&dari=pimpinan` : ""}`); await rekam("c02-kadep-ringkasan-alamat", a.p); }
  await a.c.close();
});

// ---- the professional-learning record as a head of department and as a Dekan (C-17)
await coba("c17", async () => {
  const kelas = id("s3b.pd.kelas");
  // the S3b school has no Dekan: the role is given through the product's own function to the school's admin account
  sebagai("pintar.admin1", `select public.grant_role((select a.person_id from public.accounts a join auth.users u on u.id = a.auth_user_id where u.email = '${SIKLUS.admin.email}'), 'DEAN', (select id from public.org_nodes where institution_id = '${id("s3b.sekolah")}' and parent_id is null limit 1), now() + interval '1 year')`);
  for (const [n, who] of [["kadep", SIKLUS.kaprodi], ["dekan", SIKLUS.admin]]) {
    const a = await baru(who); await ke(a.p, "/pimpinan"); if (new URL(a.p.url()).pathname === "/") { await a.p.getByRole("button", { name: /memimpin|pimpin/i }).or(a.p.getByRole("link", { name: /memimpin|pimpin/i })).first().click(); await tenang(a.p); }
    await rekam(`c17-${n}-pimpinan`, a.p, { tautan: (await a.p.locator("main a[href*='pengembangan']").evaluateAll((as) => as.map((x) => x.textContent.trim()))) });
    await ke(a.p, `/pengembangan/${kelas}`); await rekam(`c17-${n}-catatan`, a.p); await a.c.close();
  }
});

// ---- the sitting that ran out: wait for the scheduled job, then what the teacher's pages say
await coba("waktu-habis", async () => {
  for (let i = 0; i < 40; i++) { if (psql(`select status::text from public.assessment_sessions where id = '${sid}'`) === "FINALIZED") break; await j.page.waitForTimeout(20_000); }
  const db = psql(`select status::text || ' closure=' || coalesce(closure_kind, '-') || ' handed_in_by=' || coalesce(to_jsonb(a)->>'submitted_at', 'never') from public.assessment_sessions a where id = '${sid}'`);
  const g = await baru(orang("mulai.guru")); const pid = orang("mulai.m1").person;
  for (const [n, a] of [["siapa", `/mengajar/${k8m}/siapa?penugasan=${bab.up}`], ["murid", `/mengajar/${k8m}/murid/${pid}`], ["kelas", `/mengajar/${k8m}`], ["bukti", `/mengajar/${k8m}/bukti`]]) { await ke(g.p, a); await rekam(`waktu-guru-${n}`, g.p, { db }); }
  await g.c.close();
});
await j.selesai();
process.exit(0);

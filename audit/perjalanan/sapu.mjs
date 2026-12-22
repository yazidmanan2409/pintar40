// The measured half of the page inventory (Design Rules Version 1, lines A2 to A8): every page each persona reaches,
// by following links, measured the same way every run. It RECORDS; it judges nothing and submits no form.
//   reused    audit/a11y.mjs: periksa() (title, axe WCAG A and AA with contrast, skip link, keyboard walk, overflow and
//             clipped text at 320/640/1024/1280) and BINGKAI (a box scrolling sideways inside main)
//   added     at 320, 390, 768 and 1280: controls under 44 × 44 and text under 12 px; at 1280 and 390: a focus ring
//             missing or cut by a box; in-page anchors landing under the sticky header; captures in forced colours and print
//   AUDIT_SAPU=key,key (personas)   AUDIT_BAHASA=id|en   AUDIT_OUT=<dir>   AUDIT_SAPU_MUAT=0 keeps the loaded world
import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "playwright";
import { BINGKAI, periksa } from "../a11y.mjs";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, BAHASA, dunia, muatUlang } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/sapu";
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
if (process.env.AUDIT_SAPU_MUAT !== "0") muatUlang("s3b-pd", "mulai-kelas");
G.migrasi = periksaMigrasi(AKAR);
const D = dunia(); const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
mkdirSync(join(OUT, "layar"), { recursive: true });
const HASIL = join(OUT, "sapu.jsonl");

// the inventory's rows, in its order (docs/post-4.1/DESIGN-V1-INVENTORY-DRAFT.md)
const BARIS = ["/", "/masuk", "/masuk/lupa", "/masuk/buka-kembali", "/aktifkan", "/auth/callback", "/akun", "/perangkat", "/terkunci", "/pemeliharaan", "/lapor", "/lapor/saya", "/evaluasi", "/id/:x",
  "/verifikasi/:x",
  "/belajar", "/belajar/:x", "/belajar/:x/pelajaran/:x", "/belajar/:x/pemetaan", "/belajar/:x/peta", "/belajar/:x/lanjut", "/belajar/:x/penguasaan", "/belajar/:x/hasil", "/belajar/:x/sertifikat", "/belajar/asesmen/:x", "/belajar/hasil", "/belajar/sertifikat", "/belajar/umpan-balik/:x", "/pengembangan/:x",
  "/mengajar", "/mengajar/:x", "/mengajar/:x/siapa", "/mengajar/:x/murid/:x", "/mengajar/:x/bukti", "/mengajar/:x/soal", "/mengajar/:x/langkah", "/mengajar/:x/siapkan", "/mengajar/:x/ulang", "/mengajar/:x/uji-cepat", "/mengajar/:x/uji-cepat/hasil", "/mengajar/:x/umpan-balik",
  "/edukator/ringkasan", "/dekan/ringkasan", "/pimpinan", "/pimpinan/:x", "/pimpinan/:x/murid", "/pimpinan/:x/murid/:x", "/pimpinan/:x/soal", "/pimpinan/:x/umpan-balik", "/pimpinan/:x/umpan-balik/:x", "/pimpinan/:x/umpan-balik/kelas/:x",
  "/studio", "/studio/unggah", "/studio/paket/:x", "/studio/tinjau", "/studio/tinjau/kunci/:x", "/studio/kanonik", "/studio/kanonik/:x", "/studio/pratinjau/:x", "/studio/definisi", "/studio/bank", "/studio/integritas",
  "/konfigurasi", "/konfigurasi/:x", "/konfigurasi/staf", "/konfigurasi/sertifikat", "/konfigurasi/kesempatan", "/konfigurasi/keamanan", "/konfigurasi/catatan-masuk", "/konfigurasi/email-uji", "/pendataan", "/pendataan/:x", "/aktivasi", "/aktivasi/orang"];
const TETAP = new Set(BARIS.flatMap((b) => b.split("/")).filter((s) => s && s !== ":x"));
const pola = (path) => {
  const bagian = path.split("/").filter(Boolean);
  const cocok = BARIS.filter((b) => { const s = b.split("/").filter(Boolean); return s.length === bagian.length && s.every((x, i) => (x === ":x" ? !TETAP.has(bagian[i]) || b === "/konfigurasi/:x" : x === bagian[i])); });
  const pas = cocok.find((b) => !b.includes(":x")) ?? cocok.sort((a, b) => a.split(":x").length - b.split(":x").length)[0];
  return pas ? { pola: pas, baris: BARIS.indexOf(pas) + 1 } : { pola: path, baris: 0 };
};

/** In the page: controls under 44 × 44 and text under 12 px. */
const UKUR = () => {
  const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim();
  const nama = (el) => el.tagName.toLowerCase() + [...el.classList].slice(0, 2).map((c) => `.${c}`).join("");
  const tampak = (el) => { if (!el.checkVisibility?.({ visibilityProperty: true, opacityProperty: true })) return false; const r = el.getBoundingClientRect(); return r.width > 1 && r.height > 1 && r.right > 0 && r.bottom + scrollY > 0 && !el.closest(".pin-sr, [inert]"); };
  const kecil = [];
  for (const el of document.querySelectorAll("a[href], button, input:not([type=hidden]), select, textarea, summary, [role=button], [role=tab], [role=switch]")) {
    const kotak = el.matches("input[type=checkbox], input[type=radio], input[type=file]") ? el.closest("label") ?? (el.id && document.querySelector(`label[for="${CSS.escape(el.id)}"]`)) ?? el : el;
    if (!tampak(kotak)) continue;
    const r = kotak.getBoundingClientRect();
    if (r.width >= 43.5 && r.height >= 43.5) continue;
    const induk = el.parentElement; // a link among the words of a sentence is named apart
    const dalamKalimat = el.tagName === "A" && induk && getComputedStyle(el).display === "inline" && [...induk.childNodes].some((n) => n.nodeType === 3 && n.textContent.trim().length > 2);
    kecil.push({ apa: nama(el), teks: rapi(el.getAttribute("aria-label") || el.textContent || el.getAttribute("placeholder")).slice(0, 40), w: Math.round(r.width), h: Math.round(r.height), ...(dalamKalimat ? { dalamKalimat: true } : {}), ...(el.disabled ? { mati: true } : {}) });
  }
  const tulis = []; const jalan = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = jalan.nextNode(); n; n = jalan.nextNode()) {
    if (!n.textContent.trim()) continue; const el = n.parentElement;
    if (!el || el.closest("script, style, noscript, option") || !tampak(el)) continue;
    const px = parseFloat(getComputedStyle(el).fontSize);
    if (px < 11.95) tulis.push({ apa: nama(el), teks: rapi(n.textContent).slice(0, 40), px: Math.round(px * 10) / 10 });
  }
  const unik = (a, k) => { const m = new Map(); for (const x of a) { const y = m.get(k(x)); if (y) y.n++; else m.set(k(x), { ...x, n: 1 }); } return [...m.values()].slice(0, 25); };
  return { meluap: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 ? document.documentElement.scrollWidth : null,
    kecil: unik(kecil, (x) => `${x.apa}|${x.w}|${x.h}`), teksKecil: unik(tulis, (x) => `${x.apa}|${x.px}`) };
};

/** Tab through the page: a stop with no ring, or a ring a clipping box cuts. */
async function cincin(page) {
  const temuan = new Map(); let pertama = null;
  await page.evaluate(() => { document.activeElement?.blur?.(); scrollTo(0, 0); });
  for (let i = 0; i < 60; i++) {
    await page.keyboard.press("Tab");
    const f = await page.evaluate(() => {
      const el = document.activeElement; if (!el || el === document.body) return null;
      const cs = getComputedStyle(el); const r = el.getBoundingClientRect();
      const tebal = cs.outlineStyle === "none" ? 0 : parseFloat(cs.outlineWidth); const luar = Math.max(0, tebal + parseFloat(cs.outlineOffset || "0"));
      const bayang = cs.boxShadow && cs.boxShadow !== "none";
      let potong = null;
      for (let a = el.parentElement; tebal && a && a !== document.body; a = a.parentElement) {
        const c = getComputedStyle(a); if (c.overflowX === "visible" && c.overflowY === "visible") continue;
        const k = a.getBoundingClientRect();
        const sisi = [r.left - luar < k.left - 0.5 && "left", r.right + luar > k.right + 0.5 && "right", r.top - luar < k.top - 0.5 && "top", r.bottom + luar > k.bottom + 0.5 && "bottom"].filter(Boolean);
        if (sisi.length) { potong = `${a.tagName.toLowerCase()}.${[...a.classList][0] ?? ""} cuts ${sisi.join(" ")}`; break; }
      }
      const tanda = `${el.tagName.toLowerCase()}.${[...el.classList].slice(0, 2).join(".")}`;
      return { kunci: tanda + "|" + (el.getAttribute("href") ?? "") + "|" + (el.textContent ?? "").slice(0, 30), apa: tanda, teks: (el.getAttribute("aria-label") || el.textContent || "").replace(/\s+/g, " ").trim().slice(0, 40), tanpa: !tebal && !bayang, potong };
    });
    if (!f) continue;
    if (pertama === null) pertama = f.kunci; else if (f.kunci === pertama) break;
    if (f.tanpa || f.potong) temuan.set(`${f.apa}|${f.potong ?? "no ring"}`, { apa: f.apa, teks: f.teks, masalah: f.potong ?? "no ring" });
  }
  return [...temuan.values()].slice(0, 20);
}

/** Every in-page anchor the page links to: where its target lands against the sticky header. */
async function jangkar(page, url) {
  const daftar = await page.evaluate(() => [...new Set([...document.querySelectorAll("a[href*='#']")].map((a) => new URL(a.href, location.href))
    .filter((u) => u.pathname === location.pathname && u.hash.length > 1).map((u) => u.search + u.hash))].slice(0, 8));
  const temuan = [];
  for (const d of daftar) {
    await page.goto("about:blank"); await page.goto(url.split("#")[0].split("?")[0] + d, { waitUntil: "networkidle" }).catch(() => {}); await page.waitForTimeout(500);
    const r = await page.evaluate(() => {
      const t = document.getElementById(decodeURIComponent(location.hash.slice(1))); if (!t) return { tidakAda: true };
      const kepala = [...document.querySelectorAll("body *")].filter((e) => { const c = getComputedStyle(e); if (c.position !== "sticky" && c.position !== "fixed") return false; const k = e.getBoundingClientRect(); return k.top <= 1 && k.height > 0 && k.height < 200 && k.width > innerWidth * 0.6; })
        .reduce((m, e) => Math.max(m, e.getBoundingClientRect().bottom), 0);
      const h = t.matches("h1,h2,h3") ? t : t.querySelector("h1,h2,h3") ?? t; const atas = h.getBoundingClientRect().top;
      return { atas: Math.round(atas), kepala: Math.round(kepala) };
    });
    if (r.tidakAda || r.atas < r.kepala - 1) temuan.push({ jangkar: d, ...r });
  }
  if (daftar.length) { await page.goto(url, { waitUntil: "networkidle" }).catch(() => {}); }
  return { dicoba: daftar.length, temuan };
}

const tenang = async (p) => {
  await p.waitForLoadState("networkidle", { timeout: 10000 }).catch(() => {});
  await p.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 15000 }).catch(() => {});
  await p.getByRole("button", { name: /^(Lewati tur|Skip tour)$/ }).first().click({ timeout: 300 }).catch(() => {});
};

// ---- personas: who, and which role the row is read as
const EMAIL = (email, password) => ({ email, password });
const P = {
  publik: { peran: "Public", awal: ["/", "/masuk", "/masuk/lupa", "/masuk/buka-kembali", "/aktifkan", "/auth/callback", "/pemeliharaan", "/lapor", "/terkunci", "/verifikasi/tidak-ada", "/id/PTR-TIDAK-ADA"] },
  "j2.murid": { peran: "Murid" }, "w14.murid_terbit": { peran: "Murid" }, "w18.murid1": { peran: "Murid" }, "w9.murid": { peran: "Murid" }, "w5.murid": { peran: "Murid" }, "mulai.m1": { peran: "Murid" },
  peserta: { peran: "Murid", siapa: EMAIL("siklus-kaprodi@synthetic.pintar.test", "Sintetis-SiklusKaprodi-22!") },
  "w18.guru": { peran: "Guru" }, "sd.guru4a": { peran: "Guru" }, "mulai.guru": { peran: "Guru" }, "j2.guru": { peran: "Guru" }, "s3b.guru": { peran: "Guru" }, "w14.guru": { peran: "Guru" },
  "w18.kaprodi": { peran: "Kadep/Dekan" }, "w18.dekan": { peran: "Kadep/Dekan" }, "smp.kepala": { peran: "Kadep/Dekan" }, "w14.kaprodi": { peran: "Kadep/Dekan" },
  "smp.admin": { peran: "AS" }, "w14.admin": { peran: "AS" }, "w16a.admin": { peran: "AS" }, "s3b.admin": { peran: "AS" },
  "pintar.admin1": { peran: "AP" },
};
const DILEWATI = /^\/(keluar|api\/|_next\/)|\.(png|jpe?g|svg|woff2?|css|js|pdf|csv|xlsx?)$/i;
const diukur = new Map(); // "role|pattern" -> times measured, carried across runs in the same folder
if (existsSync(HASIL)) for (const l of readFileSync(HASIL, "utf8").split("\n").filter(Boolean)) { const o = JSON.parse(l); if (o.bahasa === BAHASA && o.pola) diukur.set(`${o.peran}|${o.pola}`, (diukur.get(`${o.peran}|${o.pola}`) ?? 0) + 1); }
const catat = (o) => appendFileSync(HASIL, JSON.stringify({ bahasa: BAHASA, ...o }) + "\n");

// «Komputer siapa ini?»: measured once as its own page (row 8), then answered «my own computer»
async function masuk(page, who, ukur) {
  await page.goto(APP + "/masuk").catch(() => {}); await page.waitForLoadState("networkidle").catch(() => {});
  await page.locator("#identitas").fill(who.email); await page.locator("#password").fill(who.password); await page.keyboard.press("Enter");
  await page.waitForURL((u) => !u.pathname.startsWith("/masuk"), { timeout: 30000 }); await tenang(page);
  if (new URL(page.url()).pathname !== "/perangkat") return;
  await ukur?.();
  await page.getByRole("radio", { name: /^(Komputer pribadi saya|My personal computer)/i }).check({ force: true });
  await page.getByRole("button", { name: /^(Simpan pilihan|Save my choice)/i }).first().click();
  await page.waitForURL((u) => u.pathname !== "/perangkat", { timeout: 30000 }); await tenang(page);
}

async function ukurHalaman(page, ctx, key, path, penuh) {
  const { pola: pl, baris } = pola(new URL(page.url()).pathname);
  const nama = `${String(baris).padStart(2, "0")}-${key}-${(diukur.get(`${P[key].peran}|${pl}`) ?? 0) + 1}-${BAHASA}`;
  const h = { persona: key, peran: P[key].peran, pola: pl, baris, diminta: path, url: new URL(page.url()).pathname + new URL(page.url()).search, lang: await page.evaluate(() => document.documentElement.lang),
    h1: (await page.locator("h1").first().innerText({ timeout: 2000 }).catch(() => "")).replace(/\s+/g, " "), layar: nama, lebar: {} };
  const url = page.url();
  for (const w of [1280, 768, 390, 320]) {
    await page.setViewportSize({ width: w, height: w > 700 ? 900 : 800 }); await page.waitForTimeout(350);
    h.lebar[w] = { ...(await page.evaluate(UKUR)), bingkai: (await page.evaluate(BINGKAI).catch(() => null))?.sebab ?? null };
    if (w !== 768) await page.screenshot({ path: join(OUT, "layar", `${nama}-${w}.jpg`), type: "jpeg", quality: 70, fullPage: true }).catch(() => {});
    if (w === 390) h.cincin390 = await cincin(page);
  }
  await page.setViewportSize({ width: 1280, height: 900 }); await page.waitForTimeout(200);
  h.cincin1280 = await cincin(page);
  await page.evaluate(() => { document.activeElement?.blur?.(); scrollTo(0, 0); });
  await page.emulateMedia({ forcedColors: "active" }); await page.screenshot({ path: join(OUT, "layar", `${nama}-paksa.jpg`), type: "jpeg", quality: 60, fullPage: true }).catch(() => {});
  await page.emulateMedia({ forcedColors: "none", media: "print" }); await page.screenshot({ path: join(OUT, "layar", `${nama}-cetak.jpg`), type: "jpeg", quality: 60, fullPage: true }).catch(() => {});
  await page.emulateMedia({ media: "screen" });
  const d = await periksa(page);
  h.judulDokumen = d.judulMasalah ?? null; h.axe = d.axe; h.lompat = d.lompat?.ada ?? null; h.gagal = d.gagal;
  h.terpotong = Object.fromEntries(Object.entries(d.lebar ?? {}).map(([w, u]) => [w, u.terpotong]).filter(([, t]) => t?.length));
  if (penuh) {
    await page.setViewportSize({ width: 390, height: 800 }); h.jangkar390 = await jangkar(page, url);
    await page.setViewportSize({ width: 1280, height: 900 }); h.jangkar1280 = await jangkar(page, url);
  }
  catat(h);
}

const browser = await chromium.launch();
const pilihan = (process.env.AUDIT_SAPU ?? Object.keys(P).join(",")).split(",");
for (const key of pilihan) {
  const persona = P[key]; if (!persona) continue;
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 }, locale: BAHASA === "en" ? "en-GB" : "id-ID", timezoneId: "Asia/Jakarta", reducedMotion: "reduce" });
  if (BAHASA === "en") await ctx.addCookies(["127.0.0.1", "localhost"].map((host) => ({ name: "pintar-lang", value: "en", url: `http://${host}:${new URL(APP).port}` })));
  const page = await ctx.newPage(); page.setDefaultTimeout(20000);
  try {
    const who = persona.siapa ?? (key === "publik" ? null : orang(key));
    if (who) await masuk(page, who, async () => { if (!diukur.has(`${persona.peran}|/perangkat`)) { await ukurHalaman(page, ctx, key, "/perangkat", false); diukur.set(`${persona.peran}|/perangkat`, 2); } });
    const antre = [...(persona.awal ?? []), ...(who ? [new URL(page.url()).pathname, "/", "/akun", "/lapor/saya"] : [])];
    const dilihat = new Set(); const polaPersona = new Map(); let n = 0;
    while (antre.length && n < 45) {
      const path = antre.shift(); const kunci = path.split("#")[0];
      if (dilihat.has(kunci) || DILEWATI.test(kunci)) continue; dilihat.add(kunci);
      const p = pola(kunci.split("?")[0]).pola;
      if ((polaPersona.get(p) ?? 0) >= (p === "/konfigurasi/:x" ? 20 : 1)) continue;
      try {
        await page.goto(APP + path, { waitUntil: "domcontentloaded" }); await tenang(page);
        const tiba = new URL(page.url());
        const links = await page.evaluate(() => [...document.querySelectorAll("a[href]")].map((a) => new URL(a.href, location.href)).filter((u) => u.origin === location.origin || u.hostname === "localhost").map((u) => u.pathname + u.search));
        if (key !== "publik") antre.push(...links);
        const pt = pola(tiba.pathname).pola;
        polaPersona.set(p, (polaPersona.get(p) ?? 0) + 1);
        const sudah = diukur.get(`${persona.peran}|${pt}`) ?? 0;
        if (sudah >= (pt === "/konfigurasi/:x" ? 20 : 2)) continue;
        await ukurHalaman(page, ctx, key, path, sudah === 0);
        diukur.set(`${persona.peran}|${pt}`, sudah + 1); n++;
        console.log(key, pt, path.replace(/[0-9a-f-]{36}/g, "…"));
      } catch (e) { catat({ persona: key, diminta: path, galat: String(e.message).slice(0, 300) }); await page.setViewportSize({ width: 1280, height: 900 }).catch(() => {}); }
    }
  } catch (e) { catat({ persona: key, galat: "persona: " + String(e.message).slice(0, 300) }); console.log(key, "GAGAL", String(e.message).slice(0, 200)); }
  await ctx.close();
}
await browser.close();
process.exit(0);

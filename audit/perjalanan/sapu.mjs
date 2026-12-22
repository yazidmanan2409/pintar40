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
  // rows whose parts run into one another (no space, same line), and forms that would answer with the browser's own bubble
  const menyatu = [...document.querySelectorAll("a, button, li, tr")].filter((e) => tampak(e)).flatMap((e) => {
    const bagian = [...e.querySelectorAll(":scope > span, :scope > .pin-baris-tautan-isi > span, :scope > span > span")].filter((x) => tampak(x) && x.textContent.trim());
    for (let i = 1; i < bagian.length; i++) { const a = bagian[i - 1], b = bagian[i]; if (a.contains(b) || b.contains(a)) continue;
      if (getComputedStyle(a).display !== "inline" || getComputedStyle(b).display !== "inline") continue;
      const r = document.createRange(); r.setStartAfter(a); r.setEndBefore(b); if (r.toString().length === 0 && !/\s$/.test(a.textContent) && !/^\s/.test(b.textContent)) { const ra = a.getClientRects(), rb = b.getClientRects(); if (ra.length && rb.length && rb[0].left - ra[ra.length - 1].right < 2 && Math.abs(rb[0].top - ra[ra.length - 1].top) < 4) return [rapi(e.textContent).slice(0, 60)]; } }
    return []; });
  const gelembung = [...document.querySelectorAll("form")].filter((f) => !f.noValidate && tampak(f) && [...f.elements].some((x) => x.required || x.minLength > 0 || x.pattern)).map((f) => rapi(f.querySelector("button[type=submit], button:not([type])")?.textContent).slice(0, 40)).filter(Boolean);
  // words drawn over other words: two text boxes of different nodes that cover more than a third of the smaller
  const petak = []; const jalan2 = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
  for (let n = jalan2.nextNode(); n; n = jalan2.nextNode()) { const el = n.parentElement; if (!n.textContent.trim() || !el || el.closest("script, style, option, select, textarea, .pin-sr, [aria-hidden=true], .pin-tur-kartu, .pin-tip, .pin-lompat, [inert]") || !tampak(el) || el.closest("details:not([open]) > :not(summary)")) continue;
    const r = document.createRange(); r.selectNodeContents(n); for (const k of r.getClientRects()) if (k.width > 2 && k.height > 2) petak.push({ k, el, t: rapi(n.textContent).slice(0, 30) }); }
  const tindih = [];
  for (let i = 0; i < petak.length && tindih.length < 6; i++) for (let m = i + 1; m < petak.length; m++) { const a = petak[i], b = petak[m]; if (a.el === b.el) continue;
    const x = Math.min(a.k.right, b.k.right) - Math.max(a.k.left, b.k.left), y = Math.min(a.k.bottom, b.k.bottom) - Math.max(a.k.top, b.k.top); if (x <= 3 || y <= 3) continue;
    if (x * y < 0.3 * Math.min(a.k.width * a.k.height, b.k.width * b.k.height)) continue;
    const lekat = (e) => { for (let q = e; q; q = q.parentElement) { const p = getComputedStyle(q).position; if (p === "fixed" || p === "sticky") return true; } return false; }; if (lekat(a.el) !== lekat(b.el)) continue;
    tindih.push(`${a.t} × ${b.t}`); break; }
  return { tindih, menyatu: [...new Set(menyatu)].slice(0, 6), gelembung: [...new Set(gelembung)], meluap: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 ? document.documentElement.scrollWidth : null,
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
  "w18.guru": { peran: "Guru" }, "sd.guru4a": { peran: "Guru" }, "mulai.guru": { peran: "Guru" }, "j2.guru": { peran: "Guru" }, "s3b.guru": { peran: "Guru", siapa: EMAIL("siklus-guru@synthetic.pintar.test", "Sintetis-SiklusGuru-11!") }, "w14.guru": { peran: "Guru" },
  "w18.kaprodi": { peran: "Kadep/Dekan" }, "w18.dekan": { peran: "Kadep/Dekan" }, "smp.kepala": { peran: "Kadep/Dekan" }, "w14.kaprodi": { peran: "Kadep/Dekan" },
  "smp.admin": { peran: "AS" }, "w14.admin": { peran: "AS" }, "w16a.admin": { peran: "AS" }, "s3b.admin": { peran: "AS", siapa: EMAIL("siklus-admin@synthetic.pintar.test", "Sintetis-SiklusAdmin-33!") },
  "pintar.admin1": { peran: "AP" }, "ds.a.admin": { peran: "AS" },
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

// A4: Tab through the page and ask of each stop whether a ring is drawn, and whether a clipping box cuts it
const CINCIN = () => {
  const e = document.activeElement; if (!e || e === document.body) return null;
  const gaya = (x) => getComputedStyle(x);
  const ada = (x) => { const g = gaya(x); return (g.outlineStyle !== "none" && parseFloat(g.outlineWidth) > 0) || g.boxShadow !== "none"; };
  let punya = ada(e) ? e : null; for (let p = e.parentElement, i = 0; !punya && p && i < 3; p = p.parentElement, i++) if (ada(p) && p.matches(":focus-within")) punya = p;
  const nama = `${e.tagName.toLowerCase()}${e.className && typeof e.className === "string" ? "." + e.className.split(" ")[0] : ""} «${(e.getAttribute("aria-label") || e.innerText || e.getAttribute("name") || "").replace(/\s+/g, " ").trim().slice(0, 40)}»`;
  if (!punya) return { nama, cincin: "none" };
  const g = gaya(punya); const lebih = g.outlineStyle !== "none" ? Math.max(0, parseFloat(g.outlineWidth) + parseFloat(g.outlineOffset)) : 0;
  const r = punya.getBoundingClientRect(); let potong = null;
  for (let p = punya.parentElement; p && p !== document.body; p = p.parentElement) {
    const pg = gaya(p); if (!/(hidden|auto|scroll|clip)/.test(pg.overflowX + pg.overflowY)) continue;
    const q = p.getBoundingClientRect();
    const luar = Math.max(q.left - (r.left - lebih), (r.right + lebih) - q.right, q.top - (r.top - lebih), (r.bottom + lebih) - q.bottom);
    if (luar > 1) { potong = `${Math.round(luar)}px by ${p.tagName.toLowerCase()}.${String(p.className).split(" ")[0]}`; break; }
  }
  return potong ? { nama, cincin: "clipped", potong } : { nama, cincin: "ok" };
};
// C3 and C10 from the page as drawn
const RUPA = () => {
  const nilai = (c) => { const m = /rgba?\(([^)]+)\)/.exec(c); if (!m) return null; const [r, g, b, a = 1] = m[1].split(/[ ,\/]+/).map(Number); return { r, g, b, a }; };
  const terang = ({ r, g, b }) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }; return 0.2126 * f(r) + 0.7152 * f(g) + 0.0722 * f(b); };
  const banding = (a, b) => { const x = terang(a), y = terang(b); return (Math.max(x, y) + 0.05) / (Math.min(x, y) + 0.05); };
  const latar = (e) => { for (let p = e.parentElement; p; p = p.parentElement) { const c = nilai(getComputedStyle(p).backgroundColor); if (c && c.a > 0.5) return c; } return { r: 255, g: 255, b: 255 }; };
  const tautan = [...document.querySelectorAll("main p a[href], main li a[href], main dd a[href]")].filter((a) => {
    const p = a.closest("p, li, dd"); if (!p || a.offsetParent === null) return false;
    const lain = p.innerText.replace(a.innerText, "").trim(); if (lain.length < 12 || getComputedStyle(a).display !== "inline") return false;
    return getComputedStyle(a).textDecorationLine === "none";
  }).map((a) => a.innerText.trim().slice(0, 40));
  const tanda = {};
  for (const e of document.querySelectorAll("main *")) {
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || e.innerText?.trim()) continue;
    if (!((r.width <= 20 && r.height <= 20 && r.width >= 6 && r.height >= 6) || (r.height <= 12 && r.height >= 3 && r.width > 20))) continue;
    const g = getComputedStyle(e); if (e.tagName === "HR" || e.tagName === "INPUT") continue;
    const bg = latar(e); const isi = nilai(g.backgroundColor); const garis = parseFloat(g.borderTopWidth) > 0 ? nilai(g.borderTopColor) : null; const bayang = nilai(g.boxShadow);
    const calon = [isi, garis, bayang].filter((c) => c && c.a > 0.5); if (!calon.length) continue;
    const terbaik = Math.max(...calon.map((c) => banding(c, bg)));
    if (terbaik < 3) { const k = `${e.tagName.toLowerCase()}.${String(e.className).split(" ")[0]}`; tanda[k] = { n: (tanda[k]?.n ?? 0) + 1, banding: Math.round(terbaik * 100) / 100, w: Math.round(r.width), h: Math.round(r.height) }; }
  }
  return { tautan, tanda };
};
async function cek(page) {
  const hasil = {};
  for (const w of [1280, 390]) {
    await page.setViewportSize({ width: w, height: w > 700 ? 900 : 800 }); await page.waitForTimeout(300);
    await page.evaluate(() => { document.activeElement?.blur?.(); scrollTo(0, 0); });
    const buruk = []; const sudah = new Set();
    for (let i = 0; i < 70; i++) {
      await page.keyboard.press("Tab"); const c = await page.evaluate(CINCIN); if (!c) continue;
      if (sudah.has(c.nama) && i > 40) break; sudah.add(c.nama);
      if (c.cincin !== "ok" && !buruk.some((b) => b.nama === c.nama && b.cincin === c.cincin)) buruk.push(c);
    }
    hasil[w] = { cincin: buruk.slice(0, 12), ...(await page.evaluate(RUPA)) };
  }
  const s = await page.context().newCDPSession(page);
  const semua = (await s.send("Accessibility.getFullAXTree")).nodes.filter((n) => !n.ignored); await s.detach();
  const hiasan = /[›‹»«▸▶▾▼•●○◆■✓✔✕→←↗]/;
  hasil.hiasan = [...new Set(semua.filter((n) => /StaticText|link|button|image|img|generic|paragraph/.test(n.role?.value ?? "") && n.name?.value && hiasan.test(n.name.value.replace(/«[^»]*»/g, ""))).map((n) => `${n.role.value}: ${n.name.value.slice(0, 50)}`))].slice(0, 12);
  hasil.tanpaNama = semua.filter((n) => /^(image|img|progressbar|meter)$/.test(n.role?.value ?? "") && !n.name?.value).map((n) => n.role.value);
  await page.setViewportSize({ width: 1280, height: 900 });
  return hasil;
}

// A full-page screenshot switches the emulated forced colours off in Chromium: make the window as tall as the page instead
async function paksa(page, nama) {
  await page.setViewportSize({ width: 1280, height: await page.evaluate(() => Math.max(900, document.documentElement.scrollHeight)) });
  await page.emulateMedia({ forcedColors: "active" }); await page.waitForTimeout(800);
  await page.screenshot({ path: join(OUT, "layar", `${nama}-paksa.jpg`), type: "jpeg", quality: 60 }).catch(() => {});
  await page.emulateMedia({ forcedColors: "none" }); await page.setViewportSize({ width: 1280, height: 900 });
}

async function ukurHalaman(page, ctx, key, path, penuh) {
  const { pola: pl, baris } = pola(new URL(page.url()).pathname);
  const nama = `${String(baris).padStart(2, "0")}-${key}-${(diukur.get(`${P[key].peran}|${pl}`) ?? 0) + 1}-${BAHASA}`;
  const h = { persona: key, peran: P[key].peran, pola: pl, baris, diminta: path, url: new URL(page.url()).pathname + new URL(page.url()).search, lang: await page.evaluate(() => document.documentElement.lang),
    h1: (await page.locator("h1").first().innerText({ timeout: 2000 }).catch(() => "")).replace(/\s+/g, " "), layar: nama, lebar: {} };
  const url = page.url();
  // AUDIT_SAPU_CEK=1: lines A4, A11, C3, C10 at 1280 and 390
  if (process.env.AUDIT_SAPU_CEK === "1") { h.cek = await cek(page); catat(h); return; }
  // AUDIT_SAPU_PAKSA=1: forced colours alone, at 1280
  if (process.env.AUDIT_SAPU_PAKSA === "1") { await paksa(page, nama); catat(h); return; }
  // AUDIT_SAPU_RINGAN=1: the two text checks alone, at 1280, no captures
  if (process.env.AUDIT_SAPU_RINGAN === "1") {
    const u = await page.evaluate(UKUR); h.menyatu = u.menyatu; h.gelembung = u.gelembung; h.teks = await page.evaluate(() => (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " "));
    for (const w of [1280, 768, 390, 320]) { await page.setViewportSize({ width: w, height: w > 700 ? 900 : 800 }); await page.waitForTimeout(250); const t = (await page.evaluate(UKUR)).tindih; if (t.length) { h.tindih = { ...h.tindih, [w]: t }; await page.screenshot({ path: join(OUT, "layar", `${nama}-tindih-${w}.jpg`), type: "jpeg", quality: 60, fullPage: true }).catch(() => {}); } }
    await page.setViewportSize({ width: 1280, height: 900 }); catat(h); return;
  }
  for (const w of [1280, 768, 390, 320]) {
    await page.setViewportSize({ width: w, height: w > 700 ? 900 : 800 }); await page.waitForTimeout(350);
    h.lebar[w] = { ...(await page.evaluate(UKUR)), bingkai: (await page.evaluate(BINGKAI).catch(() => null))?.sebab ?? null };
    if (w !== 768) await page.screenshot({ path: join(OUT, "layar", `${nama}-${w}.jpg`), type: "jpeg", quality: 70, fullPage: true }).catch(() => {});
    if (w === 390) h.cincin390 = await cincin(page);
  }
  await page.setViewportSize({ width: 1280, height: 900 }); await page.waitForTimeout(200);
  h.cincin1280 = await cincin(page);
  await page.evaluate(() => { document.activeElement?.blur?.(); scrollTo(0, 0); });
  await paksa(page, nama);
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
    // AUDIT_KONTEKS=<words>: choose that working context first. AUDIT_AWAL="/a /b": measure exactly these, follow no link
    if (who && process.env.AUDIT_KONTEKS) { const k = page.locator("[data-konteks]").filter({ hasText: new RegExp(process.env.AUDIT_KONTEKS) }).first(); if (await k.count()) { await k.click(); await tenang(page); } }
    const antre = process.env.AUDIT_AWAL ? process.env.AUDIT_AWAL.split(" ") : [...(persona.awal ?? []), ...(who ? [new URL(page.url()).pathname, "/", "/akun", "/lapor/saya"] : [])];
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
        if (key !== "publik" && !process.env.AUDIT_AWAL) antre.push(...links);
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

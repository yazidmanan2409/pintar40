// AR-F/G/H · H1 BEFORE walk (Bob 23:42Z, 14 Dec): the baseline the H1 after-walk is a diff against, taken on main (AUDIT_SHA names it). H1 = the shared layout components, H2's pin-pill classes defined once in
// experience.css, and a per-page check that every colour has a text twin. One invocation per SURFACE and language, all three widths inside; the screen-reader pass is its own step per page (the accessibility tree
// of the page saved as <id>.aria.yml). READ ONLY: the world is loaded once per invocation. Nothing is judged: a page that drew is HIJAU; what H1 will change is RECORDED.
//   AUDIT_H1_SURFACE=konfigurasi|studio|mengajar|pimpinan|belajar|publik   AUDIT_BAHASA=en
// Recorded per page (ar-h1.jsonl): the chrome (landmarks, skip link, language control, session strip, current nav item, h1), every PILL (an element whose class holds pill, lencana, chip or badge:
// class, text, colours, contrast ratio, whether it carries text), every colour-carrying element (a result line, a status class), and COLOUR-ONLY candidates (a visible filled element with no text and no
// accessible name, or a coloured status element with no text twin).
import { appendFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const PERMUKAAN = process.env.AUDIT_H1_SURFACE ?? "";
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
// persona, chooser words, pages: the surface's reader and the pages the H1 conversion can reach
const PERMUKAAN_DAFTAR = {
  konfigurasi: [["w14.admin", ["Saya mengelola", "I manage", "Saya mengajar", "I teach"], ["/konfigurasi", "/konfigurasi/sertifikat", "/konfigurasi/staf", "/aktivasi", "/pendataan"]]],
  studio: [["kanon.penulis", ["Saya menyusun", "I author", "Studio"], ["/studio", "/studio/bank"]], ["kanon.admin", ["Saya mengelola", "I manage", "Studio"], ["/studio/tinjau"]]],
  mengajar: [["ds.a.guru", ["Saya mengajar", "I teach"], ["/mengajar", "@kelas", "@edukator", "/lapor", "/lapor/saya"]]],
  pimpinan: [["ds.a.kaprodi", ["Saya memimpin", "I lead"], ["@dep"]], ["w18.dekan", ["Saya memimpin", "I lead"], ["/dekan/ringkasan"]]],
  belajar: [["ds.a.murid1", ["Saya belajar", "I learn"], ["/belajar", "/belajar/hasil"]]],
  publik: [[null, null, ["/", "/masuk", "/pemeliharaan", "/verifikasi/tidak-ada-token-ini"]]],
};
if (!PERMUKAAN_DAFTAR[PERMUKAAN]) { console.error(`AUDIT_H1_SURFACE must be one of ${Object.keys(PERMUKAAN_DAFTAR).join(", ")}`); process.exit(3); }
let D;
let merahSemua = 0;
let dimuat = false;
for (const lebar of LEBAR) {
  if (!dimuat) { muat("dua-sekolah", "dua-sekolah-koreksi", "dep-kedua"); dimuat = true; }
  D = dunia();
  const id = (k) => String(D[k]).replace(/"/g, "");
  const j = await jalan({ perjalanan: `ar-h1-${PERMUKAAN}`, lebar, zona: "WIB", nama: `AR-F/G/H H1 BEFORE · ${PERMUKAAN}`, label: ["BASELINE sebelum H1, bukti SYNTHETIC (sintetis)"] });
  const P = pemeriksa(j);
  const tunggu = async () => { await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(900); };
  const keChooser = async () => { await j.page.goto(`${APP}/`).catch(() => {}); await tunggu(); };
  const pasanganDaftar = async () => { const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); const n = await b.count(); const r = []; for (let i = 0; i < n; i++) r.push(RAPI(await b.nth(i).innerText())); return r; };
  const tekan = async (kata) => {
    const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); const t = await pasanganDaftar();
    if (!t.length) return null;
    let i = kata ? t.findIndex((x) => kata.some((k) => x.includes(k))) : 0; if (i < 0) i = 0;
    await b.nth(i).click(); await tunggu(); await j.page.waitForTimeout(1200); return t[i];
  };
  const sebagai = async (kunci, kata) => { await keluar(j).catch(() => {}); if (!kunci) return; await masuk(j, kunci); await keChooser(); return tekan(kata); };
  const rujuk = (p) => p === "@kelas" ? `/mengajar/${id("ds.a.kelas")}` : p === "@edukator" ? `/edukator/ringkasan?kelas=${id("ds.a.kelas")}&dari=kelas` : p === "@dep" ? `/pimpinan/${id("ds.a.dep")}` : p;
  const ukur = () => j.page.evaluate(() => {
    const warna = (c) => { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(c); return m ? [+m[1], +m[2], +m[3], m[4] === undefined ? 1 : +m[4]] : null; };
    const lum = (r) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r[0]) + 0.7152 * f(r[1]) + 0.0722 * f(r[2]); };
    const nisbah = (a, b) => { const la = lum(a), lb = lum(b); return Math.round(((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)) * 100) / 100; };
    const latar = (el) => { for (let e = el; e; e = e.parentElement) { const w = warna(getComputedStyle(e).backgroundColor); if (w && w[3] > 0.5) return w; } return [255, 255, 255, 1]; };
    const nampak = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
    const nama = (e) => (e.getAttribute("aria-label") || e.getAttribute("title") || e.getAttribute("aria-labelledby") || "").trim();
    const teks = (e) => (e.innerText ?? e.textContent ?? "").replace(/\s+/g, " ").trim();
    const kelasTanda = (e) => [...e.classList].filter((c) => /pill|lencana|chip|badge/i.test(c));
    const pil = [...document.querySelectorAll('[class*="pill"],[class*="lencana"],[class*="chip"],[class*="badge"]')].filter(nampak).map((e) => {
      const s = getComputedStyle(e); const fg = warna(s.color), bg = latar(e);
      return { kelas: [...e.classList].join(" ").slice(0, 120), teks: teks(e).slice(0, 80), punya_teks: teks(e).length > 0, nama_akses: nama(e).slice(0, 80), warna: s.color, latar: s.backgroundColor, nisbah: fg ? nisbah(fg, bg) : null, ukuran: Math.round(e.getBoundingClientRect().width) + "x" + Math.round(e.getBoundingClientRect().height) };
    });
    const status = [...document.querySelectorAll('[class*="hasil-"],[class*="pin-status"],[class*="nada"],[data-nada],[class*="merah"],[class*="hijau"],[class*="warn"],[class*="galat"],[role=alert],[role=status]')].filter(nampak).map((e) => ({ kelas: [...e.classList].join(" ").slice(0, 100), peran: e.getAttribute("role"), teks: teks(e).slice(0, 80), punya_teks: teks(e).length > 0, latar: getComputedStyle(e).backgroundColor, warna: getComputedStyle(e).color }));
    const hanyaWarna = [...document.querySelectorAll("body *")].filter((e) => {
      if (!nampak(e) || e.children.length > 0) return false;
      const s = getComputedStyle(e); const bg = warna(s.backgroundColor); const r = e.getBoundingClientRect();
      return bg && bg[3] > 0.5 && teks(e).length === 0 && r.width <= 40 && r.height <= 40 && r.width >= 4 && !nama(e) && e.tagName !== "INPUT" && e.tagName !== "BUTTON" && e.tagName !== "IMG" && !e.closest("[aria-hidden=true]");
    }).slice(0, 20).map((e) => ({ tag: e.tagName.toLowerCase(), kelas: [...e.classList].join(" ").slice(0, 100), latar: getComputedStyle(e).backgroundColor, ukuran: Math.round(e.getBoundingClientRect().width) + "x" + Math.round(e.getBoundingClientRect().height), induk: (e.parentElement?.className ?? "").toString().slice(0, 60), teks_induk: teks(e.parentElement ?? e).slice(0, 60) }));
    const lms = [...document.querySelectorAll("header, nav, main, footer, aside, [role=banner], [role=navigation], [role=main], [role=contentinfo], [role=complementary], [role=search]")].filter(nampak).map((e) => `${e.tagName.toLowerCase()}${e.getAttribute("role") ? "[" + e.getAttribute("role") + "]" : ""}${e.getAttribute("aria-label") ? "«" + e.getAttribute("aria-label").slice(0, 30) + "»" : ""}`);
    const lewat = document.querySelector('a[href="#isi"], a.pin-skip, a[class*="skip"], a[class*="lewati"]');
    return { judul: document.title, h1: [...document.querySelectorAll("h1")].map((h) => teks(h).slice(0, 80)), landmark: lms, tautan_lewati: !!lewat, bahasa_html: document.documentElement.lang, tombol_bahasa: [...document.querySelectorAll("button, a")].filter((b) => /^(ID|EN)$/.test(teks(b))).length, saat_ini: [...document.querySelectorAll("[aria-current]")].map((e) => teks(e).slice(0, 40)), jumlah_pil: pil.length, pil, status, hanya_warna: hanyaWarna, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
  });
  for (const [persona, kata, halaman] of PERMUKAAN_DAFTAR[PERMUKAAN]) {
    await sebagai(persona, kata);
    for (const hal of halaman) {
      const jalur = rujuk(hal); const kode = `H1-${PERMUKAAN}-${jalur.replace(/[^a-z0-9]+/gi, "_").replace(/^_|_$/g, "").slice(0, 40) || "akar"}`;
      await j.langkah(kode, `${PERMUKAAN}: ${jalur}`, async ({ foto, data }) => {
        await j.page.goto(`${APP}${jalur}`).catch(() => {}); await tunggu();
        const u = await ukur();
        await foto(kode);
        // the screen-reader pass, its own step per page: the accessibility tree of the page
        const aria = await j.page.locator("body").ariaSnapshot().catch((e) => `(no ARIA snapshot: ${e.message})`);
        writeFileSync(join(j.out, `${kode}.aria.yml`), aria);
        // reachability of the chrome controls with the narrow menu OPENED (after the capture, so the capture stays as the baseline's): each control inside the viewport width, at least 24px, focusable
        await j.page.locator("header button[aria-expanded='false']").first().click().catch(() => {}); await j.page.waitForTimeout(500);
        u.jangkauan = await j.page.evaluate(() => {
          const nampak = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
          const ctl = [...document.querySelectorAll("header a, header button, nav a, nav button, a[href='#isi']")].filter(nampak).map((e) => { const r = e.getBoundingClientRect(); return { teks: ((e.getAttribute("aria-label") || (e.innerText ?? "")).replace(/\s+/g, " ").trim()).slice(0, 30), kiri: Math.round(r.left), kanan: Math.round(r.right), w: Math.round(r.width), h: Math.round(r.height), dalam: r.left >= -1 && r.right <= window.innerWidth + 1, cukup: r.width >= 24 && r.height >= 24, fokus: e.tabIndex >= 0 && !e.closest("[aria-hidden=true]") && !e.disabled }; });
          return { kontrol: ctl.length, di_luar: ctl.filter((c) => !c.dalam).length, terlalu_kecil: ctl.filter((c) => !c.cukup).length, tak_terfokus: ctl.filter((c) => !c.fokus).length, daftar: ctl.slice(0, 14) };
        });
        data("url", new URL(j.page.url()).pathname);
        const ok = u.h1.length >= 1 || jalur === "/";
        P.nyatakan(kode, `${PERMUKAAN} · ${jalur}`, ok, { jalur, url: new URL(j.page.url()).pathname, ...u, pil: u.pil.slice(0, 40), status: u.status.slice(0, 20), aria_baris: aria.split("\n").length });
      });
    }
  }
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-h1(${PERMUKAAN}): ${merahSemua} not-drawn page(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: `AR-F/G/H H1 BEFORE walk · ${PERMUKAAN}`, mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-h1.jsonl", batas: "a BASELINE: nothing is judged except that each page drew; pills, chrome and colour-only candidates are recorded for the after-walk diff; the screen reader pass is the accessibility tree, not a live reader" });
console.log(`H1 baseline: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-h1.jsonl");
  let merah = 0;
  return {
    nyatakan(id, titik, ok, rincian) {
      if (!ok) merah++;
      appendFileSync(berkas, JSON.stringify({ id, titik, hasil: ok ? "HIJAU" : "MERAH", ...rincian, waktu: new Date().toISOString() }) + "\n");
      return ok;
    },
    merah: () => merah,
  };
}
async function masuk(j, kunci) {
  for (let r = 0; r < 2; r++) { await keMasuk(j); if (r === 0) await pilihBahasa(j); }
  await masukEmail(j, D[kunci]); await lewatiTur(j);
}
async function keMasuk(j) {
  for (let i = 0; i < 5; i++) {
    if (new URL(j.page.url()).pathname.startsWith("/masuk") && await j.page.locator("#identitas").isVisible().catch(() => false)) return;
    await j.page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {});
    await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForTimeout(800);
  }
}

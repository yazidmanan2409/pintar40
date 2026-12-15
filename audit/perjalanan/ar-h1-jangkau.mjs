// AR-F/G/H · H1 REACHABILITY and «Keluar» (Sharon's FINAL on H1-r1): at 320, 390 and 1280, with the narrow menu OPENED by its own button («Buka menu» / «Open menu»), one page per shell variant (staff, teacher, learner, signed out):
// every visible chrome control is inside the viewport width, at least 24px, and reached by the Tab key (a roving menu's items, tabindex -1, are reached by the arrow keys and are listed apart); and the «Keluar» control's border
// contrast (L-41/L-53). Recorded in ar-h1-jangkau.jsonl; HIJAU when nothing is outside, too small, or unreachable.
//   AUDIT_BAHASA=en for EN.
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const VARIAN = [
  ["w14.admin", ["Saya mengelola", "I manage", "Saya mengajar", "I teach"], "/konfigurasi", "staff"],
  ["ds.a.guru", ["Saya mengajar", "I teach"], "/mengajar", "teacher"],
  ["ds.a.murid1", ["Saya belajar", "I learn"], "/belajar", "learner"],
  [null, null, "/masuk", "signed-out"],
  [null, null, "/pemeliharaan", "signed-out-2"],
];
let D;
let merahSemua = 0;
let dimuat = false;
for (const lebar of LEBAR) {
  if (!dimuat) { muat("dua-sekolah", "dua-sekolah-koreksi"); dimuat = true; }
  D = dunia();
  const j = await jalan({ perjalanan: "ar-h1-jangkau", lebar, zona: "WIB", nama: "AR-F/G/H H1 reachability", label: ["bukti SYNTHETIC (sintetis)"] });
  const P = pemeriksa(j);
  const tunggu = async () => { await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(900); };
  const tekan = async (kata) => {
    const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); const n = await b.count(); if (!n) return;
    const t = []; for (let i = 0; i < n; i++) t.push(RAPI(await b.nth(i).innerText()));
    let i = kata ? t.findIndex((x) => kata.some((k) => x.includes(k))) : 0; if (i < 0) i = 0;
    await b.nth(i).click(); await tunggu(); await j.page.waitForTimeout(1200);
  };
  for (const [persona, kata, jalur, varian] of VARIAN) {
    await keluar(j).catch(() => {});
    if (persona) { await j.page.goto(`${APP}/masuk`).catch(() => {}); await tunggu(); await pilihBahasa(j); await masukEmail(j, D[persona]); await lewatiTur(j); await j.page.goto(`${APP}/`).catch(() => {}); await tunggu(); await tekan(kata); }
    if (!persona) { await j.page.goto(`${APP}/masuk`).catch(() => {}); await tunggu(); await pilihBahasa(j); }   // signed out in EN: the language is chosen on the sign-in page first
    await j.langkah(`JK-${varian}`, `${varian}: ${jalur}`, async ({ foto, data }) => {
      await j.page.goto(`${APP}${jalur}`).catch(() => {}); await tunggu();
      // pass A: Tab from a FRESH load (menu closed): the skip link and the visible controls
      const dicapai = new Set(); const luar = [];
      const baca = () => j.page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const r = e.getBoundingClientRect(); return { teks: ((e.getAttribute("aria-label") || (e.innerText ?? "")).replace(/\s+/g, " ").trim()).slice(0, 36), header: !!e.closest("header, .pin-top") || e.getAttribute("href") === "#isi", dalam: r.left >= -1 && r.right <= window.innerWidth + 1 && r.bottom > 0 && r.top < window.innerHeight }; });
      const jejak = async (n) => { for (let i = 0; i < n; i++) { await j.page.keyboard.press("Tab"); let f = await baca(); if (f && f.header && !f.dalam) { await j.page.waitForTimeout(300); f = await baca(); } if (f && f.header) { dicapai.add(f.teks); if (!f.dalam) luar.push(f.teks); } } };
      await jejak(40);
      // open the narrow menu by ITS button, by name
      const tombol = j.page.getByRole("button", { name: /^(Buka menu|Open menu|Menu)$/i }).first();
      const adaTombol = (await tombol.count()) > 0 && (await tombol.isVisible().catch(() => false));
      if (adaTombol) { await tombol.click().catch(() => {}); await j.page.waitForTimeout(600); }
      await foto(`jk-${varian}`);
      const ukur = await j.page.evaluate(() => {
        const nampak = (e) => { const r = e.getBoundingClientRect(); const s = getComputedStyle(e); return r.width > 0 && r.height > 0 && s.visibility !== "hidden" && s.display !== "none"; };
        const sel = "header a, header button, .pin-top a, .pin-top button, a[href='#isi']";
        const ctl = [...new Set([...document.querySelectorAll(sel)])].filter(nampak).map((e, i) => { const r = e.getBoundingClientRect(); return { teks: ((e.getAttribute("aria-label") || (e.innerText ?? "")).replace(/\s+/g, " ").trim()).slice(0, 36), kiri: Math.round(r.left), kanan: Math.round(r.right), atas: Math.round(r.top), bawah: Math.round(r.bottom), w: Math.round(r.width), h: Math.round(r.height), dalam: r.left >= -1 && r.right <= window.innerWidth + 1, cukup: r.width >= 24 && r.height >= 24, roving: e.tabIndex < 0 && !!e.closest("[role=menu]"), tabindex: e.tabIndex }; });
        const k = [...document.querySelectorAll("header a, header button, .pin-sesi a, .pin-sesi button")].find((e) => /^(keluar|sign out|log out)$/i.test((e.innerText ?? "").replace(/\s+/g, " ").trim()) && nampak(e));
        let keluar = null;
        if (k) { const s = getComputedStyle(k); const rgba = (c) => (/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(c) ?? []).slice(1).map(Number); const lum = (r) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r[0]) + 0.7152 * f(r[1]) + 0.0722 * f(r[2]); };
          let bg = [255, 255, 255]; for (let e = k.parentElement; e; e = e.parentElement) { const m = rgba(getComputedStyle(e).backgroundColor); if (m.length && (m[3] === undefined || m[3] > 0.5)) { bg = m.slice(0, 3); break; } }
          const b = rgba(s.borderTopColor); const a = b[3] === undefined ? 1 : b[3]; const bl = [0, 1, 2].map((i) => Math.round(b[i] * a + bg[i] * (1 - a))); const la = lum(bl), lb = lum(bg);
          keluar = { border_px: s.borderTopWidth, border_warna: s.borderTopColor, nisbah_batas_terhadap_halaman: Math.round(((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)) * 100) / 100, ukuran: [Math.round(k.getBoundingClientRect().width), Math.round(k.getBoundingClientRect().height)], dalam: k.getBoundingClientRect().right <= window.innerWidth + 1 }; }
        return { kontrol: ctl, keluar, lebar: window.innerWidth, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
      });
      // pass B: with the menu open, Tab from the first header control (focus it, then Tab through the rest)
      await j.page.evaluate(() => { const h = document.querySelector("header a, header button, .pin-top a, .pin-top button"); h?.focus(); });
      await jejak(150);
      const tak = ukur.kontrol.filter((c) => !c.roving && !dicapai.has(c.teks)).map((c) => c.teks);
      // the account menu (roving items): opened by its trigger (the signed-in person's name), then the arrow keys: which entries are reached, and is each in view?
      let menuAkun = null;
      if (varian !== "signed-out" && varian !== "signed-out-2") {
        const pemicu = j.page.locator(".pin-sesi button").filter({ hasText: /\S/ }).first();
        if (await pemicu.count()) {
          await pemicu.click().catch(() => {}); await j.page.waitForTimeout(500);
          const dicapaiPanah = new Set(); const luarPanah = [];
          for (let i = 0; i < 9; i++) {
            await j.page.keyboard.press("ArrowDown"); await j.page.waitForTimeout(120);
            const f = await j.page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const r = e.getBoundingClientRect(); return { teks: ((e.getAttribute("aria-label") || (e.innerText ?? "")).replace(/\s+/g, " ").trim()).slice(0, 40), menu: !!e.closest("[role=menu]"), dalam: r.left >= -1 && r.right <= window.innerWidth + 1 && r.top >= -1 && r.bottom <= window.innerHeight + 1 }; });
            if (f && f.menu) { dicapaiPanah.add(f.teks); if (!f.dalam) luarPanah.push(f.teks); }
          }
          menuAkun = { dicapai_panah: [...dicapaiPanah], di_luar: luarPanah, keluar_semua: [...dicapaiPanah].some((x) => /semua perangkat|every device/i.test(x)), akun_saya: [...dicapaiPanah].some((x) => /akun saya|my account/i.test(x)) };
          await j.page.keyboard.press("Escape").catch(() => {});
        }
      }
      data("menu_akun", menuAkun); const judul = await j.page.title(); const bahasaHtml = await j.page.evaluate(() => document.documentElement.lang); data("judul", { judul, bahasa_html: bahasaHtml });
      data("ukuran", { varian, jalur, menu_dibuka: adaTombol, ...ukur, dicapai_tab: [...dicapai].slice(0, 20), tak_dicapai_tab: tak, fokus_di_luar: luar });
      const ok = ukur.kontrol.length > 0 && ukur.kontrol.every((c) => c.dalam && c.cukup) && tak.length === 0 && luar.length === 0 && !ukur.gulir_datar && (menuAkun === null ? true : (menuAkun.keluar_semua && menuAkun.akun_saya && menuAkun.di_luar.length === 0));
      P.nyatakan(`JK-${varian}`, `${varian} · ${jalur}`, ok, { varian, jalur, menu_dibuka: adaTombol, kontrol: ukur.kontrol.length, di_luar: ukur.kontrol.filter((c) => !c.dalam).map((c) => c.teks), terlalu_kecil: ukur.kontrol.filter((c) => !c.cukup).map((c) => c.teks), roving: ukur.kontrol.filter((c) => c.roving).map((c) => c.teks), tak_dicapai_tab: tak, fokus_di_luar: luar, keluar: ukur.keluar, gulir_datar: ukur.gulir_datar, menu_akun: menuAkun, judul, bahasa_html: bahasaHtml });
    });
  }
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-h1-jangkau: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-F/G/H H1 reachability", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-h1-jangkau.jsonl", batas: "one page per shell variant; a roving menu's items (tabindex -1) are listed apart and reached by the arrow keys, which this walk does not press" });
console.log(`H1 reachability: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-h1-jangkau.jsonl");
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

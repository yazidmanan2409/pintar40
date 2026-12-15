// AR-F/G/H · H1-MEASURE on main (Second Eye's map 5fc9f5b0, measure-first rule): ONE capture and ONE verdict per finding, «reproduces / not reproduced at <sha>, <capture>». Read only (one write: a refused
// workbook, which stores nothing). 1280/390/320, ID and EN. The capture of finding L-xx is h1-<finding>-<width>-<lang>.png; the verdict is a row {id: "H1-L-xx", reproduce: true|false, ...the measures} in ar-h1.jsonl.
// Findings measured here: L-01 L-02 L-03 L-04 L-05 L-06 L-07 L-39 L-40 L-41 L-42 L-110 L-111 L-153 L-159. Measured from j2's accessibility trees and screens instead (run AUDIT_LALUAN=pembaca-layar): L-50 L-51 L-52 L-87; and
// from this walk's saved trees (counts per page): L-139.
import { appendFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const MULAI_RUN = new Date().toISOString();
const SOLO = (process.env.AUDIT_H1_SOLO ?? "").split(",").filter(Boolean);   // AUDIT_H1_SOLO=L-07,L-06: only these measures (a targeted re-measure)
const PILIH = (f) => SOLO.length === 0 || SOLO.some((s) => f === s || f.startsWith(s + "-"));
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
let D;
let merahSemua = 0;
let dimuat = false;
for (const lebar of LEBAR) {
  if (!dimuat) { muat("dua-sekolah", "dua-sekolah-koreksi", "dep-kedua"); dimuat = true; }
  D = dunia();
  const id = (k) => String(D[k]).replace(/"/g, "");
  const j = await jalan({ perjalanan: "ar-h1-ukur", lebar, zona: "WIB", nama: "AR-F/G/H H1-MEASURE on main", label: ["UKUR sebelum H1, bukti SYNTHETIC (sintetis)"] });
  const P = pemeriksa(j);
  const tunggu = async () => { await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(900); };
  const keChooser = async () => { await j.page.goto(`${APP}/`).catch(() => {}); await tunggu(); };
  const tekan = async (kata) => {
    const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); const n = await b.count(); if (!n) return;
    const t = []; for (let i = 0; i < n; i++) t.push(RAPI(await b.nth(i).innerText()));
    let i = kata ? t.findIndex((x) => kata.some((k) => x.includes(k))) : 0; if (i < 0) i = 0;
    await b.nth(i).click(); await tunggu(); await j.page.waitForTimeout(1200);
  };
  const sebagai = async (kunci, kata) => { await keluar(j).catch(() => {}); if (!kunci) return; await masuk(j, kunci); await keChooser(); await tekan(kata); };
  const ke = async (jalur) => { await j.page.goto(`${APP}${jalur}`).catch(() => {}); await tunggu(); };
  const nama = (f) => `h1-${f}`;
  // one measure → one row and one capture
  const ukur = async (f, jalur, fn, ekstra = {}) => !PILIH(f) ? null : j.langkah(`H1-${f}`, `${f} on ${jalur}`, async ({ foto, data }) => {
    if (jalur) await ke(jalur);
    const hasil = await fn();
    await foto(nama(f).replace(/^h1-/, "h1-") + "-" + String(jalur ?? "").replace(/[^a-z0-9]+/gi, "_").slice(0, 24));
    data("ukuran", hasil);
    P.nyatakan(`H1-${f}`, jalur ?? "", true, { jalur, reproduksi: hasil.reproduksi, ...hasil, ...ekstra });
  });
  const J = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
  const bukaBar = async () => { const b = j.page.locator("header button[aria-expanded='false']"); const n = await b.count(); for (let i = 0; i < n; i++) await b.nth(i).click().catch(() => {}); if (n) await j.page.waitForTimeout(500); };
  const kata = (...a) => a;
  // ── signed out: L-02, L-03, L-07 (bar at 320)
  await sebagai(null);
  for (const hal of ["/masuk", "/masuk/buka-kembali", "/masuk/lupa", "/pemeliharaan", "/verifikasi/tidak-ada-token-ini"]) {
    await ukur(`L-02${hal.replace(/[^a-z]/gi, "")}`, hal, () => j.page.evaluate(() => {
      const h = document.querySelector("main h1, h1"); if (!h) return { reproduksi: false, alasan: "no h1" };
      const hs = parseFloat(getComputedStyle(h).fontSize), bs = parseFloat(getComputedStyle(document.body).fontSize);
      return { reproduksi: hs <= bs * 1.15, h1_px: hs, badan_px: bs, h1: (h.textContent ?? "").trim().slice(0, 60) };
    }));
    await ukur(`L-03${hal.replace(/[^a-z]/gi, "")}`, hal, () => j.page.evaluate(() => {
      const h = document.querySelector("main h1, h1"); if (!h) return { reproduksi: false, alasan: "no h1" };
      const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); const patah = [];
      for (let n = w.nextNode(); n; n = w.nextNode()) { const re = /\S+/g; let m; while ((m = re.exec(n.data))) { const r = document.createRange(); r.setStart(n, m.index); r.setEnd(n, m.index + m[0].length); if (r.getClientRects().length > 1) patah.push(m[0]); } }
      return { reproduksi: patah.length > 0, kata_patah: patah.slice(0, 5), lebar_h1: Math.round(h.getBoundingClientRect().width) };
    }));
  }
  // ── staff: the bar (L-07, L-40, L-41, L-42), links in running text (L-01), role card (L-153), popover (L-110)
  await sebagai("w14.admin", ["Saya mengelola", "I manage", "Saya mengajar", "I teach"]);
  await ukur("L-07", "/konfigurasi", async () => { await bukaBar(); return j.page.evaluate(() => {
    const as = [...document.querySelectorAll("a[data-lapor]")].filter((e) => e.getBoundingClientRect().width > 0); if (!as.length) return { reproduksi: false, alasan: "no visible link" };
    const a = as[0]; const garis = new Set(); const w = document.createTreeWalker(a, NodeFilter.SHOW_TEXT);
    for (let n = w.nextNode(); n; n = w.nextNode()) { const re = /\S+/g; let m; while ((m = re.exec(n.data))) { const q = document.createRange(); q.setStart(n, m.index); q.setEnd(n, m.index + m[0].length); const rq = q.getBoundingClientRect(); if (rq.width > 0 && rq.height > 0) garis.add(Math.round(rq.top)); } }
    return { reproduksi: garis.size > 1, baris: garis.size, tautan_terlihat: as.length, teks: (a.textContent ?? "").trim(), lebar: Math.round(a.getBoundingClientRect().width) };
  }); });
  await ukur("L-40", "/konfigurasi", async () => { await bukaBar(); return j.page.evaluate(() => {
    const s = [...document.querySelectorAll(".pin-sesi, [class*=sesi]")].find((e) => e.getBoundingClientRect().width > 0); if (!s) return { reproduksi: null, alasan: "session row not visible" };
    const label = [...s.querySelectorAll("*")].find((e) => /Masuk sebagai|Signed in as/.test(e.textContent ?? "") && e.children.length === 0); const nm = s.querySelector("strong");
    if (!label || !nm) return { reproduksi: null, alasan: "label or name not found" };
    const rl = label.getBoundingClientRect(), rn = nm.getBoundingClientRect();
    const sama = Math.abs(rl.top - rn.top) < 6 && rl.width > 0; const jarak = Math.round(rn.left - rl.right);
    return { reproduksi: sama && jarak < 4, label: [Math.round(rl.left), Math.round(rl.right), Math.round(rl.top)], nama: [Math.round(rn.left), Math.round(rn.right), Math.round(rn.top)], jarak_px: jarak, satu_baris: sama };
  }); });
  await ukur("L-41", "/konfigurasi", async () => { await bukaBar(); return j.page.evaluate(() => {
    const k = [...document.querySelectorAll("header a, header button, .pin-sesi a, .pin-sesi button")].find((e) => /keluar|sign out|log out/i.test((e.textContent ?? "").trim()) && e.getBoundingClientRect().width > 0); if (!k) return { reproduksi: null, alasan: "no visible Keluar" };
    const s = getComputedStyle(k); const rgb = (c) => (/rgba?\((\d+),\s*(\d+),\s*(\d+)/.exec(c) ?? []).slice(1, 4).map(Number);
    const lum = (r) => { const f = (v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; return 0.2126 * f(r[0]) + 0.7152 * f(r[1]) + 0.0722 * f(r[2]); };
    let bg = [255, 255, 255]; for (let e = k.parentElement; e; e = e.parentElement) { const m = /rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/.exec(getComputedStyle(e).backgroundColor); if (m && (m[4] === undefined || +m[4] > 0.5)) { bg = [+m[1], +m[2], +m[3]]; break; } }
    const bd = rgb(s.borderTopColor); const la = lum(bd), lb = lum(bg); const nisbah = Math.round(((Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)) * 100) / 100;
    return { reproduksi: parseFloat(s.borderTopWidth) === 0 || nisbah < 3, border_px: s.borderTopWidth, border_warna: s.borderTopColor, nisbah_batas: nisbah, ukuran: [Math.round(k.getBoundingClientRect().width), Math.round(k.getBoundingClientRect().height)] };
  }); });
  await ukur("L-41b", "/konfigurasi", async () => { await bukaBar(); return j.page.evaluate(() => {
    const c = [...document.querySelectorAll("a, button")].filter((e) => /keluar|sign out|log out/i.test((e.textContent ?? "").trim()) && e.getBoundingClientRect().width > 0).map((e) => { const r = e.getBoundingClientRect(), s = getComputedStyle(e); const anc = []; for (let p = e.parentElement; p && anc.length < 4; p = p.parentElement) anc.push((p.tagName.toLowerCase() + "." + [...p.classList].slice(0, 2).join(".")).slice(0, 40)); return { tag: e.tagName.toLowerCase(), kelas: [...e.classList].join(" ").slice(0, 60), id: e.id, teks: (e.textContent ?? "").trim().slice(0, 50), kotak: [Math.round(r.left), Math.round(r.top), Math.round(r.width), Math.round(r.height)], border: s.borderTopWidth + " " + s.borderTopColor, induk: anc, di_header: !!e.closest("header"), di_main: !!e.closest("main") }; });
    return { reproduksi: null, calon: c };
  }); });
  await ukur("L-42", "/konfigurasi", async () => { await bukaBar(); return j.page.evaluate(() => {
    const g = [...document.querySelectorAll(".pin-lang button, [class*=lang] button, [class*=bahasa] button")].filter((b) => b.getBoundingClientRect().width > 0); if (!g.length) return { reproduksi: null, alasan: "language buttons not visible" };
    const uk = g.map((b) => ({ teks: (b.textContent ?? "").trim(), w: Math.round(b.getBoundingClientRect().width), h: Math.round(b.getBoundingClientRect().height), tekan: b.getAttribute("aria-pressed") }));
    return { reproduksi: uk.some((u) => u.w < 24 || u.h < 24), tombol: uk };
  }); });
  await ukur("L-01", "/konfigurasi", () => j.page.evaluate(() => {
    const a = [...document.querySelectorAll("main p a, main li a, main .pin-hasil a, main [role=status] a, main .pin-hint a, main .pin-sub a")].filter((e) => !e.classList.contains("pin-btn") && (e.getAttribute("class") ?? "").indexOf("btn") < 0);
    const m = a.slice(0, 12).map((e) => ({ teks: (e.textContent ?? "").trim().slice(0, 40), garis: getComputedStyle(e).textDecorationLine }));
    return { reproduksi: m.length > 0 && m.some((x) => x.garis === "none"), tautan: m.length, tanpa_garis: m.filter((x) => x.garis === "none").length, contoh: m.slice(0, 4) };
  }));
  await ukur("L-153b", "/konfigurasi/staf", () => j.page.evaluate(() => { const kartu = [...document.querySelectorAll("main section, main [class*=kartu], main [class*=peran]")]; const tumpang = []; for (const k of kartu.slice(0, 30)) { const anak = [...k.children].filter((c) => c.getBoundingClientRect().height > 0); for (let i = 0; i < anak.length; i++) for (let q = i + 1; q < anak.length; q++) { const a = anak[i].getBoundingClientRect(), b = anak[q].getBoundingClientRect(); if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 4 && b.top < a.bottom - 4) tumpang.push([anak[i].className.toString().slice(0, 30), anak[q].className.toString().slice(0, 30)]); } } return { reproduksi: tumpang.length > 0, tumpang: tumpang.slice(0, 5), kartu: kartu.length }; }));
  await ukur("L-153", "/akun", () => j.page.evaluate(() => {
    const kartu = [...document.querySelectorAll("main section, main [class*=kartu], main [class*=peran]")]; const tumpang = [];
    for (const k of kartu.slice(0, 20)) { const anak = [...k.children].filter((c) => c.getBoundingClientRect().height > 0); for (let i = 0; i < anak.length; i++) for (let q = i + 1; q < anak.length; q++) { const a = anak[i].getBoundingClientRect(), b = anak[q].getBoundingClientRect(); if (a.left < b.right - 1 && b.left < a.right - 1 && a.top < b.bottom - 4 && b.top < a.bottom - 4) tumpang.push([anak[i].className.toString().slice(0, 30), anak[q].className.toString().slice(0, 30)]); } }
    return { reproduksi: tumpang.length > 0, tumpang: tumpang.slice(0, 5), kartu: kartu.length };
  }));
  await ukur("L-110", "/konfigurasi", async () => {
    await bukaBar();
    const tombol = j.page.locator(".pin-sesi button, [class*=sesi] button").filter({ hasText: /\S/ }).first(); const n = await j.page.locator(".pin-sesi button, [class*=sesi] button").count();
    if (n === 0) return { reproduksi: null, alasan: "no account-menu trigger visible" };
    await tombol.click().catch(() => {}); await j.page.waitForTimeout(600);
    return j.page.evaluate(() => { const p = [...document.querySelectorAll("[role=menu], [role=dialog], [popover], [class*=popover], [class*=pin-menu]")].filter((e) => { const r = e.getBoundingClientRect(); return r.width > 0 && r.height > 0; }); const luar = p.filter((e) => { const r = e.getBoundingClientRect(); return r.left < -1 || r.top < -1 || r.right > window.innerWidth + 1 || r.bottom > window.innerHeight + 1; }).map((e) => ({ kelas: e.className.toString().slice(0, 40), kotak: [Math.round(e.getBoundingClientRect().left), Math.round(e.getBoundingClientRect().top), Math.round(e.getBoundingClientRect().right), Math.round(e.getBoundingClientRect().bottom)] })); return { reproduksi: p.length ? luar.length > 0 : null, terbuka: p.length, di_luar: luar.slice(0, 4), jendela: [window.innerWidth, window.innerHeight] }; });
  });
  // ── teacher: L-111 (class report), L-05 (breadcrumb), L-04 («Minta membaca lagi»), L-39 chevron lists
  await sebagai("ds.a.guru", ["Saya mengajar", "I teach"]);
  await ukur("L-111", `/edukator/ringkasan?kelas=${id("ds.a.kelas")}&dari=kelas`, () => j.page.evaluate(() => {
    const h = [...document.querySelectorAll("main h2, main h3")].map((e) => ({ teks: (e.textContent ?? "").trim().slice(0, 50), teks_visivel: (e.innerText ?? "").replace(/\n/g, " ⏎ ").trim().slice(0, 50), rapat_di_pembaca: /^Bagian [A-Z][^\s]/.test((e.textContent ?? "").trim()), atas: Math.round(e.getBoundingClientRect().top + scrollY) }));
    const rapat = h.filter((x, i) => i > 0 && x.atas - h[i - 1].atas < 28);
    const f = document.querySelector("footer"); const rf = f?.getBoundingClientRect();
    return { reproduksi: rapat.length > 0, judul_tanpa_spasi_untuk_pembaca: h.filter((x) => x.rapat_di_pembaca).length, judul: h.slice(0, 8), rapat: rapat.slice(0, 3), footer: rf && { kiri: Math.round(rf.left), kanan: Math.round(rf.right), lebar_jendela: innerWidth } };
  }));
  const ULANG = `/mengajar/${id("ds.a.kelas")}/ulang?penugasan=${J("ds.a.tugas8a").post_assignment}&murid=${J("ds.a.murid1").person}`;
  await ukur("L-05", ULANG, () => j.page.evaluate(() => {
    const sep = [...document.querySelectorAll("main *, header *")].filter((e) => e.children.length === 0 && (e.textContent ?? "").trim() === "/" && e.getBoundingClientRect().width > 0); if (!sep.length) return { reproduksi: null, alasan: "no «/» separator element on this page", teks_atas: (document.querySelector("main")?.innerText ?? "").slice(0, 100) };
    const awal = sep.filter((s) => { const p = s.parentElement; const rp = p.getBoundingClientRect(), r = s.getBoundingClientRect(); return Math.abs(r.left - rp.left) < 8 && r.top > rp.top + 6; });
    return { reproduksi: awal.length > 0, pemisah: sep.length, di_awal_baris: awal.length };
  }));
  for (const p of ["/mengajar/" + id("ds.a.kelas"), "/konfigurasi"]) await ukur("L-39" + p.replace(/[^a-z]/gi, "").slice(0, 12), p, () => j.page.evaluate(() => {
    const cv = [...document.querySelectorAll(".pin-chevron")].filter((e) => e.getBoundingClientRect().width > 0);
    const jauh = cv.filter((c) => { const b = c.closest("summary, a, li, [role=row]"); return b && b.getBoundingClientRect().right - c.getBoundingClientRect().right > 24; });
    return { reproduksi: cv.length ? jauh.length > 0 : null, chevron: cv.length, tidak_di_tepi_kanan: jauh.length };
  }));
  if (PILIH("L-04")) await j.langkah("H1-L-04", "«Minta membaca lagi»: the lone «target» line", async ({ foto, data }) => {
    await ke(`/mengajar/${id("ds.a.kelas")}/ulang?penugasan=${J("ds.a.tugas8a").post_assignment}&murid=${J("ds.a.murid1").person}`);
    const u = await j.page.evaluate(() => { const t = [...document.querySelectorAll("main *")].filter((e) => e.children.length === 0 && /^\s*target\s+\d+\s*%/i.test(e.textContent ?? "")); return { ada: t.length, teks: t.map((e) => (e.textContent ?? "").trim()), huruf_kecil: t.some((e) => /^target/.test((e.textContent ?? "").trim())) }; });
    await foto("h1-L-04-ulang"); data("ukuran", u);
    P.nyatakan("H1-L-04", "ulang", true, { reproduksi: u.ada > 0 && u.huruf_kecil, ...u });
  });
  // ── L-159: the tour card at 320, as a first sign-in sees it (no «skip the tour»)
  await keluar(j).catch(() => {});
  if (PILIH("L-159")) await j.langkah("H1-L-159", "the tour card at first sign-in", async ({ foto, data }) => {
    await keMasuk(j); await pilihBahasa(j); await masukEmail(j, D["ds.a.murid2"] ?? D["ds.a.guru"]); await tunggu();
    const u = await j.page.evaluate(() => { const k = document.querySelector(".pin-tur-kartu"); if (!k) return { ada: false }; const r = k.getBoundingClientRect(); const potong = [...k.querySelectorAll("*")].filter((e) => { const q = e.getBoundingClientRect(); return q.width > 0 && (q.right > r.right + 1 || q.left < r.left - 1 || q.bottom > r.bottom + 1); }).length + ([k, ...k.querySelectorAll("*")].filter((e) => getComputedStyle(e).overflowX !== "visible" && e.scrollWidth > e.clientWidth + 1 || getComputedStyle(e).overflowY !== "visible" && e.scrollHeight > e.clientHeight + 1).length); return { ada: true, kotak: [Math.round(r.left), Math.round(r.top), Math.round(r.right), Math.round(r.bottom)], jendela: [innerWidth, innerHeight], keluar_jendela: r.left < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1, anak_terpotong: potong, teks: (k.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120) }; });
    await foto("h1-L-159-tur"); data("ukuran", u);
    P.nyatakan("H1-L-159", "tour", true, { reproduksi: u.ada ? (u.keluar_jendela || u.anak_terpotong > 0) : null, ...u });
  });
  // ── L-06b: forms refused empty, in the staff pages that draw a result line AND another live region: do any two live nodes say the same sentence?
  await sebagai("w14.admin", ["Saya mengelola", "I manage", "Saya mengajar", "I teach"]);
  for (const hal of ["/aktivasi", "/konfigurasi/staf", "/konfigurasi/sertifikat", "/konfigurasi", "/pendataan"]) await ukur("L-06b-" + hal.replace(/[^a-z]/gi, ""), hal, async () => {
    const n = await j.page.locator("main form").count(); const laporan = [];
    for (let i = 0; i < Math.min(n, 8); i++) {
      await ke(hal);
      const f = j.page.locator("main form").nth(i); const tb = f.locator("button[type=submit], button:not([type=button])").first();
      if (await tb.count() === 0 || !(await tb.isVisible().catch(() => false))) { laporan.push({ form: i, dilewati: "no visible submit" }); continue; }
      await f.evaluate((e) => { e.noValidate = true; }); await tb.click().catch(() => {}); await tunggu(); await j.page.waitForTimeout(1200);
      const u = await j.page.evaluate(() => { const l = [...document.querySelectorAll("[role=alert], [role=status], [aria-live=polite], [aria-live=assertive]")].map((e) => ({ peran: e.getAttribute("role") ?? e.getAttribute("aria-live"), teks: (e.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 100) })).filter((x) => x.teks); const h = {}; for (const x of l) h[x.teks] = (h[x.teks] ?? 0) + 1; return { regio: l.length, ganda: Object.entries(h).filter(([, c]) => c > 1).map(([k, c]) => ({ kalimat: k, kali: c })) }; });
      laporan.push({ form: i, url: new URL(j.page.url()).pathname, ...u });
    }
    return { reproduksi: laporan.some((x) => x.ganda && x.ganda.length > 0), formulir: n, laporan };
  });
  // ── L-06c: PanelStruktur on /konfigurasi: add a node under an existing name, rename a node to an existing name; do two live nodes say the same sentence?
  await sebagai("w14.admin", ["Saya mengelola", "I manage", "Saya mengajar", "I teach"]);
  await ukur("L-06c-struktur", "/konfigurasi", async () => {
    const laporan = [];
    const hitung = () => j.page.evaluate(() => { const l = [...document.querySelectorAll("[role=alert], [role=status], [aria-live=polite], [aria-live=assertive]")].map((e) => ({ peran: e.getAttribute("role") ?? e.getAttribute("aria-live"), teks: (e.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 100) })).filter((x) => x.teks); const h = {}; for (const x of l) h[x.teks] = (h[x.teks] ?? 0) + 1; return { regio: l, ganda: Object.entries(h).filter(([, c]) => c > 1).map(([k, c]) => ({ kalimat: k, kali: c })) }; });
    for (const [kunci, sel] of [["tambah", "form.pin-str-tambah-form"], ["ubah", "form.pin-str-ubah"]]) {
      await ke("/konfigurasi");
      const f = j.page.locator(sel).first();
      if (await f.count() === 0) { laporan.push({ kunci, dilewati: "form not on the page", url: new URL(j.page.url()).pathname }); continue; }
      await f.evaluate((e) => { for (let p = e.parentElement; p; p = p.parentElement) if (p.tagName === "DETAILS") p.open = true; });
      const n = f.locator("input[name=nama]").first(); await n.scrollIntoViewIfNeeded().catch(() => {});
      const nama = await j.page.evaluate(() => [...document.querySelectorAll("main li, main td, main span, main strong")].map((e) => (e.textContent ?? "").trim()).find((t) => /^\d[A-Z]$/.test(t)) ?? "9A");
      await n.fill(nama).catch(() => {});
      const tb = f.locator("button[type=submit], button:not([type=button])").first();
      await tb.click({ timeout: 4000 }).catch(() => {}); await tunggu(); await j.page.waitForTimeout(1500);
      const u = await hitung(); laporan.push({ kunci, nama_dipakai: nama, url: new URL(j.page.url()).pathname, ...u });
    }
    return { reproduksi: laporan.some((x) => x.ganda && x.ganda.length > 0), laporan };
  });
  // ── L-01c (Second Eye's definition): CLASSLESS links inside p, li, small, .pin-meta, .pin-hint, .pin-msg, outside nav/header/footer/tablists/.pin-auth/.pin-masuk: is each underlined?
  for (const [pk, kt, hals] of [["w14.admin", ["Saya mengelola", "I manage", "Saya mengajar", "I teach"], ["/konfigurasi", "/konfigurasi/sertifikat", "/konfigurasi/staf", "/pendataan", "/aktivasi"]], ["ds.a.guru", ["Saya mengajar", "I teach"], ["/mengajar", "@kelas", "@edukator", "/lapor", "/lapor/saya"]], ["ds.a.murid1", ["Saya belajar", "I learn"], ["/belajar", "/belajar/hasil", "/akun"]]]) {
    if (!PILIH("L-01c")) break;
    await sebagai(pk, kt);
    for (const h of hals) {
      const jalur = h === "@kelas" ? `/mengajar/${id("ds.a.kelas")}` : h === "@edukator" ? `/edukator/ringkasan?kelas=${id("ds.a.kelas")}&dari=kelas` : h;
      await ukur(`L-01c-${jalur.replace(/[^a-z0-9]+/gi, "_").slice(0, 24)}`, jalur, () => j.page.evaluate(() => {
        const a = [...document.querySelectorAll("main a")].filter((e) => !e.getAttribute("class") && e.closest("p, li, small, .pin-meta, .pin-hint, .pin-msg") && !e.closest("nav, header, footer, [role=tablist], .pin-auth, .pin-masuk") && e.getBoundingClientRect().width > 0);
        const m = a.slice(0, 15).map((e) => ({ teks: (e.textContent ?? "").trim().slice(0, 40), garis: getComputedStyle(e).textDecorationLine }));
        return { reproduksi: m.length ? m.some((x) => x.garis === "none") : null, tautan: a.length, tanpa_garis: m.filter((x) => x.garis === "none").length, contoh: m.slice(0, 5) };
      }));
    }
  }
  // ── L-04b: where «Target bab ini: …» sits: inside the «Murid» group under its heading? (Daisy's ruling 03:40Z)
  await sebagai("ds.a.guru", ["Saya mengajar", "I teach"]);
  await ukur("L-04b", `/mengajar/${id("ds.a.kelas")}/ulang?penugasan=${J("ds.a.tugas8a").post_assignment}&murid=${J("ds.a.murid1").person}`, () => j.page.evaluate(() => {
    const s = [...document.querySelectorAll("main *")].filter((e) => e.children.length === 0 && /^(Target bab ini|This chapter's target):/.test((e.textContent ?? "").trim()))[0];
    if (!s) return { reproduksi: null, alasan: "no target sentence" };
    const g = s.closest("fieldset, [role=group]"); const h = [...document.querySelectorAll("main h2, main h3, main legend, main [class*=judul]")].find((e) => /^(Murid|Students|Learners)$/.test((e.textContent ?? "").trim()));
    const rs = s.getBoundingClientRect(), rh = h?.getBoundingClientRect();
    const desc = g ? (g.getAttribute("aria-describedby") ?? "") : "";
    return { reproduksi: null, kalimat: (s.textContent ?? "").trim(), x_kalimat: Math.round(rs.left), x_judul_grup: rh ? Math.round(rh.left) : null, di_atas_judul: rh ? rs.top < rh.top : null, di_dalam_grup: !!g, grup: g ? g.tagName.toLowerCase() : null, fieldset_dijelaskan_kalimat: !!g && !!s.id && desc.split(/\s+/).includes(s.id), gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, lebar_dokumen: document.documentElement.scrollWidth };
  }));
  // ── L-06d: PanelStruktur at /konfigurasi/struktur (Second Eye's pointer): a refusal inside a polite region AND an alert? Refuse (a) a name already used under the same parent, (b) an empty name.
  await sebagai("w14.admin", ["Saya mengelola", "I manage", "Saya mengajar", "I teach"]);
  await ukur("L-06d-struktur", "/konfigurasi/struktur", async () => {
    const hitung = () => j.page.evaluate(() => { const l = [...document.querySelectorAll("[role=alert], [role=status], [aria-live=polite], [aria-live=assertive]")].map((e) => ({ peran: e.getAttribute("role") ?? ("live:" + e.getAttribute("aria-live")), teks: (e.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 110) })).filter((x) => x.teks); const h = {}; for (const x of l) h[x.teks] = (h[x.teks] ?? 0) + 1; return { simpul_live: l, kalimat_ganda: Object.entries(h).filter(([, c]) => c > 1).map(([k, c]) => ({ kalimat: k, kali: c })) }; });
    const laporan = [];
    await ke("/konfigurasi/struktur");
    const nama = await j.page.evaluate(() => [...document.querySelectorAll("form.pin-str-ubah input[name=nama]")].map((i) => i.value).filter(Boolean));
    const formUbah = await j.page.locator("form.pin-str-ubah").count(); const formTambah = await j.page.locator("form.pin-str-tambah-form").count();
    laporan.push({ langkah: "halaman", url: new URL(j.page.url()).pathname, form_ubah: formUbah, form_tambah: formTambah, nama_simpul: nama.slice(0, 6) });
    const coba = async (kode, sel, isi) => {
      await ke("/konfigurasi/struktur");
      const f = j.page.locator(sel).first(); if (await f.count() === 0) { laporan.push({ kode, dilewati: "form not on the page" }); return; }
      await f.evaluate((e) => { for (let p = e.parentElement; p; p = p.parentElement) if (p.tagName === "DETAILS") p.open = true; e.noValidate = true; });
      const n = f.locator("input[name=nama]").first(); await n.fill(isi).catch(() => {});
      await f.locator("button[type=submit], button:not([type=button])").first().click({ timeout: 4000 }).catch(() => {}); await tunggu(); await j.page.waitForTimeout(1500);
      laporan.push({ kode, nama_dipakai: isi, ...(await hitung()) });
    };
    const bekas = nama[1] ?? nama[0] ?? "Umum";
    await coba("a-ubah-nama-sudah-dipakai", "form.pin-str-ubah", bekas);
    await coba("b-ubah-kosong", "form.pin-str-ubah", "");
    await coba("a-tambah-nama-sudah-dipakai", "form.pin-str-tambah-form", bekas);
    await coba("b-tambah-kosong", "form.pin-str-tambah-form", "");
    return { reproduksi: laporan.some((x) => x.kalimat_ganda && x.kalimat_ganda.length > 0) ? true : (laporan.some((x) => x.simpul_live && x.simpul_live.length > 0) ? false : null), laporan };
  });
  // ── L-06: a refused workbook, the two live regions
  let punyaInput = false;
  for (const [pk, kt] of [["w14.kaprodi", ["Saya menyusun", "I author", "Studio", "Saya memimpin", "I lead"]], ["w14.admin", ["Studio", "Saya menyusun", "I author"]], ["kanon.penulis", ["Saya menyusun", "I author", "Studio"]]]) {
    if (!PILIH("L-06") || punyaInput) break;
    await sebagai(pk, kt); await ke("/studio/unggah"); punyaInput = (await j.page.locator("input[type=file]").count()) > 0;
  }
  if (PILIH("L-06")) await j.langkah("H1-L-06", "a refused workbook: the same sentence in two live regions?", async ({ foto, data }) => {
    await ke("/studio/unggah");
    const f = j.page.locator("input[type=file]").first();
    if (await f.count() === 0) { P.nyatakan("H1-L-06", "unggah", true, { reproduksi: null, alasan: "no file input", url: new URL(j.page.url()).pathname, teks: RAPI(await j.page.locator("main").first().innerText().catch(() => "")).slice(0, 300) }); return; }
    await f.setInputFiles({ name: "salah.xlsx", mimeType: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet", buffer: Buffer.from("bukan lembar kerja") });
    await j.page.waitForTimeout(500);
    const tb = j.page.locator("form button[type=submit], form button:not([type=button])").first(); if (await tb.count()) await tb.click().catch(() => {});
    await tunggu(); await j.page.waitForTimeout(1500);
    const u = await j.page.evaluate(() => { const l = [...document.querySelectorAll("[role=alert], [role=status], [aria-live=polite], [aria-live=assertive]")].map((e) => ({ peran: e.getAttribute("role") ?? e.getAttribute("aria-live"), teks: (e.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 100) })).filter((x) => x.teks); const hitung = {}; for (const x of l) hitung[x.teks] = (hitung[x.teks] ?? 0) + 1; return { regio: l, kalimat_ganda: Object.entries(hitung).filter(([, n]) => n > 1).map(([k, n]) => ({ kalimat: k, kali: n })) }; });
    await foto("h1-L-06-unggah"); data("ukuran", u);
    P.nyatakan("H1-L-06", "unggah", true, { reproduksi: u.kalimat_ganda.length > 0, ...u });
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-h1-ukur: ${merahSemua} step(s) not drawn`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-F/G/H H1-MEASURE on main", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-h1.jsonl", batas: "a MEASURE: every row carries reproduksi (true/false/null); L-50 L-51 L-52 L-87 are read from j2's screen-reader run; L-139 from the saved trees; the tour is judged on the persona's first sign-in" });
console.log(`H1 measure: ${SAH_RUN}`);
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

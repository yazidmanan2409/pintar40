#!/usr/bin/env node
/**
 * D1 · F1: THE BROWSER LAYER OF THE DESIGN GUARANTEES (blok.mjs).
 *
 * Measures, in the real Chromium of this package's Playwright, the layout guarantees every primitive must pass, on ONE static page that no product route serves:
 *   D1-B01  no horizontal overflow            at 320, 390, 768 and 1280 (the document is as wide as the window)
 *   D1-B02  every link and button is at least 44 x 44 px
 *   D1-B03  the focus ring is whole: for each interactive element, tabbed to, the ring box is not cut by any ancestor's overflow
 *   D1-B04  an in-page anchor lands the heading below the sticky header, and the heading holds focus
 *   D1-B05  forced colours and print: the chevron of each row stays drawn, and no row's text is clipped
 *   D1-B08  (D2) the administrator's decision card is drawn in print, as the block it replaced was
 *   D1-B07  the chevron sits at the row's right edge: its distance to the row's inner right edge is the same on every row (the ragged chevrons, R5)
 * Every failure names «primitive: guarantee, measured value» (for example «row-link: D1-B02, 32 px tall, needs 44»).
 *
 *   node audit/blok.mjs [--app=DIR] [--out=DIR] [--plants]
 *
 *   --app    the application checkout with a production build (default $APP_DIR, else the repository this file is in)
 *   --out    where the page and the rows are written (default $OUT_DIR/blok, else audit-out/blok)
 *   --plants runs the PLANTS MODE: the page is written five times with one deliberate defect each, and the named check must go red for the declared reason
 *
 * It needs no world, no database, no sign-in and no running application: the page is written by scripts/dev/galeri-statis.mjs (the real components, the built
 * stylesheet) and served on this script's OWN port ($BLOK_PORT, default 4399). Rows are written as blok.jsonl; the last line is «blok: N check(s), M red» (plants mode:
 * «blok: plants: N of N red as expected»); exit 0 only when every check passes (plants mode: every plant went red). Imported by audit/journey.mjs as its last step.
 */
import { spawnSync } from "node:child_process";
import { createReadStream, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const aqui = dirname(fileURLToPath(import.meta.url));
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=").slice(1).join("=");
const APP = resolve(arg("app") ?? process.env.APP_DIR ?? join(aqui, ".."));
const OUT = resolve(arg("out") ?? join(process.env.OUT_DIR ?? "audit-out", "blok"));
const PORT = Number(process.env.BLOK_PORT ?? 4399);
const LEBAR = [320, 390, 768, 1280];
const TANAM = { "B01-lebar": "D1-B01", "B02-tinggi": "D1-B02", "B03-cincin": "D1-B03", "B04-jangkar": "D1-B04", "B05-chevron": "D1-B05", "B07-tengah": "D1-B07", "B08-cetak": "D1-B08" };

const muat = (nama) => { for (const dari of [join(aqui, "package.json"), join(APP, "package.json")]) { try { return createRequire(dari)(nama); } catch { /* the next place */ } } throw new Error(`${nama} is not installed for audit/blok.mjs`); };

function tulisHalaman(keluar, tanam) {
  const r = spawnSync(process.execPath, ["--import", "tsx", "scripts/dev/galeri-statis.mjs", `--keluar=${keluar}`, ...(tanam ? [`--tanam=${tanam}`] : [])], { cwd: APP, encoding: "utf8" });
  if (r.status !== 0) throw new Error(`the static page could not be written: ${(r.stderr || r.stdout).split("\n").filter(Boolean).slice(-3).join(" ")}`);
}

function sajikan(akar) {
  const jenis = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".woff2": "font/woff2" };
  const s = createServer((req, res) => {
    const u = decodeURIComponent((req.url ?? "/").split("?")[0]);
    const berkas = u === "/" || u === "/galeri.html" ? join(akar, "galeri.html") : u === "/galeri.css" ? join(akar, "galeri.css") : u.startsWith("/fonts/") && !u.includes("..") ? join(APP, "public", u) : null;
    if (!berkas || !existsSync(berkas)) { res.writeHead(200, { "content-type": "text/html" }); res.end("<!doctype html><title>x</title>"); return; }
    res.writeHead(200, { "content-type": jenis[berkas.slice(berkas.lastIndexOf("."))] ?? "application/octet-stream" });
    createReadStream(berkas).pipe(res);
  });
  return new Promise((ok) => s.listen(PORT, "127.0.0.1", () => ok(s)));
}

/** the measuring functions run inside the page */
const UKUR = {
  lebar: () => ({ dokumen: document.documentElement.scrollWidth, jendela: window.innerWidth }),
  kotak: () => [...document.querySelectorAll("a[href], button")].map((e) => { const r = e.getBoundingClientRect(); return { nama: (e.getAttribute("data-baris") || e.getAttribute("href") || e.textContent || "").trim().slice(0, 30), l: Math.round(r.width * 10) / 10, t: Math.round(r.height * 10) / 10 }; }),
  cincin: (sel) => {
    const e = document.querySelector(sel); if (!e) return null;
    const cs = getComputedStyle(e); const r = e.getBoundingClientRect();
    const tebal = parseFloat(cs.outlineWidth) || 0, ofs = parseFloat(cs.outlineOffset) || 0;
    if (cs.outlineStyle === "none" || tebal === 0) return { tampil: false };
    const m = ofs + tebal; const cincin = { a: r.left - m, b: r.top - m, c: r.right + m, d: r.bottom + m };
    for (let p = e.parentElement; p; p = p.parentElement) {
      const ps = getComputedStyle(p);
      if ([ps.overflowX, ps.overflowY].every((o) => o === "visible")) continue;
      const q = p.getBoundingClientRect();
      if (cincin.a < q.left - 0.5 || cincin.b < q.top - 0.5 || cincin.c > q.right + 0.5 || cincin.d > q.bottom + 0.5) return { tampil: true, terpotong: true, oleh: p.className || p.tagName, offset: ofs, tebal };
    }
    return { tampil: true, terpotong: false, offset: ofs, tebal };
  },
  jangkar: (id) => { const h = document.getElementById(id); const k = document.querySelector(".galeri-kepala"); if (!h || !k) return null; return { atas: Math.round(h.getBoundingClientRect().top * 10) / 10, kepala: Math.round(k.getBoundingClientRect().bottom * 10) / 10, fokus: document.activeElement === h }; },
  chevron: () => [...document.querySelectorAll("a.pin-baris-tautan svg")].filter((s) => !(matchMedia("print").matches && s.closest(".pin-noprint") && getComputedStyle(s.closest(".pin-noprint")).display === "none")).map((s) => { const r = s.getBoundingClientRect(); const cs = getComputedStyle(s); return { l: r.width, t: r.height, tampil: cs.display !== "none" && cs.visibility !== "hidden", stroke: cs.stroke }; }),
  tepi: () => [...document.querySelectorAll("a.pin-baris-tautan")].map((a) => { const r = a.getBoundingClientRect(); const v = a.querySelector("svg")?.getBoundingClientRect(); const cs = getComputedStyle(a); return v ? { nama: a.getAttribute("data-baris") || a.textContent.trim().slice(0, 24), jarak: Math.round((r.right - parseFloat(cs.paddingRight) - v.right) * 10) / 10 } : null; }).filter(Boolean),
  terpotong: () => [...document.querySelectorAll(".pin-baris-tautan-isi")].filter((e) => e.scrollWidth > e.clientWidth + 1).length,
};

/** all five checks on the page at its address; the rows, each with `merah` when it is a failure */
async function ukurSemua(browser, alamat) {
  const baris = [];
  const catat = (id, lebar, merah, ukuran) => baris.push({ id, primitive: id === "D1-B04" ? "section" : "row-link", width: lebar, verdict: merah ? "FAIL" : "PASS", measured: ukuran, ...(merah ? { message: `${id === "D1-B04" ? "section" : "row-link"}: ${merah}` } : {}) });
  for (const w of LEBAR) {
    const ctx = await browser.newContext({ viewport: { width: w, height: w >= 768 ? 900 : 700 }, deviceScaleFactor: 1 });
    const page = await ctx.newPage();
    await page.goto(alamat, { waitUntil: "load" });
    await page.evaluate(() => document.fonts && document.fonts.ready);
    // B01
    const l = await page.evaluate(UKUR.lebar);
    catat("D1-B01", w, l.dokumen > l.jendela ? `D1-B01, the page is ${l.dokumen} px wide in a ${l.jendela} px window at ${w}, needs no horizontal scroll` : null, `${l.dokumen}/${l.jendela}`);
    // B02
    const kotak = await page.evaluate(UKUR.kotak);
    const kecil = kotak.filter((k) => k.t < 44 || k.l < 44);
    catat("D1-B02", w, kecil.length ? `D1-B02, ${kecil[0].t} px tall by ${kecil[0].l} wide («${kecil[0].nama}»), needs 44 by 44 (${kecil.length} of ${kotak.length} below)` : null, `${kotak.length} boxes, smallest ${Math.min(...kotak.map((k) => k.t))} px tall`);
    // B03: tab through every interactive element and measure its ring
    let potong = null, tanpaCincin = null, jumlah = 0;
    await page.evaluate(() => { if (document.activeElement) document.activeElement.blur(); window.scrollTo(0, 0); });
    for (let i = 0; i < kotak.length + 2; i++) {
      await page.keyboard.press("Tab");
      const kena = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; e.setAttribute("data-kena", "1"); return e.matches(":focus-visible"); });
      if (kena === null) continue;
      jumlah++;
      const c = await page.evaluate(UKUR.cincin, "[data-kena='1']");
      await page.evaluate(() => document.querySelector("[data-kena='1']")?.removeAttribute("data-kena"));
      if (c && c.tampil === false && !tanpaCincin) tanpaCincin = "an element tabbed to draws no focus ring";
      if (c && c.terpotong && !potong) potong = `D1-B03, the focus ring is cut by «${c.oleh}» (offset ${c.offset} px, ${c.tebal} px thick)`;
    }
    catat("D1-B03", w, potong ?? tanpaCincin, `${jumlah} elements tabbed`);
    // B04
    let sal = null; let ukuranJ = "";
    for (const id of ["a", "b", "b1", "c"]) {
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.click(`a.galeri-jangkar[href="#${id}"]`);
      await page.waitForTimeout(80);
      const j = await page.evaluate(UKUR.jangkar, id);
      ukuranJ = `${id}: ${j?.atas}/${j?.kepala}`;
      if (!j) { sal = sal ?? `D1-B04, the heading of «${id}» was not found`; continue; }
      if (j.atas < j.kepala - 0.5) sal = sal ?? `D1-B04, the heading of «${id}» lands at ${j.atas} px, under the sticky header that ends at ${j.kepala} px at ${w}`;
      if (!j.fokus) sal = sal ?? `D1-B04, the heading of «${id}» does not hold focus after the anchor`;
    }
    catat("D1-B04", w, sal, ukuranJ);
    // B07: the chevron at the row's inner right edge, the same on every row
    const tepi = await page.evaluate(UKUR.tepi);
    const jauh = tepi.filter((x) => Math.abs(x.jarak) > 1);
    catat("D1-B07", w, jauh.length ? `D1-B07, the chevron of «${jauh[0].nama}» is ${jauh[0].jarak} px from the row's inner right edge at ${w}, needs it at the edge (${jauh.length} of ${tepi.length} rows off; distances ${[...new Set(tepi.map((x) => x.jarak))].slice(0, 5).join(", ")})` : null, `${tepi.length} rows, distances ${[...new Set(tepi.map((x) => x.jarak))].join(", ")}`);
    await ctx.close();
    // B05: forced colours, then print
    for (const [nama, em] of [["forced colours", { forcedColors: "active" }], ["print", { media: "print" }]]) {
      const c2 = await browser.newContext({ viewport: { width: w, height: 700 } });
      const p2 = await c2.newPage();
      await p2.emulateMedia(em);
      await p2.goto(alamat, { waitUntil: "load" });
      const ch = await p2.evaluate(UKUR.chevron);
      const tidak = ch.filter((x) => !x.tampil || x.l < 8 || x.t < 8 || x.stroke === "none");
      const pot = await p2.evaluate(UKUR.terpotong);
      catat("D1-B05", w, ch.length === 0 ? `D1-B05 (${nama}), no chevron is drawn` : tidak.length ? `D1-B05 (${nama}), ${tidak.length} of ${ch.length} chevrons are not drawn (display, size or stroke lost)` : pot ? `D1-B05 (${nama}), ${pot} row text(s) are clipped` : null, `${nama}: ${ch.length} chevrons`);
      if (nama === "print") {
        // D1-B08 (added by D2): the administrator's decision card (inside [data-menunggu], as /konfigurasi draws it) is still on the printed page, as the block it replaced was
        const kartu = await p2.evaluate(() => [...document.querySelectorAll("[data-menunggu] [data-menunggu-anda]")].map((e) => getComputedStyle(e).display));
        catat("D1-B08", w, kartu.length === 0 ? "D1-B08, the administrator's card is not on the page at all" : kartu.some((d) => d === "none") ? "D1-B08, the administrator's card is not drawn in print (display none)" : null, `print: ${kartu.length} card(s) drawn`);
      }
      await c2.close();
    }
  }
  return baris;
}

const { chromium } = muat("playwright");
mkdirSync(OUT, { recursive: true });
const browser = await chromium.launch();
const rows = []; let merah = 0; let dikira = 0;
const server = await sajikan(OUT);
try {
  const alamat = `http://127.0.0.1:${PORT}/galeri.html`;
  if (!process.argv.includes("--plants")) {
    tulisHalaman(OUT, "");
    rows.push(...await ukurSemua(browser, alamat));
    merah = rows.filter((r) => r.verdict === "FAIL").length;
    for (const r of rows.filter((x) => x.verdict === "FAIL")) console.log(`FAIL  ${r.id} @${r.width}  ${r.message}`);
    console.log(`blok: ${rows.length} check(s), ${merah} red`);
  } else {
    for (const [tanam, id] of Object.entries(TANAM)) {
      tulisHalaman(OUT, tanam);
      const r = await ukurSemua(browser, alamat);
      const kena = r.filter((x) => x.id === id && x.verdict === "FAIL");
      const lain = r.filter((x) => x.id !== id && x.verdict === "FAIL" && x.id.startsWith("D1-"));
      const ok = kena.length > 0;
      rows.push({ id: `PLANT ${tanam}`, expects: id, verdict: ok ? "RED-AS-EXPECTED" : "PLANT_MISSED", message: kena[0]?.message ?? null, alsoRed: [...new Set(lain.map((x) => x.id))] });
      console.log(`${ok ? "red as expected" : "PLANT_MISSED  "}  ${tanam} → ${id}${kena[0] ? `: ${kena[0].message}` : ""}`);
      if (ok) dikira++; else merah++;
    }
    tulisHalaman(OUT, "");
    console.log(`blok: plants: ${dikira} of ${Object.keys(TANAM).length} red as expected`);
  }
} finally { server.close(); await browser.close(); }
writeFileSync(join(OUT, "blok.jsonl"), rows.map((r) => JSON.stringify(r)).join("\n") + "\n");
process.exit(merah ? 1 : 0);

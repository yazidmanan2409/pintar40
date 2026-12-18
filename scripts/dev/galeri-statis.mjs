#!/usr/bin/env node
/**
 * D1 · F1: THE STATIC PAGE OF THE PRIMITIVES (no route, no gallery in the product; Sharon's S1).
 *
 * Renders the REAL components (src/components/blok/BarisTautan.tsx, Bagian.tsx) to markup in this process, links the BUILT stylesheet (its hashed file name is
 * read from the build's own manifest, never hard-coded) and writes ONE static file for the audit package to serve on its own port. Nothing under src/app is added
 * and nothing is served by the product.
 *
 *   node --import tsx scripts/dev/galeri-statis.mjs --keluar=DIR [--tanam=NAMA]
 *
 * --tanam=NAMA writes the page with one deliberate defect (a browser plant, run only in the plants mode of audit/blok.mjs): see TANAM below.
 * Exit 0 and a last line «galeri: <file>, <css>» on success.
 */
import { copyFileSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { createElement as h } from "react";
import { renderToStaticMarkup } from "react-dom/server";

const repo = resolve(new URL("../..", import.meta.url).pathname);
const arg = (k) => process.argv.find((a) => a.startsWith(`--${k}=`))?.split("=").slice(1).join("=");
const keluar = arg("keluar");
const tanam = arg("tanam") ?? "";
if (!keluar) { process.stderr.write("galeri: --keluar=DIR is required\n"); process.exit(2); }

/** the stylesheet the root layout links, from the build's own manifest */
export function cssDariManifest(akar) {
  const teks = readFileSync(join(akar, ".next/server/app/page_client-reference-manifest.js"), "utf8");
  const m = /"entryCSSFiles":\{"\[project\]\/src\/app\/layout":\[\{"path":"([^"]+\.css)"/.exec(teks);
  if (!m) throw new Error("the root layout's stylesheet is not in the build manifest");
  return join(akar, ".next", m[1]);
}

/** one deliberate defect per browser guarantee (the plants mode of audit/blok.mjs expects the named check to go red) */
export const TANAM = {
  "B01-lebar": ".pin-baris-tautan { min-width: 640px; }",
  "B02-tinggi": ".pin-baris-tautan { min-height: 32px; height: 32px; padding-block: 0; }",
  "B03-cincin": ".galeri-daftar { overflow: hidden; } .pin-baris-tautan-tautan:focus-visible { outline-offset: 6px; }",
  "B04-jangkar": ".pin-bagian-judul { scroll-margin-top: 0; }",
  "B05-chevron": ".pin-baris-tautan .pin-ikon { display: none; }",
  "B07-tengah": ".pin-baris-tautan-isi { flex: none; }",
  // D2: the administrator's card is printable (as the block it replaced was); the plant hides it in print again
  "B08-cetak": "@media print { [data-menunggu] [data-menunggu-anda].pin-noprint { display: none !important; } }",
};

const { default: BarisTautan } = await import(join(repo, "src/components/blok/BarisTautan.tsx"));
const { default: Bagian } = await import(join(repo, "src/components/blok/Bagian.tsx"));
const { default: Kartu } = await import(join(repo, "src/components/menunggu/MenungguAnda.tsx"));
const unwrap = (m) => (m && m.default ? m.default : m);
const Baris = unwrap(BarisTautan), Seksi = unwrap(Bagian), KartuMenunggu = unwrap(Kartu);

const kata = "Pengaturan sekolah yang cukup panjang untuk membungkus menjadi tiga baris pada layar tiga ratus dua puluh piksel";
const panjang = "Superkalifragilistikekspialidosisantiinstitusionalisasiberkelanjutanbertingkatnasional";
const daftar = (kunci, isi) => h("ul", { className: "galeri-daftar", "data-galeri": kunci, style: { listStyle: "none", margin: 0, padding: 0 } },
  isi.map(([href, teks], i) => h("li", { key: i }, h(Baris, { href, dataAttr: { "data-baris": `${kunci}-${i}` } }, teks))));

const isi = h("main", { style: { padding: "16px" } },
  h("h1", null, "Galeri uji (halaman statis, bukan rute produk)"),
  h(Seksi, { id: "a", tingkat: 2, label: "Menu", huruf: "A", judul: "Baris tautan" },
    daftar("satu", [["/konfigurasi/staf", "Staf"], ["/konfigurasi/kelas", "Kelas dan murid"], [null, "Satu baris tanpa rute (teks biasa)"], ["/konfigurasi/audit", kata], ["/konfigurasi/panjang", panjang], ["/konfigurasi/terakhir", "Baris terakhir"]]),
    daftar("dua", [["/mengajar", "Daftar kedua, baris pertama"], ["/mengajar/kelas", "Daftar kedua, baris terakhir"]]),
  ),
  // D2: the decision card (MenungguAnda), its rows are the row-link too, so every browser check measures them (one row with a route, one without)
  h("div", { "data-galeri": "kartu", "data-menunggu": "" }, h(KartuMenunggu, { baris: [{ jenis: "lanjut", n: 2, tertua: null, lingkup: null }, { jenis: "ulang", n: 1, tertua: null, lingkup: null }, { jenis: "keputusan", n: 12, tertua: null, lingkup: null }], locale: "id", persona: "staff", tautan: { lanjut: "/mengajar#berjalan", keputusan: "/pimpinan#pin-antre" } })),
  h("div", { style: { height: "900px" }, "aria-hidden": "true" }),
  h(Seksi, { id: "b", tingkat: 2, label: "Bagian", judul: "Bagian dengan label saja" },
    h(Seksi, { id: "b1", tingkat: 3, huruf: "B", label: "Sub", judul: "Sub-bagian pada tingkat tiga dengan lencana huruf" }, h("p", null, "Isi sub-bagian."))),
  h("div", { style: { height: "900px" }, "aria-hidden": "true" }),
  h(Seksi, { id: "c", tingkat: 2, judul: "Judul bagian yang sangat panjang supaya membungkus pada layar sempit tiga ratus dua puluh piksel tanpa terpotong" }, h("p", null, "Isi bagian tanpa label dan tanpa lencana.")),
  h("div", { style: { height: "900px" }, "aria-hidden": "true" }),
);
const nav = h("header", { className: "galeri-kepala" },
  h("nav", { "aria-label": "Daftar bagian halaman uji" }, ["a", "b", "b1", "c"].map((k) => h("a", { key: k, href: `#${k}`, className: "galeri-jangkar" }, `Ke ${k}`))));

const css = cssDariManifest(repo);
mkdirSync(keluar, { recursive: true });
copyFileSync(css, join(keluar, "galeri.css"));
const gaya = `
  body { margin: 0; }
  .galeri-kepala { position: sticky; top: 0; z-index: 10; height: 56px; box-sizing: border-box; background: #fff; border-bottom: 1px solid #888; display: flex; align-items: center; padding: 0 8px; }
  .galeri-kepala nav { display: flex; gap: 4px; }
  .galeri-jangkar { display: inline-flex; align-items: center; justify-content: center; min-width: 44px; min-height: 44px; padding: 0 6px; }
  ${TANAM[tanam] ?? ""}`;
const html = `<!doctype html><html lang="id"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Galeri uji</title><link rel="stylesheet" href="/galeri.css"><style>${gaya}</style></head><body>${renderToStaticMarkup(nav)}${renderToStaticMarkup(isi)}</body></html>`;
writeFileSync(join(keluar, "galeri.html"), html);
process.stdout.write(`galeri: ${join(keluar, "galeri.html")}, ${css.split("/").pop()}${tanam ? ` (planted: ${tanam})` : ""}\n`);

// AR-E · E4d PROBE (Bob 06:27Z, Sharon's request): what does a school that RECEIVES distributed content see, as its teacher and its admin? A probe: it records, it judges
// nothing; each item is read as works / empty / broken from what is recorded (ar-e4d-sonde.jsonl rows are observations). World: the base world + fixtures dua-sekolah and
// dua-sekolah-koreksi (the canonical chapter granted to Rajawali (A) and Merpati (B), each with a started 8A and a not-started 8B). CONTROL: Ayu (w10.guru) on her own school's chapter.
//   node audit/perjalanan/ar-e4d-sonde.mjs   (AUDIT_BAHASA=en for EN)
// Items: (1) the Uji Cepat chapter picker; (2) the Mengajar home «one thing» suggestion (satuHal); (3) the Ulang page (bahanUlang); (4) every link on those pages that leads into the owner's
// Studio (/studio/paket/<course>, /studio/pratinjau/<lesson>, /studio/kanonik/...): collected, then followed, and where each lands is recorded.
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const J = (D, k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
muat("dua-sekolah", "dua-sekolah-koreksi");
const D = dunia();
const kelasA = String(D["ds.a.kelas"]).replace(/"/g, ""), tugasA = J(D, "ds.a.tugas8a").learning_assignment;
const K8A = String(D["smp.kelas8a"]).replace(/"/g, "");
// the Ulang and Soal pages ask for an ASSESSMENT assignment (the Uji Penguasaan's), not the learning assignment
const tugasAyu = baca(`select aa.id from public.assessment_assignments aa join public.learning_assignments la on la.id = aa.learning_assignment_id join public.assessment_definitions d on d.id = aa.assessment_definition_id join public.courses c on c.id = la.course_id where la.node_id = '${K8A}'::uuid and la.status = 'ACTIVE' and c.title = 'Persamaan Linear Satu Variabel' and d.mode = 'POST_TEST' limit 1`);
const lebar = LEBAR[0];
const j = await jalan({ perjalanan: "ar-e4d-sonde", lebar, zona: "WIB", nama: "AR-E E4d probe · what the receiving school sees of distributed content", label: ["bukti SYNTHETIC, dunia dua sekolah (sintetis)"] });
const page = j.page;
const catat = (o) => appendFileSync(join(j.out, "ar-e4d-sonde.jsonl"), JSON.stringify({ ...o, waktu: new Date().toISOString() }) + "\n");
const tunggu = async () => { await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(700); };
const masuk = async (p) => { for (let r = 0; r < 2; r++) { await keMasuk(); if (r === 0) await pilihBahasa(j); } await masukEmail(j, D[p]); await lewatiTur(j); };
async function keMasuk() { for (let i = 0; i < 5; i++) { if (new URL(page.url()).pathname.startsWith("/masuk") && await page.locator("#identitas").isVisible().catch(() => false)) return; await page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {}); await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(800); } }
const buka = async (jalur) => {
  await page.goto(`${APP}${jalur}`).catch(() => {}); await tunggu();
  const pemilih = page.locator("[data-pemilih=konteks] button[data-konteks]");
  if (new URL(page.url()).pathname === "/" && await pemilih.count() > 0) { await pemilih.first().click(); await tunggu(); await page.goto(`${APP}${jalur}`).catch(() => {}); await tunggu(); }
};
const lihat = () => page.evaluate(() => ({
  url: location.pathname + location.search,
  teks: (document.querySelector("main")?.innerText ?? document.body.innerText).replace(/\s+/g, " ").trim().slice(0, 1800),
  pilihan_bab: [...document.querySelectorAll("#pin-bab option")].map((o) => o.textContent.trim()),
  soal: document.querySelectorAll("input[type=checkbox][name=butir]").length,
  tautan: [...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter((h) => h && !h.startsWith("#")),
}));
const STUDIO = /\/studio\/(paket|pratinjau|kanonik)\b/;
const semuaTautanStudio = new Set();
async function halaman(label, jalur, persona) {
  await buka(jalur);
  const s = await lihat();
  for (const h of s.tautan) if (STUDIO.test(h)) semuaTautanStudio.add(h.split("#")[0]);
  catat({ item: label, persona, jalur, url_akhir: s.url, teks: s.teks, pilihan_bab: s.pilihan_bab, soal: s.soal, tautan_studio: s.tautan.filter((h) => STUDIO.test(h)), jumlah_tautan: s.tautan.length });
  await page.screenshot({ path: join(j.out, `${label.replace(/[^a-z0-9]+/gi, "-")}.png`) }).catch(() => {});
}
await j.langkah("E4D", "the receiving school's teacher and admin, and the control teacher, on the Mengajar pages", async () => {
  // the control: a teacher of a school's OWN chapter
  await masuk("w10.guru");
  await halaman("kontrol-1-uji-cepat", `/mengajar/${K8A}/uji-cepat`, "w10.guru");
  await halaman("kontrol-2-beranda", `/mengajar`, "w10.guru");
  await halaman("kontrol-3-ulang", `/mengajar/${K8A}/ulang?penugasan=${tugasAyu}`, "w10.guru");
  await halaman("kontrol-4-kelas", `/mengajar/${K8A}`, "w10.guru");
  await keluar(j);
  // the receiving school's teacher
  await masuk("ds.a.guru");
  await halaman("guru-1-uji-cepat", `/mengajar/${kelasA}/uji-cepat`, "ds.a.guru");
  await halaman("guru-2-beranda", `/mengajar`, "ds.a.guru");
  await halaman("guru-3-ulang", `/mengajar/${kelasA}/ulang?penugasan=${tugasA}`, "ds.a.guru");
  await halaman("guru-4-kelas", `/mengajar/${kelasA}`, "ds.a.guru");
  await halaman("guru-5-siapkan", `/mengajar/${kelasA}/siapkan`, "ds.a.guru");
  await halaman("guru-6-soal", `/mengajar/${kelasA}/soal?penugasan=${tugasA}`, "ds.a.guru");
  // item 4: every link into the owner's Studio found so far, followed as this teacher
  for (const h of [...semuaTautanStudio]) { await buka(h); const s = await lihat(); catat({ item: "tautan-studio-guru", persona: "ds.a.guru", jalur: h, url_akhir: s.url, teks: s.teks.slice(0, 400) }); }
  await keluar(j);
  // the receiving school's admin
  await masuk("ds.a.admin");
  await halaman("admin-0-kanonik", `/studio/kanonik`, "ds.a.admin");
  { const l = await page.evaluate(() => [...document.querySelectorAll("a[href^='/studio/kanonik/']")].map((a) => a.getAttribute("href"))); if (l[0]) await halaman("admin-0b-kanonik-terbitan", l[0], "ds.a.admin"); }
  await halaman("admin-1-konfigurasi", `/konfigurasi`, "ds.a.admin");
  await halaman("admin-2-studio", `/studio`, "ds.a.admin");
  await halaman("admin-3-beranda", `/mengajar`, "ds.a.admin");
  const kursus = J(D, "ds.bab").kursus;
  await buka(`/studio/paket/${kursus}`); { const s = await lihat(); catat({ item: "admin-4-paket-pemilik", persona: "ds.a.admin", jalur: `/studio/paket/${kursus}`, url_akhir: s.url, teks: s.teks.slice(0, 400) }); }
  for (const h of [...semuaTautanStudio]) { await buka(h); const s = await lihat(); catat({ item: "tautan-studio-admin", persona: "ds.a.admin", jalur: h, url_akhir: s.url, teks: s.teks.slice(0, 400) }); }
  await keluar(j);
});
await j.selesai();
console.log("ar-e4d-sonde: done");
process.exit(0);

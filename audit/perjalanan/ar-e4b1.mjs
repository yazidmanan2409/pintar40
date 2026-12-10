// AR-E · E4b1 + E4b4 (Bob 22:00Z, 11 Dec; migration 20270131150000): a teacher in a RECEIVING school opens «Siapkan materi». A class that already holds a release of the
// canonical line is NOT offered the corrected release as a second one: the row is not a link and says why, in Daisy's words (assign_line_held), from the database's own
// rule; the review step disables «Sediakan» and names that line (aria-describedby); a class that holds none is offered the release and gives it; the Koreksi row of a
// started class says why through the same component. World: dua-sekolah(+koreksi, kelas-c, kelas-d) and kelas-sendiri-koreksi. Judges (ar-e4b1.jsonl).
//   node audit/perjalanan/ar-e4b1.mjs   (AUDIT_BAHASA=en for EN; AUDIT_E4B1_TANAM=hapus|tambah plants, DOM only)
//   E4B1-1-<k>   class 8A (started) and 8C (not started) hold R1: the corrected release's row is NOT a link, carries data-tertahan=ASSIGN_LINE_HELD and the whole line
//   E4B1-2       the address ?terbitan=<R2> for 8A: «Sediakan» disabled, aria-describedby siap-alasan-pilih, and that line says the same
//   E4B1-3       class 8D (holds none): the release is a link, no line; the address: «Sediakan» enabled, no description (must-not: nothing held back)
//   E4B1-4       the owner's package page, started class 9A (the school's own package): the Koreksi row's select and button are disabled and named by the started line
//   E4B1-5       last, data-changing: school a's teacher gives the release to 8D: the assignment exists afterwards on R2
// Plants: hapus (8A's row made a link, the line and the description removed, the button enabled) turns E4B1-1-8A and E4B1-2 red; tambah (the line written into 8D's page,
// its button disabled) turns E4B1-3 red.
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = (process.env.AUDIT_BAHASA ?? "id") === "en";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_E4B1_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const KATA_TAHAN = EN
  ? "This class already uses another release of the same lesson, so this release cannot be made available as well. To change release, move the existing assignment («Move an assignment to another release»); a class a student has started cannot be moved."
  : "Kelas ini sudah memakai terbitan lain dari pelajaran yang sama, jadi terbitan ini tidak dapat disediakan juga. Untuk berganti terbitan, pindahkan penugasan yang ada («Pindahkan penugasan ke terbitan lain»); kelas yang sudah dimulai murid tidak dapat dipindahkan.";
const KATA_MULAI = EN
  ? "This assignment cannot be moved: a student has already started it. To use another release, make a new assignment."
  : "Penugasan ini tidak bisa dipindahkan: sudah ada murid yang mulai mengerjakannya. Untuk memakai terbitan lain, buat penugasan baru.";
let D;
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat("dua-sekolah", "jeda", "dua-sekolah-koreksi", "dua-sekolah-kelas-c", "dua-sekolah-kelas-d", "kelas-sendiri-koreksi");
  D = dunia();
  const id = (k) => String(D[k]).replace(/"/g, "");
  const R1 = id("ds.r1"), R2 = id("ds.r2");
  const K = { "8A": id("ds.a.kelas"), "8C": id("ds.a.kelas8c"), "8D": id("ds.a.kelas8d") };
  const LA9A = baca(`select la.id from public.learning_assignments la where la.node_id = '${id("boot.kelas9a")}' and la.status = 'ACTIVE' limit 1`);
  const j = await jalan({ perjalanan: "ar-e4b1", lebar, zona: "WIB", nama: "AR-E E4b1+E4b4 · Siapkan says why a release cannot be made available", label: ["bukti SYNTHETIC, dunia dua sekolah + kelas sendiri (sintetis)"] });
  const P = pemeriksa(j);
  const pra = baca(`select (select count(*) from public.learning_assignments where node_id = '${K["8A"]}' and status = 'ACTIVE' and plp_release_id = '${R1}') || '/' ||
                           (select count(*) from public.learning_assignments where node_id = '${K["8C"]}' and status = 'ACTIVE' and plp_release_id = '${R1}') || '/' ||
                           (select count(*) from public.learning_assignments where node_id = '${K["8D"]}' and status = 'ACTIVE')`);
  P.nyatakan("PRE-E4B1", "database", pra === "1/1/0", { _8A_di_R1__8C_di_R1__8D_kosong: pra });
  const buka = async (p, jalur) => {
    await masuk(j, p);
    await j.page.goto(`${APP}${jalur}`); await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
    await j.page.waitForTimeout(600);
    const pemilih = j.page.locator("[data-pemilih=konteks] button[data-konteks]");
    if (new URL(j.page.url()).pathname === "/" && await pemilih.count() > 0) {
      await pemilih.first().click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500);
      await j.page.goto(`${APP}${jalur}`); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800);
    }
  };
  const baris = () => j.page.evaluate((r2) => {
    const alasan = document.getElementById(`siap-alasan-${r2}`);
    const baris = alasan?.closest(".pin-row") ?? null;
    return { ada_alasan: !!alasan, teks: (alasan?.textContent ?? "").replace(/\s+/g, " ").trim(), tertahan: baris?.getAttribute("data-tertahan") ?? null, baris_tautan: baris ? baris.tagName === "A" : null,
             tautan_ke_R2: [...document.querySelectorAll("a[href*='terbitan=']")].filter((a) => a.getAttribute("href").includes(r2)).length };
  }, R2);
  const tombol = () => j.page.evaluate(() => {
    const t = [...document.querySelectorAll("main form button[type=submit], main form button:not([type])")].pop();
    const k = document.getElementById("siap-alasan-pilih");
    return { ada: !!t, nonaktif: !!t?.disabled, describedby: t?.getAttribute("aria-describedby") ?? null, alasan: (k?.textContent ?? "").replace(/\s+/g, " ").trim() || null };
  });
  const SIAP = (kelas, q = "") => `/mengajar/${kelas}/siapkan${q}`;
  for (const k of ["8A", "8C"]) {
    await j.langkah(`E4B1-1-${k}`, `the teacher opens Siapkan for class ${k} (holds R1): the corrected release is held back, with its line`, async ({ foto, data }) => {
      await buka("ds.a.guru", SIAP(K[k]));
      if (TANAM.has("hapus") && k === "8A") await j.page.evaluate((r2) => { const a = document.getElementById(`siap-alasan-${r2}`); const row = a?.closest(".pin-row"); a?.remove(); if (row) { row.removeAttribute("data-tertahan"); const l = document.createElement("a"); l.href = `?terbitan=${r2}`; l.textContent = "x"; row.appendChild(l); } }, R2);
      const b = await baris();
      data("baris", b); data("words_halaman", RAPI(await j.page.locator("main").innerText()).slice(0, 2500)); await foto(`e4b1-siapkan-${k}`);
      P.nyatakan(`E4B1-1-${k}`, `/mengajar/{${k}}/siapkan`, b.tertahan === "ASSIGN_LINE_HELD" && b.baris_tautan === false && b.tautan_ke_R2 === 0 && b.teks === KATA_TAHAN, { baris: b });
    });
  }
  await j.langkah("E4B1-2", "the address names the held release for 8A: the button is disabled and names the line", async ({ foto, data }) => {
    await buka("ds.a.guru", SIAP(K["8A"], `?terbitan=${R2}`));
    if (TANAM.has("hapus")) await j.page.evaluate(() => { document.getElementById("siap-alasan-pilih")?.remove(); document.querySelectorAll("main form button").forEach((b) => { b.disabled = false; b.removeAttribute("aria-describedby"); }); });
    const t = await tombol();
    data("tombol", t); await foto("e4b1-siapkan-8A-alamat");
    P.nyatakan("E4B1-2", "review step of 8A", t.ada && t.nonaktif && t.describedby === "siap-alasan-pilih" && t.alasan === KATA_TAHAN, { tombol: t });
  });
  await j.langkah("E4B1-3", "class 8D holds nothing: the release is offered (a link, no line), the button enabled", async ({ foto, data }) => {
    await buka("ds.a.guru", SIAP(K["8D"]));
    if (TANAM.has("tambah")) await j.page.evaluate(([r2, g]) => { const row = document.createElement("div"); row.className = "pin-row"; row.setAttribute("data-tertahan", "ASSIGN_LINE_HELD"); const p = document.createElement("p"); p.id = `siap-alasan-${r2}`; p.textContent = g; row.appendChild(p); document.querySelector("main").appendChild(row); document.querySelectorAll("a[href*='terbitan=']").forEach((a) => a.remove()); }, [R2, KATA_TAHAN]);
    const b = await baris();
    data("baris", b); await foto("e4b1-siapkan-8D");
    await j.page.goto(`${APP}${SIAP(K["8D"], `?terbitan=${R2}`)}`); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800);
    if (TANAM.has("tambah")) await j.page.evaluate((g) => { const p = document.createElement("p"); p.id = "siap-alasan-pilih"; p.textContent = g; document.querySelector("main").appendChild(p); document.querySelectorAll("main form button").forEach((x) => { x.disabled = true; x.setAttribute("aria-describedby", "siap-alasan-pilih"); }); }, KATA_TAHAN);
    const t = await tombol();
    data("tombol", t); await foto("e4b1-siapkan-8D-alamat");
    P.nyatakan("E4B1-3", "8D: nothing held back", !b.ada_alasan && b.tertahan === null && b.tautan_ke_R2 >= 1 && t.ada && !t.nonaktif && !t.describedby && !t.alasan, { baris: b, tombol: t });
  });
  await j.langkah("E4B1-4", "the owner's package page, the started class 9A: the Koreksi row says why through the same line", async ({ foto, data }) => {
    await buka("w14.admin", `/studio/paket/${id("own.kursus")}`);
    const f = await j.page.evaluate((la) => { const fm = document.getElementById(`koreksi-${la}`); if (!fm) return { ada: false };
      const sel = fm.querySelector("select"), tb = fm.querySelector("button[type=submit], button:not([type])");
      const ket = (el) => { const d = el?.getAttribute("aria-describedby"); return d ? { id: d, teks: (document.getElementById(d)?.textContent ?? "").replace(/\s+/g, " ").trim() } : null; };
      return { ada: true, selNonaktif: !!sel?.disabled, tbNonaktif: !!tb?.disabled, selKet: ket(sel), tbKet: ket(tb) }; }, LA9A);
    data("kendali_9A", f); await foto("e4b1-koreksi-9A");
    P.nyatakan("E4B1-4", "Koreksi row 9A (started)", f.ada && f.selNonaktif && f.tbNonaktif && !!f.selKet && f.selKet.id === f.tbKet?.id && f.selKet.teks === KATA_MULAI, { kendali: f });
  });
  if (!TANAM.size) await j.langkah("E4B1-5", "school a's teacher gives the release to class 8D (data-changing, last)", async ({ foto, data }) => {
    await buka("ds.a.guru", SIAP(K["8D"], `?terbitan=${R2}`));
    const tb = j.page.locator("main form button[type=submit], main form button:not([type])").last();
    await tb.click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(3000);
    const sesudah = baca(`select count(*) || '|' || coalesce(string_agg(plp_release_id::text, ','), '') from public.learning_assignments where node_id = '${K["8D"]}' and status = 'ACTIVE'`);
    data("setelah", sesudah); data("words_halaman", RAPI(await j.page.locator("main").innerText()).slice(0, 2000)); await foto("e4b1-siapkan-8D-sesudah");
    P.nyatakan("E4B1-5", "press on 8D", sesudah === `1|${R2}`, { setelah_tekan: sesudah });
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e4b1: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E4b1+E4b4 check", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e4b1.jsonl", batas: [
  "the class 8C holding the original release while a corrected release exists is ARRANGED by the world builder (one guarded update, guard enabled again): the product moves a not-started class after a key correction",
  "the teacher presses the first pair of the purpose chooser if one appears; the owner's package page is the school's own package (W14) with its started class 9A",
].join("; ") });
console.log(`E4b1 check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e4b1.jsonl");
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

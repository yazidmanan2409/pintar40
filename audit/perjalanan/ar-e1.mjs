// AR-E · E1 (ARE-K01 and ARE-K01b, Daisy's ARE-KATA.md on lane-daisy): the untrue sentence, words only. A learner whose Uji Penguasaan is
// «Belum lulus» with no attempt on offer and nothing else waiting (w6 Sinta Maharani: limit 1, one used) is no longer told «Semua yang
// disediakan untuk Anda sudah selesai» / «Anda dapat mengerjakan Uji Penguasaan lagi». Like AR-D2's this JUDGES (ar-e1.jsonl; exit by verdict).
//   node audit/perjalanan/ar-e1.mjs        (AUDIT_LEBAR=1280 for a red run; AUDIT_BAHASA=en for EN)
// The expected strings are alat/are-harapan.json (5 keys, ID and EN). The world is reloaded per width, so «result unopened» is true each time.
//   E1-kartu     the home BEFORE the result is opened: the top card AND the chapter card read «Selesai · Belum lulus» (K01 condition 4)
//   E1-lanjut    /belajar/{tugas}/lanjut: the new heading and line; NOT «Tidak ada lagi yang menunggu», NOT «Semua yang disediakan…»
//   E1-hasil     /belajar/{tugas}/hasil: the same two sentences in one; NOT «Anda dapat mengerjakan Uji Penguasaan lagi…»
//   E1b-beranda  the home AFTER the result is opened: «Tidak ada lagi yang menunggu» + «Hasil tiap bab tertulis di bawah. Tanyakan …»; NOT «Semua yang disediakan…», NOT «Ini yang sedang berjalan hari ini»
//   E1-tidak-lulus  (must-not, green on main) a PASSED learner (w14.murid_benar) never sees the new lines; where /lanjut says «Tidak ada lagi yang menunggu» it keeps its own line
//   E1-tidak-dalam-batas (must-not, green on main) a learner WITHIN the limit (l166.murid, 1 of 2) sees the offer and none of the new lines
//   L-*          no sideways scroll
// Plants (DOM, this browser only; never on an evidence run), AUDIT_AR_E1_TANAM=: lama (the old sentences written back into Sinta's pages) · hapus (the new
// sentences removed) · lulus (a new line written into the passed learner's /lanjut) · batas (a new line into the within-limit learner's /lanjut)
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, BAHASA, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = BAHASA === "en";
const TANAM = new Set((process.env.AUDIT_AR_E1_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const SAJA = new Set((process.env.AUDIT_AR_E1_SAJA ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const LABEL = ["bukti SYNTHETIC di sekolah dunia (sintetis)", "keadaan dunia: Sinta Maharani (w6) belum lulus, batas 1, 1 terpakai; murid lulus; murid dalam batas (sintetis)"];
const ISI_ID = "Tanyakan kepada guru Anda apakah kesempatan tambahan dapat diajukan.", ISI_EN = "Ask your teacher whether an extra attempt can be requested.";
const W = EN ? {
  judul: "This Mastery Check can't be taken again yet", isi: ISI_EN, hasil: "This Mastery Check can't be taken again yet. " + ISI_EN,
  beranda: "Each chapter's result is shown below. " + ISI_EN, selesai: "Finished · Not passed yet",
  habisJudul: "Nothing else is waiting", habisLama: "Everything assigned to you is finished.", hasilLama: "You can take the Mastery Check again under your school's rules.",
  hariIni: "Here is what is under way for you today.", tawaran: /Attempt 2 of 2 can be taken|Start the Mastery Check/i,
} : {
  judul: "Uji Penguasaan ini belum dapat dikerjakan lagi", isi: ISI_ID, hasil: "Uji Penguasaan ini belum dapat dikerjakan lagi. " + ISI_ID,
  beranda: "Hasil tiap bab tertulis di bawah. " + ISI_ID, selesai: "Selesai · Belum lulus",
  habisJudul: "Tidak ada lagi yang menunggu", habisLama: "Semua yang disediakan untuk Anda sudah selesai.", hasilLama: "Anda dapat mengerjakan Uji Penguasaan lagi sesuai aturan sekolah.",
  hariIni: "Ini yang sedang berjalan hari ini.", tawaran: /Kesempatan ke-2 dari 2 dapat dikerjakan|Mulai Uji Penguasaan/i,
};
const INC = (t, s) => t.toLowerCase().includes(s.toLowerCase());   // headings are drawn in capitals by the page's CSS
const BARU = [W.judul, W.isi, W.beranda];   // none of these may reach a learner outside the not-passed, used-up state

const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); }
catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
let merahSemua = 0;
const perlu = (id) => SAJA.size === 0 || SAJA.has(id);

for (const lebar of LEBAR) {
  // the world, reloaded per width: «result unopened» (UX-40) is then true at each width
  if (!process.env.AUDIT_AR_E1_TANPA_MUAT) muat("l166-dalam-batas");
  const D = dunia();
  const j = await jalan({ perjalanan: "ar-e1", lebar, zona: "WIB", nama: "AR-E E1 · the used-up not-passed end tells the truth", label: LABEL });
  const P = pemeriksa(j);
  const T = D["w6.bab"].tugas;

  if (perlu("E1S")) await j.langkah("E1S", "Sinta (w6, Belum lulus, 1 of 1 used): the home, /lanjut, the result, the home again", async ({ foto, data }) => {
    await masuk(j, D["w6.murid"]);
    await buka(j, "/belajar", "main h1, main h2"); await foto("e1s-beranda-sebelum");
    let t = await baca_(j); data("words_beranda_sebelum", t.slice(0, 2500));
    const kartu = t.toLowerCase().split(W.selesai.toLowerCase()).length - 1;
    P.nyatakan("E1-kartu", "/belajar sebelum hasil dibuka", kartu >= 2, { kartu_selesai_belum_lulus: kartu, diharap: ">= 2 (top card and chapter card)" });
    await buka(j, `/belajar/${T}/lanjut`, "main h1, main h2"); await foto("e1s-lanjut");
    await tanamE1(j, "lanjut", "sinta");
    t = await baca_(j); data("words_lanjut", t.slice(0, 2500));
    P.nyatakan("E1-lanjut", `/belajar/${T}/lanjut`, INC(t, W.judul) && INC(t, W.isi) && !INC(t, W.habisJudul) && !INC(t, W.habisLama),
      { judul: INC(t, W.judul), isi: INC(t, W.isi), heading_lama: INC(t, W.habisJudul), kalimat_lama: INC(t, W.habisLama) });
    await ukurLebar(j, P, "L-E1S-lanjut", data);
    await buka(j, `/belajar/${T}/hasil`, "main h1, main h2"); await foto("e1s-hasil");
    await tanamE1(j, "hasil", "sinta");
    t = await baca_(j); data("words_hasil", t.slice(0, 2500));
    P.nyatakan("E1-hasil", `/belajar/${T}/hasil`, INC(t, W.hasil) && !INC(t, W.hasilLama), { kalimat_baru: INC(t, W.hasil), kalimat_lama: INC(t, W.hasilLama) });
    await ukurLebar(j, P, "L-E1S-hasil", data);
    await buka(j, "/belajar", "main h1, main h2"); await foto("e1s-beranda-sesudah");
    await tanamE1(j, "beranda", "sinta");
    t = await baca_(j); data("words_beranda_sesudah", t.slice(0, 2500));
    P.nyatakan("E1b-beranda", "/belajar sesudah hasil dibuka", INC(t, W.habisJudul) && INC(t, W.beranda) && !INC(t, W.habisLama) && !INC(t, W.hariIni),
      { heading: INC(t, W.habisJudul), kalimat_baru: INC(t, W.beranda), kalimat_lama: INC(t, W.habisLama), intro_lama: INC(t, W.hariIni) });
    await ukurLebar(j, P, "L-E1S-beranda", data);
    await keluar(j);
  });

  if (perlu("E1L")) await j.langkah("E1L", "must-nots: a passed learner and a learner within the limit never see the new lines", async ({ foto, data }) => {
    const W14 = D["w14.bab"].tugas;
    await masuk(j, D["w14.murid_benar"]);
    const lulus = [];
    for (const [n, u] of [["beranda", "/belajar"], ["lanjut", `/belajar/${W14}/lanjut`], ["hasil", `/belajar/${W14}/hasil`]]) {
      await buka(j, u, "main h1, main h2"); await tanamE1(j, n, "lulus");
      const t = await baca_(j); data(`words_lulus_${n}`, t.slice(0, 1500));
      lulus.push(...BARU.filter((x) => INC(t, x)).map((x) => `${n}: ${x}`));
      if (n === "lanjut" && INC(t, W.habisJudul)) lulus.push(...(INC(t, W.habisLama) ? [] : ["lanjut: heading without its own line"]));
    }
    await foto("e1l-lulus-lanjut");
    P.nyatakan("E1-tidak-lulus", "murid lulus: /belajar, /lanjut, /hasil", lulus.length === 0, { ditemukan: lulus });
    await keluar(j);
    await masuk(j, D["l166.murid"]);
    const batas = []; let tawaran = false;
    for (const [n, u] of [["beranda", "/belajar"], ["lanjut", `/belajar/${W14}/lanjut`], ["hasil", `/belajar/${W14}/hasil`]]) {
      await buka(j, u, "main h1, main h2"); await tanamE1(j, n, "batas");
      const t = await baca_(j); data(`words_batas_${n}`, t.slice(0, 1500));
      batas.push(...BARU.filter((x) => INC(t, x)).map((x) => `${n}: ${x}`));
      if (n === "lanjut") tawaran = W.tawaran.test(t);
    }
    await foto("e1l-batas-lanjut");
    P.nyatakan("E1-tidak-dalam-batas", "murid dalam batas: /belajar, /lanjut, /hasil", batas.length === 0 && tawaran, { ditemukan: batas, tawaran_di_lanjut: tawaran });
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();
}

console.log(`ar-e1: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E1 walk", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e1.jsonl",
  batas: [
    "the words are asserted as whole strings from alat/are-harapan.json (Daisy's ARE-KATA); Daisy judges register and layout from the PNGs and the words_* records",
    "the BELUM_CAPAI arm of condition 1 (non-certifying, below target, no offer) has no learner in the world: not walked (Daisy's coverage gap; a unit test or a named learner)",
    "the SD register («gurumu») is AR-G's and is not asserted",
    "the world is the audit world with fixture l166-dalam-batas, reloaded at each width; Sinta's evidence here is SYNTHETIC (words only are under walk)",
    "the DOM plants (AUDIT_AR_E1_TANAM) prove each check can go red; they are never part of an evidence run",
  ].join("; ") });
console.log(`AR-E E1 walk: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

// ─────────────────────────────────────────────────────────────────────────────
function pemeriksa(j) {
  const berkas = join(j.out, "ar-e1.jsonl");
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

async function masuk(j, persona) {
  await keMasuk(j);
  await pilihBahasa(j);   // EN: the toggle can navigate (the landing page re-renders), so the form is made sure of again after it
  await keMasuk(j);
  await masukEmail(j, persona); await lewatiTur(j);
}

/** The sign-in page with its form visible. After a sign-out the browser sits on the landing page, whose own client-side navigation can
 *  abort a goto to /masuk (net::ERR_ABORTED) or leave it at «/»: try again, a few times, before the step reads anything. */
async function keMasuk(j) {
  for (let i = 0; i < 5; i++) {
    if (new URL(j.page.url()).pathname.startsWith("/masuk") && await j.page.locator("#identitas").isVisible().catch(() => false)) return;
    await j.page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {});
    await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForTimeout(800);
  }
}

/** Go to a page and wait until what the step reads is drawn (the streamed page's loading fallback gone, the selector present). */
async function buka(j, jalur, selektor) {
  await j.page.goto(`${APP}${jalur}`); await j.page.waitForLoadState("networkidle").catch(() => {});
  await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
  if (selektor) await j.page.locator(selektor).first().waitFor({ state: "visible", timeout: 30000 }).catch(() => {});
  await j.page.waitForTimeout(500);
}

/** L-*: the page itself does not scroll sideways at this viewport. */
async function ukurLebar(j, P, id, data) {
  const m = await j.page.evaluate(() => ({ viewport: window.innerWidth, dokumen: document.documentElement.scrollWidth, tubuh: document.body.scrollWidth }));
  data(`lebar_${id}`, m);
  P.nyatakan(id, new URL(j.page.url()).pathname, m.dokumen <= m.viewport + 1, m);
}



async function baca_(j) { return RAPI(await j.page.locator("main").first().innerText()); }

// ── the plants: a DOM change in THIS browser, right before the check reads (never on an evidence run) ──
async function tanamE1(j, halaman, siapa) {
  if (!TANAM.size) return;
  await j.page.evaluate(([chaves, h, s, lama, baru]) => {
    const k = new Set(chaves); const m = document.querySelector("main");
    const ganti = (dari, ke) => { const w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT); const n = []; while (w.nextNode()) n.push(w.currentNode); n.forEach((t) => { if (t.textContent.includes(dari)) t.textContent = t.textContent.replace(dari, ke); }); };
    if (s === "sinta" && k.has("lama")) m.insertAdjacentHTML("beforeend", `<p>${lama.join(" ")}</p>`);
    if (s === "sinta" && k.has("hapus")) baru.forEach((b) => ganti(b, ""));
    if (s === "lulus" && h === "lanjut" && k.has("lulus")) m.insertAdjacentHTML("beforeend", `<p>${baru[0]}</p>`);
    if (s === "batas" && h === "lanjut" && k.has("batas")) m.insertAdjacentHTML("beforeend", `<p>${baru[1]}</p>`);
  }, [[...TANAM], halaman, siapa, [W.habisJudul, W.habisLama, W.hasilLama, W.hariIni], [W.judul, W.isi, W.hasil, W.beranda]]);
}

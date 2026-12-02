// AR-C · the cross-surface journey assertions (plan §2 AR-C; Bob 1 Dec 11:46Z, walk plan approved 12:07Z). Like AR-A's
// these JUDGE: each assertion is one JSON line in <out>/ar-c.jsonl, and the walk fails (exit 1) when any is red.
//
//   G3  Sharon C-R3-G3: the past-deadline lock is judged on the SERVER's clock, whatever the device's clock says.
//       (i)  the server is before the deadline, the device's clock 10 minutes AHEAD: the player does not lock
//       (ii) the server is past the deadline (still open, inside the late-sync grace), the device's clock 10 minutes
//            BEHIND: the player locks («Waktu habis», [data-tenggat-lewat]) and stays locked
//       Driven by J4 (W9, Galih): his open Uji Penguasaan, allowed to continue by his teacher (J4's L1, L2), then the
//       fixtures w9-tenggat (deadline in 75 s) and w9-lewat-tenggat (deadline 30 s ago). The device's clock is moved in
//       THIS BROWSER PAGE ONLY (an init script over Date); no product, no database change beyond the labelled fixtures.
//
//   C1  the result in force while a retake is open (Sharon's pinned case; J3 L5/L6): the result page says the next attempt
//       is in progress and shows attempt 1's verdict («hasil.ulang_berjalan»); the teacher's row shows the same verdict;
//       resumed, the test page continues the SAME open sitting with its answers kept (no new sitting)
//   C1-approved  an approved retake not yet begun (J3 L5's start): the home, the result, the chapter and «Apa berikutnya»
//       (/lanjut) each offer «Mulai Uji Penguasaan» (siklus.aksi.penguasaan; Daisy 49c0c4b2)
//   C2  R-1 (§0a) on the Belajar home: one «Langkah berikutnya» card (section.pin-lanjut) with ONE primary button; the
//       same chapter in «Pembelajaran Anda» (article.pin-tugas) keeps its title and one status line, with no button and
//       no note
//   C5  + L-59 (row 5; Sharon R5-C (a); Daisy R5-A/B, map.kosong) on /peta and the chapter page: every recommendation
//       block (section[data-saran]) carries its own provenance eyebrow; beside a certifying result in force no «Sudah kuat»
//       (map.tier.KUAT) appears; beside a certifying «Lulus» no Pemetaan Awal block at all; with neither block, map.kosong
//   C6  «how this sitting ends» (L-47, L-118, L-119; J4): after the teacher ends it, the result page says so with a time
//       (hasil.diakhiri_guru) and no raw minute count; the teacher's «Atur» offers «Tambah waktu» on a timed sitting and
//       never on an untimed one; row 5c (Daisy 1367341f): untimed with no close says atur.tanpa_batas_polos «Tanpa batas
//       waktu» (fixture w9-tanpa-batas), untimed with a close atur.tanpa_batas (fixture w9-tanpa-batas-tutup)
// The words are read from the screen (hle.ts at ar79/ar-c 1d8978db, ID and EN), never from a CSS class alone.
//
// THE PLANTS (each check seen red before it counts; Bob 00:48Z): AUDIT_AR_C_TANAM=c1,c1ok,c1lanjut,c2,c5,c6 (any subset) alters
// the page IN THIS BROWSER ONLY, right before that check reads it (a DOM change; no product, no database change). Never
// set on an evidence run.
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { APP } from "./lib.mjs";

export const AKTIF = process.env.AUDIT_AR_C === "1";
/** AUDIT_AR_C_SAJA=jam: only the G3 block (a partial J4), e.g. the red-first proof on a head before the G3 fix */
export const SAJA = process.env.AUDIT_AR_C_SAJA ?? "";
const TANAM = new Set((process.env.AUDIT_AR_C_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_UP = /^(Mulai Uji Penguasaan|Start the Mastery Check)$/i;
const KUAT = /Sudah kuat|Already strong/i;
const BELUM = /Belum lulus|Not passed yet/i;
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();

export function pemeriksa(j) {
  const berkas = join(j.out, "ar-c.jsonl");
  let merah = 0;
  function nyatakan(id, titik, ok, rincian) {
    if (!ok) merah++;
    appendFileSync(berkas, JSON.stringify({ id, titik, hasil: ok ? "HIJAU" : "MERAH", ...rincian, waktu: new Date().toISOString() }) + "\n");
    return ok;
  }

  /** a new page in the signed-in context whose Date runs `geser` ms off the real clock (both Date.now and new Date()) */
  async function halamanBergeser(geser) {
    const p = await j.page.context().newPage();
    await p.addInitScript((d) => {
      const Asli = Date; const kini = Asli.now.bind(Asli);
      class Geser extends Asli {
        constructor(...a) { if (a.length) super(...a); else super(kini() + d); }
        static now() { return kini() + d; }
      }
      globalThis.Date = Geser;
    }, geser);
    return p;
  }

  /** the player of Galih's test on page p: opened, resumed if it offers «Lanjutkan», then watched for `tunggu` ms */
  async function pemain(p, T, tunggu) {
    await p.goto(`${APP}/belajar/${T}/penguasaan`);
    await p.waitForLoadState("networkidle").catch(() => {});
    const lanjut = p.getByRole("button", { name: /^(Coba lagi|Try again|Lanjutkan|Continue)$/i }).first();
    if (await lanjut.isVisible().catch(() => false)) { await lanjut.click(); await p.waitForLoadState("networkidle").catch(() => {}); }
    await p.waitForTimeout(tunggu);   // several of the player's one-second ticks
    const terkunci = await p.locator("[data-tenggat-lewat]").count();
    const pilihanAktif = await p.locator("main button:not([disabled])").count();
    const teks = RAPI(await p.locator("main").innerText().catch(() => ""));
    return { terkunci: terkunci > 0, pilihanAktif, teks: teks.slice(0, 400), jamPerangkat: await p.evaluate(() => new Date().toISOString()) };
  }

  /** G3 (i): device +10 min, server before the deadline → no lock */
  async function g3Maju(T, tenggat, foto) {
    const p = await halamanBergeser(10 * 60_000);
    const r = await pemain(p, T, 4000);
    if (foto) await p.screenshot({ path: join(j.out, "screens", "arc-g3-maju.png"), fullPage: true }).catch(() => {});
    const sebelum = Date.now() < Date.parse(tenggat);
    await p.close();
    return nyatakan("G3-i", "perangkat +10 menit, server sebelum tenggat", sebelum && !r.terkunci && /Sisa waktu|Time left/i.test(r.teks),
      { tenggat, server_sebelum_tenggat: sebelum, ...r });
  }

  /** G3 (ii): device −10 min, server past the deadline (still open) → locked */
  async function g3Mundur(T, tenggat, status, foto) {
    const p = await halamanBergeser(-10 * 60_000);
    const r = await pemain(p, T, 4000);
    if (foto) await p.screenshot({ path: join(j.out, "screens", "arc-g3-mundur.png"), fullPage: true }).catch(() => {});
    await p.close();
    const lewat = Date.now() > Date.parse(tenggat);
    return nyatakan("G3-ii", "perangkat −10 menit, server lewat tenggat, belum ditutup", lewat && /IN_PROGRESS|PAUSED|CREATED/.test(status) && r.terkunci,
      { tenggat, server_lewat_tenggat: lewat, status_sesi: status, ...r });
  }

  const page = j.page;
  const tunggu = async () => { await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(600); };
  /** a plant: run fn in the page (DOM only) when this check's plant is set */
  async function tanam(id, fn, arg) {
    if (!TANAM.has(id)) return false;
    await page.evaluate(fn, arg).catch(() => {});
    return true;
  }
  const teks = async (loc = page.locator("main")) => RAPI(await loc.first().innerText().catch(() => ""));

  /** C2 / R-1: on the Belajar home (the page must already be /belajar) */
  async function c2(titik) {
    await tunggu();
    const panel = page.locator("section.pin-lanjut");
    const nPanel = await panel.count();
    const tPanel = nPanel ? await teks(panel) : "";
    const nUtama = nPanel ? await panel.first().locator("a.pin-btn.pin-primary, button.pin-btn.pin-primary").count() : 0;
    const kartu = page.locator('section[data-tur="daftar"] article.pin-tugas');
    let idx = -1; const n = await kartu.count();
    for (let i = 0; i < n; i++) { const jd = RAPI(await kartu.nth(i).locator(".pin-ttitle").innerText().catch(() => "")); if (jd && tPanel.includes(jd)) { idx = i; break; } }
    const ditanam = await tanam("c2", (i) => {
      const a = document.querySelectorAll('section[data-tur="daftar"] article.pin-tugas')[i];
      if (a) { const l = document.createElement("a"); l.className = "pin-btn"; l.href = "#"; l.textContent = "Mulai Uji Penguasaan"; a.appendChild(l); }
    }, idx);
    const atas = idx >= 0 ? kartu.nth(idx) : null;
    const tombol = atas ? await atas.locator("a.pin-btn, button.pin-btn").count() : null;
    const catatan = atas ? await atas.locator("[data-catatan-bab]").count() : null;
    const status = atas ? await atas.locator(".pin-tstatus").count() : null;
    if (nPanel === 0) return nyatakan("C2", titik, true, { catatan_uji: "no «Langkah berikutnya» card on this home (nothing to step to): R-1 does not apply", ditanam });
    return nyatakan("C2", titik, nPanel === 1 && nUtama === 1 && idx >= 0 && tombol === 0 && catatan === 0 && status === 1,
      { panel: nPanel, tombol_utama_panel: nUtama, bab_di_daftar: idx >= 0, tombol_di_kartu: tombol, catatan_di_kartu: catatan, baris_status: status, ditanam, panel_teks: tPanel.slice(0, 200) });
  }

  /** C1-approved: an approved retake not yet begun; each surface offers «Mulai Uji Penguasaan» */
  async function c1Disetujui(T, titik) {
    const hasil = {};
    for (const [nama, url] of [["beranda", "/belajar"], ["hasil", `/belajar/${T}/hasil`], ["bab", `/belajar/${T}`], ["lanjut", `/belajar/${T}/lanjut`]]) {
      await page.goto(`${APP}${url}`); await tunggu();
      if (nama === "beranda") await c2(`${titik} · beranda`);
      await tanam("c1ok", () => { for (const e of document.querySelectorAll("main a, main button")) if (/^(Mulai Uji Penguasaan|Start the Mastery Check)$/i.test(e.textContent.trim())) e.textContent = "Lihat"; });
      const n = await page.locator("main a, main button").filter({ hasText: MULAI_UP }).count();
      hasil[nama] = n;
    }
    return nyatakan("C1-disetujui", titik, Object.values(hasil).every((n) => n >= 1), { tawaran_per_halaman: hasil, ditanam: TANAM.has("c1ok") });
  }

  /** C1: while the retake is open, the learner's result page and the teacher's row show the result in force */
  async function c1Berjalan(T, K, UP, nama, titik) {
    await page.goto(`${APP}/belajar/${T}/hasil`); await tunggu();
    await tanam("c1", () => { const w = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) n.nodeValue = n.nodeValue.replace(/[^.]*sedang berjalan[^.]*\.|[^.]*is in progress[^.]*\./gi, ""); });
    const t = await teks();
    const kalimat = /Kesempatan ke-\d+ sedang berjalan\. Hasil di bawah ini dari Kesempatan ke-\d+|Kesempatan berikutnya sedang berjalan\. Hasil yang tampil dari kesempatan sebelumnya|Attempt \d+ is in progress\. The result below is from Attempt \d+|The next attempt is in progress\. The result shown is from the previous attempt/.test(t);
    return nyatakan("C1", titik, kalimat && BELUM.test(t), { ulang_berjalan: kalimat, putusan_berlaku: BELUM.test(t), ditanam: TANAM.has("c1"), teks: t.slice(0, 300) });
  }
  /** the teacher's page for the learner (/mengajar/{class}/murid/{person}: row 2's attempts grouped by the result in
   *  force), never the «Siapa» monitor, which is about who is sitting now */
  async function c1Guru(K, person, nama, titik) {
    await page.goto(`${APP}/mengajar/${K}/murid/${person}`); await tunggu();
    await tanam("c1", () => { const w = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) n.nodeValue = n.nodeValue.replace(/Belum lulus|Not passed yet/gi, "Lulus"); });
    const t = await teks();
    return nyatakan("C1-guru", titik, BELUM.test(t), { putusan_berlaku: BELUM.test(t), ditanam: TANAM.has("c1"), teks: t.slice(0, 400) });
  }
  /** C1 resumed: the same open sitting, answers kept (sesiSebelum: the open sitting id read at L5) */
  function c1Lanjut(sesiSebelum, sesiSesudah, terjawab, titik) {
    // its plant (c1lanjut): the resumed sitting's id read as a NEW one, as if resuming had started a second sitting. It
    // proves the comparison only: the check reads the record, not the screen
    if (TANAM.has("c1lanjut")) sesiSesudah = "00000000-0000-4000-8000-000000000000";
    return nyatakan("C1-lanjut", titik, !!sesiSebelum && sesiSebelum === sesiSesudah && terjawab >= 2,
      { sesi_terbuka_l5: sesiSebelum, sesi_terbuka_dilanjutkan: sesiSesudah, jawaban_tersimpan: terjawab, ditanam: TANAM.has("c1lanjut") });
  }

  /** C5 + L-59 on /peta and the chapter page; berlaku: {sertifikasi: bool, lulus: bool} from the record */
  async function c5(T, berlaku, titik) {
    const hasil = {};
    for (const [nama, url] of [["peta", `/belajar/${T}/peta`], ["bab", `/belajar/${T}`]]) {
      const r = await page.goto(`${APP}${url}`); await tunggu();
      await tanam("c5", () => { const sec = document.querySelector("section[data-saran]") ?? document.querySelector("main");
        const sp = document.createElement("span"); sp.textContent = "Sudah kuat"; sec.appendChild(sp); });
      const blok = page.locator("section[data-saran]");
      const nb = await blok.count(); const eyebrow = [];
      for (let i = 0; i < nb; i++) eyebrow.push({ jenis: await blok.nth(i).getAttribute("data-saran"), label: RAPI(await blok.nth(i).locator(".pin-eyebrow").first().innerText().catch(() => "")) });
      const t = await teks();
      hasil[nama] = { status: r?.status(), blok: eyebrow, kuat: KUAT.test(t), pemetaan: eyebrow.some((b) => b.jenis === "pemetaan"), kosong: /Tidak ada bagian yang disarankan untuk dibaca sekarang|Nothing is suggested for reading right now/.test(t) };
    }
    const ok = Object.values(hasil).every((h) => h.status === 404 ||
      (h.blok.every((b) => b.label.length > 0)
       && new Set(h.blok.map((b) => b.label)).size === h.blok.length
       && !(berlaku.sertifikasi && h.kuat)
       && !(berlaku.sertifikasi && berlaku.lulus && h.pemetaan)))
      && (hasil.peta.status === 404 || hasil.peta.blok.length > 0 || hasil.peta.kosong);
    return nyatakan("C5", titik, ok, { berlaku, ...hasil, ditanam: TANAM.has("c5") });
  }

  /** C6: the learner's result page after the teacher ended the sitting */
  async function c6Akhir(T, titik) {
    await page.goto(`${APP}/belajar/${T}/hasil`); await tunggu();
    await tanam("c6", () => { const w = document.createTreeWalker(document.querySelector("main"), NodeFilter.SHOW_TEXT);
      for (let n; (n = w.nextNode());) n.nodeValue = n.nodeValue.replace(/diakhiri oleh guru Anda pada|Your teacher ended this/gi, ""); });
    const t = await teks();
    const kapan = /diakhiri oleh guru Anda pada \S+|Your teacher ended this .+ on \S+/.test(t);
    const menit = /\b\d+\s*(menit|minutes?)\b/i.test(t);
    return nyatakan("C6-akhir", titik, kapan && !menit, { diakhiri_dengan_waktu: kapan, menit_mentah: menit, ditanam: TANAM.has("c6"), teks: t.slice(0, 300) });
  }
  /** C6: the teacher's «Atur» for the learner. jenis: "berbatas" (timed: «Tambah waktu»), "tanpa-tutup" (untimed, no
   *  schedule close: atur.tanpa_batas_polos «Tanpa batas waktu» alone; row 5c, Daisy 1367341f) or "tanpa-dengan-tutup"
   *  (untimed with a close: atur.tanpa_batas «Tanpa batas waktu · jadwal ditutup …»). Neither untimed case shows
   *  «Tambah waktu». */
  async function c6Waktu(K, UP, nama, jenis, titik) {
    await page.goto(`${APP}/mengajar/${K}/siapa?penugasan=${UP}`); await tunggu();
    const atur = page.getByRole("link", { name: new RegExp(`^(Atur|Manage)\\s*·\\s*${nama}`) }).first();
    if (await atur.count()) { await atur.click(); await tunggu(); }
    const berbatas = jenis === "berbatas";
    // the plant: on a timed sitting «Tambah waktu» taken away; on an untimed one a «Tambah waktu» button put in
    await tanam("c6", (bt) => { const m = document.querySelector("main");
      if (bt) { for (const e of m.querySelectorAll("*")) if (/^(Tambah waktu|Add time)$/i.test(e.textContent.trim()) && e.children.length === 0) e.textContent = "Ubah"; }
      else { const b = document.createElement("button"); b.textContent = "Tambah waktu"; m.appendChild(b); } }, berbatas);
    const t = await teks();
    const tambah = await page.locator("main").getByText(/^(Tambah waktu|Add time)$/i).count();
    const denganTutup = /Tanpa batas waktu · jadwal ditutup|No time limit · the schedule closes/.test(t);
    const polos = /Tanpa batas waktu|No time limit/.test(t) && !denganTutup;
    const ok = jenis === "berbatas" ? tambah >= 1 && !denganTutup && !polos
      : jenis === "tanpa-tutup" ? tambah === 0 && polos
      : tambah === 0 && denganTutup;
    return nyatakan(`C6-waktu-${jenis}`, titik, ok, { jenis, tambah_waktu: tambah, tanpa_batas_polos: polos, tanpa_batas_dengan_tutup: denganTutup, ditanam: TANAM.has("c6"), url: page.url() });
  }

  return { nyatakan, g3Maju, g3Mundur, c2, c1Disetujui, c1Berjalan, c1Guru, c1Lanjut, c5, c6Akhir, c6Waktu, merah: () => merah };
}

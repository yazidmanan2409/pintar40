// AR-E · E2a, THE REAL PAGES (Bob 01:36Z, frozen c5ab6cbe): the database holds the content check at the mark and at the approval. The probe
// (audit/79/e2a-sonde) judges the database; THIS judges what a person reads on the Studio package page. Like AR-D2's this JUDGES (ar-e2a.jsonl).
// World: base + ard2-kisi + e2a-kisi (draft package «Barisan Geometri Awal», a rationale that says «Jawaban ini salah.»: an ERROR once the check runs).
// Author w18.guru, reviewer w18.kaprodi (through the purpose chooser). Content edits between steps are the world owner's (a content edit, no guard).
//   node audit/perjalanan/ar-e2a.mjs   (AUDIT_BAHASA=en for EN; AUDIT_E2A_TANAM=hapus: the new lines are emptied in the DOM before they are read, every judged line turns red)
// Expected words for the three keys changed by Daisy's fix (studio.langkah.periksa.keadaan.basi, studio.konten.kode.content_mark_stale,
// studio.konten.kode.content_approve_check_errors): her are2-harapan.json (lane-daisy 1df03a2c), whole sentences.
// Steps (each judged; DB status read after each press):
//   E2A-P1  STRUCTURED, nothing checked: the mark step carries «Belum diperiksa…» (data-periksa=NONE)
//   E2A-P2  «Tandai lolos pemeriksaan» with the ERROR open: the page says the check found things to fix (CONTENT_CHECK_ERRORS words); status stays STRUCTURED
//   E2A-P3  the ERROR repaired, the mark pressed: it takes (VALIDATED) and the line reads «Lolos pemeriksaan…» (FRESH)
//   E2A-P4  the content edited after the mark: the line reads «Tanda lolos tidak berlaku lagi…» (STALE), and «Ajukan untuk ditinjau» is refused with
//           CONTENT_MARK_STALE's words by the DATABASE (the screen does not re-run the check at submit); status stays VALIDATED
//   E2A-P5  marked again and sent for review (IN_REVIEW); the reviewer's page carries «PINTAR menjalankan pemeriksaan isi sekali lagi…» and the FRESH line
//   E2A-P6  the reviewer approves: APPROVED
//   E2A-P7  a package an older build left IN_REVIEW with the author's check run and an ERROR open (the owner's state, as the migration describes for marks that
//           exist today): the reviewer presses «Setujui isi» and the DATABASE refuses it with CONTENT_APPROVE_CHECK_ERRORS's words; status stays IN_REVIEW
//   L-*     no sideways scroll on the page at each width
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, BAHASA, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = BAHASA === "en";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_E2A_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const KATA = EN ? {
  belum: "Not checked on the package as it is now.", berlaku: "Passed the check on the package as it is now.",
  basi: "The pass mark no longer holds: the content changed after it was checked. Check it again.",
  setujui: "PINTAR runs the content check once more when you approve. The author's pass mark does not replace it.",
  galat: /The content check has run and found things that must be fixed/, basiGalat: "The package changed after it was marked as passed, so the mark no longer holds. Ask the author to check the content again, then repeat this step.", setujuiGalat: "The content check was run again when you approved and found things that must be fixed, so the content cannot be approved yet. The author needs to fix them (see Findings), then check the content again.",
  periksaSekarang: /Check the content now/i, tandai: /Mark the check as passed/i, ajukan: /^Send for review$/i, setujuiTombol: /^Approve the content$/i, sudahTersusun: /Mark as put together/i,
} : {
  belum: "Belum diperiksa pada isi paket yang sekarang.", berlaku: "Lolos pemeriksaan pada isi paket yang sekarang.",
  basi: "Tanda lolos tidak berlaku lagi: isi berubah sesudah diperiksa. Periksa lagi.",
  setujui: "PINTAR menjalankan pemeriksaan isi sekali lagi saat Anda menyetujui. Tanda lolos dari penyusun tidak menggantikannya.",
  galat: /Pemeriksaan isi sudah dijalankan dan menemukan hal yang wajib diperbaiki/, basiGalat: "Isi paket berubah sesudah ditandai lolos, jadi tandanya tidak berlaku lagi. Minta penyusun memeriksa isinya lagi, lalu ulangi langkah ini.", setujuiGalat: "Pemeriksaan isi dijalankan lagi saat Anda menyetujui dan menemukan hal yang wajib diperbaiki, jadi isi belum dapat disetujui. Penyusun perlu memperbaikinya (lihat Temuan), lalu memeriksa isinya lagi.",
  periksaSekarang: /Periksa isi sekarang/i, tandai: /Tandai lolos pemeriksaan/i, ajukan: /^Ajukan untuk ditinjau$/i, setujuiTombol: /^Setujui isi$/i, sudahTersusun: /Tandai sudah tersusun/i,
};
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat("ard2-kisi", "e2a-kisi");
  const D = dunia();
  const KURSUS = (typeof D["e2a.bab"] === "string" ? JSON.parse(D["e2a.bab"]) : D["e2a.bab"]).kursus;
  const URL_P = `/studio/paket/${KURSUS}`;
  const status = () => baca(`select status from public.courses where id = '${KURSUS}'`);
  const opsi = () => baca(`select o.id from public.item_options o join public.items i on i.id = o.item_id join public.lessons l on l.id = i.lesson_id join public.modules m on m.id = l.module_id where m.course_id = '${KURSUS}' and o.label = 'B' and i.stem like 'Beda barisan 2, 5, 8, 11%' limit 1`);
  // the world owner's content edit (the read-only baca cannot write): a content edit, never a guard bypass
  const ubah = (txt) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-c", `update public.item_options set rationale = '${txt.replace(/'/g, "''")}' where id = '${opsi()}' returning 1`], { encoding: "utf8" });
  const j = await jalan({ perjalanan: "ar-e2a", lebar, zona: "WIB", nama: "AR-E E2a · the content check at the mark and the approval, on the real pages", label: ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)", "keadaan fiksasi e2a-kisi (sintetis)"] });
  const P = pemeriksa(j);
  const page = j.page;
  const buka = async () => {
    await page.goto(`${APP}${URL_P}`); await page.waitForLoadState("networkidle").catch(() => {});
    const pemilih = page.locator("[data-pemilih=konteks] button[data-konteks]");
    if (new URL(page.url()).pathname === "/" && await pemilih.count() > 0) { await pemilih.first().click(); await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(1200); }
    await page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(500);
  };
  const baris = async () => {
    if (TANAM.has("hapus")) await page.evaluate(() => document.querySelectorAll("[data-periksa],[data-setujui-pemeriksaan]").forEach((e) => { e.textContent = ""; }));
    return page.evaluate(() => ({ periksa: [...document.querySelectorAll("[data-periksa]")].map((e) => ({ k: e.getAttribute("data-periksa"), t: e.innerText.replace(/\s+/g, " ").trim() })),
      setujui: [...document.querySelectorAll("[data-setujui-pemeriksaan]")].map((e) => e.innerText.replace(/\s+/g, " ").trim()) }));
  };
  const tekan = async (nama) => {
    const b = page.getByRole("button", { name: nama }).first();
    if (!(await b.count())) return false;
    await b.click(); await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(1500);
    await page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
    return true;
  };
  const utama = async () => RAPI(await page.locator("main").first().innerText());
  // the page's own answer to a press (banners/alerts), recorded in full for Daisy
  const jawab = async () => RAPI((await page.locator("[role=alert], [role=status], .pin-banner").allInnerTexts().catch(() => [])).join(" | "));
  const lebarOk = async (id) => { const m = await page.evaluate(() => ({ viewport: window.innerWidth, dokumen: document.documentElement.scrollWidth })); P.nyatakan(id, new URL(page.url()).pathname, m.dokumen <= m.viewport + 1, m); };
  const masuk = async (p) => {
    for (let r = 0; r < 2; r++) { await keMasuk(j); if (r === 0) await pilihBahasa(j); }
    await masukEmail(j, D[p]); await lewatiTur(j);
  };

  await j.langkah("E2A", "the package page as the author and the reviewer: the check's state lines and refusals", async ({ foto, data }) => {
    await masuk("w18.guru"); await buka();
    data("status_awal", status());
    const t1 = await tekan(KATA.sudahTersusun); data("tersusun_ditekan", t1);
    await buka();
    // P1
    let b = await baris(); data("baris_P1", b); await foto("e2a-p1-belum");
    P.nyatakan("E2A-P1", URL_P, status() === "STRUCTURED" && b.periksa.some((x) => x.k === "NONE" && x.t === KATA.belum), { status: status(), baris: b.periksa });
    // P2
    const t2 = await tekan(KATA.tandai); const w2 = await utama(); data("words_P2", w2.slice(0, 2500)); data("jawaban_P2", await jawab()); await foto("e2a-p2-galat");
    P.nyatakan("E2A-P2", URL_P, t2 && KATA.galat.test(w2) && status() === "STRUCTURED", { ditekan: t2, kata_galat: KATA.galat.test(w2), status: status() });
    await lebarOk("L-E2A-halaman");
    // P3
    ubah("Bedanya 3, karena 5 dikurangi 2 sama dengan 3; 4 bukan selisih dua suku berurutan.");
    await buka(); const t3 = await tekan(KATA.tandai); data("words_P3_sesudah_tekan", (await utama()).slice(0, 2500)); await foto("e2a-p3-sesudah-tekan"); await buka();
    b = await baris(); data("baris_P3", b); await foto("e2a-p3-berlaku");
    P.nyatakan("E2A-P3", URL_P, t3 && status() === "VALIDATED" && b.periksa.some((x) => x.k === "FRESH" && x.t === KATA.berlaku), { ditekan: t3, status: status(), baris: b.periksa });
    // P4
    ubah("Bedanya 3, karena 5 dikurangi 2 sama dengan 3; angka 4 bukan selisih dua suku yang berurutan.");
    await buka(); b = await baris(); data("baris_P4", b); await foto("e2a-p4-basi");
    const basi = b.periksa.some((x) => x.k === "STALE" && x.t === KATA.basi);
    const t4 = await tekan(KATA.ajukan); const w4 = await utama(); data("words_P4", w4.slice(0, 2500)); data("jawaban_P4", await jawab()); data("baris_P4_basi", b.periksa); await foto("e2a-p4-ajukan-ditolak");
    P.nyatakan("E2A-P4", URL_P, basi && t4 && w4.includes(KATA.basiGalat) && status() === "VALIDATED", { basi, ditekan: t4, kata_galat: w4.includes(KATA.basiGalat), status: status() });
    // P5: the author's way out of a stale mark: what is offered on the page at VALIDATED with a stale line, then the check run again where the page says
    await buka();
    const tombolStale = await page.getByRole("button").evaluateAll((bs) => bs.map((x) => x.innerText.replace(/\s+/g, " ").trim()).filter(Boolean));
    data("tombol_saat_basi", tombolStale);
    const t5a = await tekan(KATA.periksaSekarang); await buka(); b = await baris(); data("baris_P5_sesudah_periksa", b); await foto("e2a-p5-sesudah-periksa");
    const segarLagi = b.periksa.some((x) => x.k === "FRESH");
    const t5b = await tekan(KATA.ajukan);
    const st5 = status();
    await keluar(j); await masuk("w18.kaprodi"); await buka();
    b = await baris(); data("baris_P5", b); await foto("e2a-p5-peninjau");
    P.nyatakan("E2A-P5", URL_P, t5a && segarLagi && t5b && st5 === "IN_REVIEW" && b.setujui.includes(KATA.setujui) && b.periksa.some((x) => x.k === "FRESH" && x.t === KATA.berlaku), { periksa_ditekan: t5a, segar_lagi: segarLagi, dikirim: st5, setujui: b.setujui, baris: b.periksa });
    // P6
    const t6 = await tekan(KATA.setujuiTombol); data("words_P6", (await utama()).slice(0, 1500)); await foto("e2a-p6-disetujui");
    P.nyatakan("E2A-P6", URL_P, t6 && status() === "APPROVED", { ditekan: t6, status: status() });
    await keluar(j);
  });

  // P7 (a second world; the refusal the first world cannot reach): IN_REVIEW with the author's check RUN and an ERROR open, as an older build left it
  muat("ard2-kisi", "e2a-kisi");
  const D2 = dunia();
  const K2 = (typeof D2["e2a.bab"] === "string" ? JSON.parse(D2["e2a.bab"]) : D2["e2a.bab"]).kursus;
  const sql2 = (q) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-c", q], { encoding: "utf8" });
  const st2 = () => baca(`select status from public.courses where id = '${K2}'`);
  // the owner's steps (no signed-in person: the database does not ask the author's or reviewer's rule of them), then the author's own check, as the screen runs it
  execFileSync("psql", [process.env.SUPABASE_DB_URL, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-c", `
    do $$ declare c uuid := '${K2}'; k text; begin
      foreach k in array array['STRUCTURED','VALIDATED','IN_REVIEW'] loop
        update public.courses set status = k::public.content_status where id = c;
        update public.modules set status = k::public.content_status where course_id = c;
        update public.lessons set status = k::public.content_status where module_id in (select id from public.modules where course_id = c);
        update public.items set status = k::public.content_status where lesson_id in (select l.id from public.lessons l join public.modules m on m.id = l.module_id where m.course_id = c);
      end loop;
      perform dunia.sebagai('w18.guru'); perform public.validate_course_content(c); perform public.run_mcq_quality(c); perform dunia.sebagai(null);
    end $$;`], { encoding: "utf8" });
  await j.langkah("E2A-7", "the reviewer approves a package whose check, run again, finds an ERROR", async ({ foto, data }) => {
    data("status_awal", st2());
    await masuk("w18.kaprodi");
    await page.goto(`${APP}/studio/paket/${K2}`); await page.waitForLoadState("networkidle").catch(() => {});
    const pemilih = page.locator("[data-pemilih=konteks] button[data-konteks]");
    if (new URL(page.url()).pathname === "/" && await pemilih.count() > 0) { await pemilih.first().click(); await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(1200); }
    await page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
    await page.waitForTimeout(500);
    const t7 = await tekan(KATA.setujuiTombol); const w7 = await utama(); data("words_P7", w7.slice(0, 2500)); data("jawaban_P7", await jawab()); await foto("e2a-p7-setujui-ditolak");
    P.nyatakan("E2A-P7", `/studio/paket/${K2}`, t7 && w7.includes(KATA.setujuiGalat) && st2() === "IN_REVIEW", { ditekan: t7, kata_galat: w7.includes(KATA.setujuiGalat), status: st2() });
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e2a: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E2a page walk", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e2a.jsonl", batas: [
  "the approval's refusal (CONTENT_APPROVE_CHECK_ERRORS) is reached on a page only from a state an older build left (IN_REVIEW, the check run, an ERROR open): an ERROR cannot appear with an unchanged hash, so a package marked through this build goes stale first; the seal's and publication's (…SEAL…, …PUBLISH…) cannot be reached on a page at all",
  "the author's edits between steps are the world owner's content edits (a content edit, not a guard bypass)",
  "the mark step's three-state line is read at the mark/submit/approval steps as they are drawn",
].join("; ") });
console.log(`E2a page walk: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e2a.jsonl");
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
async function keMasuk(j) {
  for (let i = 0; i < 5; i++) {
    if (new URL(j.page.url()).pathname.startsWith("/masuk") && await j.page.locator("#identitas").isVisible().catch(() => false)) return;
    await j.page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {});
    await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForTimeout(800);
  }
}

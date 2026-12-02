// AR-D · the journey assertions (plan §3 AR-D, C-4; Bob 06:25Z; the words: Daisy ARD-KATA 5de9a6f8). Like AR-A's and
// AR-C's these JUDGE: each assertion is one JSON line in <out>/ar-d.jsonl, and the walk fails (exit 1) when any is red.
//   node audit/perjalanan/ar-d.mjs           (AUDIT_LEBAR=1280,390,320 by default: all three widths)
//
//   M  «Menunggu Anda» (L-45, L-58, L-69): each decision waits in its OWNER's list, in that owner's words, and no line
//      says «nothing waits» while one does. Fixture ard-menunggu (three decisions, each pending, each asked through the
//      product's own function):
//      M1  the teacher of 8A (smp.guru8a), on /mengajar and on /mengajar/[8A]: a block headed «Menunggu Anda» with the
//          row «1 murid meminta izin melanjutkan» (menunggu.guru.lanjut: Galih's continue request), placed BEFORE
//          «Layak dikerjakan lebih dulu» when that is shown; no empty line (menunggu.kosong, nor the retired
//          mengajar.layak.kosong)
//      M2  the approver (w14.kaprodi) on /pimpinan: the block holds «1 permintaan kesempatan tambahan menunggu
//          persetujuan Anda» (menunggu.pimpinan.ulang) and, as the second person, «1 perbaikan kunci menunggu
//          konfirmasi Anda» (menunggu.koreksi); the count line («{n} keputusan menunggu Anda.») counts every row
//          together; no «Tidak ada keputusan yang menunggu Anda» (pimpinan.menunggu.nihil) and no menunggu.kosong
//      M3  the second person (w14.kaprodi) on Studio's home and in the queue (/studio/tinjau): «1 perbaikan kunci
//          menunggu konfirmasi Anda»; no studio.beranda.tak_ada_tugas on the home; the queue lists the correction
//      M4  the proposer (w14.admin) on Studio's home: nothing says a key correction waits for HER confirmation
//      M0  with nothing waiting (the world as loaded), the teacher's home: no «Menunggu Anda» row, and exactly the
//          empty line «Tidak ada yang menunggu keputusan Anda.» (menunggu.kosong: no «hari ini»)
//   R2  R-2 (§0a): on /mengajar and /mengajar/[8A] (the world as loaded: W9's open Uji Penguasaan in 8A), each running
//       assessment is named ONCE on the page, and every date on its «Sedang berjalan» row carries a label («dibuka …»,
//       and «jadwal ditutup …» or «tanpa jadwal tutup»): no bare date.
// The words are read from the screen (ID, and EN where Daisy gave it), never from a CSS class alone: AR-D's markup is
// not written yet, so the block is found by its heading's words and its rows by their own.
//
// RED FIRST: on a head before AR-D every assertion but M4 is red by itself. M4 says what must NOT be shown, which that
// head already meets, so its red is a PLANT: AUDIT_AR_D_TANAM=m4 writes the second person's line into the proposer's page
// IN THIS BROWSER ONLY, right before M4 reads it (a DOM change; no product, no database change). Never set on an
// evidence run.
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { APP, LEBAR, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const TANAM = new Set((process.env.AUDIT_AR_D_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const LABEL_M = ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)", "keadaan fiksasi: tiga keputusan menunggu pemiliknya (sintetis)"];
const JUDUL_M = /^(Menunggu Anda|Waiting for you)$/i;
const KOSONG = /Tidak ada yang menunggu keputusan Anda|Nothing is waiting on your decision/i;
const KOSONG_TEPAT = /(^|[.!?] |\n)(Tidak ada yang menunggu keputusan Anda\.|Nothing is waiting on your decision\.)/;
const NIHIL_LAMA = /Tidak ada keputusan yang menunggu Anda|No decisions are waiting for you/i;
const LANJUT = /\b1 murid meminta izin melanjutkan\b|\b1 students? asking to continue\b/i;
const ULANG_PIMPINAN = /\b1 permintaan kesempatan tambahan menunggu persetujuan Anda\b|\b1 requests? for an extra attempt waiting for your approval\b/i;
const KOREKSI = /\b1 perbaikan kunci menunggu konfirmasi Anda\b|\b1 key corrections? waiting for your confirmation\b/i;
const KOREKSI_APAPUN = /perbaikan kunci menunggu konfirmasi Anda|key corrections? waiting for your confirmation/i;
const TAK_ADA_STUDIO = /Tidak ada yang menunggu tindakan Anda di Studio|Nothing in the Studio is waiting for you/i;
const LAYAK = /^(Layak dikerjakan lebih dulu|Worth doing first)$/i;
const HITUNG = /\b(\d+|Satu|One) (keputusan menunggu Anda|decisions? (are|is) waiting for you)/i;
const BERJALAN = /^(Sedang berjalan|Currently open|Yang sedang berjalan di kelas ini|Open in this class right now)$/i;
const DIBUKA = /(dibuka|opened) \S/i;
const DITUTUP = /(jadwal ditutup|the schedule closes) \S|tanpa jadwal tutup|no scheduled close/i;
const BULAN = "(Jan|Feb|Mar|Apr|Mei|May|Jun|Jul|Agu|Aug|Sep|Okt|Oct|Nov|Des|Dec)[a-z]*";
const TANGGAL = new RegExp(`\\b\\d{1,2} ${BULAN}\\b|\\b${BULAN} \\d{1,2}\\b|\\b\\d{1,2}[.:]\\d{2}\\b|\\b(Hari ini|Today|Besok|Tomorrow)\\b`, "i");

let merahSemua = 0;

for (const lebar of LEBAR) {
  // ── the world as loaded: M0 and R2
  muatUlang();
  let D = dunia();
  const guru = D["smp.guru8a"], K = D["smp.kelas8a"];
  let j = await jalan({ perjalanan: "ar-d", lebar, zona: "WIB", nama: "AR-D · tanpa yang menunggu · R-2", label: [LABEL_M[0]] });
  let P = pemeriksa(j);
  await j.langkah("D0", "the teacher of 8A signs in, nothing waiting", async () => {
    await j.page.goto(`${APP}/masuk`); await pilihBahasa(j);
    await masukEmail(j, guru); await lewatiTur(j);
  });
  await j.langkah("M0", "the teacher's home with nothing waiting: only the empty line", async ({ foto, data }) => {
    await buka(j, "/mengajar"); await foto("m0-mengajar");
    const b = await blok(j);
    const isi = await teks(j);
    data("words", isi.slice(0, 900));
    P.nyatakan("M0", "/mengajar", !b && KOSONG_TEPAT.test(isi) && !/menunggu keputusan Anda hari ini|waiting on your decision today/i.test(isi),
      { blok: b?.teks ?? null, kosong: (isi.match(/[^.]*(Tidak ada yang menunggu|Nothing is waiting)[^.]*\.?/i) ?? [null])[0] });
  });
  for (const [id, jalur] of [["R2-beranda", "/mengajar"], ["R2-kelas", `/mengajar/${K}`]]) {
    await j.langkah(id, `R-2 on ${jalur}: each running assessment named once, every date labelled`, async ({ foto, data }) => {
      await buka(j, jalur); await foto(id);
      const r = await berjalan(j);
      data("rows", r.baris.map((x) => x.teks));
      if (!r.baris.length) { P.nyatakan(id, jalur, false, { sebab: "no «Sedang berjalan» row (W9's open Uji Penguasaan in 8A expected)", judul: r.judul }); return; }
      for (const x of r.baris) {
        const sisa = x.teks.replace(/(dibuka|opened|jadwal ditutup|the schedule closes) [^·]*/gi, "");
        const tanpaLabel = (sisa.match(TANGGAL) ?? [null])[0];
        const kali = r.kali[x.nama] ?? 0;
        P.nyatakan(id, jalur, DIBUKA.test(x.teks) && DITUTUP.test(x.teks) && !tanpaLabel && kali === 1,
          { baris: x.teks, nama: x.nama, kali_di_halaman: kali, dibuka: DIBUKA.test(x.teks), ditutup: DITUTUP.test(x.teks), tanggal_tanpa_label: tanpaLabel });
      }
    });
  }
  await j.langkah("D9", "sign out", async () => { await keluar(j); });
  await j.selesai();
  merahSemua += P.merah();

  // ── three decisions waiting, each for its owner: M1–M4
  muatUlang("ard-menunggu");
  D = dunia();
  const kaprodi = D["w14.kaprodi"], admin = D["w14.admin"];
  j = await jalan({ perjalanan: "ar-d-menunggu", lebar, zona: "WIB", nama: "AR-D · tiga keputusan menunggu", label: LABEL_M });
  P = pemeriksa(j);
  await j.langkah("M1", "the teacher of 8A: Galih's continue request in «Menunggu Anda», first, and no empty line", async ({ foto, data }) => {
    await j.page.goto(`${APP}/masuk`); await pilihBahasa(j);
    await masukEmail(j, guru); await lewatiTur(j);
    for (const [nm, jalur] of [["beranda", "/mengajar"], ["kelas", `/mengajar/${K}`]]) {
      await buka(j, jalur); await foto(`m1-${nm}`);
      const b = await blok(j);
      const isi = await teks(j);
      data(`words_${nm}`, isi.slice(0, 900));
      P.nyatakan(`M1-${nm}`, jalur, !!b && LANJUT.test(b.teks) && b.sebelumLayak !== false && !KOSONG.test(isi),
        { blok: b?.teks ?? null, sebelum_layak: b?.sebelumLayak ?? null, kosong_tampil: KOSONG.test(isi) });
    }
    await keluar(j);
  });
  await j.langkah("M2", "the approver on /pimpinan: the retake request and the key correction, counted together", async ({ foto, data }) => {
    await masukEmail(j, kaprodi); await lewatiTur(j);
    await buka(j, "/pimpinan", /Saya memimpin bagian sekolah|I lead part of the school/); await foto("m2-pimpinan");
    const b = await blok(j);
    const isi = await teks(j);
    data("words", isi.slice(0, 1200));
    const baris = b ? b.baris.map((x) => Number((x.match(/^(\d+) /) ?? [0, 0])[1])).filter((n) => n > 0) : [];
    const jumlah = baris.reduce((a, n) => a + n, 0);
    const h = isi.match(HITUNG);
    const n = h ? (/^(Satu|One)$/i.test(h[1]) ? 1 : Number(h[1])) : null;
    P.nyatakan("M2", "/pimpinan", !!b && ULANG_PIMPINAN.test(b.teks) && KOREKSI.test(b.teks) && n !== null && n === jumlah
      && !NIHIL_LAMA.test(isi) && !KOSONG.test(isi),
      { blok: b?.teks ?? null, baris_dihitung: baris, baris_jumlah: jumlah, baris_hitung: h?.[0] ?? null, nihil_tampil: NIHIL_LAMA.test(isi) || KOSONG.test(isi) });
  });
  await j.langkah("M3", "the second person on Studio's home and in the queue", async ({ foto, data }) => {
    await buka(j, "/studio", /Saya mengajar|I teach/); await foto("m3-studio");
    const isi = await teks(j);
    data("words_studio", isi.slice(0, 900));
    P.nyatakan("M3-beranda", "/studio", KOREKSI.test(isi) && !TAK_ADA_STUDIO.test(isi),
      { koreksi: (isi.match(KOREKSI_APAPUN) ?? [null])[0], tak_ada_tampil: TAK_ADA_STUDIO.test(isi) });
    await buka(j, "/studio/tinjau", /Saya mengajar|I teach/); await foto("m3-antrean");
    const q = await teks(j);
    data("words_queue", q.slice(0, 900));
    const tautan = await j.page.locator(`main a[href*="/studio/tinjau/kunci/${D["ard.koreksi"]}"]`).count();
    P.nyatakan("M3-antrean", "/studio/tinjau", KOREKSI.test(q) && tautan === 1,
      { koreksi: (q.match(KOREKSI_APAPUN) ?? [null])[0], tautan_ke_koreksi: tautan });
    await keluar(j);
  });
  await j.langkah("M4", "the proposer: nothing waits for her own confirmation", async ({ foto, data }) => {
    await masukEmail(j, admin); await lewatiTur(j);
    await buka(j, "/studio", /Saya mengajar|I teach/);
    if (TANAM.has("m4")) await j.page.evaluate(() => { const p = document.createElement("p"); p.textContent = "1 perbaikan kunci menunggu konfirmasi Anda"; document.querySelector("main")?.prepend(p); });
    await foto("m4-studio-pengusul");
    const isi = await teks(j);
    data("words", isi.slice(0, 900));
    P.nyatakan("M4", "/studio (pengusul)", !KOREKSI_APAPUN.test(isi), { tanam: TANAM.has("m4"), koreksi: (isi.match(KOREKSI_APAPUN) ?? [null])[0] });
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-d: ${merahSemua} red assertion(s)`);
process.exit(merahSemua ? 1 : 0);

function pemeriksa(j) {
  const berkas = join(j.out, "ar-d.jsonl");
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

async function teks(j) { return RAPI(await j.page.locator("main").first().innerText().catch(() => "")); }

/** Go to a page; a person with two roles is asked where to go first, and the walk chooses the role that page belongs to (as J7). */
async function buka(j, jalur, peran = null) {
  const { page } = j;
  await page.goto(`${APP}${jalur}`); await page.waitForLoadState("networkidle").catch(() => {});
  if (peran && /Mau ke mana hari ini|Where would you like to go today/i.test(await teks(j))) {
    const pintu = page.locator("button, a", { hasText: peran }).first();
    if (await pintu.count()) {
      await pintu.click();
      await page.waitForURL((u) => u.pathname !== "/", { timeout: 20000 }).catch(() => {});
      await page.waitForLoadState("networkidle").catch(() => {});
      if (!new URL(page.url()).pathname.startsWith(jalur)) { await page.goto(`${APP}${jalur}`); await page.waitForLoadState("networkidle").catch(() => {}); }
    }
  }
  await page.waitForTimeout(500);
  await lewatiTur(j);
  const mengerti = page.getByRole("button", { name: /^(Mengerti|Got it|OK)$/i }).first();
  if (await mengerti.isVisible().catch(() => false)) { await mengerti.click().catch(() => {}); await page.waitForTimeout(300); }
}

/** The «Menunggu Anda» block: the element whose own words are its heading, and its parent's rows; null when none. */
async function blok(j) {
  return j.page.evaluate(([judul, layak]) => {
    const re = new RegExp(judul, "i"), reL = new RegExp(layak, "i");
    const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim();
    const semua = [...document.querySelectorAll("main *")];
    const h = semua.find((e) => re.test(rapi(e.textContent)) && ![...e.children].some((c) => re.test(rapi(c.textContent))));
    if (!h) return null;
    let wadah = h.parentElement;
    while (wadah && wadah.tagName !== "MAIN" && rapi(wadah.innerText) === rapi(h.innerText)) wadah = wadah.parentElement;
    const l = semua.find((e) => reL.test(rapi(e.textContent)) && ![...e.children].some((c) => reL.test(rapi(c.textContent))));
    const baris = [...wadah.querySelectorAll("a, li, p, .pin-row")].map((e) => rapi(e.innerText)).filter((t) => /^\d+ /.test(t));
    return {
      teks: rapi(wadah.innerText),
      baris: [...new Set(baris)],
      sebelumLayak: l ? !!(h.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING) : null,
    };
  }, [JUDUL_M.source, LAYAK.source]);
}

/** The «Sedang berjalan» rows, and how many times each row's assessment is named anywhere in main. */
async function berjalan(j) {
  return j.page.evaluate((judul) => {
    const re = new RegExp(judul, "i");
    const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim();
    const h = [...document.querySelectorAll("main h2, main h3")].find((e) => re.test(rapi(e.textContent)));
    if (!h) return { judul: null, baris: [], kali: {} };
    const rows = [...h.parentElement.querySelectorAll(".pin-row, li")];
    const baris = rows.map((r) => {
      const t = rapi(r.innerText);
      const nama = rapi(r.querySelector(".pin-title")?.innerText ?? t).split(" · ")[0];
      return { teks: t, nama };
    });
    const main = rapi(document.querySelector("main").innerText);
    const kali = {};
    for (const b of baris) kali[b.nama] = main.split(b.nama).length - 1;
    return { judul: rapi(h.textContent), baris, kali };
  }, BERJALAN.source);
}

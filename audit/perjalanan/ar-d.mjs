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
//      M5  a HELD sitting (fixture ard-ditahan, on a fresh world: Galih's account suspended and the suspension lifted,
//          his open Uji Penguasaan still held, its release the teacher's decision): the teacher of 8A, on /mengajar and
//          /mengajar/[8A], a «Menunggu Anda» block with «1 pengerjaan ditahan, menunggu keputusan Anda»
//          (menunggu.guru.lepas), before «Layak dikerjakan lebih dulu», and no empty line
//      MF  kind F (Bob 06:58Z: in AR-D once Sharon rules it clean; she has, Second Eye 07:02Z): an integrity observation (fixture
//          ard-integritas: Galih's recovery on a second session, allowed by his teacher) waits for SMP Cendekia's head
//          of department (smp.wakasek, CAN_REVIEW_INTEGRITY): on Studio's home «1 catatan integritas menunggu tinjauan
//          Anda» (menunggu.integritas), naming no learner, on Studio's home and in /pimpinan Bagian A (the count line
//          equal to the rows' sum there too); studio.integritas.kosong not shown on /studio/integritas; the teacher
//          (not a reviewer) shows no such line; D-4: the learner's name, the reason and the observation's kind appear
//          nowhere on the reviewer's home or in the /pimpinan block; D-3: a reviewer with the same capability in another
//          school (w14.kaprodi) sees no integrity row on Studio or /pimpinan
//      M6  the teacher who only REQUESTED a retake (j3.guru, fixture ard-menunggu) has no retake row on /mengajar: the
//          teacher's retake kind is dropped (Bob, Sharon, Daisy). A must-not: red first by its plant (m6)
//      M7  L-83 (Daisy §5, check 4): the teacher of 8A, author of W12's draft package, on its page: the head says
//          «Perlu tindakan» and explains «Langkah berikutnya, «{langkah}», menunggu Anda.» with the step named; never
//          the old «Ada yang bisa Anda selesaikan sekarang di Studio.»
//      M0  with nothing waiting (the world as loaded), the teacher's home: no «Menunggu Anda» row, and exactly the
//          empty line «Tidak ada yang menunggu keputusan Anda.» (menunggu.kosong: no «hari ini»)
//   R2-kartu  R-2 on the class card (Daisy ARD-WALK M4; Bob 7 Dec 03:20Z): with three or more running assessments in 8A (the
//       world as loaded; fewer is red, a world that cannot show the fault), the 8A card on /mengajar shows no per-assessment
//       fraction («2/6 …») and NO «… — {n} murid» line at all. FINAL SHAPE (Daisy 7 Dec 03:58Z, **APPROVED**, built in 608d9389): each
//       running row in «Sedang berjalan» carries its one fraction and, when learners are short of it, exactly one «Lihat murid yang belum
//       mengumpulkan — {n} murid» whose n is that row's OWN count (the roster less those who submitted THAT assessment), the row opening
//       its «Siapa»; a row with none short, and a closed-window held row, draw none
//   K1  Daisy ARD-WALK M1 (Bob 03:20Z): ONE «Menunggu Anda» shape: its label the same size, case, spacing and weight on every
//       surface that draws it (teacher home and class page, Studio home); on /pimpinan no label (K1-pimpinan: the count line
//       says it) and a gap before the next line; on the Studio queue no block at all (K1-antrean; Daisy C6)
//   K3  Daisy ARD-WALK M3: on the class page the block leaves the same space before what follows as on the home
//       THRESHOLDS (**APPROVED**, Daisy 7 Dec 03:58Z, «fine, keep»): 16 px from the label to the next line (K1-pimpinan), and 24 px or
//       more after the block on the class page, within 16 px of the home's (K3). M2 (K2) is drawn or not by KIND (a decision card of kind
//       «keputusan»), never by position (Daisy, same message)
//   T-* the owner's route links (Bob 03:09Z; targets as the builder agreed them with Daisy, 03:30Z): every non-zero row is a
//       link to its kind's target with no id in its URL, at least 44 px, opening for its caller with its anchor; lepas and
//       lanjut → /mengajar#berjalan, whose first row is marked and opens that assessment's «Siapa» (see rute())
//   MT  a held sitting on an assignment whose window has CLOSED (fixture ard-ditahan-tutup; Bob 03:49Z, Sharon 02:55Z Q1): the
//       teacher's «Menunggu Anda» counts it (lepas 1), «Sedang berjalan» lists the closed assignment with the held pill and its
//       marker «1 menunggu keputusan Anda», first, and the count and the markers agree (TB-MT); the row's link opens (T-MT)
//   TB-* the count and «Sedang berjalan» agree: the markers (data-menunggu-baris) sum to the block's lepas+lanjut, marked rows first
//   TWO Bob 04:16Z (fixtures ard-menunggu + ard-dua-asesmen): 8A's teacher with decisions waiting in TWO assessments: on
//       /mengajar#berjalan the «Sedang berjalan» heading lands visible below the sticky header; the markers sum to the
//       block's lepas+lanjut; two assessments are marked, each row opens its own «Siapa», and that page lists who waits
//   K4  Daisy 04:45Z: a visible focus ring (outline or shadow) on a block row and on a count row in «Sedang berjalan», reached
//       by keyboard (captures fokus-blok, fokus-baris), and every «Sedang berjalan» row at least 44 px tall
//   STATED LIMIT (Bob 04:42Z): the plain-text case (a reader who holds the authority that counted a row but no page to
//   open) has no seeded caller, so this walk does not assert it; it is covered at unit level (ARD-A10 over six readers,
//   ARD-A12 renders a routeless row as plain text).
//   ANC the three anchors AR-D links to (Bob 05:27Z, 06:06Z): /mengajar#berjalan (ANC-berjalan, in TWO's part),
//       /pimpinan?kesempatan=buka#kesempatan (ANC-kesempatan, the approver) and /pimpinan#pin-antre (ANC-pin-antre, the head
//       of school, part KP with fixtures ard-integritas + ard-keputusan): the heading starts at or below the bottom of the
//       sticky bar and ends inside the viewport, at every width; precondition: the reader's count for that kind is non-zero
//   K2  Daisy ARD-WALK M2: on /pimpinan «PINTAR mengusulkan, manusia memutuskan.» only under real decision cards, never
//       right under the AR-D rows (none of these fixtures has a decision card, so it does not appear)
//   R2  R-2 (§0a): on /mengajar and /mengajar/[8A] (the world as loaded: W9's open Uji Penguasaan in 8A), each running
//       assessment is named ONCE on the page, and every date on its «Sedang berjalan» row carries a label («dibuka …»,
//       and «jadwal ditutup …» or «tanpa jadwal tutup»): no bare date.
// The words are read from the screen (ID, and EN where Daisy gave it), never from a CSS class alone: AR-D's markup is
// not written yet, so the block is found by its heading's words and its rows by their own.
//
// RED FIRST: on a head before AR-D every assertion but M4, M6, MF-antrean, MF-bukan-pemilik and MF-lain-sekolah-* is
// red by itself. Those say what
// must NOT be shown, which that head already meets, so their red is a PLANT: AUDIT_AR_D_TANAM=m4,m6,mf (mf: the queue's empty line, the
// teacher's and the other school's integrity row) writes the
// forbidden line into that reader's page IN THIS BROWSER ONLY, right before the check reads it (a DOM change; no product, no database change). Never set on an
// evidence run.
import { appendFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";
import { join } from "node:path";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const ULANG_APAPUN = /permintaan kesempatan tambahan menunggu|requests? for an extra attempt waiting/i;
const TANAM = new Set((process.env.AUDIT_AR_D_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const LABEL_M = ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)", "keadaan fiksasi: tiga keputusan menunggu pemiliknya (sintetis)"];
const JUDUL_M = /^(Menunggu Anda|Waiting for you)$/i;
const KOSONG = /Tidak ada yang menunggu keputusan Anda|Nothing is waiting on your decision/i;
const KOSONG_TEPAT = /(^|[.!?] |\n)(Tidak ada yang menunggu keputusan Anda\.|Nothing is waiting on your decision\.)/;
const NIHIL_LAMA = /Tidak ada keputusan yang menunggu Anda|No decisions are waiting for you/i;
const DITAHAN = /\b1 pengerjaan ditahan, menunggu keputusan Anda\b|\b1 held sittings? waiting for your decision\b/i;
const INTEGRITAS = /\b1 catatan integritas menunggu tinjauan Anda\b|\b1 integrity notes? waiting for your review\b/i;
const ALASAN_F = "Sintetis: perangkat murid diganti (dunia audit AR-D).";   // the teacher's reason in fixture ard-integritas
const INTEGRITAS_APAPUN = /catatan integritas menunggu tinjauan Anda|integrity notes? waiting for your review/i;
const LANJUT = /\b1 murid meminta izin melanjutkan\b|\b1 students? asking to continue\b/i;
const ULANG_PIMPINAN = /\b1 permintaan kesempatan tambahan menunggu persetujuan Anda\b|\b1 requests? for an extra attempt waiting for your approval\b/i;
const KOREKSI = /\b1 perbaikan kunci menunggu konfirmasi Anda\b|\b1 key corrections? waiting for your confirmation\b/i;
const KOREKSI_APAPUN = /perbaikan kunci menunggu konfirmasi Anda|key corrections? waiting for your confirmation/i;
const TAK_ADA_STUDIO = /Tidak ada yang menunggu tindakan Anda di Studio|Nothing in the Studio is waiting for you/i;
const LAYAK = /^(Layak dikerjakan lebih dulu|Worth doing first)$/i;
const BELUM_AKSI = /Lihat murid yang belum mengumpulkan|See (the )?learners who have not submitted/gi;
// the waiting states on «Siapa»: a held sitting «Ditahan · menunggu keputusan Anda», a continue request «minta lanjut setelah masuk lagi»
const MENUNGGU_SIAPA = /menunggu keputusan Anda|minta lanjut|waiting for your decision|asks? to continue/i;
const SIAPA = /^\/mengajar\/[0-9a-f-]{36}\/siapa\?penugasan=[0-9a-f-]{36}$/;
const MENGUSULKAN = /PINTAR mengusulkan, manusia memutuskan|PINTAR proposes, people decide/i;
const TUJUAN = {
  lepas: /^\/mengajar#berjalan$/, lanjut: /^\/mengajar#berjalan$/,
  ulang: /^\/pimpinan\?kesempatan=buka#kesempatan$|^\/konfigurasi\/kesempatan/, keputusan: /^\/pimpinan#pin-antre$/,
  koreksi: /^\/studio\/tinjau$/, integritas: /^\/studio\/integritas$/,
};
const ADA_ID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/i;
const BELUM_TERSEDIA = /Halaman ini belum tersedia untuk akun Anda|not available for your account/i;
const HITUNG = /\b(\d+|Satu|One) (keputusan menunggu Anda|decisions? (are|is) waiting for you)/i;
const BERJALAN = /^(Sedang berjalan|Currently open|Yang sedang berjalan di kelas ini|Open in this class right now)$/i;
const DIBUKA = /(dibuka|opened) \S/i;
const DITUTUP = /(jadwal ditutup|the schedule closes) \S|tanpa jadwal tutup|no scheduled close/i;
const BULAN = "(Jan|Feb|Mar|Apr|Mei|May|Jun|Jul|Agu|Aug|Sep|Okt|Oct|Nov|Des|Dec)[a-z]*";
const TANGGAL = new RegExp(`\\b\\d{1,2} ${BULAN}\\b|\\b${BULAN} \\d{1,2}\\b|\\b\\d{1,2}[.:]\\d{2}\\b|\\b(Hari ini|Today|Besok|Tomorrow)\\b`, "i");


// the walk's gate (gerbang.mjs) and its evidence package (paket.mjs): Bob 6 Dec 22:57Z
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); }
catch (e) { console.error(e.message); process.exit(3); }
// the world's load resets the database to this product's migrations: each load is checked right after (INFRA (migrations))
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
let merahSemua = 0;

for (const lebar of LEBAR) {
  // ── the world as loaded: M0 and R2
  muat();
  let D = dunia();
  // every world load makes new ids: guru and K are read again after each load (a stale K opened a class the teacher
  // no longer has, «Halaman ini belum tersedia», and turned M1-kelas and M5-kelas red for the harness's reason)
  let guru = D["smp.guru8a"], K = D["smp.kelas8a"];
  const BENTUK = {};   // the block's shape per surface this width (Daisy M1, M3), compared after the last part
  const segar = () => { D = dunia(); guru = D["smp.guru8a"]; K = D["smp.kelas8a"]; };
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
        const sisa = x.teks.replace(/(dibuka|opened|jadwal ditutup|the schedule closes) [^·]*/gi, "").replace(/^(Uji Cepat|Quick Assessment) · [^·]*/i, "");
        const tanpaLabel = (sisa.match(TANGGAL) ?? [null])[0];
        const kali = r.kali[x.nama] ?? 0;
        // a Uji Cepat's title holds its opening time, so it carries no second «dibuka» (Daisy 1281d695 §3)
        const cepat = /^(Uji Cepat|Quick Assessment) · /i.test(x.nama + " · ") || /^(Uji Cepat|Quick Assessment) · /i.test(x.teks);
        P.nyatakan(id, jalur, (cepat || DIBUKA.test(x.teks)) && DITUTUP.test(x.teks) && !tanpaLabel && kali === 1,
          { baris: x.teks, nama: x.nama, kali_di_halaman: kali, dibuka: DIBUKA.test(x.teks), ditutup: DITUTUP.test(x.teks), tanggal_tanpa_label: tanpaLabel });
      }
    });
  }
  // R-2 on the class card (Daisy M4; Bob 03:20Z): the card keeps one count line and no per-assessment fraction. The world as
  // loaded has several running assessments in 8A at once; with fewer than three it cannot show the fault, so that is red too
  await j.langkah("R2-kartu", "R-2 on the class card and its rows: no fraction or action on the card; each row its own action", async ({ foto, data }) => {
    await buka(j, "/mengajar"); await foto("r2-kartu");
    const kartu = await j.page.evaluate((kid) => {
      const a = document.querySelector(`main [data-tur="kelas"] a[href$="/mengajar/${kid}"]`);
      return a ? a.innerText.replace(/\s+/g, " ").trim() : null;
    }, K);
    const tb = (await tandaBerjalan(j)) ?? [];
    const di8A = tb.filter((x) => /· 8A\b/.test(x.teks));
    const pecahan = kartu ? (kartu.match(/\d+\s*\/\s*\d+/g) ?? []) : null;
    const aksiKartu = kartu ? (kartu.match(BELUM_AKSI) ?? []).length : null;
    // each running row: one fraction; with learners short (dari - kumpul > 0) exactly one action whose n is that number,
    // saying it, and the row opens its own «Siapa»; a row with none short, or with no fraction, draws no action
    const baris = di8A.map((x) => {
      const kurang = x.pecahan ? x.pecahan.dari - x.pecahan.kumpul : 0;
      const ok = x.pecahan_kali === 1 && SIAPA.test(x.href ?? "") && (kurang > 0
        ? x.belum.length === 1 && x.belum[0].n === kurang && new RegExp(`— ${kurang} (murid|learners?)`).test(x.belum[0].teks)
        : x.belum.length === 0);
      return { ok, kurang, belum: x.belum, pecahan_kali: x.pecahan_kali, href: x.href, teks: x.teks.slice(0, 120) };
    });
    data("words_kartu", kartu);
    P.nyatakan("R2-kartu", "/mengajar", di8A.length >= 3 && kartu !== null && pecahan.length === 0 && aksiKartu === 0 && baris.every((x) => x.ok),
      { berjalan_di_8A: di8A.length, kartu, pecahan, aksi_di_kartu: aksiKartu, baris, ...(di8A.length < 3 ? { sebab: "fewer than three running assessments in 8A: the world cannot show the fault" } : {}) });
  });
  await j.langkah("M7", "L-83: Dimas's W12 draft package, its head in «Perlu tindakan», names its next step", async ({ foto, data }) => {
    await buka(j, `/studio/paket/${encodeURIComponent(D["w12.paket"].kursus)}`, /Saya mengajar|I teach/); await foto("m7-paket");
    const isi = await teks(j);
    data("words", isi.slice(0, 900));
    const lencana = /Perlu tindakan|Needs action/i.test(isi);
    const jelas = (isi.match(/[^.]*(Langkah berikutnya, «[^»]+», menunggu Anda\.|The next step, «[^»]+», is waiting for you\.)/i) ?? [null])[0];
    const lama = /Ada yang bisa Anda selesaikan sekarang di Studio|There is something you can finish now in the Studio/i.test(isi);
    // the state itself is the precondition: a head not in «Perlu tindakan» is no evidence either way
    P.nyatakan("M7", "/studio/paket/[W12]", lencana && !!jelas && !lama, { perlu_tindakan: lencana, langkah_disebut: jelas, kalimat_lama: lama });
  });
  await j.langkah("D9", "sign out", async () => { await keluar(j); });
  await j.selesai();
  merahSemua += P.merah();

  // ── three decisions waiting, each for its owner: M1–M4
  muat("ard-menunggu");
  segar();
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
      P.nyatakan(`M1-${nm}`, jalur, !!b && !b.n_tak_cocok && LANJUT.test(b.teks) && b.sebelumLayak !== false && !KOSONG.test(isi),
        { blok: b?.teks ?? null, sebelum_layak: b?.sebelumLayak ?? null, kosong_tampil: KOSONG.test(isi) });
      const g = await bentuk(j); BENTUK[`M1-${nm}`] = g;
      if (nm === "beranda") nyatakanTanda(P, "TB-M1", "/mengajar", g, await tandaBerjalan(j));
      await rute(j, P, `T-M1-${nm}`, jalur, g);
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
    P.nyatakan("M2", "/pimpinan", !!b && !b.n_tak_cocok && ULANG_PIMPINAN.test(b.teks) && KOREKSI.test(b.teks) && n !== null && n === jumlah
      && !NIHIL_LAMA.test(isi) && !KOSONG.test(isi),
      { blok: b?.teks ?? null, baris_dihitung: baris, baris_jumlah: jumlah, baris_hitung: h?.[0] ?? null, nihil_tampil: NIHIL_LAMA.test(isi) || KOSONG.test(isi) });
    // Daisy M1: on /pimpinan the count line already says «menunggu Anda», so the block draws no label, and the next line
    // does not run on from its last row
    const g = await bentuk(j);
    P.nyatakan("K1-pimpinan", "/pimpinan", g.ada && g.label === null && g.baris.length > 0 && (g.jarak_sesudah === null || g.jarak_sesudah >= 16),
      { label: g.label ?? null, jarak_sesudah: g.jarak_sesudah ?? null, sesudah: g.sesudah ?? null });
    // Daisy M2: «PINTAR mengusulkan, manusia memutuskan.» only under real decision cards; there are none here
    P.nyatakan("K2-pimpinan", "/pimpinan", !MENGUSULKAN.test(g.sesudah ?? "") && (g.baris.some((x) => x.jenis === "keputusan") || !MENGUSULKAN.test(isi)),
      { sesudah: g.sesudah ?? null, kalimat_tampil: MENGUSULKAN.test(isi) });
    await rute(j, P, "T-M2", "/pimpinan", g);
    // ANC: where the ulang row's link lands (/pimpinan?kesempatan=buka#kesempatan); precondition: the approver's ulang count is non-zero
    const ulangBaris = (g.baris ?? []).find((x) => x.jenis === "ulang" && x.n > 0);
    if (!ulangBaris?.href) P.nyatakan("ANC-kesempatan", "/pimpinan", false, { sebab: "precondition: the approver reads no ulang row with a link" });
    else {
      await j.page.goto(`${APP}${ulangBaris.href}`);
      const a = await jangkarDi(j, "kesempatan"); await foto("anc-kesempatan");
      P.nyatakan("ANC-kesempatan", ulangBaris.href, !!a?.terlihat, { ulang_n: ulangBaris.n, jangkar: a });
    }
  });
  await j.langkah("M3", "the second person on Studio's home and in the queue", async ({ foto, data }) => {
    await buka(j, "/studio", /Saya mengajar|I teach/); await foto("m3-studio");
    const isi = await teks(j);
    data("words_studio", isi.slice(0, 900));
    P.nyatakan("M3-beranda", "/studio", KOREKSI.test(isi) && !TAK_ADA_STUDIO.test(isi),
      { koreksi: (isi.match(KOREKSI_APAPUN) ?? [null])[0], tak_ada_tampil: TAK_ADA_STUDIO.test(isi) });
    BENTUK["M3-studio"] = await bentuk(j);
    await rute(j, P, "T-M3-beranda", "/studio", BENTUK["M3-studio"]);
    await buka(j, "/studio/tinjau", /Saya mengajar|I teach/); await foto("m3-antrean");
    const q = await teks(j);
    data("words_queue", q.slice(0, 900));
    const tautan = await j.page.locator(`main a[href*="/studio/tinjau/kunci/${D["ard.koreksi"]}"]`).count();
    // Daisy C6 (ARD-KATA §4 amended): the queue's own heading and card say it; the block is not drawn here. The queue lists
    // the correction (its link), whatever sentence its card uses
    P.nyatakan("M3-antrean", "/studio/tinjau", tautan === 1, { koreksi: (q.match(KOREKSI_APAPUN) ?? [null])[0], tautan_ke_koreksi: tautan });
    const gq = await bentuk(j);
    P.nyatakan("K1-antrean", "/studio/tinjau", !gq.ada && !(await blok(j)), { blok: gq.ada ? gq : null });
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
  await j.langkah("M6", "the teacher who only requested the retake: no retake row on /mengajar", async ({ foto, data }) => {
    await masukEmail(j, D["j3.guru"]); await lewatiTur(j);
    await buka(j, "/mengajar", /Saya mengajar|I teach/);
    if (TANAM.has("m6")) await j.page.evaluate(() => { const p = document.createElement("p"); p.textContent = "1 permintaan kesempatan tambahan menunggu keputusan Anda"; document.querySelector("main")?.prepend(p); });
    await foto("m6-mengajar-peminta");
    const isi = await teks(j);
    data("words", isi.slice(0, 900));
    P.nyatakan("M6", "/mengajar (peminta)", !ULANG_APAPUN.test(isi), { tanam: TANAM.has("m6"), baris: (isi.match(ULANG_APAPUN) ?? [null])[0] });
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();

  // ── a held sitting waiting for its teacher: M5
  muat("ard-ditahan");
  segar();
  j = await jalan({ perjalanan: "ar-d-ditahan", lebar, zona: "WIB", nama: "AR-D · pengerjaan ditahan",
    label: [LABEL_M[0], "keadaan fiksasi: pengerjaan ditahan, menunggu keputusan guru (sintetis)"] });
  P = pemeriksa(j);
  await j.langkah("M5", "the teacher of 8A: Galih's held sitting in «Menunggu Anda», first, and no empty line", async ({ foto, data }) => {
    await j.page.goto(`${APP}/masuk`); await pilihBahasa(j);
    await masukEmail(j, guru); await lewatiTur(j);
    for (const [nm, jalur] of [["beranda", "/mengajar"], ["kelas", `/mengajar/${K}`]]) {
      await buka(j, jalur); await foto(`m5-${nm}`);
      const b = await blok(j);
      const isi = await teks(j);
      data(`words_${nm}`, isi.slice(0, 900));
      P.nyatakan(`M5-${nm}`, jalur, !!b && !b.n_tak_cocok && DITAHAN.test(b.teks) && b.sebelumLayak !== false && !KOSONG.test(isi),
        { blok: b?.teks ?? null, sebelum_layak: b?.sebelumLayak ?? null, kosong_tampil: KOSONG.test(isi) });
      const g = await bentuk(j); BENTUK[`M5-${nm}`] = g;
      if (nm === "beranda") nyatakanTanda(P, "TB-M5", "/mengajar", g, await tandaBerjalan(j));
      await rute(j, P, `T-M5-${nm}`, jalur, g);
    }
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();

  // ── a held sitting on an assignment whose window has CLOSED (Bob 03:49Z; the builder 03:30Z; Sharon 02:55Z Q1): the count
  //    and «Sedang berjalan» agree. The closed assignment is listed there with the held pill and its marker, first, and the
  //    count's link reaches it. Fixture ard-ditahan-tutup, on a fresh world
  muat("ard-ditahan-tutup");
  segar();
  j = await jalan({ perjalanan: "ar-d-ditahan-tutup", lebar, zona: "WIB", nama: "AR-D · pengerjaan ditahan, jendela tertutup",
    label: [LABEL_M[0], "keadaan fiksasi: pengerjaan ditahan pada penugasan yang jendelanya sudah tertutup (sintetis)"] });
  P = pemeriksa(j);
  await j.langkah("MT", "the teacher of 8A: Galih's held sitting on a closed assignment, counted and listed under «Sedang berjalan»", async ({ foto, data }) => {
    await j.page.goto(`${APP}/masuk`); await pilihBahasa(j);
    await masukEmail(j, guru); await lewatiTur(j);
    await buka(j, "/mengajar"); await foto("mt-beranda");
    const g = await bentuk(j);
    const tb = await tandaBerjalan(j);
    data("words", (await teks(j)).slice(0, 900));
    const ditahan = (tb ?? []).filter((x) => x.ditahan && x.n > 0);
    nyatakanTanda(P, "TB-MT", "/mengajar", g, tb, { baris_ditahan_bertanda: ditahan.length === 1, lepas_dihitung: (g.baris ?? []).some((x) => x.jenis === "lepas" && x.n === 1) });
    await j.page.goto(`${APP}/mengajar#berjalan`); await foto("mt-berjalan");
    await rute(j, P, "T-MT", "/mengajar", g);
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();

  // ── waiting decisions in TWO assessments (Bob 04:16Z): the two-step route accounts for the count. Fixtures ard-menunggu
  //    (Galih's continue request, Uji Penguasaan) and ard-dua-asesmen (Hana's held sitting, Pemetaan Awal), fresh world
  muat("ard-menunggu", "ard-dua-asesmen");
  segar();
  j = await jalan({ perjalanan: "ar-d-dua", lebar, zona: "WIB", nama: "AR-D · keputusan menunggu di dua asesmen",
    label: [LABEL_M[0], "keadaan fiksasi: keputusan menunggu guru di dua asesmen (sintetis)"] });
  P = pemeriksa(j);
  await j.langkah("TWO", "8A's teacher, decisions waiting in two assessments: the anchor, the markers and each row's «Siapa»", async ({ foto, data }) => {
    await j.page.goto(`${APP}/masuk`); await pilihBahasa(j);
    await masukEmail(j, guru); await lewatiTur(j);
    await buka(j, `/mengajar/${K}`);
    await buka(j, "/mengajar"); const g = await bentuk(j);
    await j.page.goto(`${APP}/mengajar#berjalan`); await j.page.waitForTimeout(400); await foto("two-berjalan");
    const jangkar = await jangkarDi(j, "berjalan");
    const tb = (await tandaBerjalan(j)) ?? [];
    const bertanda = tb.filter((x) => x.n > 0);
    const terlihat = !!jangkar?.terlihat;
    // each marked row opens its own assessment's «Siapa», and that page lists a learner who waits
    const nama = [D["w9.murid"]?.nama, D["j2.murid"]?.nama].filter(Boolean);
    const siapa = [];
    for (const x of bertanda) {
      await j.page.goto(`${APP}${x.href}`);
      // the list renders after load: wait for a name, then read (a read at load saw an empty list)
      await j.page.locator("main").getByText(new RegExp(nama.join("|"))).first().waitFor({ timeout: 8000 }).catch(() => {});
      const isi = await teks(j);
      siapa.push({ href: x.href, nama_tampil: nama.filter((n) => isi.includes(n)), keadaan_menunggu: MENUNGGU_SIAPA.test(isi), ke_siapa: SIAPA.test(x.href ?? "") });
    }
    if (bertanda[0]) { await j.page.goto(`${APP}${bertanda[0].href}`); await foto("two-siapa"); }
    const semuaNama = nama.every((n) => siapa.some((x) => x.nama_tampil.includes(n)));
    const penugasan = new Set(bertanda.map((x) => (x.href ?? "").split("penugasan=")[1]));
    data("words", tb.map((x) => x.teks).join(" | ").slice(0, 900));
    nyatakanTanda(P, "TWO", "/mengajar#berjalan", g, tb, {
      dua_asesmen_bertanda: bertanda.length >= 2 && penugasan.size >= 2,
      judul_terlihat_di_bawah_header: terlihat,
      tiap_siapa_memuat_yang_menunggu: siapa.length > 0 && siapa.every((x) => x.ke_siapa && x.nama_tampil.length > 0 && x.keadaan_menunggu) && semuaNama,
    });
    data("jangkar", JSON.stringify(jangkar)); data("siapa", JSON.stringify(siapa));
    P.nyatakan("ANC-berjalan", "/mengajar#berjalan", !!jangkar?.terlihat && g.baris.some((x) => ["lepas", "lanjut"].includes(x.jenis) && x.n > 0), { jangkar });
    // Daisy 04:45Z: the visible focus ring on one block row and one count row (reached by keyboard, so :focus-visible
    // applies), and the touch size of the running rows
    await buka(j, "/mengajar");
    const cincin = async (selektor, nm) => {
      await j.page.locator(selektor).first().focus();
      await j.page.keyboard.press("Shift+Tab"); await j.page.keyboard.press("Tab");
      await foto(`fokus-${nm}`);
      return j.page.evaluate((sel) => {
        const e = document.querySelector(sel);
        if (!e || document.activeElement !== e) return { fokus: false };
        const c = getComputedStyle(e);
        const garis = c.outlineStyle !== "none" && parseFloat(c.outlineWidth) > 0;
        const bayangan = !!c.boxShadow && c.boxShadow !== "none";
        return { fokus: true, terlihat: garis || bayangan, outline: `${c.outlineStyle} ${c.outlineWidth} ${c.outlineColor}`, bayangan: c.boxShadow.slice(0, 80), tinggi: Math.round(e.getBoundingClientRect().height) };
      }, selektor);
    };
    const fBlok = await cincin("main [data-menunggu-anda] a", "blok");
    const fHitung = await cincin("main #berjalan a.pin-row:has([data-menunggu-baris])", "baris");
    const tinggiBaris = await j.page.$$eval("main #berjalan a.pin-row", (as) => as.map((a) => Math.round(a.getBoundingClientRect().height)));
    P.nyatakan("K4", "/mengajar", !!fBlok.fokus && fBlok.terlihat && !!fHitung.fokus && fHitung.terlihat && tinggiBaris.length >= 4 && tinggiBaris.every((t) => t >= 44),
      { blok: fBlok, baris_hitung: fHitung, tinggi_baris_berjalan: tinggiBaris });
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();

  // ── kind F (Sharon: on Studio and /pimpinan Bagian A, for CAN_REVIEW_INTEGRITY only; Second Eye 07:02Z)
  {
    muat("ard-integritas");
    segar();
    const peninjau = D["smp.wakasek"], galih = D["w9.murid"];
    j = await jalan({ perjalanan: "ar-d-integritas", lebar, zona: "WIB", nama: "AR-D · catatan integritas menunggu",
      label: [LABEL_M[0], "keadaan fiksasi: satu catatan integritas menunggu tinjauan (sintetis)"] });
    P = pemeriksa(j);
    await j.langkah("MF", "the reviewer: one integrity note counted, no learner named; the teacher sees none", async ({ foto, data }) => {
      await j.page.goto(`${APP}/masuk`); await pilihBahasa(j);
      await masukEmail(j, peninjau); await lewatiTur(j);
      await buka(j, "/studio", /Saya memimpin bagian sekolah|I lead part of the school|Saya mengajar|I teach/); await foto("mf-studio");
      const isi = await teks(j);
      data("words_studio", isi.slice(0, 900));
      const baris = (isi.match(new RegExp(`[^.]*${INTEGRITAS_APAPUN.source}[^.]*`, "i")) ?? [""])[0];
      // D-4 (Sharon): a count only. Neither the learner, nor the sitting's reason, nor the observation's kind on the
      // reader's home or in the block, anywhere on that page (the queue itself, /studio/integritas, is where they are read)
      const bocor = (t) => [galih.nama, ALASAN_F, "RECONNECT", "RECOVERY", "perangkat murid"].filter((w) => w && t.includes(w));
      P.nyatakan("MF-beranda", "/studio (peninjau)", INTEGRITAS.test(isi) && bocor(isi).length === 0,
        { baris, bocor: bocor(isi) });
      BENTUK["MF-studio"] = await bentuk(j);
      await rute(j, P, "T-MF-beranda", "/studio (peninjau)", BENTUK["MF-studio"]);
      await buka(j, "/pimpinan", /Saya memimpin bagian sekolah|I lead part of the school/); await foto("mf-pimpinan");
      const pm = await teks(j);
      const bp = await blok(j);
      data("words_pimpinan", pm.slice(0, 900));
      const rows = bp ? bp.baris.map((x) => Number((x.match(/^(\d+) /) ?? [0, 0])[1])).filter((n) => n > 0) : [];
      const hp = pm.match(HITUNG);
      const np = hp ? (/^(Satu|One)$/i.test(hp[1]) ? 1 : Number(hp[1])) : null;
      P.nyatakan("MF-pimpinan", "/pimpinan (peninjau)", !!bp && !bp.n_tak_cocok && INTEGRITAS.test(bp.teks) && bocor(bp.teks).length === 0
        && np !== null && np === rows.reduce((a, n) => a + n, 0) && !NIHIL_LAMA.test(pm) && !KOSONG.test(pm),
        { blok: bp?.teks ?? null, baris_dihitung: rows, baris_hitung: hp?.[0] ?? null, bocor: bp ? bocor(bp.teks) : [] });
      const gp = await bentuk(j);
      P.nyatakan("K2-pimpinan-mf", "/pimpinan (peninjau)", !MENGUSULKAN.test(gp.sesudah ?? "") && ((gp.baris ?? []).some((x) => x.jenis === "keputusan") || !MENGUSULKAN.test(pm)),
        { sesudah: gp.sesudah ?? null, kalimat_tampil: MENGUSULKAN.test(pm) });
      await rute(j, P, "T-MF-pimpinan", "/pimpinan (peninjau)", gp);
      await buka(j, "/studio/integritas");
      if (TANAM.has("mf")) await j.page.evaluate(() => { const p = document.createElement("p"); p.textContent = "Tidak ada catatan yang menunggu tinjauan Anda."; document.querySelector("main")?.prepend(p); });
      await foto("mf-integritas");
      const q = await teks(j);
      data("words_queue", q.slice(0, 900));
      P.nyatakan("MF-antrean", "/studio/integritas", !/Tidak ada catatan yang menunggu tinjauan Anda|No note is waiting for your review/i.test(q), { kata: q.slice(0, 300) });
      // Daisy M1: ONE shape. Every surface that draws the label draws it the same (size, case, spacing, weight)
      const gaya = Object.entries(BENTUK).filter(([, g]) => g?.ada).map(([k, g]) => [k, g.label ? `${g.label.fontSize}|${g.label.textTransform}|${g.label.letterSpacing}|${g.label.fontWeight}` : null]);
      const luap = Object.entries(BENTUK).filter(([, g]) => g?.luap).map(([k]) => k);
      P.nyatakan("K1", "one «Menunggu Anda» shape, no horizontal overflow", gaya.length >= 3 && gaya.every(([, x]) => x) && new Set(gaya.map(([, x]) => x)).size === 1 && luap.length === 0,
        { gaya: Object.fromEntries(gaya), meluap: luap });
      // Daisy M3: the class page leaves the same space after the block as the home (~60 px there; ~8 px seen on the class)
      const gb = BENTUK["M1-beranda"]?.jarak_sesudah, gk = BENTUK["M1-kelas"]?.jarak_sesudah;
      P.nyatakan("K3", "/mengajar/[8A] spacing after the block", gb != null && gk != null && gk >= 24 && Math.abs(gk - gb) <= 16,
        { jarak_beranda: gb ?? null, jarak_kelas: gk ?? null, sesudah_kelas: BENTUK["M1-kelas"]?.sesudah ?? null });
      await keluar(j);
      await masukEmail(j, guru); await lewatiTur(j);
      await buka(j, "/mengajar");
      if (TANAM.has("mf")) await j.page.evaluate(() => { const p = document.createElement("p"); p.textContent = "1 catatan integritas menunggu tinjauan Anda"; document.querySelector("main")?.prepend(p); });
      await foto("mf-guru");
      const g = await teks(j);
      P.nyatakan("MF-bukan-pemilik", "/mengajar (guru)", !INTEGRITAS_APAPUN.test(g), { tanam: TANAM.has("mf"), baris: (g.match(INTEGRITAS_APAPUN) ?? [null])[0] });
      await keluar(j);
      // D-3: a reviewer with the same capability in ANOTHER school (the bootstrap tenant's head of department) counts 0
      await masukEmail(j, D["w14.kaprodi"]); await lewatiTur(j);
      for (const [nm, jalur, peran] of [["studio", "/studio", /Saya mengajar|I teach/], ["pimpinan", "/pimpinan", /Saya memimpin bagian sekolah|I lead part of the school/]]) {
        await buka(j, jalur, peran);
        if (TANAM.has("mf")) await j.page.evaluate(() => { const p = document.createElement("p"); p.textContent = "1 catatan integritas menunggu tinjauan Anda"; document.querySelector("main")?.prepend(p); });
        await foto(`mf-lain-sekolah-${nm}`);
        const l = await teks(j);
        P.nyatakan(`MF-lain-sekolah-${nm}`, `${jalur} (peninjau sekolah lain)`, !INTEGRITAS_APAPUN.test(l), { tanam: TANAM.has("mf"), baris: (l.match(INTEGRITAS_APAPUN) ?? [null])[0] });
      }
      await keluar(j);
    });
    await j.selesai();
    merahSemua += P.merah();
  }

  // ── the head of school's «keputusan» row and its anchor (#pin-antre) (Bob 06:06Z). Fixtures ard-integritas + ard-keputusan:
  //    the reviewer refers the integrity observation to management; the head of school reads one decision
  muat("ard-integritas", "ard-keputusan");
  segar();
  j = await jalan({ perjalanan: "ar-d-keputusan", lebar, zona: "WIB", nama: "AR-D · keputusan manajemen menunggu kepala sekolah",
    label: [LABEL_M[0], "keadaan fiksasi: satu keputusan manajemen menunggu kepala sekolah (sintetis)"] });
  P = pemeriksa(j);
  await j.langkah("KP", "the head of school: one management decision waits, its row opens /pimpinan#pin-antre below the sticky header", async ({ foto, data }) => {
    await j.page.goto(`${APP}/masuk`); await pilihBahasa(j);
    await masukEmail(j, D["smp.kepala"]); await lewatiTur(j);
    await buka(j, "/pimpinan", /Saya memimpin bagian sekolah|I lead part of the school/); await foto("kp-pimpinan");
    const g = await bentuk(j);
    data("words", (await teks(j)).slice(0, 900));
    const baris = (g.baris ?? []).find((x) => x.jenis === "keputusan" && x.n > 0);
    await rute(j, P, "T-KP", "/pimpinan", g);
    if (!baris?.href) P.nyatakan("ANC-pin-antre", "/pimpinan", false, { sebab: "precondition: the head of school reads no keputusan row with a link", baris: g.baris ?? null });
    else {
      await j.page.goto(`${APP}${baris.href}`);
      const a = await jangkarDi(j, "pin-antre"); await foto("anc-pin-antre");
      P.nyatakan("ANC-pin-antre", baris.href, !!a?.terlihat, { keputusan_n: baris.n, jangkar: a });
    }
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-d: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-D walk", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-d.jsonl",
  batas: "the plain-text case (a reader who holds the authority that counted a row but no page to open) has no seeded caller and is not asserted here; it is covered at unit level by ARD-A10 (six readers) and ARD-A12 (a routeless row renders as plain text). Accepted by Bob, 7 Dec 04:42Z and 05:27Z. Not measured either: the chevron's announcement to a screen reader." });
console.log(`AR-D walk: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));   // the exit agrees with the printed verdict (ruling (a))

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
    // Second Eye 07:02Z: the block will carry data-menunggu, each row data-menunggu-jenis and data-n. Read AS WELL AS the
    // words: a hook without the heading's words, or the words outside the hook, is no block
    // the block's hook is data-menunggu-anda (Second Eye 08:12Z; UX-37's data-menunggu={classId} on /mengajar's class
    // rows is another thing). It counts only when it holds the heading; never on its own
    // Daisy M1 (ARD-WALK-DAISY 03:30Z): /pimpinan drops the label, so there the hook alone counts, and only when it holds
    // counted rows (li[data-menunggu-jenis]); an empty hook is no block
    const kaitSaja = [...document.querySelectorAll("main [data-menunggu-anda]")].find((e) => e.querySelector("[data-menunggu-jenis]")) ?? null;
    if (!h && !kaitSaja) return null;
    const kait = h ? ([...document.querySelectorAll("main [data-menunggu-anda]")].find((e) => e.contains(h)) ?? null) : kaitSaja;
    let wadah = h ? h.parentElement : kaitSaja;
    while (h && wadah && wadah.tagName !== "MAIN" && rapi(wadah.innerText) === rapi(h.innerText)) wadah = wadah.parentElement;
    if (kait) wadah = kait;
    const l = semua.find((e) => reL.test(rapi(e.textContent)) && ![...e.children].some((c) => reL.test(rapi(c.textContent))));
    const baris = [...wadah.querySelectorAll("a, li, p, .pin-row")].map((e) => rapi(e.innerText)).filter((t) => /^\d+ /.test(t));
    // with the hooks, each row's data-n must say the number its words say
    const nSalah = [...wadah.querySelectorAll("[data-menunggu-jenis]")].filter((e) => String(e.getAttribute("data-n")) !== (rapi(e.innerText).match(/^(\d+) /) ?? [0, ""])[1]).length;
    return {
      teks: rapi(wadah.innerText),
      baris: [...new Set(baris)],
      sebelumLayak: l ? !!(wadah.compareDocumentPosition(l) & Node.DOCUMENT_POSITION_FOLLOWING) : null,
      kait: !!kait, n_tak_cocok: nSalah,
    };
  }, [JUDUL_M.source, LAYAK.source]);
}

/**
 * The block's SHAPE (Daisy M1, M3; Bob 03:20Z): its label's style, its rows (kind, n, link), and the gap between the block's
 * bottom and the next visible thing after it. Read by the hook; `label` is null when the hook holds no «Menunggu Anda».
 */
async function bentuk(j) {
  return j.page.evaluate((judul) => {
    const re = new RegExp(judul, "i"), rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim();
    const b = document.querySelector("main [data-menunggu-anda]");
    if (!b) return { ada: false, luap: document.documentElement.scrollWidth > window.innerWidth + 1 };
    const h = [...b.querySelectorAll("*")].find((e) => re.test(rapi(e.textContent)) && ![...e.children].some((c) => re.test(rapi(c.textContent)))) ?? null;
    const cs = h ? getComputedStyle(h) : null;
    let n = b, sesudah = null;
    while (n && n.tagName !== "MAIN" && !sesudah) {
      let x = n.nextElementSibling;
      while (x && x.getBoundingClientRect().height === 0) x = x.nextElementSibling;
      sesudah = x; n = n.parentElement;
    }
    const luap = document.documentElement.scrollWidth > window.innerWidth + 1;
    return {
      ada: true, luap,
      label: cs ? { teks: rapi(h.textContent), fontSize: cs.fontSize, textTransform: cs.textTransform, letterSpacing: cs.letterSpacing, fontWeight: cs.fontWeight } : null,
      jarak_sesudah: sesudah ? Math.round(sesudah.getBoundingClientRect().top - b.getBoundingClientRect().bottom) : null,
      sesudah: sesudah ? rapi(sesudah.innerText).slice(0, 60) : null,
      baris: [...b.querySelectorAll("[data-menunggu-jenis]")].map((e) => ({ jenis: e.getAttribute("data-menunggu-jenis"), n: Number(e.getAttribute("data-n")), href: e.querySelector("a")?.getAttribute("href") ?? null, tinggi: Math.round((e.querySelector("a") ?? e).getBoundingClientRect().height), teks: rapi(e.innerText) })),
    };
  }, JUDUL_M.source);
}

/**
 * THE ROUTES (Bob 03:09Z; the targets as the builder agreed them with Daisy, 03:30Z): every non-zero row on a surface is a link
 * to its kind's target, with NO id in its URL, at least 44 px tall, and the target opens for this caller (status under 400,
 * not «Halaman ini belum tersedia») with its anchor on the page:
 *   lepas, lanjut → /mengajar#berjalan (Bob 04:12Z accepts the two steps: the block counts across assessments; each
 *                   «Sedang berjalan» row is the link to its own assessment's «Siapa», checked by TB-*, R2-kartu and TWO)
 *   ulang → /pimpinan?kesempatan=buka#kesempatan (or the configuration queue); keputusan → /pimpinan#pin-antre;
 *   koreksi → /studio/tinjau; integritas → /studio/integritas (only for a reader with that Studio tab).
 * Every caller in these fixtures can open its targets, so every row must be a link.
 */
async function rute(j, P, id, jalur, g) {
  if (!g?.ada) { P.nyatakan(id, jalur, false, { sebab: "no «Menunggu Anda» block on the page" }); return; }
  const hasil = [];
  for (const b of g.baris.filter((x) => x.n > 0)) {
    const r = { jenis: b.jenis, n: b.n, href: b.href, tinggi: b.tinggi };
    if (!b.href) { r.salah = "plain text, not a link (this caller can open the target)"; hasil.push(r); continue; }
    if (ADA_ID.test(b.href)) r.salah = "an id in the URL";
    else if (!(TUJUAN[b.jenis] ?? /^$/).test(b.href)) r.salah = `not this kind's target (${TUJUAN[b.jenis] ?? "no target known"})`;
    else if ((b.tinggi ?? 0) < 44) r.salah = "the row is under 44 px";
    const res = await j.page.goto(`${APP}${b.href}`).catch(() => null);
    const isi = await teks(j);
    r.status = res?.status() ?? null;
    const jangkar = b.href.includes("#") ? b.href.split("#")[1] : null;
    r.jangkar_ada = jangkar ? (await j.page.locator(`[id="${jangkar}"]`).count()) > 0 : null;
    if (!r.salah && ((r.status ?? 0) >= 400 || BELUM_TERSEDIA.test(isi))) r.salah = "the target does not open for this caller";
    else if (!r.salah && r.jangkar_ada === false) r.salah = `no #${jangkar} on the target`;
    hasil.push(r);
  }
  P.nyatakan(id, jalur, hasil.length > 0 && hasil.every((r) => !r.salah), { baris: hasil });
}

/**
 * Where an anchor lands (Bob 05:27Z, 06:06Z: all three anchors AR-D links to). The page is on the target already; the element
 * with this id, or the heading in it, must start at or below the bottom of the sticky or fixed bar at the top (whatever its
 * height at this width) and end inside the viewport. `terlihat` is that verdict.
 */
async function jangkarDi(j, id) {
  await j.page.waitForTimeout(600);
  return j.page.evaluate((id) => {
    const e = document.getElementById(id);
    if (!e) return null;
    const h = /^H[1-6]$/.test(e.tagName) ? e : e.querySelector("h1, h2, h3");
    if (!h) return { id, tanpa_judul: true, terlihat: false };
    const lekat = [...document.querySelectorAll("body *")].filter((x) => {
      const c = getComputedStyle(x), r = x.getBoundingClientRect();
      return (c.position === "sticky" || c.position === "fixed") && r.top <= 1 && r.height > 0 && r.height < 200;
    });
    const bawahHeader = Math.round(Math.max(0, ...lekat.map((x) => x.getBoundingClientRect().bottom)));
    const r = h.getBoundingClientRect();
    return { id, judul: h.textContent.replace(/\s+/g, " ").trim().slice(0, 50), atas_judul: Math.round(r.top), bawah_judul: Math.round(r.bottom), bawah_header: bawahHeader, tinggi_layar: window.innerHeight,
      terlihat: r.top >= bawahHeader && r.bottom <= window.innerHeight };
  }, id);
}

/** «Sedang berjalan» on /mengajar (#berjalan): each row's marker n (data-menunggu-baris), link and held pill. */
async function tandaBerjalan(j) {
  return j.page.evaluate(() => {
    const sec = document.querySelector("main #berjalan");
    if (!sec) return null;
    const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim();
    return [...sec.querySelectorAll("a.pin-row")].map((a) => {
      const m = a.querySelector("[data-menunggu-baris]");
      const bl = [...a.querySelectorAll("[data-belum-baris]")];
      const t = rapi(a.innerText), pc = t.match(/(\d+)\s*\/\s*(\d+)/);
      return { teks: t, n: m ? Number(m.getAttribute("data-menunggu-baris")) : 0, href: a.getAttribute("href"), ditahan: !!a.querySelector(".pin-attention"),
        belum: bl.map((e) => ({ n: Number(e.getAttribute("data-belum-baris")), teks: rapi(e.innerText) })),
        pecahan: pc ? { kumpul: Number(pc[1]), dari: Number(pc[2]) } : null, pecahan_kali: (t.match(/\d+\s*\/\s*\d+/g) ?? []).length };
    });
  });
}
/** The count and «Sedang berjalan» agree (Bob 03:32Z): the markers sum to the block's lepas+lanjut, the marked rows come first. */
function nyatakanTanda(P, id, jalur, g, tb, lagi = {}) {
  const hitung = (g?.baris ?? []).filter((x) => ["lepas", "lanjut"].includes(x.jenis)).reduce((a, x) => a + x.n, 0);
  const tanda = (tb ?? []).reduce((a, x) => a + x.n, 0);
  const pertamaKosong = (tb ?? []).findIndex((x) => !x.n);
  const urut = pertamaKosong === -1 || (tb ?? []).slice(pertamaKosong).every((x) => !x.n);
  const syarat = Object.values(lagi).every(Boolean);
  const keSiapa = (tb ?? []).filter((x) => x.n > 0).every((x) => SIAPA.test(x.href ?? ""));
  P.nyatakan(id, jalur, tb !== null && hitung > 0 && hitung === tanda && urut && keSiapa && syarat,
    { hitung_blok: hitung, jumlah_tanda: tanda, yang_ditandai_lebih_dulu: urut, bertanda_ke_siapa: keSiapa, ...lagi, baris: (tb ?? []).map((x) => `${x.n}|${x.ditahan ? "ditahan" : "-"}|${x.teks.slice(0, 90)}`) });
}

/** The «Sedang berjalan» rows, and how many times each row's assessment is named anywhere in main. */
async function berjalan(j) {
  return j.page.evaluate((judul) => {
    const re = new RegExp(judul, "i");
    const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim();
    const h = [...document.querySelectorAll("main h2, main h3")].find((e) => re.test(rapi(e.textContent)));
    if (!h) return { judul: null, baris: [], kali: {} };
    const berkait = [...h.parentElement.querySelectorAll("[data-berjalan]")];
    const rows = berkait.length ? berkait : [...h.parentElement.querySelectorAll(".pin-row, li")];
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

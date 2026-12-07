// AR-D2 · the walk (Bob, 7 Dec; the owner's four rules; design docs/post-4.1/ar79/ar-d2/ARD2-DESIGN.md §4, §5; the words:
// Daisy's ARD2-KATA). Like AR-A's, AR-C's and AR-D's these JUDGE: one JSON line per assertion in <out>/ar-d2.jsonl, and the walk
// exits by its verdict (paket.mjs kodeKeluar). The independent walker's job is to find out whether the correction works, not to
// help it go green: every check reads WORDS ON THE SCREEN (the visible text of a cell, a row, a list item, a sentence), never a CSS
// class alone, and the fixture's numbers are pinned by a precondition read from the database.
//   node audit/perjalanan/ar-d2.mjs                       (AUDIT_LEBAR=1280,390,320 by default; AUDIT_BAHASA=en for EN)
//
// THE WORLD (fixture ard2-kisi, bootstrap tenant, classes 8S-8W; loaded here, from the product's own migrations):
//   8S  5 learners on «Uji Penguasaan — Bangun Datar» version 1            → a figure per topic
//   8T  5 learners on version 2 of the same test                           → a figure, a DIFFERENT version
//   8U  5 learners on «Uji Modul — Bangun Datar» (a second «versi 1»)      → a figure on a DIFFERENT test, the same version number
//   8V  3 on v1 + 3 on v2 = 6 (at or above the minimum)                    → MIXED: no figure, words only
//   8W  2 + 2 on a second chapter = 4 (below the minimum)                  → «—» and the existing minimum sentence, nothing more
//   KL-3 sits on two objectives of chapter A                               → UNIDENTIFIED: its own row, one class's column, no code
//   the school: 21 learners over three tests on KL-1 and KL-2              → classes pooled, tests never pooled; small cells decided first
//
// THE RULES AND THEIR ASSERTIONS (a PLANT per rule, below, turns each red):
//   PRE-*       the world can show the fault: the sittings per class, definition and version, and KL-3 on two objectives, read from the database
//   R1-*        a MIXED cell (8V, KL-1 and KL-2): «Lebih dari satu tes», no figure, no label, no date, not the dash (that word is for «not enough data»)
//   R2-*        a SECOND VERSION is distinct: 8S/8T/8U carry «Tes A/B/C · versi 1/2/1» (two «versi 1» told apart by their letters), the letters
//               follow the COLUMN order (never the figure order), one note says the figures are not compared, no ranking words, no sort control
//   R2-tanggal  every figure carries the day it became final («selesai …»), on the school's local day
//   R3-*        an UNIDENTIFIED topic stays unidentified: its row says so and says it is not combined, names no code or objective, and has
//               exactly one non-empty cell (its own class's), never aligned with another class's
//   R4-*        at SCHOOL level classes are pooled but tests never are: the school's KL rows say «more than one test» and show no figure,
//               and privacy suppression is decided first (the 4-learner topics read «—» and the minimum, never «more than one test»)
//   MIN-*       the 4-learner class (8W) reveals nothing: «—» everywhere, no test, version, date or «more than one test» wording
//   K-*         the teacher's readers: the class evidence page /bukti and the class report (Ringkasan Kelas) withhold a mixed topic in
//               words, never «n of m needed» and never a figure; a below-minimum class keeps its existing sentence; a single-test class shows figures
//   L-*         no page scrolls sideways at the viewport (measured numbers kept for Daisy)
//
// RED FIRST: on a head before AR-D2 (main) the words are absent and 8V shows a combined figure, so the R*/K* checks are red for the
// product's reason. The must-nots (MIN-*, the precedence in R4) are already met there, so their red is a PLANT:
//   AUDIT_AR_D2_TANAM=<keys>   writes the forbidden thing into the page IN THIS BROWSER ONLY, right before the check reads it (a DOM
//                              change; no product, no database change). Never set on an evidence run. Keys:
//     r1 (a figure in the mixed cell) · tgl (a date removed) · versi (two cells with one letter) · urut (letters in figure order) ·
//     rank (a ranking word) · cat (the note removed) · tak (the code shown and the row aligned) · min (a mixed word in the small class) ·
//     sekolah (a pooled figure in the school list) · pres (a mixed word on a small school row) · bukti / lap (a minimum sentence on a mixed topic)
//   AUDIT_AR_D2_SAJA=<step ids>  walks only those steps (a plant run);   AUDIT_AR_D2_TANPA_MUAT=1  skips the world load (a plant run only)
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, BAHASA, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = BAHASA === "en";
const TANAM = new Set((process.env.AUDIT_AR_D2_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const SAJA = new Set((process.env.AUDIT_AR_D2_SAJA ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const LABEL = ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)", "keadaan fiksasi: kisi kelas × topik dengan dua versi, tes campuran dan kode ganda (sintetis)"];

// the words (Daisy's ARD2-KATA; hle.ts keys kisi.* and laporan.* of the product under walk), by language
const W = EN ? {
  banyak: "More than one test", banyakSr: "More than one test. No figure.",
  catatan: "The classes in this row sat different tests, so their figures are not compared.",
  tak: "Topic cannot be determined yet", takDasar: "These results are not combined with any other topic.",
  selesai: /\bfinished \d{1,2} [A-Za-z]+/, label: /Test ([A-Z]) · version (\d+)/,
  bukti: "More than one test. This part was tested with more than one test, so the figures are not combined.",
  lap: "More than one test. This topic was tested with more than one test, so the figures are not combined.",
  sekolahBanyak: /(\d+) more learning objectives? (is|are) not shown because (each|it) was tested with more than one test/,
  diperlukan: /\b\d+ of \d+ (are )?needed\b|\bNow \d+ learners?; \d+ needed\b/i,
} : {
  banyak: "Lebih dari satu tes", banyakSr: "Lebih dari satu tes. Tidak ada angka.",
  catatan: "Kelas di baris ini mengerjakan tes yang berbeda, jadi angkanya tidak dibandingkan.",
  tak: "Topik belum dapat ditentukan", takDasar: "Hasil ini tidak digabung dengan topik lain.",
  selesai: /\bselesai \d{1,2} [A-Za-z]+/, label: /Tes ([A-Z]) · versi (\d+)/,
  bukti: "Lebih dari satu tes. Bagian ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.",
  lap: "Lebih dari satu tes. Topik ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.",
  sekolahBanyak: /(\d+) tujuan pembelajaran lain belum ditampilkan karena masing-masing diuji dengan lebih dari satu tes/,
  diperlukan: /\b\d+ dari \d+ yang diperlukan\b|\bSekarang \d+ murid; perlu \d+\b/i,
};
const KELILING = "Menghitung keliling persegi panjang.", LUAS = "Menghitung luas persegi panjang.";
const ADA_ANGKA = /\d\s?%/;                        // a figure drawn as a percentage
const PERINGKAT = /peringkat|ranking|\brank\b|terbaik|tertinggi|terendah|paling (tinggi|rendah)|lebih (tinggi|rendah) dari|best|highest|lowest|better than|worse than/i;
const KOLOM_URUT = ["8P", "8Q", "8R", "8S", "8T", "8U", "8V", "8W"];   // the columns of the head of department's grid that this world draws

// the walk's gate (gerbang.mjs) and its evidence package (paket.mjs)
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); }
catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
let merahSemua = 0;
const perlu = (id) => SAJA.size === 0 || SAJA.has(id);

// ── the world, once: every check reads, none writes. A fresh load resets the database to THIS product's migrations.
if (!process.env.AUDIT_AR_D2_TANPA_MUAT) muat("ard2-kisi");
const D = dunia();
const KELAS = (k) => D[`ard2.kelas${k}`];

for (const lebar of LEBAR) {
  const j = await jalan({ perjalanan: "ar-d2", lebar, zona: "WIB", nama: "AR-D2 · a figure says which test and when; a mixed one is withheld", label: LABEL });
  const P = pemeriksa(j);

  // PRE: the world can show the fault (a world that cannot show it cannot prove the fix)
  if (perlu("PRE")) await j.langkah("PRE", "the world holds the cases: sittings per class, definition and version, and KL-3 on two objectives", async ({ data }) => {
    const per = baca(`select string_agg(x.k || ':' || x.n || ':' || x.d || ':' || x.v, ' ' order by x.k) from (
        select replace(o.name, ' (dunia)', '') as k, count(distinct s.person_id) as n, count(distinct s.assessment_definition_id) as d,
               array_agg(distinct s.assessment_definition_version order by s.assessment_definition_version)::text as v
          from public.assessment_sessions s join public.org_nodes o on o.id = s.class_node_id
         where s.mode = 'POST_TEST' and s.finalized_at is not null and o.name in ('8S (dunia)','8T (dunia)','8U (dunia)','8V (dunia)','8W (dunia)')
         group by o.name) x`);
    const kode = baca(`select count(*) from public.learning_objectives lo join public.lessons l on l.id = lo.lesson_id
                       join public.modules m on m.id = l.module_id where lo.code = 'KL-3' and m.title = 'Bangun Datar'`);
    const harap = "8S:5:1:{1} 8T:5:1:{2} 8U:5:1:{1} 8V:6:2:{1,2} 8W:4:2:{1,2}";
    data("per_kelas", per); data("kode_KL3_pada_tujuan", kode);
    P.nyatakan("PRE-sidang", "database", per === harap, { dibaca: per, diharap: harap });
    P.nyatakan("PRE-kode", "database", kode === "2", { tujuan_dengan_kode_KL3: kode });
  });

  // G · the head of department's grid on /pimpinan: R1, R2, R3, tanggal, MIN-grid
  if (perlu("G1")) await j.langkah("G1", "the head of department's grid «Penguasaan per topik» (/pimpinan): mixed, versions, unidentified, dates, small class", async ({ foto, data }) => {
    await masuk(j, "w18.kaprodi");
    await buka(j, "/pimpinan", "section[data-lk=kisi]"); await foto("g1-pimpinan-kisi");
    await tanamGrid(j);
    const g = await ambilGrid(j);
    data("words_kisi", g?.teks ?? ""); data("lebar_wadah", await ukurWadah(j));
    if (!g) { P.nyatakan("R1-campur", "/pimpinan", false, { sebab: "no grid on the page" }); await keluar(j); return; }
    const nama = (k) => g.kolom.findIndex((c) => c.nama.startsWith(k));
    const iS = nama("8S"), iT = nama("8T"), iU = nama("8U"), iV = nama("8V"), iW = nama("8W");
    const baris = g.baris.filter((b) => !b.catatan);
    const cari = (s) => baris.find((b) => b.judul.includes(s));
    const kel = cari(KELILING), luas = cari(LUAS);

    // R1 · the mixed cell: words only (8V, both topics)
    for (const [id, b] of [["keliling", kel], ["luas", luas]]) {
      const c = b?.sel[iV];
      P.nyatakan(`R1-campur-${id}`, "/pimpinan 8V", !!c && c.teks.includes(W.banyak) && !ADA_ANGKA.test(c.teks) && !W.label.test(c.teks) && !W.selesai.test(c.teks) && c.teks !== "—",
        { sel_8V: c?.teks ?? null, baris: b?.judul ?? null });
    }
    P.nyatakan("R1-campur-tanpa-angka-gabungan", "/pimpinan 8V", iV >= 0 && baris.every((b) => !ADA_ANGKA.test(b.sel[iV]?.teks ?? "")), { kolom_8V: baris.map((b) => b.sel[iV]?.teks ?? null) });

    // R2 · a second version is distinct, never ranked
    const huruf = (b) => [iS, iT, iU].map((i) => (b?.sel[i]?.teks.match(W.label) ?? [])[1] ?? null);
    const versi = (b) => [iS, iT, iU].map((i) => (b?.sel[i]?.teks.match(W.label) ?? [])[2] ?? null);
    for (const [id, b] of [["keliling", kel], ["luas", luas]]) {
      const h = huruf(b), v = versi(b);
      P.nyatakan(`R2-versi-${id}`, "/pimpinan 8S 8T 8U", h.every(Boolean) && new Set(h).size === 3 && v.join("/") === "1/2/1",
        { letters_S_T_U: h, versions_S_T_U: v });
      P.nyatakan(`R2-urutan-kolom-${id}`, "/pimpinan", h.join("") === "ABC", { letters_in_column_order: h, figures: [iS, iT, iU].map((i) => (b?.sel[i]?.teks.match(/\d+%/) ?? [null])[0]) });
    }
    const catatan = g.baris.filter((b) => b.catatan && b.teks.includes(W.catatan));
    P.nyatakan("R2-catatan", "/pimpinan", catatan.length === 2, { baris_catatan: catatan.length, teks: catatan[0]?.teks ?? null });
    P.nyatakan("R2-tanpa-peringkat", "/pimpinan", !PERINGKAT.test(g.teks) && g.urut === 0 && KOLOM_URUT.every((k, n) => g.kolom.findIndex((c) => c.nama.startsWith(k)) === n),
      { kata_peringkat: (g.teks.match(PERINGKAT) ?? [null])[0], kontrol_urut: g.urut, kolom: g.kolom.map((c) => c.nama) });

    // R2-tanggal · every figure carries the day it became final, on the school's local day
    const bertanggal = baris.flatMap((b) => b.sel).filter((c) => ADA_ANGKA.test(c.teks));
    const tanpaTanggal = bertanggal.filter((c) => !W.selesai.test(c.teks));
    const hariDb = baca(`select to_char(max((s.finalized_at at time zone 'Asia/Jakarta')::date), 'DD') || '/' || to_char(max((s.finalized_at at time zone 'Asia/Jakarta')::date), 'YYYY')
                         from public.assessment_sessions s join public.org_nodes o on o.id = s.class_node_id where o.name = '8S (dunia)' and s.mode = 'POST_TEST'`);
    const [hh, tt] = hariDb.split("/");
    P.nyatakan("R2-tanggal", "/pimpinan", bertanggal.length > 0 && tanpaTanggal.length === 0 && bertanggal.every((c) => c.teks.includes(` ${Number(hh)} `) && c.teks.includes(tt)),
      { angka: bertanggal.length, tanpa_tanggal: tanpaTanggal.map((c) => c.teks), hari_lokal_di_database: hariDb });

    // R3 · an unidentified topic stays unidentified
    const tak = baris.filter((b) => b.tak);
    const nonKosong = (b) => b.sel.map((c, i) => (c.teks !== "" ? i : -1)).filter((i) => i >= 0);
    const kolomPakai = tak.map((b) => nonKosong(b)[0]);
    P.nyatakan("R3-tak-tentu-baris", "/pimpinan", tak.length === 4 && tak.every((b) => b.judul.includes(W.tak) && b.judul.includes(W.takDasar)),
      { baris_tak_tentu: tak.length, judul: tak[0]?.judul ?? null });
    P.nyatakan("R3-tanpa-kode", "/pimpinan", !/KL-3/.test(g.teks) && !/Menghitung luas segitiga|Menghitung keliling persegi\.(?!\w)/.test(g.teks), { kode_atau_pernyataan: (g.teks.match(/KL-3|Menghitung luas segitiga|Menghitung keliling persegi\./) ?? [null])[0] });
    P.nyatakan("R3-satu-kelas-per-baris", "/pimpinan", tak.length > 0 && tak.every((b) => nonKosong(b).length === 1) && new Set(kolomPakai).size === tak.length,
      { sel_terisi_per_baris: tak.map((b) => nonKosong(b).length), kolom: kolomPakai.map((i) => g.kolom[i]?.nama ?? null) });
    P.nyatakan("R3-campur-tetap-campur", "/pimpinan 8V", !!tak.find((b) => b.sel[iV]?.teks.includes(W.banyak)) && !tak.some((b) => ADA_ANGKA.test(b.sel[iV]?.teks ?? "")), { sel_8V: tak.map((b) => b.sel[iV]?.teks ?? null) });

    // MIN · the 4-learner class reveals nothing
    const sel8w = baris.map((b) => b.sel[iW]?.teks ?? "");
    P.nyatakan("MIN-grid-8W", "/pimpinan 8W", iW >= 0 && sel8w.every((x) => x === "—" || x === "") && !g.kolom[iW].teks.includes(W.banyak) && !/versi|version|selesai|finished|Tes [A-Z]|Test [A-Z]/.test(g.kolom[iW].teks) && g.kolom[iW].belum,
      { kolom_8W: g.kolom[iW]?.teks ?? null, sel: sel8w });
    await ukurLebar(j, P, "L-pimpinan", data);
    await keluar(j);
  });

  // S · the school: the dean's /pimpinan list and the school report /dekan/ringkasan
  if (perlu("S1")) await j.langkah("S1", "the school (dean): «Capaian kompetensi» on /pimpinan and the school report (KomposisiSekolah)", async ({ foto, data }) => {
    await masuk(j, "w18.dekan");
    await buka(j, "/pimpinan", "main ul.pin-lap-baris"); await foto("s1-pimpinan-sekolah");
    await tanamSekolah(j, "pimpinan");
    const li = await j.page.locator("main ul.pin-lap-baris li").evaluateAll((l) => l.map((x) => x.innerText.replace(/\s+/g, " ").trim()));
    data("words_sekolah_pimpinan", li);
    const kl = li.filter((x) => /KL-3/.test(x) || x.includes(KELILING) || x.includes(LUAS));
    const pb = li.filter((x) => /Menentukan beda barisan aritmetika|Menentukan suku berikutnya/.test(x));
    P.nyatakan("R4-sekolah-pimpinan-campur", "/pimpinan (dean)", kl.length > 0 && kl.every((x) => x.includes(W.banyak) && !ADA_ANGKA.test(x)),
      { baris_KL: kl, catatan: "the list shows its first eight rows only (NilaiLaporan, before AR-D2): rows beyond them are not drawn" });
    P.nyatakan("R4-sekolah-pimpinan-presedensi", "/pimpinan (dean)", pb.length === 2 && pb.every((x) => /—/.test(x) && /\b4\b/.test(x) && !x.includes(W.banyak)),
      { baris_PB: pb });
    await ukurLebar(j, P, "L-pimpinan-sekolah", data);
    await buka(j, `/dekan/ringkasan?simpul=${D["boot.sekolah"]}`, "main h2"); await foto("s1-dekan-ringkasan");
    await tanamSekolah(j, "ringkasan");
    const t = RAPI(await j.page.locator("main").first().innerText());
    data("words_sekolah_ringkasan", t.slice(0, 4000));
    const m = t.match(W.sekolahBanyak);
    P.nyatakan("R4-sekolah-ringkasan-campur", "/dekan/ringkasan", !!m && m[1] === "3", { kalimat: (m ?? [null])[0], n: m?.[1] ?? null });
    P.nyatakan("R4-sekolah-ringkasan-tanpa-angka", "/dekan/ringkasan",
      !new RegExp(`(${KELILING}|${LUAS}|KL-3)[^.]{0,40}\\d+\\s?%`).test(t), { dibaca: (t.match(new RegExp(`(${KELILING}|${LUAS}|KL-3).{0,40}`)) ?? [null])[0] });
    if (!EN) {
      const k = t.match(/(\d+) tujuan pembelajaran lain belum ditampilkan karena masing-masing dikerjakan kurang dari 10 murid/);
      P.nyatakan("R4-sekolah-presedensi-hitungan", "/dekan/ringkasan", k?.[1] === "7", { kurang_dari_10_murid: k?.[1] ?? null, diharap: "7 (the 4-learner topics count there, not as «more than one test»)" });
    }
    await ukurLebar(j, P, "L-dekan-ringkasan", data);
    await keluar(j);
  });

  // K · the teachers' readers: the class evidence page and the class report
  for (const [id, kelas, jenis] of [["K8V", "8v", "campur"], ["K8W", "8w", "kecil"], ["K8S", "8s", "satu"], ["K8T", "8t", "satu"], ["K8U", "8u", "satu"]]) {
    if (!perlu(id)) continue;
    await j.langkah(id, `the teacher of ${kelas.toUpperCase()}: /mengajar/[kelas]/bukti and the class report (${jenis})`, async ({ foto, data }) => {
      await masuk(j, `ard2.guru${kelas}`);
      await buka(j, `/mengajar/${KELAS(kelas)}/bukti`, "main h2"); await foto(`${id.toLowerCase()}-bukti`);
      await tanamKelas(j, "bukti", jenis);
      const bukti = RAPI(await j.page.locator("main").first().innerText());
      data(`words_${id}_bukti`, bukti.slice(0, 3500));
      await ukurLebar(j, P, `L-${id}-bukti`, data);
      await buka(j, `/edukator/ringkasan?kelas=${KELAS(kelas)}`, "main h2"); await foto(`${id.toLowerCase()}-ringkasan`);
      await tanamKelas(j, "lap", jenis);
      const lap = RAPI(await j.page.locator("main").first().innerText());
      data(`words_${id}_ringkasan`, lap.slice(0, 3500));
      await ukurLebar(j, P, `L-${id}-ringkasan`, data);
      if (jenis === "campur") {
        const nama = (n) => `${n}: ${W.bukti}`;
        P.nyatakan(`K-bukti-${id}`, `/mengajar/${kelas}/bukti`, [nama("KL-3"), nama(KELILING), nama(LUAS)].every((x) => bukti.includes(x))
          && !new RegExp(`(${KELILING}|${LUAS}):?\\s*\\d+`).test(bukti.replaceAll(W.bukti, "")) && !W.diperlukan.test(bukti),
          { kalimat_campur: (bukti.match(new RegExp(W.bukti.slice(0, 40), "g")) ?? []).length });
        const adaLap = lap.split(W.lap).length - 1;
        P.nyatakan(`K-lap-${id}`, `/edukator/ringkasan 8V`, adaLap === 3 && !W.diperlukan.test(lap), { kalimat_campur: adaLap, minimum: (lap.match(W.diperlukan) ?? [null])[0] });
      } else if (jenis === "kecil") {
        P.nyatakan(`K-kecil-${id}`, "8W bukti + ringkasan", !bukti.includes(W.banyak) && !lap.includes(W.banyak) && !ADA_ANGKA.test(bukti),
          { persen_di_halaman_bukti: (bukti.match(ADA_ANGKA) ?? [null])[0] });
      } else {
        P.nyatakan(`K-satu-${id}`, `${kelas} bukti + ringkasan`, !bukti.includes(W.banyak) && !lap.includes(W.banyak) && /Menghitung keliling persegi panjang\.\s*\d+/.test(bukti),
          { ada_angka_keliling: /Menghitung keliling persegi panjang\.\s*\d+/.test(bukti) });
      }
      await keluar(j);
    });
  }
  await j.selesai();
  merahSemua += P.merah();
}

console.log(`ar-d2: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-D2 walk", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-d2.jsonl",
  batas: [
    "every sitting is finished at load time, so every date is the load day: the school's local day at a midnight crossing is asserted at unit level only (ARD2 test 2c), here the day is checked against the database's local day",
    "one school only (the bootstrap tenant); the cell rule's exact numbers (letters, versions, dates) are asserted for the three single-test classes 8S, 8T, 8U and the mixed 8V, the 4-learner 8W",
    "the dean's /pimpinan list draws its first eight rows (NilaiLaporan, before AR-D2): KL-1 and KL-2 fall beyond them here, so the school rule is asserted on the rows drawn there and, for all three mixed objectives, on /dekan/ringkasan",
    "the class report's 'Pemahaman' (class.chapter_mastery, per chapter release) is not a topic cell and is outside AR-D2's design; it is recorded in words_K8V_bukti, not asserted",
    "the DOM plants (AUDIT_AR_D2_TANAM) prove each check goes red; they are never part of an evidence run",
    "Daisy judges the words and the layout from the PNGs and the words_* records, against ARD2-KATA; this walk measures sideways scroll only (L-*)",
  ].join("; ") });
console.log(`AR-D2 walk: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));   // the exit agrees with the printed verdict

// ──────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────
function pemeriksa(j) {
  const berkas = join(j.out, "ar-d2.jsonl");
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
  await keMasuk(j);
  await pilihBahasa(j);   // EN: the toggle can navigate (the landing page re-renders), so the form is made sure of again after it
  await keMasuk(j);
  await masukEmail(j, D[kunci]); await lewatiTur(j);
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

/** The grid, read from the screen: columns, rows (a note is a row of one cell), each cell's visible text. */
async function ambilGrid(j) {
  return await j.page.evaluate(() => {
    const r = (s) => (s ?? "").replace(/\s+/g, " ").trim();
    const sec = document.querySelector('section[data-lk="kisi"]');
    if (!sec) return null;
    const kolom = [...sec.querySelectorAll("thead th[data-kisi-kelas]")].map((th) => ({
      id: th.dataset.kisiKelas, nama: r(th.childNodes[0]?.textContent), teks: r(th.innerText), belum: !!th.querySelector("[data-kisi-belum]") }));
    const baris = [...sec.querySelectorAll("tbody tr")].map((tr) => {
      const k = [...tr.children];
      if (k.length === 1) return { catatan: true, teks: r(k[0].innerText) };
      return { judul: r(k[0].innerText), tak: tr.hasAttribute("data-kisi-tak-tentu"), sel: k.slice(1).map((td) => ({ teks: r(td.innerText) })) };
    });
    return { kolom, baris, teks: r(sec.innerText), urut: sec.querySelectorAll("[aria-sort], thead button, thead a").length };
  });
}

/** The grid's scrolling region: its own width against its content (kept as a measured number). */
async function ukurWadah(j) {
  return await j.page.evaluate(() => { const w = document.querySelector(".pin-lk-kisi-wadah"); return w ? { clientWidth: w.clientWidth, scrollWidth: w.scrollWidth } : null; });
}

/** L-*: the page itself does not scroll sideways at this viewport. */
async function ukurLebar(j, P, id, data) {
  const m = await j.page.evaluate(() => ({ viewport: window.innerWidth, dokumen: document.documentElement.scrollWidth, tubuh: document.body.scrollWidth }));
  data(`lebar_${id}`, m);
  P.nyatakan(id, new URL(j.page.url()).pathname, m.dokumen <= m.viewport + 1, m);
}

// ── the plants: a DOM change in THIS browser, right before the check reads (never on an evidence run) ──
async function tanamGrid(j) {
  if (!TANAM.size) return;
  await j.page.evaluate((chaves) => {
    const k = new Set(chaves);   // a Set does not cross into the browser: the keys go as an array
    const sec = document.querySelector('section[data-lk="kisi"]'); if (!sec) return;
    const idx = (n) => [...sec.querySelectorAll("thead th[data-kisi-kelas]")].findIndex((th) => (th.childNodes[0]?.textContent ?? "").trim().startsWith(n));
    const baris = [...sec.querySelectorAll("tbody tr")].filter((tr) => tr.children.length > 1);
    const kel = baris.find((tr) => tr.children[0].innerText.includes("Menghitung keliling persegi panjang."));
    const td = (tr, n) => tr.children[1 + idx(n)];
    if (k.has("r1")) td(kel, "8V").innerHTML = "<b>83%</b>";                                              // a combined figure in the mixed cell
    if (k.has("tgl")) td(kel, "8S").querySelectorAll("small").forEach((s) => { s.textContent = s.textContent.replace(/\s*·\s*(selesai|finished).*$/, ""); });   // a figure without its date, label kept
    if (k.has("versi")) td(kel, "8U").innerHTML = td(kel, "8U").innerHTML.replace(/(Tes|Test) C/, "$1 A");   // two cells, one letter
    if (k.has("urut")) { td(kel, "8S").innerHTML = td(kel, "8S").innerHTML.replace(/(Tes|Test) A/, "$1 B"); td(kel, "8T").innerHTML = td(kel, "8T").innerHTML.replace(/(Tes|Test) B/, "$1 A"); }  // letters by figure
    if (k.has("rank")) td(kel, "8T").insertAdjacentHTML("beforeend", "<small>Peringkat 1</small>");           // a ranking word
    if (k.has("cat")) sec.querySelectorAll("tbody tr").forEach((tr) => { if (tr.children.length === 1) tr.remove(); });   // the not-compared note gone
    if (k.has("tak")) {                                                                                      // the code shown, the row aligned to a second class
      const t = baris.filter((tr) => tr.hasAttribute("data-kisi-tak-tentu"))[0];
      t.children[0].insertAdjacentText("afterbegin", "KL-3 ");
      const isi = [...t.children].slice(1).find((c) => c.innerText.trim() !== "");
      if (isi) [...t.children].slice(1).filter((c) => c !== isi).slice(0, 1).forEach((c) => (c.innerHTML = isi.innerHTML));
    }
    if (k.has("min")) td(baris[0], "8W").innerHTML = "Lebih dari satu tes / More than one test";             // a mixed word in the small class
  }, [...TANAM]);
}

async function tanamSekolah(j, layar) {
  if (!TANAM.size) return;
  await j.page.evaluate(([chaves, l]) => {
    const k = new Set(chaves);
    if (l === "pimpinan") {
      const li = [...document.querySelectorAll("main ul.pin-lap-baris li")];
      if (k.has("sekolah")) { const x = li.find((e) => /KL-3/.test(e.innerText)); if (x) x.innerText = "KL-3 81% · 21 murid"; }
      if (k.has("pres")) { const x = li.find((e) => /Menentukan beda barisan aritmetika/.test(e.innerText)); if (x) x.innerText = x.innerText + " Lebih dari satu tes / More than one test"; }
    } else if (k.has("sekolah")) {
      const m = document.querySelector("main"); m.insertAdjacentHTML("beforeend", "<p>Menghitung keliling persegi panjang. 81% · 21 murid</p>");
    }
  }, [[...TANAM], layar]);
}

async function tanamKelas(j, layar, jenis) {
  if (!TANAM.size) return;
  await j.page.evaluate(([chaves, l, jn]) => {
    const k = new Set(chaves);
    const m = document.querySelector("main");
    if (jn === "campur" && l === "bukti" && k.has("bukti")) m.insertAdjacentHTML("beforeend", "<p>Menghitung keliling persegi panjang.: Sekarang 6 murid; perlu 5. 83</p>");
    if (jn === "campur" && l === "lap" && k.has("lap")) m.insertAdjacentHTML("beforeend", "<p>Menghitung luas persegi panjang. 6 dari 5 yang diperlukan</p>");
    if (jn === "kecil" && k.has("min")) m.insertAdjacentHTML("beforeend", "<p>Lebih dari satu tes / More than one test</p>");
  }, [[...TANAM], layar, jenis]);
}

// AR-D3 · the walk (Bob, 7 Dec; owner-approved 17:25Z): a MIXED-TEST class shows no chapter «Pemahaman» or «Kenaikan» on the class
// evidence page (/mengajar/[kelas]/bukti) and on the class report (/edukator/ringkasan), because those two figures average chapters
// whose cells are not comparable (AR-D2 withheld the topic cells; the chapter figures above them still pooled the two tests).
// Like AR-D2's this JUDGES: one JSON line per assertion in <out>/ar-d3.jsonl; the exit agrees with the verdict (paket.mjs kodeKeluar).
// Every check reads WORDS ON THE SCREEN. The world is AR-D2's fixture (ard2-kisi), unchanged: nothing here writes.
//   node audit/perjalanan/ar-d3.mjs        (AUDIT_LEBAR=1280 by default for a red run; AUDIT_BAHASA=en for EN)
//
//   D3-V-*   8V (3 on v1 + 3 on v2, at the minimum): NO «Pemahaman <n>%» and NO «Kenaikan <n> poin» on /bukti; NO «Pemahaman kelas: <n>%»,
//            NO «<n> poin» and NO «<a>% → <b>%» pair on the report (the positive case; red on main: it shows 83%, -17 poin, 100,0% → 83,3%)
//   D3-S/T/U the single-test classes' chapter figures are UNCHANGED (the must-not-change case; green on main and must stay green):
//            8S 83% / -17 poin, 8T 93% / -7 poin, 8U 73% / -27 poin, with «Dari 5 murid · minimum 5», on /bukti AND the report. The
//            baseline is main 18e238b9 (tree-identical to 63b91e6b, whose AR-D2 walk recorded these figures); a correct AR-D3 must not move them.
//   D3-X-*   8X (chapter A MIXED 3+3, chapter B single-test; Bob 17:46Z, Sharon 17:51Z): the class-level Pemahaman, Kenaikan and pair are WITHHELD (not recomputed from
//            chapter B); chapter A's per-chapter row is withheld, chapter B's row KEEPS «Pola Bilangan 89% · 6» (red on main: 90%, -10 poin, 100,0% → 90,3%, «Bangun Datar 92% · 6»)
//   D3-Y-*   8Y (two chapters, each on ONE test): the cross-chapter Pemahaman 90% / Kenaikan -10 and its chapter rows 93% / 87% stay as on main (owner's open question; AR-D3 does not change it)
//   D3-V-kata-* (Sharon 19:07Z, the words follow the reason): 8V says «Lebih dari satu tes» at the chapter level (>= 4 on each page) and NOT the old too-few-learners words; D3-W-kata-lama-tetap: 8W keeps its old words unchanged
//   D3-Z-*   8Z (P4-shaped, Bob 19:51Z): one chapter on TWO RELEASES (a key correction by the product's two-person path), 5 learners on R1 + 6 on R2: no class-level Pemahaman, Kenaikan or pair (red on main: the pooled 0.86 and -15)
//   D3-W-*   8W (4 learners, below the minimum): still no chapter figure and its existing sentence unchanged (must-not-change)
//   D3-topik the AR-D2 topic words stay: three «Lebih dari satu tes» sentences on 8V's /bukti, three on its report (must-not-change)
//   L-*      no page scrolls sideways (measured)
// What the words say INSTEAD of the figure is Daisy's call; this walk records them (words_*), and asserts only what must be absent
// and what must not move.
//   AUDIT_AR_D3_TANAM=<keys>  DOM plants (this browser only; never on an evidence run) turn each check red on a correct build:
//     vp (Pemahaman 83% written into 8V's /bukti) · vk (Kenaikan -17 poin into 8V's /bukti) · vl (the report's figure, pair and «poin» into 8V's report)
//     xl (8X's report: figure, pair and chapter A's row) · xp (8X's /bukti figures) · xb (8X's chapter B figure removed) · yp (8Y's Pemahaman removed) · yb (8Y's chapter figure removed) · zp (a figure written into 8Z's /bukti) · vlama (the old too-few words written into 8V) · wlama (8W's old sentence removed) · sp (8S's Pemahaman figure removed from /bukti) · sk (8S's Kenaikan figure removed from its report) · w (a Pemahaman figure into 8W's /bukti)
//   AUDIT_AR_D3_SAJA=<step ids>   AUDIT_AR_D3_TANPA_MUAT=1 (a plant run only)
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, BAHASA, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = BAHASA === "en";
const TANAM = new Set((process.env.AUDIT_AR_D3_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const SAJA = new Set((process.env.AUDIT_AR_D3_SAJA ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const LABEL = ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)", "keadaan fiksasi AR-D2 dan AR-D3: kelas 8S-8Y, satu tes, campuran, bab campuran + bab bersih, dua bab satu tes (sintetis)"];

// the words of the product under walk (hle.ts metrik.* and laporan.*), by language
const W = EN ? {
  pem: /Comprehension\s*(\d+)\s?%/, ken: /Gain\s*([-\u2212]?\d+)\s*points?/, lapPem: /Class (comprehension|understanding):\s*\d+\s?%/i,
  poin: /[-\u2212]?\d+\s*points?\b/i, pasang: /\d+[.,]\d\s?%\s*(→|->)\s*\d+[.,]\d\s?%/, min: /minimum 5/,
  kurang: /at least one chapter has|\d+ students so far; \d+ needed|Only \d+ of \d+ students have sat|Not enough data yet: \d+ students; \d+ needed/i,
  banyakKata: "More than one test",
  campurBukti: "More than one test. This part was tested with more than one test, so the figures are not combined.",
  campurLap: "More than one test. This topic was tested with more than one test, so the figures are not combined.",
} : {
  pem: /Pemahaman\s*(\d+)\s?%/, ken: /Kenaikan\s*([-\u2212]?\d+)\s*poin/, lapPem: /Pemahaman kelas:\s*\d+\s?%/,
  poin: /[-\u2212]?\d+\s*poin\b/i, pasang: /\d+[.,]\d\s?%\s*(→|->)\s*\d+[.,]\d\s?%/, min: /minimum 5/,
  kurang: /ada bab yang baru|Sudah \d+ murid (mengerjakan|punya)|Sekarang \d+ murid; perlu \d+|Angka kelas muncul setelah paling sedikit|Belum cukup data: \d+ murid; perlu \d+/,
  banyakKata: "Lebih dari satu tes",
  campurBukti: "Lebih dari satu tes. Bagian ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.",
  campurLap: "Lebih dari satu tes. Topik ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.",
};
// the must-not-change baseline (main 18e238b9 = AR-D2 walk 63b91e6b, words_K8S/T/U_bukti and _ringkasan)
const DASAR = { s: { pem: "83", ken: "-17" }, t: { pem: "93", ken: "-7" }, u: { pem: "73", ken: "-27" } };
const HITUNG = (t, s) => t.split(s).length - 1;
const NEG = (x) => String(x).replace("\u2212", "-");

const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); }
catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
let merahSemua = 0;
const perlu = (id) => SAJA.size === 0 || SAJA.has(id);

if (!process.env.AUDIT_AR_D3_TANPA_MUAT) muat("ard2-kisi", "ard3-kisi");
const D = dunia();
const AWAL = (k) => (k === "8x" || k === "8y" || k === "8z" ? "ard3" : "ard2");
const KELAS = (k) => D[`${AWAL(k)}.kelas${k}`];

for (const lebar of LEBAR) {
  const j = await jalan({ perjalanan: "ar-d3", lebar, zona: "WIB", nama: "AR-D3 · a mixed-test class shows no chapter Pemahaman or Kenaikan", label: LABEL });
  const P = pemeriksa(j);

  if (perlu("PRE")) await j.langkah("PRE", "the world holds the cases: sittings per class, definition and version", async ({ data }) => {
    const per = baca(`select string_agg(x.k || ':' || x.n || ':' || x.d || ':' || x.v, ' ' order by x.k) from (
        select replace(o.name, ' (dunia)', '') as k, count(distinct s.person_id) as n, count(distinct s.assessment_definition_id) as d,
               array_agg(distinct s.assessment_definition_version order by s.assessment_definition_version)::text as v
          from public.assessment_sessions s join public.org_nodes o on o.id = s.class_node_id
         where s.mode = 'POST_TEST' and s.finalized_at is not null and o.name in ('8S (dunia)','8T (dunia)','8U (dunia)','8V (dunia)','8W (dunia)')
         group by o.name) x`);
    const harap = "8S:5:1:{1} 8T:5:1:{2} 8U:5:1:{1} 8V:6:2:{1,2} 8W:4:2:{1,2}";
    data("per_kelas", per);
    P.nyatakan("PRE-sidang", "database", per === harap, { dibaca: per, diharap: harap });
    const bab = baca(`select string_agg(x.kelas || '/' || x.bab || ':' || x.n || ':' || x.defs || ':' || x.vers::text, ' ' order by x.kelas, x.bab) from (
        select replace(o.name, ' (dunia)', '') as kelas, c.title as bab, count(distinct s.person_id) as n, count(distinct s.assessment_definition_id) as defs,
               array_agg(distinct s.assessment_definition_version order by s.assessment_definition_version) as vers
          from public.assessment_sessions s join public.org_nodes o on o.id = s.class_node_id
          join public.assessment_assignments x on x.id = s.assessment_assignment_id
          join public.learning_assignments la on la.id = x.learning_assignment_id join public.courses c on c.id = la.course_id
         where s.mode = 'POST_TEST' and s.finalized_at is not null and o.name in ('8X (dunia)', '8Y (dunia)') group by o.name, c.title) x`);
    const harap3 = "8X/Bangun Datar:6:2:{1,2} 8X/Pola Bilangan:6:1:{1} 8Y/Bangun Datar:5:1:{1} 8Y/Pola Bilangan:5:1:{1}";
    data("per_kelas_bab", bab);
    P.nyatakan("PRE-bab", "database", bab === harap3, { dibaca: bab, diharap: harap3 });
    const rilis = baca(`select string_agg(x.rel || ':' || x.n || ':' || x.v, ' ' order by x.rel) from (
        select (case when ss.plp_release_id = dunia.ambil('ard3.r2_8z')::uuid then 'R2' else 'R1' end) as rel,
               count(distinct ss.person_id) as n, array_agg(distinct d.version order by d.version)::text as v
          from public.assessment_sessions ss join public.assessment_definitions d on d.id = ss.assessment_definition_id
          join public.org_nodes o on o.id = ss.class_node_id
         where ss.mode = 'POST_TEST' and ss.finalized_at is not null and o.name = '8Z (dunia)' group by 1) x`);
    data("rilis_8Z", rilis);
    P.nyatakan("PRE-rilis-8Z", "database", /^R1:5:\{\d+\} R2:6:\{\d+\}$/.test(rilis), { dibaca: rilis, diharap: "R1:5 on one definition, R2:6 on another" });
  });

  for (const [id, kelas, jenis] of [["K8V", "8v", "campur"], ["K8S", "8s", "satu"], ["K8T", "8t", "satu"], ["K8U", "8u", "satu"], ["K8W", "8w", "kecil"], ["K8X", "8x", "campurbab"], ["K8Y", "8y", "dua"], ["K8Z", "8z", "duarilis"]]) {
    if (!perlu(id)) continue;
    await j.langkah(id, `the teacher of ${kelas.toUpperCase()}: /mengajar/[kelas]/bukti and the class report (${jenis})`, async ({ foto, data }) => {
      await masuk(j, `${AWAL(kelas)}.guru${kelas}`);
      await buka(j, `/mengajar/${KELAS(kelas)}/bukti`, "main h2"); await foto(`${id.toLowerCase()}-bukti`);
      await tanam(j, "bukti", kelas);
      const bukti = RAPI(await j.page.locator("main").first().innerText());
      data(`words_${id}_bukti`, bukti.slice(0, 3500));
      await ukurLebar(j, P, `L-${id}-bukti`, data);
      await buka(j, `/edukator/ringkasan?kelas=${KELAS(kelas)}`, "main h2"); await foto(`${id.toLowerCase()}-ringkasan`);
      await tanam(j, "lap", kelas);
      const lap = RAPI(await j.page.locator("main").first().innerText());
      data(`words_${id}_ringkasan`, lap.slice(0, 3500));
      await ukurLebar(j, P, `L-${id}-ringkasan`, data);
      const pem = bukti.match(W.pem), ken = bukti.match(W.ken);
      if (jenis === "campur") {
        P.nyatakan("D3-V-bukti-pemahaman", "/mengajar/8v/bukti", !pem, { dibaca: pem?.[0] ?? null });
        P.nyatakan("D3-V-bukti-kenaikan", "/mengajar/8v/bukti", !ken, { dibaca: ken?.[0] ?? null });
        P.nyatakan("D3-V-lap-pemahaman", "/edukator/ringkasan 8V", !W.lapPem.test(lap), { dibaca: (lap.match(W.lapPem) ?? [null])[0] });
        P.nyatakan("D3-V-lap-kenaikan", "/edukator/ringkasan 8V", !W.poin.test(lap) && !W.pasang.test(lap),
          { poin: (lap.match(W.poin) ?? [null])[0], pasangan: (lap.match(W.pasang) ?? [null])[0] });
        // Sharon 19:07Z, «the words follow the reason, not the status»: the chapter level says «Lebih dari satu tes» (the topic sentences give 3, so the
        // chapter-level line makes at least 4 on each page), and NOT the old too-few-learners words (8V has 6 learners, above the minimum of 5)
        P.nyatakan("D3-V-kata-banyak-tes", "8V bukti + ringkasan", HITUNG(bukti, W.banyakKata) >= 4 && HITUNG(lap, W.banyakKata) >= 4,
          { bukti: HITUNG(bukti, W.banyakKata), ringkasan: HITUNG(lap, W.banyakKata), harap: ">= 4 on each (3 topic sentences + the chapter-level line)" });
        P.nyatakan("D3-V-tanpa-kata-kurang-murid", "8V bukti + ringkasan", !W.kurang.test(bukti) && !W.kurang.test(lap),
          { bukti: (bukti.match(W.kurang) ?? [null])[0], ringkasan: (lap.match(W.kurang) ?? [null])[0] });
        P.nyatakan("D3-topik-V", "8V bukti + ringkasan", bukti.split(W.campurBukti).length - 1 === 3 && lap.split(W.campurLap).length - 1 === 3,
          { bukti: bukti.split(W.campurBukti).length - 1, ringkasan: lap.split(W.campurLap).length - 1 });
      } else if (jenis === "satu") {
        const d = DASAR[kelas.slice(1)];
        const lapPem = (lap.match(/(?:Pemahaman kelas|Class (?:comprehension|understanding)):\s*(\d+)/i) ?? [])[1];
        P.nyatakan(`D3-${id}-bukti`, `/mengajar/${kelas}/bukti`, pem?.[1] === d.pem && NEG(ken?.[1]) === d.ken && W.min.test(bukti),
          { pemahaman: pem?.[0] ?? null, kenaikan: ken?.[0] ?? null, diharap: d });
        P.nyatakan(`D3-${id}-lap`, `/edukator/ringkasan ${kelas}`, lapPem === d.pem && lap.includes(`${d.ken} `) && W.pasang.test(lap),
          { pemahaman_kelas: lapPem ?? null, kenaikan_diharap: d.ken, pasangan: (lap.match(W.pasang) ?? [null])[0] });
      } else if (jenis === "campurbab") {
        // 8X: chapter A mixed (3 on v1 + 3 on v2), chapter B single-test. Ruling (Bob 17:46Z, Sharon 17:51Z): the class-level figures are
        // WITHHELD, never recomputed from the clean chapter; chapter B's row KEEPS its figure, chapter A's is withheld.
        const barisA = lap.match(/Bangun Datar\s+(\d+)\s?%\s*·\s*(\d+)/), barisB = lap.match(/Pola Bilangan\s+(\d+)\s?%\s*·\s*(\d+)/);
        P.nyatakan("D3-X-bukti-pemahaman", "/mengajar/8x/bukti", !pem, { dibaca: pem?.[0] ?? null });
        P.nyatakan("D3-X-bukti-kenaikan", "/mengajar/8x/bukti", !ken, { dibaca: ken?.[0] ?? null });
        P.nyatakan("D3-X-lap-pemahaman", "/edukator/ringkasan 8X", !W.lapPem.test(lap), { dibaca: (lap.match(W.lapPem) ?? [null])[0] });
        P.nyatakan("D3-X-lap-kenaikan", "/edukator/ringkasan 8X", !W.poin.test(lap) && !W.pasang.test(lap),
          { poin: (lap.match(W.poin) ?? [null])[0], pasangan: (lap.match(W.pasang) ?? [null])[0] });
        P.nyatakan("D3-X-bab-campur-ditahan", "/edukator/ringkasan 8X", !barisA, { baris_bab_A: barisA?.[0] ?? null });
        P.nyatakan("D3-X-bab-bersih-tetap", "/edukator/ringkasan 8X", barisB?.[1] === "89" && barisB?.[2] === "6", { baris_bab_B: barisB?.[0] ?? null, diharap: "Pola Bilangan 89% · 6" });
        P.nyatakan("D3-X-kata-banyak-tes", "8X bukti + ringkasan", HITUNG(bukti, W.banyakKata) >= 4 && HITUNG(lap, W.banyakKata) >= 4,
          { bukti: HITUNG(bukti, W.banyakKata), ringkasan: HITUNG(lap, W.banyakKata), harap: ">= 4 on each (3 topic sentences + the mixed chapter's line)" });
        P.nyatakan("D3-X-tanpa-kata-kurang-murid", "8X bukti + ringkasan", !W.kurang.test(bukti) && !W.kurang.test(lap),
          { bukti: (bukti.match(W.kurang) ?? [null])[0], ringkasan: (lap.match(W.kurang) ?? [null])[0] });
        P.nyatakan("D3-topik-X", "/mengajar/8x/bukti", /Menentukan beda barisan aritmetika\.\s*67/.test(bukti) && /Menentukan suku berikutnya\.\s*100/.test(bukti)
          && bukti.split(W.campurBukti).length - 1 === 3, { campur: bukti.split(W.campurBukti).length - 1 });
      } else if (jenis === "duarilis") {
        // 8Z: the P4-SHAPED class (Sharon's sweep, Bob 19:51Z): one chapter on TWO RELEASES, two definitions, reached by a key correction through the
        // product's own calls (fixture ard3-kisi, third part). Both release rows have at least 5 learners, so the old too-few words would be wrong here too.
        P.nyatakan("D3-Z-bukti-pemahaman", "/mengajar/8z/bukti", !pem, { dibaca: pem?.[0] ?? null });
        P.nyatakan("D3-Z-bukti-kenaikan", "/mengajar/8z/bukti", !ken, { dibaca: ken?.[0] ?? null });
        P.nyatakan("D3-Z-lap-pemahaman", "/edukator/ringkasan 8Z", !W.lapPem.test(lap), { dibaca: (lap.match(W.lapPem) ?? [null])[0] });
        P.nyatakan("D3-Z-lap-kenaikan", "/edukator/ringkasan 8Z", !W.poin.test(lap) && !W.pasang.test(lap),
          { poin: (lap.match(W.poin) ?? [null])[0], pasangan: (lap.match(W.pasang) ?? [null])[0] });
        P.nyatakan("D3-Z-tanpa-kata-kurang-murid", "8Z bukti + ringkasan", !W.kurang.test(bukti) && !W.kurang.test(lap),
          { bukti: (bukti.match(W.kurang) ?? [null])[0], ringkasan: (lap.match(W.kurang) ?? [null])[0] });
      } else if (jenis === "dua") {
        // 8Y: two chapters, each on ONE test: the cross-chapter figure stays exactly as on main (whether it should be withheld is the owner's open question)
        const barisA = lap.match(/Bangun Datar\s+(\d+)\s?%\s*·\s*(\d+)/), barisB = lap.match(/Pola Bilangan\s+(\d+)\s?%\s*·\s*(\d+)/);
        const lapPem = (lap.match(/(?:Pemahaman kelas|Class (?:comprehension|understanding)):\s*(\d+)/i) ?? [])[1];
        P.nyatakan("D3-Y-bukti", "/mengajar/8y/bukti", pem?.[1] === "90" && NEG(ken?.[1]) === "-10" && W.min.test(bukti), { pemahaman: pem?.[0] ?? null, kenaikan: ken?.[0] ?? null });
        P.nyatakan("D3-Y-lap", "/edukator/ringkasan 8Y", lapPem === "90" && lap.includes("-10 ") && /100[.,]0\s?%\s*(→|->)\s*90[.,]0\s?%/.test(lap),
          { pemahaman_kelas: lapPem ?? null, pasangan: (lap.match(W.pasang) ?? [null])[0] });
        P.nyatakan("D3-Y-bab-tetap", "/edukator/ringkasan 8Y", barisA?.[1] === "93" && barisA?.[2] === "5" && barisB?.[1] === "87" && barisB?.[2] === "5",
          { bab_A: barisA?.[0] ?? null, bab_B: barisB?.[0] ?? null });
      } else {
        // must-not-change: a class genuinely below the minimum keeps its OLD too-few-learners words, unchanged (ID: the exact sentences read on main)
        const lamaW = EN ? W.kurang.test(bukti) && W.kurang.test(lap)
          : bukti.includes("Sudah 4 murid mengerjakan Uji Penguasaan; ada bab yang baru dikerjakan kurang dari 5 murid.") && bukti.includes("Sekarang 4 murid; perlu 5.")
            && lap.includes("Baru 4 dari 4 murid mengerjakan Uji Penguasaan. Angka kelas muncul setelah paling sedikit 5 murid mengerjakannya.");
        P.nyatakan("D3-W-kata-lama-tetap", "8W bukti + ringkasan", lamaW && HITUNG(bukti, W.banyakKata) === 0 && HITUNG(lap, W.banyakKata) === 0,
          { kata_lama: lamaW, banyak_tes_bukti: HITUNG(bukti, W.banyakKata), banyak_tes_ringkasan: HITUNG(lap, W.banyakKata) });
        P.nyatakan("D3-W-bukti", "/mengajar/8w/bukti", !pem && !ken, { pemahaman: pem?.[0] ?? null, kenaikan: ken?.[0] ?? null });
        P.nyatakan("D3-W-lap", "/edukator/ringkasan 8W", !W.lapPem.test(lap) && !W.pasang.test(lap) && (EN || lap.includes("Belum cukup bukti untuk menyimpulkan apa pun tentang 8W (dunia).")),
          { kalimat: (lap.match(/Belum cukup bukti untuk menyimpulkan[^.]*\./) ?? [null])[0] });
      }
      await keluar(j);
    });
  }
  await j.selesai();
  merahSemua += P.merah();
}

console.log(`ar-d3: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-D3 walk", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-d3.jsonl",
  batas: [
    "one school, the bootstrap tenant, AR-D2's fixture unchanged; 8V is the positive case, 8S/8T/8U the must-not-change cases, 8W the below-minimum case",
    "fixture ard3-kisi (on top of ard2-kisi): 8X has one mixed and one single-test chapter, 8Y two single-test chapters; 8V is mixed in its only chapter",
    "what the page says INSTEAD of the withheld figures is Daisy's judgment from the PNGs and words_*; this walk asserts only the absence of the figures and the unchanged cases",
    "the must-not-change figures are pinned to main 18e238b9 (tree-identical to 63b91e6b); an English run reads the product's English labels and was not red-first on its own words beyond what the ID run shows",
    "the DOM plants (AUDIT_AR_D3_TANAM) prove each check can go red on a correct build; they are never part of an evidence run",
  ].join("; ") });
console.log(`AR-D3 walk: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));


// ─────────────────────────────────────────────────────────────────────────────
function pemeriksa(j) {
  const berkas = join(j.out, "ar-d3.jsonl");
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

/** L-*: the page itself does not scroll sideways at this viewport. */
async function ukurLebar(j, P, id, data) {
  const m = await j.page.evaluate(() => ({ viewport: window.innerWidth, dokumen: document.documentElement.scrollWidth, tubuh: document.body.scrollWidth }));
  data(`lebar_${id}`, m);
  P.nyatakan(id, new URL(j.page.url()).pathname, m.dokumen <= m.viewport + 1, m);
}


// ── the plants: a DOM change in THIS browser, right before the check reads (never on an evidence run) ──
async function tanam(j, layar, kelas) {
  if (!TANAM.size) return;
  await j.page.evaluate(([chaves, l, k8]) => {
    const k = new Set(chaves); const m = document.querySelector("main");
    const ganti = (re, ke) => { const w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT); const n = []; while (w.nextNode()) n.push(w.currentNode); n.forEach((t) => { if (re.test(t.textContent)) t.textContent = t.textContent.replace(re, ke); }); };
    if (k8 === "8v" && l === "bukti" && k.has("vp")) m.insertAdjacentHTML("beforeend", "<p>Pemahaman 83% Comprehension 83%</p>");
    if (k8 === "8v" && l === "bukti" && k.has("vk")) m.insertAdjacentHTML("beforeend", "<p>Kenaikan -17 poin Gain -17 points</p>");
    if (k8 === "8v" && l === "lap" && k.has("vl")) m.insertAdjacentHTML("beforeend", "<p>Pemahaman kelas: 83%. Class comprehension: 83%. -17 poin. 100,0% → 83,3%</p>");
    if (k8 === "8s" && l === "bukti" && k.has("sp")) ganti(/\b83\s?%/, "—");
    if (k8 === "8s" && l === "lap" && k.has("sk")) ganti(/-17\b/, "—");
    if (k8 === "8x" && l === "lap" && k.has("xl")) m.insertAdjacentHTML("beforeend", "<p>Pemahaman kelas: 90%. -10 poin. 100,0% → 90,3%. Bangun Datar 92% · 6 murid</p>");
    if (k8 === "8x" && l === "bukti" && k.has("xp")) m.insertAdjacentHTML("beforeend", "<p>Pemahaman 90% Kenaikan -10 poin</p>");
    if (k8 === "8x" && l === "lap" && k.has("xb")) ganti(/89\s?%/, "—");
    if (k8 === "8y" && l === "bukti" && k.has("yp")) ganti(/\b90\s?%/, "—");
    if (k8 === "8y" && l === "lap" && k.has("yb")) ganti(/93\s?%/, "—");
    if (k8 === "8v" && l === "bukti" && k.has("vlama")) m.insertAdjacentHTML("beforeend", "<p>Sudah 6 murid mengerjakan Uji Penguasaan; ada bab yang baru dikerjakan kurang dari 5 murid. at least one chapter has</p>");
    if (k8 === "8w" && l === "bukti" && k.has("wlama")) ganti(/Sekarang 4 murid; perlu 5\./, "");
    if (k8 === "8z" && l === "bukti" && k.has("zp")) m.insertAdjacentHTML("beforeend", "<p>Pemahaman 86% Kenaikan -15 poin</p>");
    if (k8 === "8w" && l === "bukti" && k.has("w")) m.insertAdjacentHTML("beforeend", "<p>Pemahaman 83% Comprehension 83%</p>");
  }, [[...TANAM], layar, kelas]);
}

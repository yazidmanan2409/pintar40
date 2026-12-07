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
//   D3-W-*   8W (4 learners, below the minimum): still no chapter figure and its existing sentence unchanged (must-not-change)
//   D3-topik the AR-D2 topic words stay: three «Lebih dari satu tes» sentences on 8V's /bukti, three on its report (must-not-change)
//   L-*      no page scrolls sideways (measured)
// What the words say INSTEAD of the figure is Daisy's call; this walk records them (words_*), and asserts only what must be absent
// and what must not move.
//   AUDIT_AR_D3_TANAM=<keys>  DOM plants (this browser only; never on an evidence run) turn each check red on a correct build:
//     vp (Pemahaman 83% written into 8V's /bukti) · vk (Kenaikan -17 poin into 8V's /bukti) · vl (the report's figure, pair and «poin» into 8V's report)
//     sp (8S's Pemahaman figure removed from /bukti) · sk (8S's Kenaikan figure removed from its report) · w (a Pemahaman figure into 8W's /bukti)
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
const LABEL = ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)", "keadaan fiksasi AR-D2: kelas 8S-8W, satu tes, campuran dan di bawah minimum (sintetis)"];

// the words of the product under walk (hle.ts metrik.* and laporan.*), by language
const W = EN ? {
  pem: /Comprehension\s*(\d+)\s?%/, ken: /Gain\s*([-\u2212]?\d+)\s*points?/, lapPem: /Class (comprehension|understanding):\s*\d+\s?%/i,
  poin: /[-\u2212]?\d+\s*points?\b/i, pasang: /\d+[.,]\d\s?%\s*(→|->)\s*\d+[.,]\d\s?%/, min: /minimum 5/,
  campurBukti: "More than one test. This part was tested with more than one test, so the figures are not combined.",
  campurLap: "More than one test. This topic was tested with more than one test, so the figures are not combined.",
} : {
  pem: /Pemahaman\s*(\d+)\s?%/, ken: /Kenaikan\s*([-\u2212]?\d+)\s*poin/, lapPem: /Pemahaman kelas:\s*\d+\s?%/,
  poin: /[-\u2212]?\d+\s*poin\b/i, pasang: /\d+[.,]\d\s?%\s*(→|->)\s*\d+[.,]\d\s?%/, min: /minimum 5/,
  campurBukti: "Lebih dari satu tes. Bagian ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.",
  campurLap: "Lebih dari satu tes. Topik ini diuji dengan lebih dari satu tes, jadi angkanya tidak digabung.",
};
// the must-not-change baseline (main 18e238b9 = AR-D2 walk 63b91e6b, words_K8S/T/U_bukti and _ringkasan)
const DASAR = { s: { pem: "83", ken: "-17" }, t: { pem: "93", ken: "-7" }, u: { pem: "73", ken: "-27" } };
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

if (!process.env.AUDIT_AR_D3_TANPA_MUAT) muat("ard2-kisi");
const D = dunia();
const KELAS = (k) => D[`ard2.kelas${k}`];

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
  });

  for (const [id, kelas, jenis] of [["K8V", "8v", "campur"], ["K8S", "8s", "satu"], ["K8T", "8t", "satu"], ["K8U", "8u", "satu"], ["K8W", "8w", "kecil"]]) {
    if (!perlu(id)) continue;
    await j.langkah(id, `the teacher of ${kelas.toUpperCase()}: /mengajar/[kelas]/bukti and the class report (${jenis})`, async ({ foto, data }) => {
      await masuk(j, `ard2.guru${kelas}`);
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
        P.nyatakan("D3-topik-V", "8V bukti + ringkasan", bukti.split(W.campurBukti).length - 1 === 3 && lap.split(W.campurLap).length - 1 === 3,
          { bukti: bukti.split(W.campurBukti).length - 1, ringkasan: lap.split(W.campurLap).length - 1 });
      } else if (jenis === "satu") {
        const d = DASAR[kelas.slice(1)];
        const lapPem = (lap.match(/(?:Pemahaman kelas|Class (?:comprehension|understanding)):\s*(\d+)/i) ?? [])[1];
        P.nyatakan(`D3-${id}-bukti`, `/mengajar/${kelas}/bukti`, pem?.[1] === d.pem && NEG(ken?.[1]) === d.ken && W.min.test(bukti),
          { pemahaman: pem?.[0] ?? null, kenaikan: ken?.[0] ?? null, diharap: d });
        P.nyatakan(`D3-${id}-lap`, `/edukator/ringkasan ${kelas}`, lapPem === d.pem && lap.includes(`${d.ken} `) && W.pasang.test(lap),
          { pemahaman_kelas: lapPem ?? null, kenaikan_diharap: d.ken, pasangan: (lap.match(W.pasang) ?? [null])[0] });
      } else {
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
    "8V is mixed in its ONLY chapter; a class with one mixed chapter and one single-test chapter is not in the world, so what AR-D3 shows for it is not asserted (a design question for Second Eye/Daisy)",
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
    if (k8 === "8w" && l === "bukti" && k.has("w")) m.insertAdjacentHTML("beforeend", "<p>Pemahaman 83% Comprehension 83%</p>");
  }, [[...TANAM], layar, kelas]);
}

// KC1 · the walk (Bob 8 Dec 00:32Z; owner decision 7 Dec 22:2xZ, scoring 23:5xZ): a confirmed answer-key correction moves only the assignments whose learners have NOT started;
// a class whose learners have started stays on its current release; every sitting, in every class, is scored with the CORRECTED key (scoring unchanged).
// Root cause (Z-UX's P4 sweep): tegaskan_koreksi_kunci calls koreksi_kunci_pindah for every active assignment over the question, with no «not started» check.
// Like AR-D3's this JUDGES (ar-kc1.jsonl; exit by verdict). Fixture kc1-kisi (after ard2-kisi): chapter «Barisan Bilangan Awal», class 8K1 (started: five sat both tests, a sixth sat the
// Pemetaan Awal) and 8K2 (nobody started), then the correction by the product's own two-person path, then the sittings that follow, on whatever test the product put each class on.
//   node audit/perjalanan/ar-kc1.mjs        (AUDIT_LEBAR=1280 by default; AUDIT_BAHASA=en for EN)
//   K1-started-stays      8K1's assignment is still on the ORIGINAL release (red on a build without KC1: it was moved onto the correction)
//   K1-notstarted-moves   8K2's assignment is on the CORRECTION release (green on main; must stay)
//   K1-sesi-started       every finished Uji Penguasaan of 8K1 (6 learners, the sixth sat after the correction) is on ONE release, the original (red without KC1: two releases)
//   K1-sesi-notstarted    every finished Uji Penguasaan of 8K2 (6 learners) is on ONE release, the correction (green on main)
//   K1-skor               scoring unchanged: 8K1's sittings that met the corrected question were recalculated under the corrected key (a superseding result exists) (green on main)
//   K1-layar-*            each class's /bukti and report show the chapter figure (one release, one test) and no «Lebih dari satu tes» line, no too-few-learners words
//                          (green on main; red on a build that has AR-D3 but not KC1, where 8K1 is two releases)
//   L-*                   no sideways scroll
// Plants (this run only, never an evidence run), AUDIT_KC1_TANAM=: ns (the placement read for 8K2 swapped to the original release) · bl (a «Lebih dari satu tes» line written into 8K1's /bukti) ·
// fg (8K2's Pemahaman figure removed from /bukti)
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, BAHASA, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = BAHASA === "en";
const TANAM = new Set((process.env.AUDIT_KC1_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const SAJA = new Set((process.env.AUDIT_KC1_SAJA ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const LABEL = ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)", "keadaan fiksasi KC1: koreksi kunci setelah kelas 8K1 mulai, 8K2 belum (sintetis)"];
const W = EN ? {
  pem: /Comprehension\s*(\d+)\s?%/, banyak: "More than one test",
  kurang: /at least one chapter has|\d+ students so far; \d+ needed|Only \d+ of \d+ students have sat|Not enough data yet: \d+ students; \d+ needed/i, lapPem: /Class (comprehension|understanding):\s*\d+\s?%/i,
} : {
  pem: /Pemahaman\s*(\d+)\s?%/, banyak: "Lebih dari satu tes",
  kurang: /ada bab yang baru|Sudah \d+ murid (mengerjakan|punya)|Sekarang \d+ murid; perlu \d+|Angka kelas muncul setelah paling sedikit|Belum cukup data: \d+ murid; perlu \d+/, lapPem: /Pemahaman kelas:\s*\d+\s?%/,
};
const HITUNG = (t, s) => t.split(s).length - 1;
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); }
catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
let merahSemua = 0;
const perlu = (id) => SAJA.size === 0 || SAJA.has(id);

if (!process.env.AUDIT_KC1_TANPA_MUAT) muat("ard2-kisi", "kc1-kisi");
const D = dunia();
const R1 = String(D["kc1.r1"]).replace(/"/g, ""), R2 = String(D["kc1.r2"]).replace(/"/g, "");

for (const lebar of LEBAR) {
  const j = await jalan({ perjalanan: "ar-kc1", lebar, zona: "WIB", nama: "KC1 · a correction moves only the classes that have not started", label: LABEL });
  const P = pemeriksa(j);

  if (perlu("K1P")) await j.langkah("K1P", "the placement after the correction: where each class's assignment sits, and on which release each class sat", async ({ data }) => {
    const la = (kls) => baca(`select la.plp_release_id from public.learning_assignments la join public.org_nodes o on o.id = la.node_id where o.name = '${kls} (dunia)' and la.status = 'ACTIVE'`);
    const sesi = (kls) => baca(`select count(distinct s.person_id) || ':' || string_agg(distinct s.plp_release_id::text, ',') from public.assessment_sessions s join public.org_nodes o on o.id = s.class_node_id where o.name = '${kls} (dunia)' and s.mode = 'POST_TEST' and s.finalized_at is not null`);
    const l1 = la("8K1"), l2raw = la("8K2"), l2 = TANAM.has("ns") ? R1 : l2raw, s1 = sesi("8K1"), s2 = sesi("8K2");
    const recalc = baca(`select count(*) from public.assessment_results x join public.assessment_sessions s on s.id = x.session_id join public.org_nodes o on o.id = s.class_node_id where o.name = '8K1 (dunia)' and x.supersedes_result_id is not null`);
    data("placement", { r1: R1, r2: R2, la_8K1: l1, la_8K2: l2raw, sesi_8K1: s1, sesi_8K2: s2, recalculated_8K1: recalc });
    P.nyatakan("K1-started-stays", "database: 8K1's assignment", l1 === R1, { assignment_on: l1, original: R1, correction: R2 });
    P.nyatakan("K1-notstarted-moves", "database: 8K2's assignment", l2 === R2, { assignment_on: l2, correction: R2 });
    P.nyatakan("K1-sesi-started", "database: 8K1's sittings", s1 === `6:${R1}`, { dibaca: s1, diharap: `6 learners, only ${R1}` });
    P.nyatakan("K1-sesi-notstarted", "database: 8K2's sittings", s2 === `6:${R2}`, { dibaca: s2, diharap: `6 learners, only ${R2}` });
    P.nyatakan("K1-skor", "database: 8K1's results", Number(recalc) >= 1, { sittings_recalculated: recalc });
  });

  for (const [id, kelas] of [["K1A", "8k1"], ["K1B", "8k2"]].concat(process.env.AUDIT_KC1_BANDING ? [["K1C", "8s"]] : [])) {
    if (!perlu(id)) continue;
    await j.langkah(id, `the teacher of ${kelas.toUpperCase()}: /mengajar/[kelas]/bukti and the class report`, async ({ foto, data }) => {
      await masuk(j, kelas === "8s" ? "ard2.guru8s" : `kc1.guru${kelas}`);
      await buka(j, `/mengajar/${kelas === "8s" ? D["ard2.kelas8s"] : D[`kc1.kelas${kelas}`]}/bukti`, "main h2"); await foto(`${id.toLowerCase()}-bukti`);
      await tanam(j, "bukti", kelas);
      const bukti = RAPI(await j.page.locator("main").first().innerText()); data(`words_${id}_bukti`, bukti.slice(0, 3500));
      await ukurLebar(j, P, `L-${id}-bukti`, data);
      await buka(j, `/edukator/ringkasan?kelas=${kelas === "8s" ? D["ard2.kelas8s"] : D[`kc1.kelas${kelas}`]}`, "main h2"); await foto(`${id.toLowerCase()}-ringkasan`);
      const lap = RAPI(await j.page.locator("main").first().innerText()); data(`words_${id}_ringkasan`, lap.slice(0, 3500));
      await ukurLebar(j, P, `L-${id}-ringkasan`, data);
      const pem = bukti.match(W.pem);
      P.nyatakan(`K1-layar-${kelas}`, `${kelas} bukti + ringkasan`, !!pem && W.lapPem.test(lap) && HITUNG(bukti, W.banyak) === 0 && HITUNG(lap, W.banyak) === 0 && !W.kurang.test(bukti) && !W.kurang.test(lap),
        { pemahaman: pem?.[0] ?? null, lap: (lap.match(W.lapPem) ?? [null])[0], banyak_bukti: HITUNG(bukti, W.banyak), banyak_lap: HITUNG(lap, W.banyak), kurang: (bukti.match(W.kurang) ?? [null])[0] });
      await keluar(j);
    });
  }
  await j.selesai();
  merahSemua += P.merah();
}

console.log(`ar-kc1: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "KC1 walk", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-kc1.jsonl",
  batas: [
    "one school (the bootstrap tenant); fixture kc1-kisi on top of ard2-kisi; one correction, two classes (one started, one not)",
    "placement is read from the database (assignment release, sittings per release): the screens show no release; the screen checks assert one chapter figure and no mixed or too-few words",
    "scoring is asserted as «recalculated under the corrected key» (a superseding result exists), not recomputed independently; KC1 does not touch scoring",
    "a class started only in part (some learners, not all) is not in the world: KC1's definition of «started» is the assignment's, read from Second Eye's change",
    "the placement plant (ns) swaps the value read; the screen plants (bl, fg) are DOM changes in this browser; none belongs to an evidence run",
  ].join("; ") });
console.log(`KC1 walk: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

// ─────────────────────────────────────────────────────────────────────────────
function pemeriksa(j) {
  const berkas = join(j.out, "ar-kc1.jsonl");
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
  if (m.dokumen > m.viewport + 1) {   // diagnostic: which elements stick out past the viewport (kept with the measured numbers)
    m.keluar = await j.page.evaluate(() => { const w = window.innerWidth; return [...document.querySelectorAll("body *")].filter((e) => e.getBoundingClientRect().right > w + 1 && e.getBoundingClientRect().width > 0)
      .slice(0, 8).map((e) => ({ tag: e.tagName, kelas: String(e.className).slice(0, 60), kanan: Math.round(e.getBoundingClientRect().right), teks: (e.textContent ?? "").trim().slice(0, 50) })); });
    m.lebih = await j.page.evaluate(() => [...document.querySelectorAll("body *")].filter((e) => e.scrollWidth > e.clientWidth + 1 && getComputedStyle(e).overflowX === "visible").slice(0, 8).map((e) => ({ tag: e.tagName, kelas: String(e.className).slice(0, 60), sw: e.scrollWidth, cw: e.clientWidth, teks: (e.textContent ?? "").trim().slice(0, 40) })));
  }
  data(`lebar_${id}`, m);
  P.nyatakan(id, new URL(j.page.url()).pathname, m.dokumen <= m.viewport + 1, m);
}



// ── the plants: a DOM change in THIS browser, right before the check reads (never on an evidence run) ──
async function tanam(j, layar, kelas) {
  if (!TANAM.size) return;
  await j.page.evaluate(([chaves, l, k8]) => {
    const k = new Set(chaves); const m = document.querySelector("main");
    if (k8 === "8k1" && l === "bukti" && k.has("bl")) m.insertAdjacentHTML("beforeend", "<p>Lebih dari satu tes / More than one test</p>");
    if (k8 === "8k2" && l === "bukti" && k.has("fg")) { const w = document.createTreeWalker(m, NodeFilter.SHOW_TEXT); const n = []; while (w.nextNode()) n.push(w.currentNode); n.forEach((t) => { t.textContent = t.textContent.replace(/\b\d+\s?%/, "—"); }); }
  }, [[...TANAM], layar, kelas]);
}

// AR-E · E4d PROBE, COMPLETE (Sharon's rulings, Bob 21:16Z): what the school that RECEIVES distributed content sees: its teacher, its admin and its LEARNERS. A probe: it records, it judges nothing
// (ar-e4d-sonde.jsonl rows are observations; each item is read works / empty / broken / refused from what is recorded, in BACA-E4D-SONDE.md). World: the base world + fixtures dua-sekolah and
// dua-sekolah-koreksi (the canonical chapter granted to Rajawali (A) and Merpati (B); in each, 8A STARTED, 8B not). CONTROLS: Ayu (w10.guru) and Intan (w2.murid_pin) on a school's OWN chapter.
//   node audit/perjalanan/ar-e4d-sonde2.mjs   (AUDIT_BAHASA=en for EN)
// Items: (1) the Uji Cepat picker; (2) the Mengajar home «one thing»; (3) the Ulang and Soal pages; (4) EVERY link on every page visited that leads out of the receiver's own screens, followed;
// (5) the LEARNER surfaces (Belajar home, the chapter, the lesson reader, Pemetaan, Penguasaan, Peta, Hasil, Lanjut, Sertifikat, Hasil Belajar); (6) the distributed_releases() read as each persona.
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const J = (D, k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
muat("dua-sekolah", "dua-sekolah-koreksi");
const D = dunia();
const jaa = (k) => String(D[k]).replace(/"/g, "");
const kelasA = jaa("ds.a.kelas"), tA = J(D, "ds.a.tugas8a"), kursusKanon = J(D, "ds.bab").kursus;
const K8A = jaa("smp.kelas8a");
const kontrolLA = baca(`select la.id from public.learning_assignments la join public.courses c on c.id = la.course_id where la.node_id = '${K8A}'::uuid and la.status = 'ACTIVE' and c.title = 'Persamaan Linear Satu Variabel' limit 1`);
const kontrolAA = baca(`select aa.id from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.learning_assignment_id = '${kontrolLA}'::uuid and d.mode = 'POST_TEST' limit 1`);
const pelajaranKanon = baca(`select l.id from public.lessons l join public.modules m on m.id = l.module_id where m.course_id = '${kursusKanon}'::uuid order by m.ordinal, l.ordinal limit 1`);
const pelajaranKontrol = baca(`select l.id from public.lessons l join public.modules m on m.id = l.module_id where m.course_id = (select course_id from public.learning_assignments where id = '${kontrolLA}'::uuid) order by m.ordinal, l.ordinal limit 1`);
// the counter-case for item (2): a class of school A that holds NO assignment while A has an ACTIVE distribution, with its own teacher (world-building, as the fixtures do)
execFileSync("psql", [process.env.SUPABASE_DB_URL, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-c", `
  do $$ declare k uuid; begin
    perform set_config('app.seed_intent', 'synthetic', true);
    insert into public.org_nodes (institution_id, parent_id, kind, name, academic_period_id)
      values ('${jaa("ds.a.sekolah")}'::uuid, '${jaa("ds.a.ang")}'::uuid, 'CLASS', '8C', '${jaa("ds.a.ta")}'::uuid) returning id into k;
    insert into public.classes (node_id, subject, status) values (k, 'Matematika', 'ACTIVE');
    perform dunia.staf('ds.a.guru3', 'guru3.dsa@dunia.pintar.test', 'Sintetis-DsAGuru3-25!', 'Ayu Tanpa Materi', 'EDUCATOR', k);
  end $$;`], { encoding: "utf8" });
D["ds.a.guru3"] = { email: "guru3.dsa@dunia.pintar.test", password: "Sintetis-DsAGuru3-25!", nama: "Ayu Tanpa Materi" };   // dunia.json is not re-exported by this inline step
const lebar = LEBAR[0];
const j = await jalan({ perjalanan: "ar-e4d-sonde", lebar, zona: "WIB", nama: "AR-E E4d probe · what the receiving school sees of distributed content (teacher, admin, learners)", label: ["bukti SYNTHETIC, dunia dua sekolah (sintetis)"] });
const page = j.page;
const catat = (o) => appendFileSync(join(j.out, "ar-e4d-sonde.jsonl"), JSON.stringify({ ...o, waktu: new Date().toISOString() }) + "\n");
const tunggu = async () => { await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(700); };
async function keMasuk() { for (let i = 0; i < 5; i++) { if (new URL(page.url()).pathname.startsWith("/masuk") && await page.locator("#identitas").isVisible().catch(() => false)) return; await page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {}); await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(800); } }
const masuk = async (p) => { for (let r = 0; r < 2; r++) { await keMasuk(); if (r === 0) await pilihBahasa(j); } await masukEmail(j, D[p]); await lewatiTur(j); };
const buka = async (jalur) => {
  await page.goto(`${APP}${jalur}`).catch(() => {}); await tunggu();
  const pemilih = page.locator("[data-pemilih=konteks] button[data-konteks]");
  if (new URL(page.url()).pathname === "/" && await pemilih.count() > 0) { await pemilih.first().click(); await tunggu(); await page.goto(`${APP}${jalur}`).catch(() => {}); await tunggu(); }
};
const lihat = () => page.evaluate(() => ({
  url: location.pathname + location.search,
  teks: (document.querySelector("main")?.innerText ?? document.body.innerText).replace(/\s+/g, " ").trim().slice(0, 1600),
  pilihan_bab: [...document.querySelectorAll("#pin-bab option")].map((o) => o.textContent.trim()),
  soal: document.querySelectorAll("input[type=checkbox][name=butir]").length,
  tautan: [...new Set([...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")).filter((h) => h && !h.startsWith("#") && !h.startsWith("mailto:") && !/^https?:/.test(h)))],
}));
const MASUK = /\/(masuk|keluar)\b/;
const REFUSAL = /belum tersedia untuk akun Anda|isn't available for your account|not available for your account/i;
const tautanDiikuti = new Map();   // href → [asal pages]
async function halaman(label, jalur, persona, { ikuti = true } = {}) {
  await buka(jalur);
  const s = await lihat();
  const k = REFUSAL.test(s.teks) ? "refusal" : s.teks.length < 120 ? "very-short" : "page";
  catat({ item: label, persona, jalur, url_akhir: s.url, kelas_halaman: k, teks: s.teks, pilihan_bab: s.pilihan_bab, soal: s.soal, jumlah_tautan: s.tautan.length, tautan: s.tautan });
  await page.screenshot({ path: join(j.out, `${label.replace(/[^a-z0-9]+/gi, "-")}.png`) }).catch(() => {});
  if (ikuti) for (const h of s.tautan) { const bersih = h.split("#")[0]; if (!MASUK.test(bersih)) tautanDiikuti.set(bersih, [...(tautanDiikuti.get(bersih) ?? []), label]); }
}
async function ikutiSemua(persona, awalan) {
  // every distinct link found on the receiver's pages, followed as this persona: where it lands, and whether it is the refusal page
  for (const [h, asal] of [...tautanDiikuti.entries()]) {
    await buka(h); const s = await lihat();
    catat({ item: `${awalan}-tautan`, persona, jalur: h, dari: asal.slice(0, 4), url_akhir: s.url, kelas_halaman: REFUSAL.test(s.teks) ? "refusal" : s.teks.length < 120 ? "very-short" : "page", teks: s.teks.slice(0, 260) });
  }
  tautanDiikuti.clear();
}
const sqlRows = (q) => { try { return execFileSync("psql", [process.env.SUPABASE_DB_URL, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-F", " | ", "-c", q], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim(); } catch (e) { return "GALAT " + String(e.stderr ?? e.message).split("\n")[0].slice(0, 160); } };
const bacaIni = (p) => { const o = J(D, p); return sqlRows(`begin; set local role authenticated; select set_config('request.jwt.claims', '{"sub":"${o.auth}","role":"authenticated"}', true); select plp_release_id, course_title, owner_name, distribution_status from public.distributed_releases();`).split("\n").slice(2).join(" // "); };
await j.langkah("E4D", "the receiving school's teacher, admin and learners; controls on a school's own chapter", async () => {
  // (6) the distributed_releases() read, as each persona (database, no page)
  for (const p of ["w10.guru", "ds.a.guru", "ds.a.admin", "ds.a.kaprodi", "ds.a.murid1"]) catat({ item: "distributed_releases", persona: p, resultaat: bacaIni(p) });
  // controls: a teacher and a learner on a school's OWN chapter
  await masuk("w10.guru");
  await halaman("kontrol-guru-1-uji-cepat", `/mengajar/${K8A}/uji-cepat`, "w10.guru");
  await halaman("kontrol-guru-2-beranda", `/mengajar`, "w10.guru");
  await halaman("kontrol-guru-3-ulang", `/mengajar/${K8A}/ulang?penugasan=${kontrolAA}`, "w10.guru");
  await halaman("kontrol-guru-4-soal", `/mengajar/${K8A}/soal?penugasan=${kontrolAA}`, "w10.guru");
  await halaman("kontrol-guru-5-kelas", `/mengajar/${K8A}`, "w10.guru");
  await keluar(j); tautanDiikuti.clear();
  await masuk("w2.murid_pin");
  await halaman("kontrol-murid-1-beranda", `/belajar`, "w2.murid_pin");
  for (const [n, r] of [["2-bab", ""], ["3-pelajaran", `/pelajaran/${pelajaranKontrol}`], ["4-pemetaan", "/pemetaan"], ["5-penguasaan", "/penguasaan"], ["6-peta", "/peta"], ["7-hasil", "/hasil"], ["8-lanjut", "/lanjut"], ["9-sertifikat", "/sertifikat"]])
    await halaman(`kontrol-murid-${n}`, `/belajar/${kontrolLA}${r}`, "w2.murid_pin");
  await halaman("kontrol-murid-10-hasil-belajar", `/belajar/hasil`, "w2.murid_pin");
  await keluar(j); tautanDiikuti.clear();
  // the receiving school's teacher
  await masuk("ds.a.guru");
  await halaman("guru-1-uji-cepat", `/mengajar/${kelasA}/uji-cepat`, "ds.a.guru");
  await halaman("guru-2-beranda", `/mengajar`, "ds.a.guru");
  await halaman("guru-3-ulang", `/mengajar/${kelasA}/ulang?penugasan=${tA.post_assignment}`, "ds.a.guru");
  await halaman("guru-4-soal", `/mengajar/${kelasA}/soal?penugasan=${tA.post_assignment}`, "ds.a.guru");
  await halaman("guru-5-kelas", `/mengajar/${kelasA}`, "ds.a.guru");
  await halaman("guru-6-siapkan", `/mengajar/${kelasA}/siapkan`, "ds.a.guru");
  await halaman("guru-7-bukti", `/mengajar/${kelasA}/bukti`, "ds.a.guru");
  await halaman("guru-8-langkah", `/mengajar/${kelasA}/langkah`, "ds.a.guru");
  await ikutiSemua("ds.a.guru", "guru");
  await keluar(j);
  // item (2) counter-case: a teacher of a receiving class with NO material while the school holds an ACTIVE distribution
  await masuk("ds.a.guru3");
  await halaman("guru3-1-beranda", `/mengajar`, "ds.a.guru3");
  await halaman("guru3-2-siapkan", `/mengajar`, "ds.a.guru3", { ikuti: false });
  await keluar(j); tautanDiikuti.clear();
  // the receiving school's admin
  await masuk("ds.a.admin");
  await halaman("admin-1-konfigurasi", `/konfigurasi`, "ds.a.admin");
  await halaman("admin-2-studio", `/studio`, "ds.a.admin");
  await halaman("admin-3-kanonik", `/studio/kanonik`, "ds.a.admin");
  { const l = await page.evaluate(() => [...document.querySelectorAll("a[href^='/studio/kanonik/']")].map((a) => a.getAttribute("href"))); if (l[0]) await halaman("admin-4-kanonik-terbitan", l[0], "ds.a.admin"); }
  await halaman("admin-5-paket-pemilik", `/studio/paket/${kursusKanon}`, "ds.a.admin");
  await halaman("admin-6-pratinjau", `/studio/pratinjau/${pelajaranKanon}`, "ds.a.admin");
  await halaman("admin-7-beranda-mengajar", `/mengajar`, "ds.a.admin");
  await ikutiSemua("ds.a.admin", "admin");
  await keluar(j);
  // the receiving school's LEARNERS: one who has started (murid1), one who has not (murid2)
  for (const [p, nm, la] of [["ds.a.murid1", "murid-mulai", tA.learning_assignment], ["ds.a.murid2", "murid-belum", J(D, "ds.a.tugas8b").learning_assignment]]) {
    await masuk(p);
    await halaman(`${nm}-1-beranda`, `/belajar`, p);
    for (const [n, r] of [["2-bab", ""], ["3-pelajaran", `/pelajaran/${pelajaranKanon}`], ["4-pemetaan", "/pemetaan"], ["5-penguasaan", "/penguasaan"], ["6-peta", "/peta"], ["7-hasil", "/hasil"], ["8-lanjut", "/lanjut"], ["9-sertifikat", "/sertifikat"]])
      await halaman(`${nm}-${n}`, `/belajar/${la}${r}`, p);
    await halaman(`${nm}-10-hasil-belajar`, `/belajar/hasil`, p);
    await ikutiSemua(p, nm);
    await keluar(j);
  }
});
await j.selesai();
console.log("ar-e4d-sonde2: done");
process.exit(0);

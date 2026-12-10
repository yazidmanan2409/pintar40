// AR-E · E4b3 (Bob 05:42Z, Daisy's two keys; button #8, /mengajar/[kelas]/uji-cepat): a list of the chapter's questions that could NOT be loaded is no longer shown as
// «no questions», and a class with no chapter is told the way on. Like AR-D2's this JUDGES (ar-e4b3.jsonl). The base world, no fixture; reader Ayu (w10.guru).
//   node audit/perjalanan/ar-e4b3.mjs   (AUDIT_BAHASA=en for EN; AUDIT_E4B3_TANAM=hapus|tambah)
// THE FAULT: there is no product state in which a chapter the class lists has a questions read that fails (a chapter of distributed content is not listed to the school's
// teachers at all, so withdrawing a distribution empties the list instead), so the failed read is a LOCAL FAULT INJECTION: the questions function's execute grant is revoked from
// the signed-in role for the failed-read step and RESTORED after (always, in a finally). The page's read then fails exactly as a service error would. Labelled as such.
//   E4B3-1-kosong    class 8C (no chapter): «mengajar.cepat.bab.kosong» AND the way-on line «mengajar.cepat.bab.kosong.jalan» (full words)
//   E4B3-3-sehat     must-not, class 8A healthy: the questions are listed; none of the three lines appears
//   PRE-E4B3-gagal   with the grant revoked, the database refuses Ayu the questions (permission denied); with it restored, it answers
//   E4B3-2-gagal     class 8A with the read failing: the failure line «mengajar.cepat.soal.gagal» (full words), and NOT «no questions» («mengajar.cepat.pilih.kosong»)
//   E4B3-4-pulih     after the grant is restored, 8A lists the questions again (the fault left nothing behind)
//   L-E4B3           no sideways scroll
// Plants (DOM only; never on an evidence run): hapus = the way-on and failure lines removed (the empty line written in place of the failure line); tambah = the failure line written on the healthy page.
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, BAHASA, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

// Bob's conditions for the fault (06:03Z): LOCAL walk stack only; revoke and restore in ONE try/finally; the grants read back equal before and after; named «simulated read failure (local fault injection)».
{
  let u = null;
  try { u = new URL(process.env.SUPABASE_DB_URL ?? ""); } catch { /* refused below */ }
  if (!u || !["postgresql:", "postgres:"].includes(u.protocol) || !["127.0.0.1", "localhost"].includes(u.hostname) || u.port !== "54322" || u.pathname !== "/postgres" || u.search) {
    console.error("ar-e4b3: REFUSED: the simulated read failure (a revoked grant) runs on the local walk stack only, never staging"); process.exit(3);
  }
}
const EN = BAHASA === "en";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_E4B3_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const KATA = EN ? {
  kosong: "No chapter has been made available to this class yet, so there are no items to draw from.",
  jalan: "A chapter appears here when it has been made available to this class in «Prepare» and its content is still available to your school. If a chapter that was here no longer appears, ask your school admin.",
  gagal: "The list of questions could not be loaded. Reload the page and try again.",
  soalKosong: "This chapter has no questions that can be used for a Quick Assessment yet.",
  tampilkan: /^Show this chapter's questions/,
} : {
  kosong: "Belum ada bab yang disediakan untuk kelas ini, jadi belum ada soal yang bisa diambil.",
  jalan: "Bab muncul di sini bila sudah disediakan untuk kelas ini di «Siapkan» dan isinya masih tersedia bagi sekolah Anda. Jika bab yang tadinya ada tidak muncul lagi, tanyakan kepada admin sekolah Anda.",
  gagal: "Daftar soal belum bisa dimuat. Muat ulang halaman, lalu coba lagi.",
  soalKosong: "Bab ini belum punya soal yang bisa dipakai untuk Uji Cepat.",
  tampilkan: /^Tampilkan soal bab ini/,
};
const sqlU = (q) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-c", q], { encoding: "utf8" }).trim();
const J = (D, k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat();
  let D = dunia();
  const K8A = String(D["smp.kelas8a"]).replace(/"/g, ""), K8C = String(D["smp.kelas8c"]).replace(/"/g, "");
  const j = await jalan({ perjalanan: "ar-e4b3", lebar, zona: "WIB", nama: "AR-E E4b3 · a failed list of questions is not «no questions»; the way on for a class with no chapter", label: ["bukti SYNTHETIC di sekolah dunia (sintetis)", "keadaan: distribusi bab kanonik ditarik dari sekolah A (sintetis)"] });
  const P = pemeriksa(j);
  const page = j.page;
  const tunggu = async () => { await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {}); await page.waitForTimeout(700); };
  const masuk = async (p) => {
    for (let r = 0; r < 2; r++) { await keMasuk(j); if (r === 0) await pilihBahasa(j); }
    await masukEmail(j, D[p]); await lewatiTur(j);
  };
  const buka = async (jalur) => {
    await page.goto(`${APP}${jalur}`); await tunggu();
    const pemilih = page.locator("[data-pemilih=konteks] button[data-konteks]");
    if (new URL(page.url()).pathname === "/" && await pemilih.count() > 0) { await pemilih.first().click(); await tunggu(); await page.goto(`${APP}${jalur}`); await tunggu(); }
  };
  const tampilkan = async () => { const b = page.getByRole("button", { name: KATA.tampilkan }).first(); if (await b.count()) { await b.click(); await tunggu(); } };
  const garis = (teks) => ({ kosong: teks.includes(KATA.kosong), jalan: teks.includes(KATA.jalan), gagal: teks.includes(KATA.gagal), soalKosong: teks.includes(KATA.soalKosong) });
  const baca1 = async () => { const teks = RAPI(await page.locator("main").first().innerText()); return { teks, g: garis(teks), soal: await page.locator("input[type=checkbox][name=butir]").count() }; };
  const lebarOk = async (id) => { const m = await page.evaluate(() => ({ viewport: window.innerWidth, dokumen: document.documentElement.scrollWidth })); P.nyatakan(id, new URL(page.url()).pathname, m.dokumen <= m.viewport + 1, m); };
  const tanam = async (kosongKelas) => {
    if (TANAM.has("hapus")) await page.evaluate(([a, b, c]) => { document.querySelectorAll("p, div").forEach((e) => { if (e.children.length === 0 && (e.textContent.trim() === a || e.textContent.trim() === b)) { e.textContent = e.textContent.trim() === b ? c : ""; } }); }, [KATA.jalan, KATA.gagal, KATA.soalKosong]);
    if (TANAM.has("tambah") && !kosongKelas) await page.evaluate((g) => { const p = document.createElement("p"); p.textContent = g; document.querySelector("main").prepend(p); }, KATA.gagal);
  };

  await j.langkah("E4B3-A", "Ayu: a class with no chapter (8C), and a healthy class (8A)", async ({ foto, data }) => {
    await masuk("w10.guru");
    await buka(`/mengajar/${K8C}/uji-cepat`); await tanam(true);
    let s = await baca1(); data("words_8C", s.teks.slice(0, 2500)); data("garis_8C", s.g); await foto("e4b3-1-kosong");
    P.nyatakan("E4B3-1-kosong", "/mengajar/{8C}/uji-cepat", s.g.kosong && s.g.jalan, { garis: s.g });
    await lebarOk("L-E4B3-1");
    await buka(`/mengajar/${K8A}/uji-cepat`); await tampilkan(); await tanam(false);
    s = await baca1(); data("garis_8A", s.g); data("soal_8A", s.soal); await foto("e4b3-3-sehat-ayu");
    P.nyatakan("E4B3-3-sehat-ayu", "/mengajar/{8A}/uji-cepat", s.soal > 0 && !s.g.gagal && !s.g.jalan && !s.g.kosong && !s.g.soalKosong, { soal: s.soal, garis: s.g });
    await lebarOk("L-E4B3-3");
    await keluar(j);
  });

  // phase 2: the questions read made to fail (a local fault, restored in finally)
  const FN = "public.quick_assessment_choices(uuid, uuid)";
  const ayu = J(D, "w10.guru");
  const modul = baca(`select m.id from public.modules m join public.courses c on c.id = m.course_id where c.title = 'Persamaan Linear Satu Variabel' order by m.ordinal limit 1`);
  const tanya = () => { try { return "OK " + execFileSync("psql", [process.env.SUPABASE_DB_URL, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-c",
    `begin; set local role authenticated; select set_config('request.jwt.claims', '{"sub":"${ayu.auth}","role":"authenticated"}', true); select count(*) from public.quick_assessment_choices('${K8A}'::uuid, '${modul}'::uuid);`], { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim().split("\n").pop(); } catch (e) { return "GALAT " + String(e.stderr ?? e.message).split("\n")[0].slice(0, 120); } };
  const acl = () => sqlU(`select coalesce(proacl::text, 'null') from pg_proc where oid = '${FN}'::regprocedure`);
  const aclSebelum = acl();
  let gagalOk = false;
  try {
    sqlU(`revoke execute on function ${FN} from authenticated`);
    const sebelum = tanya();
    P.nyatakan("PRE-E4B3-gagal", "database: quick_assessment_choices (grant revoked)", sebelum.startsWith("GALAT"), { ayu: sebelum });
    await j.langkah("E4B3-B", "SIMULATED READ FAILURE (local fault injection, not a product state): Ayu opens 8A with the questions read failing", async ({ foto, data }) => {
      await masuk("w10.guru");
      await buka(`/mengajar/${K8A}/uji-cepat`); await tampilkan(); await tanam(false);
      const s = await baca1(); data("words_gagal", s.teks.slice(0, 2500)); data("garis_gagal", s.g); data("soal_gagal", s.soal); await foto("e4b3-2-gagal");
      P.nyatakan("E4B3-2-gagal", "/mengajar/{8A}/uji-cepat", s.g.gagal && !s.g.soalKosong && s.soal === 0, { garis: s.g, soal: s.soal });
      await lebarOk("L-E4B3-2");
      await keluar(j);
    });
    gagalOk = true;
  } finally {
    sqlU(`grant execute on function ${FN} to authenticated`);
  }
  const aclSesudah = acl();
  P.nyatakan("PRE-E4B3-hak-sama", "database: proacl before and after the simulated read failure", aclSebelum === aclSesudah && /authenticated=X/.test(aclSesudah), { sebelum: aclSebelum, sesudah: aclSesudah });
  const sesudah = tanya();
  P.nyatakan("PRE-E4B3-pulih", "database: quick_assessment_choices (grant restored)", /^OK [1-9]/.test(sesudah), { ayu: sesudah, gagalOk });
  await j.langkah("E4B3-C", "the grant restored: 8A lists the questions again", async ({ foto, data }) => {
    await masuk("w10.guru");
    await buka(`/mengajar/${K8A}/uji-cepat`); await tampilkan();
    const s = await baca1(); data("garis_pulih", s.g); data("soal_pulih", s.soal); await foto("e4b3-4-pulih");
    P.nyatakan("E4B3-4-pulih", "/mengajar/{8A}/uji-cepat", s.soal > 0 && !s.g.gagal && !s.g.soalKosong, { soal: s.soal, garis: s.g });
    await keluar(j);
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e4b3: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E4b3 walk", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e4b3.jsonl", batas: [
  "the failed read is a LOCAL FAULT INJECTION, not a product state: the questions function's execute grant is revoked from the signed-in role for one step and restored (PRE-E4B3-pulih and E4B3-4-pulih show it is); no product state gives a listed chapter a failing read",
  "«a chapter with no questions» (the truthful empty line) is not walked: no chapter in the world has an empty question bank",
  "the failure the page shows is the same whatever the cause of the failed read (the page only knows the read failed)",
].join("; ") });
console.log(`E4b3 walk: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e4b3.jsonl");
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

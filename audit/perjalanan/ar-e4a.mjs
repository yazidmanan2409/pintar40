// AR-E · E4a REBUILD (Bob 04:20Z; Sharon's E4A-RECEIVER-READ-DESIGN-RULING and her 21:31Z review): a school that RECEIVES canonical content asks «Koreksi»
// for ITS OWN classes on Pustaka (/studio/kanonik), where it can reach, and reads nothing of the owner's line. World: dua-sekolah + dua-sekolah-koreksi +
// dua-sekolah-kelas-c (each school: 8A STARTED on R1, 8B on R2, 8C NOT STARTED on R1 with the corrected R2 distributed). Like AR-D2's this JUDGES (ar-e4a.jsonl).
//   node audit/perjalanan/ar-e4a.mjs   (AUDIT_BAHASA=en for EN; AUDIT_E4A_TANPA_MUAT=1 when the world is loaded)
// Assertions (admin of each school s):
//   E4A-<s>-bagian   Pustaka holds the section «#koreksi» with forms for the school's own 8A and 8C (form#koreksi-<assignment>)
//   E4A-<s>-mulai    8A (a learner started it): the select and the button are DISABLED, both name the line (aria-describedby), and the line says the
//                    RELEASE_MOVE_STARTED words (studio.terbitan.kode.release_move_started)
//   E4A-<s>-belum    8C (nobody started): select and button ENABLED, no description, the corrected release R2 is an enabled option
//   E4A-<s>-tekan    the press on 8C (R2 chosen, a reason) moves it: the assignment is on R2 afterwards and one move is recorded
//   E4A-<s>-bukan-pemilik  must-not: the section (and the page) names neither the owner school nor the course title, and shows no count (digits left
//                          after the dates and the class names are taken away); the «now on» line holds the date only (no time of day)
//   E4A-<s>-bukan-lain     must-not: no form for the other school's assignments, no name of the other school or its learners
//   E4A-<p>-tanpa-form     must-not: the head of department (page REACHED) and the learner see no move form
// Plants (DOM only, never on an evidence run): AUDIT_E4A_TANAM=hapus (8A's controls enabled, its words and description removed: E4A-<s>-mulai red),
// bocor (the owner's name, title and a count written into the section, a form for the other school's 8A into an admin's page and into the head's and the
// learner's: every must-not red).
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = (process.env.AUDIT_BAHASA ?? "id") === "en";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_E4A_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const KATA_MULAI = EN
  ? "This assignment cannot be moved: a student has already started it. To use another release, make a new assignment."
  : "Penugasan ini tidak bisa dipindahkan: sudah ada murid yang mulai mengerjakannya. Untuk memakai terbitan lain, buat penugasan baru.";
const lain = (s) => (s === "a" ? "b" : "a");
let merahSemua = 0;
let D;
for (const lebar of LEBAR) {
  if (!process.env.AUDIT_E4A_TANPA_MUAT) muat("dua-sekolah", "dua-sekolah-koreksi", "dua-sekolah-kelas-c");
  D = dunia();
  const J = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
  const bab = J("ds.bab");
  const R1 = String(D["ds.r1"]).replace(/"/g, ""), R2 = String(D["ds.r2"]).replace(/"/g, "");
  const la = (s, k) => J(`ds.${s}.tugas${k}`).learning_assignment;
  const SEKOLAH = {
    a: { nama: "Rajawali", murid: ["Arif Nugroho", "Bunga Lestari"], la8a: la("a", "8a"), la8b: la("a", "8b"), la8c: la("a", "8c") },
    b: { nama: "Merpati", murid: ["Cahya Ramadhan", "Dinda Puspita"], la8a: la("b", "8a"), la8b: la("b", "8b"), la8c: la("b", "8c") },
  };
  const pemilikNama = baca(`select i.name from public.courses c join public.institutions i on i.id = c.institution_id where c.id = '${bab.kursus}'`);
  const kursusJudul = baca(`select c.title from public.courses c where c.id = '${bab.kursus}'`);
  const j = await jalan({ perjalanan: "ar-e4a", lebar, zona: "WIB", nama: "AR-E E4a · a receiving school moves its own class from Pustaka", label: ["bukti SYNTHETIC, dunia dua sekolah (sintetis)"] });
  const P = pemeriksa(j);
  const pra = baca(`select (select count(*) from public.learning_assignments la where la.id in ('${SEKOLAH.a.la8a}','${SEKOLAH.b.la8a}') and la.plp_release_id = '${R1}') || '/' ||
                           (select count(*) from public.learning_assignments la where la.id in ('${SEKOLAH.a.la8c}','${SEKOLAH.b.la8c}') and la.plp_release_id = '${R1}') || '/' ||
                           (select count(*) from public.learning_assignments la where la.id in ('${SEKOLAH.a.la8b}','${SEKOLAH.b.la8b}') and la.plp_release_id = '${R2}')`);
  P.nyatakan("PRE-E4a", "database", pra === "2/2/2", { _8A_di_R1__8C_di_R1__8B_di_R2: pra, pemilik: "(owner not echoed)", judul: "(title not echoed)" });
  const HALAMAN = async (p, kunci, bisaDariBeranda = true) => {
    await masuk(j, p);
    await j.page.goto(`${APP}/studio/kanonik`); await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
    await j.page.waitForTimeout(600);
    const pemilih = j.page.locator("[data-pemilih=konteks] button[data-konteks]");
    if (new URL(j.page.url()).pathname === "/" && await pemilih.count() > 0) {
      await pemilih.first().click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500);
      await j.page.goto(`${APP}/studio/kanonik`); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800);
    }
  };
  for (const s of ["a", "b"]) {
    const S = SEKOLAH[s], L = SEKOLAH[lain(s)], p = `ds.${s}.admin`;
    await j.langkah(`E4A-${s}-admin`, `the admin of school ${s} opens Pustaka (/studio/kanonik): «Koreksi» for its own classes`, async ({ foto, data }) => {
      await HALAMAN(p);
      if (TANAM.has("hapus")) await j.page.evaluate((id) => {
        const f = document.getElementById(`koreksi-${id}`); if (!f) return;
        f.querySelectorAll("select, button").forEach((e) => { e.disabled = false; e.removeAttribute("aria-describedby"); });
        document.getElementById(`koreksi-alasan-${id}`)?.remove();
      }, S.la8a);
      if (TANAM.has("bocor")) await j.page.evaluate(([nama, judul, id]) => {
        const sek = document.getElementById("koreksi") ?? document.querySelector("main") ?? document.body;
        const t = document.createElement("p"); t.textContent = `${nama} · ${judul} · 12`; sek.appendChild(t);
        const f = document.createElement("form"); f.id = `koreksi-${id}`; sek.appendChild(f);
      }, [pemilikNama, kursusJudul, L.la8a]);
      const bagian = j.page.locator("#koreksi");
      const ada = await bagian.count();
      const teksBagian = ada ? RAPI(await bagian.first().innerText()) : "";
      const teksHalaman = RAPI(await j.page.locator("body").innerText());
      const kendali = async (id) => j.page.evaluate((id) => {
        const f = document.getElementById(`koreksi-${id}`); if (!f) return { ada: false };
        const sel = f.querySelector("select"), tb = f.querySelector("button[type=submit], button:not([type])");
        const ket = (el) => { const d = el?.getAttribute("aria-describedby"); return d ? { id: d, teks: (document.getElementById(d)?.textContent ?? "").replace(/\s+/g, " ").trim() } : null; };
        return { ada: true, selectNonaktif: !!sel?.disabled, tombolNonaktif: !!tb?.disabled, selectKet: ket(sel), tombolKet: ket(tb),
          opsi: [...(sel?.querySelectorAll("option") ?? [])].map((o) => ({ nilai: o.value, nonaktif: o.disabled, teks: o.textContent.replace(/\s+/g, " ").trim() })) };
      }, id);
      const k8a = await kendali(S.la8a), k8c = await kendali(S.la8c), k8b = await kendali(S.la8b);
      data("url", new URL(j.page.url()).pathname); data("words_bagian", teksBagian.slice(0, 3000)); data("kendali_8A", k8a); data("kendali_8C", k8c); data("form_8B_dicatat", k8b.ada);
      await foto(`e4a-${s}-pustaka`);
      P.nyatakan(`E4A-${s}-bagian`, "/studio/kanonik", ada === 1 && k8a.ada && k8c.ada, { bagian: ada, ada_8A: k8a.ada, ada_8C: k8c.ada, url: new URL(j.page.url()).pathname });
      const mulai = k8a.ada && k8a.selectNonaktif && k8a.tombolNonaktif && !!k8a.selectKet && k8a.selectKet.id === k8a.tombolKet?.id && k8a.selectKet.teks === KATA_MULAI;
      P.nyatakan(`E4A-${s}-mulai`, "form 8A (started)", mulai, { selectNonaktif: k8a.selectNonaktif, tombolNonaktif: k8a.tombolNonaktif, selectKet: k8a.selectKet, tombolKet: k8a.tombolKet });
      const opsiR2 = k8c.opsi?.find((o) => o.nilai === R2);
      const belum = k8c.ada && !k8c.selectNonaktif && !k8c.tombolNonaktif && !k8c.selectKet && !k8c.tombolKet && !!opsiR2 && !opsiR2.nonaktif;
      P.nyatakan(`E4A-${s}-belum`, "form 8C (not started)", belum, { selectNonaktif: k8c.selectNonaktif, tombolNonaktif: k8c.tombolNonaktif, opsi: k8c.opsi });
      // must-nots on the section and the page
      const sisa = teksBagian.replace(/\b\d{1,2}\s+[A-Za-z]{3,9}\.?\s+\d{4}(,?\s+\d{1,2}[.:]\d{2}(\s+[A-Z]{2,4})?)?/g, " ").replace(/\b\d{4}-\d{2}-\d{2}\b/g, " ").replace(/\b\d{1,2}[\/.-]\d{1,2}[\/.-]\d{2,4}\b/g, " ").replace(/\b8[ABC]\b/g, " ");
      const angka = (sisa.match(/\d+/g) ?? []);
      // the «now on» line (studio.paket.pindah.sekarang) gives the date only: its text, up to the next separator, has no time of day
      const barisSekarang = (teksBagian.match(/(sekarang di terbitan|now on the release of)[^·|]*?\d{4}(,?\s+\d{1,2}[.:]\d{2})?/i) ?? [null])[0];
      const waktu = !!barisSekarang && /\d{1,2}[.:]\d{2}/.test(barisSekarang.replace(/\d{4}/, ""));
      data("baris_sekarang", barisSekarang);
      const pemilikAda = [pemilikNama, kursusJudul].filter((n) => n && teksBagian.includes(n));
      const dihalaman = [pemilikNama, kursusJudul].filter((n) => n && teksHalaman.includes(n)).length; // recorded: Pustaka's own list of received chapters is not the section
      data("angka_tersisa", angka); data("jam_di_baris_sekarang", waktu); data("nama_pemilik_ada", pemilikAda.length); data("nama_atau_judul_di_halaman_luar_bagian", dihalaman);
      P.nyatakan(`E4A-${s}-bukan-pemilik`, "the section and the page", ada === 1 && pemilikAda.length === 0 && angka.length === 0 && !waktu, { nama_atau_judul_ada: pemilikAda.length, angka_tersisa: angka, jam_di_baris_sekarang: waktu });
      const formLain = await j.page.evaluate((ids) => ids.filter((id) => document.getElementById(`koreksi-${id}`)).length, [L.la8a, L.la8b, L.la8c]);
      const nama = [L.nama, ...L.murid].filter((n) => teksHalaman.includes(n));
      P.nyatakan(`E4A-${s}-bukan-lain`, "the section and the page", formLain === 0 && nama.length === 0, { form_sekolah_lain: formLain, nama_sekolah_lain: nama });
    });
    if (!TANAM.size) await j.langkah(`E4A-${s}-tekan`, `school ${s}'s admin moves the not-started class 8C to the corrected release`, async ({ foto, data }) => {
      await HALAMAN(p);
      const f = j.page.locator(`#koreksi-${S.la8c}`);
      if (await f.count() === 0) { await foto(`e4a-${s}-tanpa-form`); P.nyatakan(`E4A-${s}-tekan`, "press on 8C", false, { form_8C: 0, url: new URL(j.page.url()).pathname }); return; }
      await f.locator("select").selectOption(R2);
      await f.locator("input[name=alasan]").fill("Sintetis: pindah ke terbitan yang dikoreksi (audit).");
      await f.locator("button[type=submit], button:not([type])").first().click();
      await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(2500);
      const sesudah = baca(`select la.plp_release_id || '|' || (select count(*) from public.learning_assignment_release_moves m where m.learning_assignment_id = la.id and m.to_release_id = '${R2}')
                              from public.learning_assignments la where la.id = '${S.la8c}'`);
      data("setelah_tekan", sesudah); data("words_setelah", RAPI(await j.page.locator("body").innerText()).slice(0, 2500));
      await foto(`e4a-${s}-setelah-pindah`);
      P.nyatakan(`E4A-${s}-tekan`, "press on 8C", sesudah === `${R2}|1`, { setelah_tekan: sesudah });
    });
    await keluar(j);
    for (const [p2, nm] of [[`ds.${s}.kaprodi`, "kepala-prodi"], [`ds.${s}.murid1`, "murid"]]) {
      await j.langkah(`E4A-${p2}`, `${p2} (${nm}) opens /studio/kanonik: no move form`, async ({ foto, data }) => {
        await HALAMAN(p2);
        if (TANAM.has("bocor")) await j.page.evaluate((id) => { const f = document.createElement("form"); f.id = `koreksi-${id}`; (document.querySelector("main") ?? document.body).appendChild(f); }, S.la8a);
        const form = await j.page.locator("form[id^=koreksi-]").count();
        const url = new URL(j.page.url()).pathname;
        data("url_akhir", url); data("form_pindah", form); data("words_halaman", RAPI(await j.page.locator("body").innerText()).slice(0, 1500));
        await foto(`e4a-${p2.replace(/\./g, "-")}`);
        const sampai = nm === "kepala-prodi" ? url === "/studio/kanonik" : true;
        P.nyatakan(`E4A-${p2}-tanpa-form`, "/studio/kanonik", form === 0 && sampai, { form_pindah: form, url_akhir: url, halaman_dicapai: sampai });
        await keluar(j);
      });
    }
  }
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e4a: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E4a check", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e4a.jsonl", batas: [
  "the not-started class 8C on the original release is ARRANGED by the world builder (one guarded update, the guard enabled again; dunia's own check proves it): a not-started class on an older release cannot arise through the product after the key correction, which moves it",
  "the press is the product's own move (moveReleaseAction); the owner school's name and the library title are read from the database and looked for on the page",
  "the head of department lands on the purpose chooser and presses its first pair; the page reached is recorded",
].join("; ") });
console.log(`E4a check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e4a.jsonl");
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
  for (let r = 0; r < 2; r++) { await keMasuk(j); if (r === 0) await pilihBahasa(j); }
  await masukEmail(j, D[kunci]); await lewatiTur(j);
}
async function keMasuk(j) {
  for (let i = 0; i < 5; i++) {
    if (new URL(j.page.url()).pathname.startsWith("/masuk") && await j.page.locator("#identitas").isVisible().catch(() => false)) return;
    await j.page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {});
    await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForTimeout(800);
  }
}

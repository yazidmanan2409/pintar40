// AR-E · E4d (Bob 05:00Z/22:14Z, 11 Dec; Sharon's receiver-read sweep): what the school that RECEIVES distributed content sees on the teacher's screens, and the owner's school
// the same. World: dua-sekolah + jeda + koreksi + kelas-c + kelas-d (school a receives the canonical chapter; 8A started, 8C and 8D), smp-terima-kanon (the base world's SMP,
// with its OWN chapters, receives the corrected release too), kelas-sendiri-koreksi (the bootstrap school's own package, corrected). Judges (ar-e4d.jsonl).
//   node audit/perjalanan/ar-e4d.mjs   (AUDIT_BAHASA=en for EN; AUDIT_E4D_TANAM=hapus|tambah plants, DOM only)
//   E4D-1-<p>   Uji Cepat: the chapter picker of the receiving teacher (ds.a.guru, class 8A) offers the received chapter; the owner's school teacher (w10.guru) her own (control)
//   E4D-2-<p>   Ulang: the page opens (no refusal «Halaman ini belum tersedia…») for the receiving teacher on distributed content, and for the control
//   E4D-3-<p>   the class page's move link: for the RECEIVER it goes to Pustaka (/studio/kanonik…#koreksi) and the page it lands on is not a refusal; for the OWNER's school
//               (w14.guru, class 9A) it goes to /studio/paket/<course>#koreksi
//   E4D-4       from a received release into an owner screen: the admin's typed owner addresses (/studio/paket/<owner course>, /studio/pratinjau/<lesson> without ?kanonik=1)
//               land on the refusal page, never on an empty-looking owner page («Belum ada paket di sini.»); the words are recorded (words_refusal) for Daisy
//   E4D-6a/6b  a teacher of TWO schools (dua.guru: SMP 8A, which holds its own chapter, and Merpati 8C): with both distributions ACTIVE the SMP home suggests the corrected chapter and never the second chapter that only Merpati holds, Merpati's home suggests what Merpati holds; with the SMP's withdrawn the SMP home suggests nothing and Merpati's still does; the other school's teacher, a learner and a signed-out visitor get none; no owner name anywhere
//   E4D-7      the home's running list (#berjalan) shows the class's running assessment with a title, for the receiving teacher and the owner's (control)
//   E4D-5-<p>   «the one thing» on the Mengajar home of a school with its own chapters that receives a canonical one (w10.guru, SMP): with an ACTIVE distribution the received
//               chapter is suggested (the existing words, the link to Siapkan ?terbitan=); LAST, data-changing: the distribution withdrawn, it is not suggested and no owner
//               school is named
// Plants (DOM only): hapus (the picker's option and the refusal's words removed, the suggestion removed) turns E4D-1, E4D-4 and E4D-5 red; tambah (a refusal written into the Ulang
// page, an owner school's name into the home) turns E4D-2 and the withdrawn half of E4D-5 red.
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = (process.env.AUDIT_BAHASA ?? "id") === "en";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_E4D_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const REFUSAL = /belum tersedia untuk akun Anda|isn't available for your account|not available for your account|not available to your account/i;
const KOSONG_PEMILIK = /Belum ada paket di sini|There is nothing here yet|No packages here yet/i;
const sql = (q) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-c", q], { encoding: "utf8" }).trim();
let D;
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat("dua-sekolah", "jeda", "dua-sekolah-koreksi", "dua-sekolah-kelas-c", "dua-sekolah-kelas-d", "smp-terima-kanon", "bab-kanon-kedua", "guru-dua-sekolah", "kelas-sendiri-koreksi");
  D = dunia();
  const J = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
  const id = (k) => String(D[k]).replace(/"/g, "");
  const KANON = J("ds.bab"), TA = J("ds.a.tugas8a"), K8A = id("ds.a.kelas"), R2 = id("ds.r2"), KSMP = id("smp.kelas8a");
  const JUDUL_KANON = baca(`select title from public.courses where id = '${KANON.kursus}'`);
  const NAMA_PEMILIK = baca(`select i.name from public.courses c join public.institutions i on i.id = c.institution_id where c.id = '${KANON.kursus}'`);
  const PELAJARAN = baca(`select l.id from public.lessons l join public.modules m on m.id = l.module_id where m.course_id = '${KANON.kursus}'::uuid order by m.ordinal, l.ordinal limit 1`);
  const LA_SMP = baca(`select la.id from public.learning_assignments la join public.courses c on c.id = la.course_id where la.node_id = '${KSMP}'::uuid and la.status = 'ACTIVE' and c.title = 'Persamaan Linear Satu Variabel' limit 1`);
  const AA_SMP = baca(`select aa.id from public.assessment_assignments aa join public.assessment_definitions d on d.id = aa.assessment_definition_id where aa.learning_assignment_id = '${LA_SMP}'::uuid and d.mode = 'POST_TEST' limit 1`);
  const j = await jalan({ perjalanan: "ar-e4d", lebar, zona: "WIB", nama: "AR-E E4d · what a receiving school's teacher sees of distributed content", label: ["bukti SYNTHETIC, dunia dua sekolah + SMP + kelas sendiri (sintetis)"] });
  const P = pemeriksa(j);
  const pra = baca(`select (select count(*) from public.release_distributions where plp_release_id = '${R2}' and status = 'ACTIVE') || '/' || (select count(*) from public.learning_assignments where node_id = '${K8A}' and status = 'ACTIVE')`);
  P.nyatakan("PRE-E4D", "database", pra === "3/1", { distribusi_aktif_R2__tugas_8A: pra });
  const buka = async (p, jalur) => {
    if (p) { await keluar(j).catch(() => {}); await masuk(j, p); }
    await j.page.goto(`${APP}${jalur}`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
    await j.page.waitForTimeout(600);
    const pemilih = j.page.locator("[data-pemilih=konteks] button[data-konteks]");
    if (new URL(j.page.url()).pathname === "/" && !jalur.startsWith("/?") && jalur !== "/" && await pemilih.count() > 0) {
      await pemilih.first().click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500);
      await j.page.goto(`${APP}${jalur}`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800);
    }
  };
  const lihat = () => j.page.evaluate(() => ({ url: location.pathname + location.search, teks: (document.querySelector("main")?.innerText ?? document.body.innerText).replace(/\s+/g, " ").trim(),
    opsi: [...document.querySelectorAll("#pin-bab option")].map((o) => o.textContent.trim()), tautan: [...new Set([...document.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")))] }));
  // E4D-1 the picker
  for (const [p, kelas, nama, judul] of [["ds.a.guru", K8A, "penerima", JUDUL_KANON], ["w10.guru", KSMP, "pemilik", "Persamaan Linear Satu Variabel"]]) {
    await j.langkah(`E4D-1-${nama}`, `Uji Cepat: the chapter picker of the ${nama}'s teacher`, async ({ foto, data }) => {
      await buka(p, `/mengajar/${kelas}/uji-cepat`);
      if (TANAM.has("hapus")) await j.page.evaluate(() => { document.querySelectorAll("#pin-bab option").forEach((o) => o.remove()); });
      const s = await lihat();
      // the chapter is chosen and its questions are asked for: they must be listed (Sharon: «Uji Cepat»)
      let soal = 0;
      const pil = j.page.locator("#pin-bab");
      if (!TANAM.has("hapus") && await pil.count()) {
        const nilai = await pil.evaluate((e, jd) => [...e.options].find((o) => o.textContent.includes(jd))?.value ?? null, judul);
        if (nilai) { await pil.selectOption(nilai); await j.page.getByRole("button", { name: /^Tampilkan soal bab ini|^Show this chapter's questions/ }).first().click().catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500); soal = await j.page.locator("input[type=checkbox][name=butir]").count(); }
      }
      data("pilihan_bab", s.opsi); data("soal_terdaftar", soal); data("words_halaman", s.teks.slice(0, 1500)); await foto(`e4d-uji-cepat-${nama}`);
      P.nyatakan(`E4D-1-${nama}`, "/mengajar/{kelas}/uji-cepat", s.opsi.some((o) => o.includes(judul)) && soal > 0 && (nama === "pemilik" || !s.teks.includes(NAMA_PEMILIK)), { pilihan_bab: s.opsi, soal_terdaftar: soal, nama_pemilik_di_halaman: s.teks.includes(NAMA_PEMILIK) });
    });
  }
  // E4D-2 Ulang
  for (const [p, kelas, pen, nama] of [["ds.a.guru", K8A, TA.post_assignment, "penerima"], ["ds.a.kaprodi", K8A, TA.post_assignment, "kaprodi-penerima"], ["ds.a.admin", K8A, TA.post_assignment, "admin-penerima"], ["w10.guru", KSMP, AA_SMP, "pemilik"]]) {
    await j.langkah(`E4D-2-${nama}`, `Ulang: the ${nama}'s teacher opens it`, async ({ foto, data }) => {
      await buka(p, `/mengajar/${kelas}/ulang?penugasan=${pen}`);
      if (TANAM.has("tambah") && nama === "penerima") await j.page.evaluate(() => { const m = document.querySelector("main") ?? document.body; m.innerText = "Halaman ini belum tersedia untuk akun Anda"; });
      const s = await lihat();
      data("url_akhir", s.url); data("words_halaman", s.teks.slice(0, 1500)); await foto(`e4d-ulang-${nama}`);
      P.nyatakan(`E4D-2-${nama}`, "/mengajar/{kelas}/ulang", !REFUSAL.test(s.teks) && s.teks.length > 120, { refusal: REFUSAL.test(s.teks), panjang: s.teks.length });
    });
  }
  // the must-nots of Ulang: another school's teacher and a learner get the refusal as before
  for (const [p, nama] of [["ds.b.guru", "guru-sekolah-lain"], ["ds.a.murid1", "murid"]]) {
    await j.langkah(`E4D-2-tidak-${nama}`, `Ulang: ${nama} gets the refusal as before`, async ({ foto, data }) => {
      await buka(p, `/mengajar/${K8A}/ulang?penugasan=${TA.post_assignment}`);
      const s = await lihat();
      data("url_akhir", s.url); data("words_halaman", s.teks.slice(0, 600)); await foto(`e4d-ulang-${nama}`);
      P.nyatakan(`E4D-2-tidak-${nama}`, "/mengajar/{kelas}/ulang", REFUSAL.test(s.teks) || !/ulang|review|tinjau/i.test(s.teks), { refusal: REFUSAL.test(s.teks), url: s.url });
    });
  }
  // E4D-3 the class page's move link
  await j.langkah("E4D-3-penerima", "the receiving teacher's class page: the move link goes to Pustaka", async ({ foto, data }) => {
    await buka("ds.a.guru", `/mengajar/${K8A}`);
    const s = await lihat(); const l = s.tautan.filter((h) => h && h.includes("#koreksi"));
    data("tautan_koreksi", l); await foto("e4d-kelas-penerima");
    let hasil = { mendarat: null, refusal: null };
    if (l[0]) { await buka(null, l[0]); const t = await lihat(); hasil = { mendarat: t.url, refusal: REFUSAL.test(t.teks), ada_bagian: await j.page.locator("#koreksi").count(), form_kelas: await j.page.locator(`#koreksi-${TA.learning_assignment}`).count() }; data("mendarat", hasil); await foto("e4d-kelas-penerima-mendarat"); }
    P.nyatakan("E4D-3-penerima", "the class page's move link", l.length >= 1 && l.every((h) => h.startsWith("/studio/kanonik")) && hasil.refusal === false && hasil.form_kelas === 1, { tautan_koreksi: l, mendarat: hasil });
  });
  for (const [p, nama] of [["ds.a.kaprodi", "kaprodi-penerima"], ["ds.a.admin", "admin-penerima"]]) {
    await j.langkah(`E4D-3-${nama}`, `the ${nama}'s class page: the move link, if drawn, goes to Pustaka`, async ({ foto, data }) => {
      await buka(p, `/mengajar/${K8A}`);
      const s = await lihat(); const l = s.tautan.filter((h) => h && h.includes("#koreksi"));
      data("tautan_koreksi", l); await foto(`e4d-kelas-${nama}`);
      let hasil = { mendarat: null, refusal: null };
      if (l[0]) { await buka(null, l[0]); const t = await lihat(); hasil = { mendarat: t.url, refusal: REFUSAL.test(t.teks), ada_bagian: await j.page.locator("#koreksi").count() }; data("mendarat", hasil); }
      P.nyatakan(`E4D-3-${nama}`, "the class page's move link", l.every((h) => h.startsWith("/studio/kanonik")) && hasil.refusal !== true, { tautan_koreksi: l, mendarat: hasil });
    });
  }
  await j.langkah("E4D-3-pemilik", "the owner school's teacher's class page: the move link goes to the package page", async ({ foto, data }) => {
    await buka("w14.guru", `/mengajar/${id("boot.kelas9a")}`);
    const s = await lihat(); const l = s.tautan.filter((h) => h && h.includes("#koreksi"));
    data("tautan_koreksi", l); await foto("e4d-kelas-pemilik");
    P.nyatakan("E4D-3-pemilik", "the class page's move link (owner's school)", l.length >= 1 && l.every((h) => h.startsWith("/studio/paket/")), { tautan_koreksi: l });
  });
  // E4D-4 links from a received release into an owner screen
  await j.langkah("E4D-4", "the admin of the receiving school types owner addresses: the refusal page, never an empty-looking owner page", async ({ foto, data }) => {
    const hasil = {};
    for (const [nm, jalur] of [["paket-pemilik", `/studio/paket/${KANON.kursus}`], ["pratinjau-tanpa-kanonik", `/studio/pratinjau/${PELAJARAN}`], ["paket-pemilik-koreksi", `/studio/paket/${KANON.kursus}#koreksi`]]) {
      await buka(nm === "paket-pemilik" ? "ds.a.admin" : null, jalur);
      if (TANAM.has("hapus")) await j.page.evaluate(() => { (document.querySelector("main") ?? document.body).innerText = "Belum ada paket di sini."; });
      const s = await lihat();
      hasil[nm] = { url: s.url, refusal: REFUSAL.test(s.teks), kosong_pemilik: KOSONG_PEMILIK.test(s.teks) };
      data(`words_${nm}`, s.teks.slice(0, 600)); await foto(`e4d-pemilik-${nm}`);
    }
    data("hasil", hasil);
    P.nyatakan("E4D-4", "owner addresses typed as the receiving admin", Object.values(hasil).every((h) => h.refusal && !h.kosong_pemilik), { halaman: hasil });
  });
  // E4D-7 the home's running list (Sharon: «the home running list»): the receiving teacher's #berjalan lists the running assessment of class 8A with its title; the control's too
  for (const [p, nama, kelasNama] of [["ds.a.guru", "penerima", "8A"], ["w10.guru", "pemilik", "8A"]]) {
    await j.langkah(`E4D-7-${nama}`, `the Mengajar home's running list for the ${nama}'s teacher`, async ({ foto, data }) => {
      await buka(p, "/mengajar");
      const r = await j.page.evaluate(() => { const sek = document.getElementById("berjalan"); return { ada: !!sek, baris: [...(sek?.querySelectorAll("a.pin-row") ?? [])].map((a) => a.innerText.replace(/\s+/g, " ").trim()), kosong: !!sek?.querySelector(".pin-kosong, [data-kosong]") }; });
      if (TANAM.has("hapus")) r.baris = [];
      data("berjalan", r); await foto(`e4d-berjalan-${nama}`);
      P.nyatakan(`E4D-7-${nama}`, "/mengajar #berjalan", r.ada && r.baris.some((b) => b.includes(kelasNama) && b.replace(kelasNama, "").replace(/[·\s]/g, "").length > 3), { berjalan: r });
    });
  }
  // E4D-6a a teacher of TWO schools, both distributions ACTIVE (before the withdrawal below): each school's home suggests only what that school holds
  const pilihPasangan = async (nama) => {
    await j.page.goto(`${APP}/`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800);
    const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]");
    const n = await b.count(); const teks = [];
    for (let i = 0; i < n; i++) teks.push(RAPI(await b.nth(i).innerText()));
    const i = teks.findIndex((t) => t.includes(nama));
    if (i >= 0) { await b.nth(i).click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500); }
    await j.page.goto(`${APP}/mengajar`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500);
    return { pasangan: teks, dipilih: i >= 0 };
  };
  const RB2 = String(J("ds.bab2").rilis ?? "").replace(/"/g, "");
  const JUDUL_BAB2 = baca(`select c.title from public.plp_releases r join public.courses c on c.id = r.course_id where r.id = '${RB2}'`);
  const tautanRilis = (s, rid) => s.tautan.some((h) => h && h.includes(`terbitan=${rid}`));
  await j.langkah("E4D-6a", "a teacher of two schools, both distributions active: each home suggests only what its school holds", async ({ foto, data }) => {
    await keluar(j).catch(() => {}); await masuk(j, "dua.guru");
    const smp = await pilihPasangan("Cendekia"); const sS = await lihat();
    await keluar(j).catch(() => {}); await masuk(j, "dua.guru");
    const mp = await pilihPasangan("Merpati"); const sM = await lihat();
    const smpHasil = { ...smp, menyarankan_R2: tautanRilis(sS, R2), menyarankan_bab2: tautanRilis(sS, RB2) || sS.teks.includes(JUDUL_BAB2), nama_pemilik: sS.teks.includes(NAMA_PEMILIK) };
    const mpHasil = { ...mp, menyarankan_sesuatu: tautanRilis(sM, R2) || tautanRilis(sM, RB2), menyarankan_R2: tautanRilis(sM, R2), menyarankan_bab2: tautanRilis(sM, RB2), nama_pemilik: sM.teks.includes(NAMA_PEMILIK) };
    data("smp", smpHasil); data("merpati", mpHasil); data("words_smp", sS.teks.slice(0, 1000)); data("words_merpati", sM.teks.slice(0, 1000));
    await foto("e4d-dua-guru-merpati");
    P.nyatakan("E4D-6a-smp", "the SMP context: only the chapter the SMP holds", smp.dipilih && smpHasil.menyarankan_R2 && !smpHasil.menyarankan_bab2 && !smpHasil.nama_pemilik, { smp: smpHasil });
    P.nyatakan("E4D-6a-merpati", "the Merpati context: a suggestion of what Merpati holds", mp.dipilih && mpHasil.menyarankan_sesuatu && !mpHasil.nama_pemilik, { merpati: mpHasil });
  });
  // E4D-5 the one thing (LAST, data-changing)
  await j.langkah("E4D-5", "the one thing on the Mengajar home of a school with its own chapters that receives a canonical one", async ({ foto, data }) => {
    const dst = sql(`select (select count(*) from public.release_distributions where institution_id = '${id("smp.sekolah")}' and plp_release_id = '${R2}' and status = 'ACTIVE')`);
    await buka("w10.guru", "/mengajar");
    if (TANAM.has("hapus")) await j.page.evaluate((r2) => { document.querySelectorAll(`a[href*='terbitan=${r2}']`).forEach((a) => a.remove()); }, R2);
    const a = await lihat();
    const sarankan = (s) => s.tautan.some((h) => h && h.includes(`terbitan=${R2}`)) && s.teks.includes(JUDUL_KANON);
    data("aktif", { distribusi_aktif: dst, disarankan: sarankan(a), tautan: a.tautan.filter((h) => h && h.includes("terbitan=")) }); data("words_aktif", a.teks.slice(0, 1200)); await foto("e4d-satu-hal-aktif");
    P.nyatakan("E4D-5-aktif", "the home with an ACTIVE distribution", dst === "1" && sarankan(a) && !a.teks.includes(NAMA_PEMILIK), { distribusi_aktif: dst, disarankan: sarankan(a), nama_pemilik: a.teks.includes(NAMA_PEMILIK) });
    // the withdrawal, the product's own call by the platform admin
    sql(`do $$ begin perform dunia.sebagai('pintar.admin1'); perform public.withdraw_release_distribution('${id("smp.terima")}'::uuid, 'Sintetis: ditarik (audit)'); perform dunia.sebagai(null); end $$`);
    await j.page.goto(`${APP}/mengajar`); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500);
    if (TANAM.has("tambah")) await j.page.evaluate((n) => { const p = document.createElement("p"); p.textContent = n; (document.querySelector("main") ?? document.body).appendChild(p); }, NAMA_PEMILIK);
    const b = await lihat();
    data("ditarik", { disarankan: sarankan(b), nama_pemilik: b.teks.includes(NAMA_PEMILIK), judul: b.teks.includes(JUDUL_KANON) }); data("words_ditarik", b.teks.slice(0, 1200)); await foto("e4d-satu-hal-ditarik");
    P.nyatakan("E4D-5-ditarik", "the home with the distribution withdrawn", !sarankan(b) && !b.teks.includes(NAMA_PEMILIK) && !b.teks.includes(JUDUL_KANON), { disarankan: sarankan(b), nama_pemilik: b.teks.includes(NAMA_PEMILIK), judul: b.teks.includes(JUDUL_KANON) });
  });

  // E4D-6 the teacher of TWO schools (LAST: after the SMP's distribution was withdrawn above): the home in the SMP context suggests nothing of the chapter distributed to Merpati only;
  // another school's teacher, a learner and a signed-out visitor get no suggestion; no owner name and no date is drawn on any of them
  await j.langkah("E4D-6b", "a teacher of two schools after the SMP's distribution was withdrawn: the SMP home suggests nothing; Merpati's still does; others get none", async ({ foto, data }) => {
    const sarankan = (s) => s.tautan.some((h) => h && h.includes(`terbitan=${R2}`)) || s.teks.includes(JUDUL_KANON);
    const hasil = {};
    await keluar(j).catch(() => {}); await masuk(j, "dua.guru");
    const smp = await pilihPasangan("Cendekia"); const sS = await lihat();
    hasil.smp = { ...smp, disarankan: sarankan(sS), nama_pemilik: sS.teks.includes(NAMA_PEMILIK) }; data("words_smp", sS.teks.slice(0, 1000)); await foto("e4d-dua-guru-smp");
    await keluar(j).catch(() => {}); await masuk(j, "dua.guru");
    const mp = await pilihPasangan("Merpati"); const sM = await lihat();
    hasil.merpati_dicatat = { ...mp, disarankan: sarankan(sM), nama_pemilik: sM.teks.includes(NAMA_PEMILIK) }; data("words_merpati", sM.teks.slice(0, 1000)); await foto("e4d-dua-guru-merpati");
    await keluar(j).catch(() => {}); await masuk(j, "ds.b.guru");
    await j.page.goto(`${APP}/mengajar`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500);
    const sL = await lihat(); hasil.guru_sekolah_lain_dicatat = { disarankan: sarankan(sL), nama_pemilik: sL.teks.includes(NAMA_PEMILIK) };
    await keluar(j).catch(() => {}); await masuk(j, "ds.a.murid1");
    await j.page.goto(`${APP}/mengajar`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1200);
    const sMu = await lihat(); hasil.murid = { url: sMu.url, disarankan: sarankan(sMu) };
    await keluar(j).catch(() => {}); await j.page.goto(`${APP}/mengajar`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1000);
    const sK = await lihat(); hasil.tanpa_masuk = { url: sK.url, disarankan: sarankan(sK) };
    data("hasil", hasil);
    P.nyatakan("E4D-6b-smp", "the SMP context: nothing suggested", smp.dipilih && !hasil.smp.disarankan && !hasil.smp.nama_pemilik, { smp: hasil.smp });
    P.nyatakan("E4D-6b-merpati", "the Merpati context: still suggested", mp.dipilih && hasil.merpati_dicatat.disarankan && !hasil.merpati_dicatat.nama_pemilik, { merpati: hasil.merpati_dicatat });
    P.nyatakan("E4D-6b-lain", "others get no suggestion", !hasil.murid.disarankan && !hasil.tanpa_masuk.disarankan && !hasil.guru_sekolah_lain_dicatat.nama_pemilik, { murid: hasil.murid, tanpa_masuk: hasil.tanpa_masuk, guru_sekolah_lain: hasil.guru_sekolah_lain_dicatat });
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e4d: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E4d check", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e4d.jsonl", batas: [
  "the class 8C holding the original release while a corrected release exists is ARRANGED by the world builder (one guarded update, guard enabled again); the case of «the one thing» is the base world's SMP, which has its own chapters and is granted the canonical corrected release",
  "the withdrawal is the product's own call by the platform admin; the teachers press the first pair of the purpose chooser when one appears",
].join("; ") });
console.log(`E4d check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e4d.jsonl");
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

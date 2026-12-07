// J4 · An interrupted sitting (Daisy's script, J4; on main 429b7dcc). World: W9, Galih Pratama (w9.murid), 8A at SMP
// Sintetis Cendekia: the Pemetaan Awal done, the Uji Penguasaan begun with 2 answered and left open (in another
// session than his browser's). His teacher: 8A's (smp.guru8a). A harness: it records, it does not judge.
//
//   node audit/perjalanan/j4.mjs      (the app on APP_URL; it LOADS THE WORLD ITSELF before each walk: it changes it)
//
// Two people on one browser in turn, keyboard only.
//   L1 Galih returns: the open test needs his teacher's permission (he signs in here, not where it began)
//   L2 the teacher allows it («Siapa» → «Atur» → «Izinkan», with a reason)
//   L3 Galih resumes (his answers kept), then the network is lost while he answers one more, and returns
//   L4 the teacher ends it, scored («Akhiri dan nilai»); then what Galih and the teacher see
// Branches (AUDIT_CABANG=1, 1280; each on a fresh world):
//   «tidak-dihitung»  the teacher ends it not counted («Akhiri tanpa menghitung»); the two views after
//   «waktu-habis»     the time runs out while he is away (fixture w9-tenggat, labelled); the two views after
//   «pemeliharaan»    a platform maintenance planned in 10 minutes (fixture w9-pemeliharaan: the T−15 staff line), then
//                     started now (w9-pemeliharaan-mulai: stage 0); the two views at each moment
// AR-C (AUDIT_AR_C=1, ar-c-periksa.mjs): after the walks, per width on a fresh world, G3 «the deadline lock on the
//   server's clock»: L1 and L2 again (allowed to continue), then w9-tenggat (G3-i, device +10 min) and w9-lewat-tenggat
//   (G3-ii, device −10 min). AUDIT_AR_C_SAJA=jam runs that block alone (a partial J4).
import { AKTIF as AR_C, SAJA as AR_C_SAJA, pemeriksa as pemeriksaC } from "./ar-c-periksa.mjs";
import { paketOtomatis, APP, dunia, jalan, lewatiTur, kerjakan, kunciBab, pilihBahasa, ringkas, masukEmail, muatUlang, keluar, BAHASA, LEBAR } from "./lib.mjs";
if (process.env.AUDIT_SHA) paketOtomatis("J4 with AR-C (freeze walk)", "ar-c.jsonl");   // the gate and the evidence package (Bob 6 Dec)
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const CABANG = process.env.AUDIT_CABANG === "1";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const fiksasi = (f) => execFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "dunia", "muat.sh"), ["--fiksasi", f], { stdio: "ignore" });

function orang(j, D) {
  const { page } = j;
  const galih = D["w9.murid"], guru = D["smp.guru8a"], T = D["w3.bab"].tugas, UP = D["w3.bab"].up, K = D["smp.kelas8a"];
  const sesi = () => j.baca(`select coalesce(string_agg(s.status::text || ' answered ' || (select count(distinct r.presented_item_id) from public.responses r where r.session_id = s.id)
      || coalesce(' result ' || res.mastery, ''), '; ' order by s.created_at), 'none')
    from public.assessment_sessions s join public.assessment_definitions d on d.id = s.assessment_definition_id
    left join public.assessment_results res on res.session_id = s.id and res.supersedes_result_id is null
    where s.person_id = '${galih.person}' and d.mode = 'POST_TEST'`);
  return {
    galih, guru, T, UP, K, sesi,
    /** Galih's view: /belajar, then the test's page (and the result page) */
    async lihatGalih(foto, data, awalan) {
      await masukEmail(j, galih);
      if (!new URL(page.url()).pathname.startsWith("/belajar")) await page.goto(`${APP}/belajar`);
      await foto(`${awalan}galih-belajar`);
      await lewatiTur(j);
      data(`${awalan}learner_home`, RAPI(await page.locator("main").innerText().catch(() => "")).slice(0, 400));
      await page.goto(`${APP}/belajar/${T}/penguasaan`);
      await page.waitForLoadState("networkidle").catch(() => {});
      await foto(`${awalan}galih-uji`);
      data(`${awalan}learner_test_page`, RAPI(await page.locator("main").innerText().catch(() => "")).slice(0, 600));
      await page.goto(`${APP}/belajar/${T}/hasil`);
      await page.waitForLoadState("networkidle").catch(() => {});
      await foto(`${awalan}galih-hasil`);
      data(`${awalan}learner_result_page`, RAPI(await page.locator("main").innerText().catch(() => "")).slice(0, 500));
      await keluar(j);
    },
    /** the teacher's view: «Siapa» for the test, and Galih's «Atur» */
    async lihatGuru(rec, foto, data, awalan, tutup = true) {
      await masukEmail(j, guru);
      await page.goto(`${APP}/mengajar`);
      await foto(`${awalan}guru-mengajar`);
      await lewatiTur(j);
      data(`${awalan}teacher_home`, RAPI(await page.locator("main").innerText().catch(() => "")).slice(0, 500));
      await page.goto(`${APP}/mengajar/${K}/siapa?penugasan=${UP}`);
      await page.waitForLoadState("networkidle").catch(() => {});
      await foto(`${awalan}guru-siapa`);
      const baris = page.locator("li, tr").filter({ hasText: galih.nama }).first();
      data(`${awalan}teacher_row`, RAPI(await baris.innerText().catch(() => "(no row)")).slice(0, 300));
      const atur = page.getByRole("link", { name: new RegExp(`^(Atur|Manage)\\s*·\\s*${galih.nama}`) }).first();
      if (await atur.count()) {
        rec.tab += await j.tekan(atur, 200);
        await page.waitForTimeout(1200);
        await foto(`${awalan}guru-atur`);
        data(`${awalan}teacher_atur`, RAPI(await page.locator("main").innerText().catch(() => "")).slice(0, 900));
      }
      if (tutup) await keluar(j);
    },
    /** the teacher ends the sitting from «Atur»: the kind chosen (`jenis`: the radio's label), a reason, then `tombol`
     *  and its confirmation */
    async akhiri(rec, foto, data, jenis, tombol, alasan) {
      await masukEmail(j, guru);
      await page.goto(`${APP}/mengajar/${K}/siapa?penugasan=${UP}`);
      rec.tab += await j.tekan(page.getByRole("link", { name: new RegExp(`^(Atur|Manage)\\s*·\\s*${galih.nama}`) }).first(), 200);
      const pilihan = page.getByRole("radio", { name: jenis }).first();
      await pilihan.waitFor({ timeout: 30000 });
      const bentuk = page.locator("form").filter({ has: pilihan }).first();
      // a radio group is one Tab stop: reach the group, then the arrows choose
      rec.tab += await j.tabKe(bentuk.getByRole("radio").first(), 200);
      for (let i = 0; i < 4 && !(await pilihan.isChecked()); i++) await page.keyboard.press("ArrowDown");
      if (!(await pilihan.isChecked())) await page.keyboard.press("Space");
      rec.tab += await j.ketik(bentuk.getByRole("textbox").first(), alasan, 60);
      await foto("guru-akhiri-pilih");
      const t = bentuk.getByRole("button", { name: tombol }).first();
      await t.waitFor({ timeout: 15000 });
      rec.tab += await j.tekan(t, 60);
      await page.waitForTimeout(800);
      await foto("guru-akhiri-tanya");
      data("end_question", RAPI(await page.locator('[role="dialog"], [role="alertdialog"]').first().innerText().catch(() => "(no dialog)")).slice(0, 400));
      rec.tab += await j.tekan(page.getByRole("button", { name: tombol }).last(), 60);
      await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(1200);
      await foto("guru-diakhiri");
      data("end_words", RAPI((await page.locator('[role="status"]').allInnerTexts()).join(" | ")));
      data("sittings_after_end", this.sesi());
      await keluar(j);
    },
    /** the teacher allows the open test to continue after Galih signed in again */
    async izinkan(rec, foto, data) {
      await masukEmail(j, guru);
      // C-4 / L-45 (Bob, 14:46): the teacher's home WHILE Galih's request to continue waits, before «Izinkan»
      await page.goto(`${APP}/mengajar`);
      await page.waitForLoadState("networkidle").catch(() => {});
      await lewatiTur(j);
      await foto("guru-mengajar-menunggu");
      data("teacher_home_while_waiting", RAPI(await page.locator("main").innerText().catch(() => "")).slice(0, 900));
      await page.goto(`${APP}/mengajar/${K}/siapa?penugasan=${UP}`);
      await foto("guru-siapa-permintaan");
      rec.tab += await j.tekan(page.getByRole("link", { name: new RegExp(`^(Atur|Manage)\\s*·\\s*${galih.nama}`) }).first(), 200);
      const izin = page.locator("form", { has: page.locator("#atur-izinkan-alasan") }).first();
      await izin.waitFor({ timeout: 30000 });
      data("teacher_allow_question", RAPI(await page.locator('[id^="atur-izinkan-tanya-"]').first().innerText().catch(() => "")).slice(0, 400));
      rec.tab += await j.ketik(izin.locator("#atur-izinkan-alasan"), "Galih pindah komputer karena baterai habis; boleh dilanjutkan.", 150);
      rec.tab += await j.tekan(izin.getByRole("button", { name: /^(Izinkan|Allow)$/i }), 60);
      await page.waitForLoadState("networkidle").catch(() => {}); await page.waitForTimeout(1000);
      await foto("guru-diizinkan");
      data("teacher_allow_words", RAPI((await page.locator('[role="status"]').allInnerTexts()).join(" | ")));
      await keluar(j);
    },
  };
}

const hasil = [];
if (CABANG) process.exit(await cabang());
const SAJA_C = new Set(AR_C_SAJA.split(",").filter(Boolean));
if (AR_C && SAJA_C.size) { let m = 0; if (SAJA_C.has("jam")) m |= await jamArc(); if (SAJA_C.has("waktu")) m |= await waktuArc(); if (SAJA_C.has("akhir")) m |= await akhirArc(); process.exit(m ? 1 : 0); }

for (const lebar of LEBAR) {
  muatUlang();
  const D = dunia();
  const j = await jalan({ perjalanan: "j4", lebar, zona: "WIB", nama: "Galih · guru 8A" });
  const { page } = j;
  const O = orang(j, D);
  const kunci = kunciBab(D["w3.bab"].kursus);

  await j.langkah("L1", "Galih returns: the open test needs his teacher's permission", async ({ foto, data }) => {
    await page.goto(`${APP}/masuk`);
    await pilihBahasa(j);
    await masukEmail(j, O.galih);
    await page.goto(`${APP}/belajar/${O.T}/penguasaan`);
    await page.waitForLoadState("networkidle").catch(() => {});
    await foto("galih-perlu-izin");
    const t = RAPI(await page.locator("main").innerText());
    data("words", t.slice(0, 700));
    data("permission_needed", /perlu diizinkan guru|teacher's permission|needs your teacher/i.test(t));
    data("sittings", O.sesi());
    await keluar(j);
    if (!rec_true(t)) throw new Error("the open test did not ask for the teacher's permission");
  });

  await j.langkah("L2", "the teacher allows it", async ({ rec, foto, data }) => {
    await O.izinkan(rec, foto, data);
  });

  await j.langkah("L3", "Galih resumes; the network is lost while he answers one more, then returns", async ({ rec, foto, data, amati }) => {
    await masukEmail(j, O.galih);
    await page.goto(`${APP}/belajar/${O.T}/penguasaan`);
    await page.waitForLoadState("networkidle").catch(() => {});
    const coba = page.getByRole("button", { name: /^(Coba lagi|Try again|Lanjutkan|Continue)$/i }).first();
    if (await coba.isVisible().catch(() => false)) { rec.tab += await j.tekan(coba, 150); await page.waitForLoadState("networkidle").catch(() => {}); }
    await foto("galih-dilanjutkan");
    data("resumed_words", RAPI(await page.locator("main").innerText()).slice(0, 400));
    // one more question, answered offline
    const daftarAwal = O.sesi();
    const lanjut = page.getByRole("button", { name: /^(Berikutnya|Next)$/i }).first();
    for (let i = 0; i < 6; i++) {   // to the first question not yet answered
      const t = RAPI(await page.locator("main").innerText());
      if (!/Tersimpan|Saved/.test(t) || i === 5) break;
      if (await lanjut.isEnabled().catch(() => false)) { await j.tekan(lanjut, 60); await page.waitForTimeout(500); } else break;
    }
    await page.context().setOffline(true);
    data("answered_offline", await kerjakan(j, kunci, rec, foto, "luring", /^(Kumpulkan|Submit)/i, {}, 1));
    await page.waitForTimeout(1500);
    await foto("galih-luring");
    data("offline_words", RAPI((await page.locator('[role="status"], [aria-live]').allInnerTexts()).join(" | ")).slice(0, 400));
    data("sittings_while_offline", O.sesi());
    await page.context().setOffline(false);
    await page.waitForTimeout(6000);
    await foto("galih-tersambung");
    data("online_words", RAPI((await page.locator('[role="status"], [aria-live]').allInnerTexts()).join(" | ")).slice(0, 400));
    data("sittings_after_online", O.sesi());
    amati(`before ${daftarAwal} · offline ${rec.data.sittings_while_offline} · back online ${rec.data.sittings_after_online}`);
    await keluar(j);
  });

  await j.langkah("L4", "the teacher ends it, scored; then both views", async (c) => {
    await O.akhiri(c.rec, c.foto, c.data, /^(Dinilai|Scored)/i, /^(Akhiri dan nilai|End and score)$/i, "Waktu pelajaran habis; jawaban yang ada dinilai.");
    await O.lihatGalih(c.foto, c.data, "akhir-");
    await O.lihatGuru(c.rec, c.foto, c.data, "akhir-");
  });

  hasil.push(await j.selesai());
}
if (AR_C) { const m = (await jamArc()) | (await waktuArc()) | (await akhirArc()); if (m) process.exit(1); }
process.exit(ringkas("j4", hasil));

/** AR-C G3, per width on a fresh world (returns non-zero when anything is red, or the walk failed) */
async function jamArc() {
  let merahAR = 0; const hasilJ = [];
  for (const lebar of LEBAR) {
    muatUlang();
    const D = dunia();
    const j = await jalan({ perjalanan: "j4-arc-jam", lebar, zona: "WIB", nama: "Galih · guru 8A",
      label: ["keadaan fiksasi: tenggat satu pengerjaan dimajukan, lalu sudah lewat dan belum ditutup (dibuat melewati penjaga hari ini)",
              "jam perangkat digeser di halaman uji ini saja (±10 menit)"] });
    const { page } = j;
    const O = orang(j, D);
    const P = pemeriksaC(j);
    await j.langkah("G3a", "Galih asks to continue; his teacher allows it", async ({ rec, foto, data }) => {
      await page.goto(`${APP}/masuk`);
      await pilihBahasa(j);
      await masukEmail(j, O.galih);
      await page.goto(`${APP}/belajar/${O.T}/penguasaan`);
      await page.waitForLoadState("networkidle").catch(() => {});
      data("permission_needed", rec_true(RAPI(await page.locator("main").innerText())));
      await keluar(j);
      await O.izinkan(rec, foto, data);
      await masukEmail(j, O.galih);
    });
    await j.langkah("G3b", "deadline in 75 s; the device's clock 10 minutes ahead: no lock", async ({ data }) => {
      fiksasi("w9-tenggat");
      const tenggat = j.baca(`select to_char(authoritative_deadline at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') from public.assessment_sessions where id = '${D["w9.sesi"]}'`);
      data("deadline", tenggat);
      data("G3-i", await P.g3Maju(O.T, tenggat, true));
    });
    await j.langkah("G3c", "deadline 30 s ago, not yet closed; the device's clock 10 minutes behind: locked", async ({ data }) => {
      fiksasi("w9-lewat-tenggat");
      const tenggat = j.baca(`select to_char(authoritative_deadline at time zone 'UTC', 'YYYY-MM-DD"T"HH24:MI:SS.MS"Z"') from public.assessment_sessions where id = '${D["w9.sesi"]}'`);
      const status = j.baca(`select status::text from public.assessment_sessions where id = '${D["w9.sesi"]}'`);
      data("deadline", tenggat); data("status_before", status);
      data("G3-ii", await P.g3Mundur(O.T, tenggat, status, true));
      data("status_after", j.baca(`select status::text from public.assessment_sessions where id = '${D["w9.sesi"]}'`));
    });
    const h = await j.selesai();
    hasilJ.push(h);
    merahAR += P.merah();
    console.log(`AR-C G3 ${lebar}: ${P.merah() ? `${P.merah()} MERAH` : "semua HIJAU"} (${join(j.out, "ar-c.jsonl")})`);
  }
  const r = ringkas("j4-arc-jam", hasilJ);
  return merahAR ? 1 : r;
}

/** AR-C C6, the teacher's «Atur»: «Tambah waktu» on the timed sitting (the world as loaded), never on the untimed one
 *  (fixture w9-tanpa-batas); one fresh world per width */
async function waktuArc() {
  let merahAR = 0; const hasilJ = [];
  for (const lebar of LEBAR) {
    muatUlang();
    const D = dunia();
    const j = await jalan({ perjalanan: "j4-arc-waktu", lebar, zona: "WIB", nama: "guru 8A",
      label: ["keadaan fiksasi: pengerjaan tanpa batas waktu (dibuat melewati penjaga hari ini), W2 dengan jadwal ditutup, W3 tanpa"] });
    const O = orang(j, D);
    const P = pemeriksaC(j);
    await j.langkah("W1", "the teacher's «Atur» for Galih's timed sitting: «Tambah waktu»", async ({ data }) => {
      await j.page.goto(`${APP}/masuk`);
      await pilihBahasa(j);
      await masukEmail(j, O.guru);
      data("AR-C C6 timed", await P.c6Waktu(O.K, O.UP, O.galih.nama, "berbatas", "W1 the timed sitting"));
    });
    await j.langkah("W2", "untimed with the schedule's close kept (fixture w9-tanpa-batas-tutup): atur.tanpa_batas, no «Tambah waktu»", async ({ data }) => {
      fiksasi("w9-tanpa-batas-tutup");
      data("AR-C C6 untimed with a close", await P.c6Waktu(O.K, O.UP, O.galih.nama, "tanpa-dengan-tutup", "W2 untimed, with a close"));
    });
    await j.langkah("W3", "untimed with no close (fixture w9-tanpa-batas): «Tanpa batas waktu» alone, no «Tambah waktu»", async ({ data }) => {
      fiksasi("w9-tanpa-batas");
      data("deadline_and_close_null", j.baca(`select (x.authoritative_deadline is null and a.closes_at is null)::text from public.assessment_sessions x join public.assessment_assignments a on a.id = x.assessment_assignment_id where x.id = '${D["w9.sesi"]}'`));
      data("AR-C C6 untimed no close", await P.c6Waktu(O.K, O.UP, O.galih.nama, "tanpa-tutup", "W3 untimed, no close"));
      await keluar(j);
    });
    hasilJ.push(await j.selesai());
    merahAR += P.merah();
    console.log(`AR-C C6 waktu ${lebar}: ${P.merah() ? `${P.merah()} MERAH` : "semua HIJAU"} (${join(j.out, "ar-c.jsonl")})`);
  }
  const r = ringkas("j4-arc-waktu", hasilJ);
  return merahAR ? 1 : r;
}

/** AR-C C6, the learner told how and when it ended: the teacher ends Galih's sitting scored, then his result page */
async function akhirArc() {
  let merahAR = 0; const hasilJ = [];
  for (const lebar of LEBAR) {
    muatUlang();
    const D = dunia();
    const j = await jalan({ perjalanan: "j4-arc-akhir", lebar, zona: "WIB", nama: "Galih · guru 8A" });
    const O = orang(j, D);
    const P = pemeriksaC(j);
    await j.langkah("A1", "the teacher ends it, scored; Galih's result page says how and when", async (c) => {
      await j.page.goto(`${APP}/masuk`);
      await pilihBahasa(j);
      await O.akhiri(c.rec, c.foto, c.data, /^(Dinilai|Scored)/i, /^(Akhiri dan nilai|End and score)$/i, "Waktu pelajaran habis; jawaban yang ada dinilai.");
      await masukEmail(j, O.galih);
      c.data("AR-C C6 ended", await P.c6Akhir(O.T, "A1 ended by the teacher, scored"));
      await keluar(j);
    });
    hasilJ.push(await j.selesai());
    merahAR += P.merah();
    console.log(`AR-C C6 akhir ${lebar}: ${P.merah() ? `${P.merah()} MERAH` : "semua HIJAU"} (${join(j.out, "ar-c.jsonl")})`);
  }
  const r = ringkas("j4-arc-akhir", hasilJ);
  return merahAR ? 1 : r;
}

function rec_true(t) { return /perlu diizinkan guru|teacher's permission|needs your teacher/i.test(t); }

async function cabang() {
  const hasilC = [];
  // «tidak-dihitung»
  {
    muatUlang();
    const D = dunia();
    const j = await jalan({ perjalanan: "j4-cabang-tidak-dihitung", lebar: 1280, zona: "WIB", nama: "Galih · guru 8A" });
    const O = orang(j, D);
    await j.langkah("C1", "the teacher ends it not counted; then both views", async (c) => {
      await j.page.goto(`${APP}/masuk`);
      await O.akhiri(c.rec, c.foto, c.data, /^(Tidak dihitung|Not counted)/i, /^(Akhiri tanpa menghitung|End without counting)$/i, "Gangguan teknis di komputer lab; tidak dihitung.");
      await O.lihatGalih(c.foto, c.data, "");
      await O.lihatGuru(c.rec, c.foto, c.data, "");
    });
    hasilC.push(await j.selesai());
  }
  // «waktu-habis»
  {
    muatUlang("w9-tenggat");
    const D = dunia();
    const j = await jalan({ perjalanan: "j4-cabang-waktu-habis", lebar: 1280, zona: "WIB", nama: "Galih · guru 8A",
      label: ["keadaan fiksasi: tenggat satu pengerjaan dimajukan (dibuat melewati penjaga hari ini)"] });
    const O = orang(j, D);
    await j.langkah("C1", "the time runs out while he is away; then both views", async (c) => {
      c.data("deadline", D["w9.tenggat"]);
      const tunggu = Math.max(0, Date.parse(D["w9.tenggat"]) - Date.now()) + 15000;
      c.amati(`waited ${Math.round(tunggu / 1000)} s for the deadline to pass`);
      await j.page.waitForTimeout(tunggu);
      await j.page.goto(`${APP}/masuk`);
      await O.lihatGalih(c.foto, c.data, "");
      c.data("sittings", O.sesi());
      await O.lihatGuru(c.rec, c.foto, c.data, "");
    });
    hasilC.push(await j.selesai());
  }
  // «pemeliharaan»
  {
    muatUlang("w9-pemeliharaan");
    const D = dunia();
    const j = await jalan({ perjalanan: "j4-cabang-pemeliharaan", lebar: 1280, zona: "WIB", nama: "Galih · guru 8A" });
    const O = orang(j, D);
    await j.langkah("C1", "maintenance planned in 10 minutes (the T−15 staff line): both views", async (c) => {
      await j.page.goto(`${APP}/masuk`);
      await O.lihatGuru(c.rec, c.foto, c.data, "t15-");
      await O.lihatGalih(c.foto, c.data, "t15-");
    });
    await j.langkah("C2", "the maintenance started (stage 0): both views", async (c) => {
      fiksasi("w9-pemeliharaan-mulai");
      await O.lihatGalih(c.foto, c.data, "mulai-");
      await O.lihatGuru(c.rec, c.foto, c.data, "mulai-");
    });
    hasilC.push(await j.selesai());
  }
  return ringkas("j4-cabang", hasilC);
}

// S1-r1 walk (Z-UX): sheet audit/79/S1-VERIFICATION-SHEET-DRAFT.md. AUDIT_S1_PART = terbuka | form | berbagi (shared device) | jalan (the author journey). AUDIT_S1_MODE=sebelum records only.
import { appendFileSync } from "node:fs";
import { execFileSync, spawn } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const BAGIAN = process.env.AUDIT_S1_PART ?? "terbuka";
const SEBELUM = process.env.AUDIT_S1_MODE === "sebelum";
const TANAM = new Set((process.env.AUDIT_S1_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { if (process.env.AUDIT_TANPA_MUAT !== "1") muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
let D; let merahSemua = 0;
const FIKSASI = { terbuka: ["s1-terbuka"], form: ["s1-terbuka"], berbagi: [], jalan: [], r1: [], r2: ["s1-terbuka", "s1-laporan"], intip3: ["s1-tinjau"], intip4: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau", "s1-pindah"], kunci: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau", "s1-pindah"], bila: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau", "s1-pindah"], pindah: ["s2a-pindah"], intip5: ["w9-pemeliharaan"], intip6: [], pem: [], s2bf: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard-keputusan", "s1-terbuka", "s2b-keputusan-bootstrap", "s2b-pendataan"], s2bg: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard-keputusan", "s1-terbuka", "s2b-keputusan-bootstrap", "s2b-pendataan"], s2bq: ["s2b-pendataan"], s2br: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard-keputusan", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau", "s1-pindah", "w15-kartu"], s2bt: [], s2d0: [], s2d: [], s2f: [], s3f: ["s3a-kelas", "s3a-kelas2"], s3b: ["s3b-pd", "s3b-pd-sesi"], s4k1: ["s4-ditahan-sd"], s4u: ["s4-ditahan-sd-uji"], s4p: [], s4led: ["s4-koreksi-wajib"], s4e3: ["s4-staf-baru"], s4e2: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard-keputusan", "s1-terbuka", "s2b-keputusan-bootstrap", "s2b-pendataan"], s4kls: ["s4-guru-dua"], s4kw: ["s4-koreksi-wajib"], s3br: [], s3e: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard-keputusan", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau", "s1-pindah"], s3a: ["s3a-kelas", "s3a-kelas2"], d2k: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard-keputusan", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau", "s1-pindah", "s2b-keputusan-bootstrap", "s2b-pendataan", "w15-kartu"], d1k: ["pindah-e5"], s2i: ["s2c-laporan", "s2c-tanpa-admin", "l166-minta-tunggu", "pindah-e5"], s2e: ["pindah-e5", "s2c-laporan", "s2c-tanpa-admin", "l166-minta-tunggu", "s2a-pindah"], s2c4: ["pindah-e5"], s2c3: ["s2c-laporan", "s2c-tanpa-admin", "l166-minta-tunggu"], s2c2: ["s2c-laporan", "s2c-tanpa-admin", "l166-minta-tunggu"], s2c1: ["s2c-laporan", "s2c-tanpa-admin", "l166-minta-tunggu"], s2c0: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard-keputusan", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau", "s1-pindah", "l166-minta-tunggu"], s2bd: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard-keputusan", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau", "s1-pindah", "w15-kartu"], s2bp: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard-keputusan", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau", "s1-pindah", "w15-kartu"], rol: [], rol2: [], rol3: [], rol4: [], kt0: [], pd1: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau", "s1-pindah"], kt1: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau", "s1-pindah"], pem3: [], izin: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau", "s1-pindah"], semua: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau", "s1-pindah"], peta: ["dua-sekolah", "dua-sekolah-koreksi", "ard-integritas", "ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi", "s1-terbuka", "s1-laporan", "s1-tinjau"] }[BAGIAN] ?? [];
for (const lebar of (process.env.AUDIT_S1_LEBAR ? process.env.AUDIT_S1_LEBAR.split(",").map(Number) : LEBAR)) {
  muat(...FIKSASI);
  D = dunia();
  const j = await jalan({ perjalanan: "ar-s1", lebar, zona: "WIB", nama: `S1-r1 · ${BAGIAN}`, label: ["bukti SYNTHETIC, dunia W14 + s1-terbuka (sintetis)"] });
  const P = pemeriksa(j);
  const tunggu = async () => { await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(900); };
  const ke = async (path) => { await j.page.goto(`${APP}${path}`, { waitUntil: "domcontentloaded" }).catch(() => {}); await tunggu(); if (new URL(j.page.url()).searchParams.has("lanjut")) { const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); if (await b.count()) { await (globalThis.__pilihAkhir ? b.last() : b.first()).click(); await tunggu(); await j.page.goto(`${APP}${path}`, { waitUntil: "domcontentloaded" }).catch(() => {}); await tunggu(); } } };
  await keluar(j).catch(() => {});
  await masuk(j, BAGIAN === "pindah" ? "w14.admin" : BAGIAN === "form" || BAGIAN === "berbagi" || BAGIAN === "r1" ? "smp.admin" : BAGIAN === "intip3" ? "w18.kaprodi" : BAGIAN === "peta" ? "smp.admin" : "w14.admin", tunggu);
  if (BAGIAN === "terbuka") {
    const wv = D["w14.bab"]; const w = typeof wv === "string" ? JSON.parse(wv) : (wv ?? {});
    const kursus = w.kursus;
    const A = String(D["s1.soal_a"]).replace(/"/g, ""), B = String(D["s1.soal_b"]).replace(/"/g, "");
    await ke(`/studio/paket/${kursus}`);
    const pel = await j.page.evaluate(() => { const a = [...document.querySelectorAll("a[href*='pelajaran=']")].map((x) => x.getAttribute("href")); return a; });
    j.catat?.("pelajaran-tautan", pel.slice(0, 5));
    P.nyatakan("S1-T0", "the package page opens for w14.admin", pel.length > 0, { kursus, A, B, tautan: pel.slice(0, 6) });
    const par = (pel[0] ?? "").match(/pelajaran=([^&#]+)/)?.[1] ?? "1";
    for (const [nama, id, harap] of [["A", A, 2], ["B", B, 1]]) {
      await j.langkah(`S1-T-${nama}`, `the request panel, step 2, for question ${nama}`, async ({ foto, data }) => {
        await ke(`/studio/paket/${kursus}?pelajaran=${par}&kunci=${id}&langkah=2&baru=B&alasan=${encodeURIComponent("Sintetis: kunci diperiksa ulang untuk audit S1.")}#kunci-${id}`);
        const r = await j.page.evaluate((id) => { const p = document.getElementById(`kunci-${id}`); const d = p?.querySelector("[data-kunci-dampak]"); return { panel: !!p, teks: (d?.textContent ?? "").replace(/\s+/g, " ").trim(), paragraf: [...(d?.querySelectorAll("p") ?? [])].map((x) => (x.textContent ?? "").replace(/\s+/g, " ").trim()) }; }, id);
        data("panel", r); await foto(`s1-terbuka-${nama}`);
        const terbuka = r.paragraf.find((x) => /belum selesai|not yet finished/.test(x)) ?? "";
        P.nyatakan(`S1-T-${nama}`, `open-sitting line for ${nama}`, r.panel && terbuka.length > 0 && (harap === 1 ? /^1 /.test(terbuka) : new RegExp(`^${harap} `).test(terbuka)), { harap, terbuka, paragraf: r.paragraf });
      });
    }
  }
  if (BAGIAN === "form") {
    const keadaan = async () => j.page.evaluate(() => {
      const f = document.getElementById("definisi-baru"); const ae = document.activeElement;
      const bid = (n) => { const e = document.getElementById(`definisi-baru-${n}`); if (!e) return null; const d = (e.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean);
        return { nilai: e.value, invalid: e.getAttribute("aria-invalid") === "true", describedby: d, fokus: ae === e, garis: d.map((x) => { const g = document.getElementById(x); return g ? { id: x, alert: g.getAttribute("role") === "alert" || !!g.closest("[role=alert]"), teks: (g.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 160) } : null; }).filter(Boolean) }; };
      const alerts = [...document.querySelectorAll("[role=alert]")].map((a) => ({ id: a.id, teks: (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 160), dalam: !!f && f.contains(a) }));
      return { form: !!f, novalidate: !!f && f.noValidate, course: bid("course"), judul: bid("judul"), jumlah: bid("jumlah"), alerts, url: location.pathname + location.search, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, fokus_di: ae ? `${ae.tagName.toLowerCase()}#${ae.id || "-"}` : null,
        isian: Object.keys(sessionStorage).filter((k) => k.startsWith("pintar:isian:")) };
    });
    const tolak = async (kode, judulLangkah, judul, jumlah, bidang, pilihCourse = true) => {
      await j.langkah(kode, judulLangkah, async ({ foto, data }) => {
        await ke("/studio/definisi");
        const sel = j.page.locator("#definisi-baru-course"); const opsi = await sel.locator("option:not([disabled])").first().getAttribute("value").catch(() => null);
        if (opsi && pilihCourse) await sel.selectOption(opsi);
        await j.page.locator("#definisi-baru-judul").fill(judul); await j.page.locator("#definisi-baru-jumlah").fill(String(jumlah));
        const tb = j.page.locator("#definisi-baru button[type=submit], #definisi-baru button:not([type])").first(); await j.tekan(tb, 120); await tunggu();
        await j.page.waitForTimeout(600);
        if (TANAM.has("garis")) await j.page.evaluate(() => { for (const e of document.querySelectorAll("#definisi-baru [aria-invalid]")) { e.removeAttribute("aria-invalid"); e.removeAttribute("aria-describedby"); } });
        if (TANAM.has("pulih")) await j.page.evaluate(() => { for (const e of document.querySelectorAll("#definisi-baru input[type=text], #definisi-baru input:not([type])")) e.value = ""; });
        const k = await keadaan(); const k2 = await (async () => { await j.page.waitForTimeout(700); return keadaan(); })();
        data("keadaan", k); await foto(`s1-${kode.toLowerCase()}`);
        const f = bidang ? k[bidang] : null; const lain = bidang === "judul" ? k.jumlah : bidang === "jumlah" ? k.judul : k.judul; const opsiAda = opsi !== null; data("opsi_course", opsiAda);
        const syarat = { satu_garis_alert: k.alerts.length === 1 && k.alerts[0].dalam, invalid: !!f?.invalid, describedby_garis: !!f?.garis?.some((g) => g.alert && g.id === k.alerts[0]?.id), fokus_di_bidang: !!f?.fokus && k2.fokus_di === k.fokus_di,
          nilai_dipulihkan_dari_tab: k.judul?.nilai === judul && String(k.jumlah?.nilai) === String(jumlah), ada_pilihan_course: opsiAda || !pilihCourse, lain_tidak_invalid: !lain?.invalid, novalidate: k.novalidate,
          tanpa_teks_di_url: (judul === "" || !k.url.includes(encodeURIComponent(judul))) && !/judul=|jumlah=/.test(k.url), tanpa_gulir_datar: !k.gulir_datar };
        const syaratFormTingkat = { satu_garis_alert: k.alerts.length === 1, tidak_ada_bidang_invalid: ![k.course, k.judul, k.jumlah].some((x) => x?.invalid), nilai_dipulihkan_dari_tab: syarat.nilai_dipulihkan_dari_tab, tanpa_teks_di_url: syarat.tanpa_teks_di_url, tanpa_gulir_datar: syarat.tanpa_gulir_datar, novalidate: k.novalidate };
        const pakai = bidang ? syarat : syaratFormTingkat;
        P.nyatakan(kode, judulLangkah, SEBELUM ? true : Object.values(pakai).every(Boolean), { syarat: pakai, bentuk: bidang ? "by the field" : "form-level line (the code names no field)", keadaan: k, label: "browser-restored (walk)" });
      });
    };
    await tolak("S1-F-0", "definisi-baru: no chapter chosen", "Sintetis: aturan uji S1", 10, "course", false);
    await tolak("S1-F-1", "definisi-baru: empty title", "", 10, "judul");
    await tolak("S1-F-2", "definisi-baru: question count out of range", "Sintetis: aturan uji S1", 0, null);
  }
  if (BAGIAN === "berbagi") {
    const RAHASIA = "Sintetis: teks rahasia akun satu";
    const isianKunci = () => j.page.evaluate(() => Object.keys(sessionStorage).filter((k) => k.startsWith("pintar:isian:")));
    // account 1 types into «definisi-baru» and sends it so that it is refused; the entry the form wrote at the moment of sending is captured on the way (the POST is held) and put back after the refusal page has consumed it,
    // so that the device holds what an interrupted sign-out, a lapse or a direct switch would leave behind (disclosed: the plant of a leftover entry is the walk's lever)
    const tanamEntri = async () => {
      await ke("/studio/definisi");
      const sel = j.page.locator("#definisi-baru-course"); const opsi = await sel.locator("option:not([disabled])").first().getAttribute("value").catch(() => null);
      if (opsi) await sel.selectOption(opsi);
      await j.page.locator("#definisi-baru-judul").fill(RAHASIA); await j.page.locator("#definisi-baru-jumlah").fill("0");
      let tangkap = null;
      await j.page.route("**/studio/definisi**", async (r) => {
        if (r.request().method() === "POST" && !tangkap) tangkap = await j.page.evaluate(() => Object.fromEntries(Object.keys(sessionStorage).filter((k) => k.startsWith("pintar:isian:")).map((k) => [k, sessionStorage.getItem(k)])));
        await r.continue();
      });
      const tb = j.page.locator("#definisi-baru button[type=submit], #definisi-baru button:not([type])").first(); await j.tekan(tb, 120); await tunggu(); await j.page.waitForTimeout(800);
      await j.page.unroute("**/studio/definisi**");
      const sisa = await isianKunci();
      if (tangkap) await j.page.evaluate((t) => { for (const [k, v] of Object.entries(t)) sessionStorage.setItem(k, v); }, tangkap);
      return { ditangkap: Object.keys(tangkap ?? {}), sisa_setelah_penolakan: sisa, ditanam: (await isianKunci()) };
    };
    const periksaAkunDua = async (kode, perantara) => {
      await ke("/studio/definisi"); await j.page.waitForTimeout(700);
      if (TANAM.has("kembali")) await j.page.evaluate((r) => sessionStorage.setItem("pintar:isian:definisi-baru", JSON.stringify({ pemilik: "akun-satu", nilai: { judul: r } })), RAHASIA);
      const r = await j.page.evaluate((rahasia) => ({ judul: document.getElementById("definisi-baru-judul")?.value ?? null, jumlah: document.getElementById("definisi-baru-jumlah")?.value ?? null,
        teks_halaman_memuat_rahasia: document.body.innerText.includes(rahasia), html_memuat_rahasia: document.documentElement.outerHTML.includes(rahasia), kunci: Object.keys(sessionStorage).filter((k) => k.startsWith("pintar:isian:")),
        nilai_memuat_rahasia: Object.keys(sessionStorage).some((k) => (sessionStorage.getItem(k) ?? "").includes(rahasia)), url: location.pathname + location.search }), RAHASIA);
      return { ...r, perantara };
    };
    for (const v of ["a", "b", "c"]) {
      await j.langkah(`S1-X${v}`, `shared device, variant ${v}`, async ({ foto, data }) => {
        await keluar(j).catch(() => {}); await masuk(j, "smp.admin", tunggu);
        const t = await tanamEntri(); data("tanam", t);
        let perantara = {};
        if (v === "a") { await keluar(j); await j.page.waitForTimeout(500); perantara = { setelah_keluar_kunci: await isianKunci(), url: new URL(j.page.url()).pathname }; }
        else if (v === "b") { await j.page.context().clearCookies(); await j.page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {}); await tunggu(); perantara = { kunci_setelah_cookie_dihapus: await isianKunci(), url: new URL(j.page.url()).pathname }; }
        else { await j.page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {}); await tunggu(); perantara = { url_setelah_buka_masuk_saat_masuk: new URL(j.page.url()).pathname, bidang_masuk_terlihat: await j.page.locator("#identitas").isVisible().catch(() => false), kunci: await isianKunci() }; }
        await masuk(j, "w14.admin", tunggu);
        const r = await periksaAkunDua(`S1-X${v}`, perantara); data("akun_dua", r); await foto(`s1-x${v}`);
        const ok = r.judul === "" && r.jumlah !== "0" && !r.teks_halaman_memuat_rahasia && !r.html_memuat_rahasia && r.kunci.length === 0 && !r.nilai_memuat_rahasia;
        P.nyatakan(`S1-X${v}`, `nothing of account 1 reaches account 2 (variant ${v})`, SEBELUM ? true : ok, { ...r, tanam: t, label: "browser-restored (walk)" });
      });
    }
  }
  if (BAGIAN === "jalan") {
    await keluar(j).catch(() => {}); await masuk(j, "smp.guru8a", tunggu);
    const wv = D["w12.paket"]; const w = typeof wv === "string" ? JSON.parse(wv) : (wv ?? {});
    const halaman = `/studio/paket/${w.kursus}?pelajaran=1`;
    const form = () => j.page.locator("form[data-draf-ai-form]");
    const keadaanAi = async () => j.page.evaluate(() => {
      const f = document.querySelector("form[data-draf-ai-form]"); if (!f) return { form: false };
      const ta = f.querySelector("textarea"); const jm = f.querySelector("input[type=number]"); const hak = f.querySelector("input[aria-describedby='draf-ai-hak-arti']");
      const tujuan = [...f.querySelectorAll("fieldset:nth-of-type(2) input[type=checkbox], input[type=checkbox]:not([aria-describedby])")].map((x) => x.checked);
      const baris = [...f.querySelectorAll("[role=status],[role=alert]")].map((x) => ({ peran: x.getAttribute("role"), teks: (x.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 240) }));
      const ae = document.activeElement;
      return { form: true, teks_panjang: ta?.value.length ?? null, jumlah: jm?.value ?? null, hak: !!hak?.checked, tujuan, baris, fokus_di: ae ? `${ae.tagName.toLowerCase()}${ae.id ? "#" + ae.id : ""}` : null, url: location.pathname + location.search,
        kartu: document.querySelectorAll("[data-ai-asal], [data-asal-ai]").length, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
    });
    const kirimAi = async () => { await j.tekan(form().locator("button[type=submit]").first(), 120); await j.page.waitForTimeout(2500); await tunggu(); };
    await j.langkah("S1-J0", "open the package and the AI form by keyboard", async ({ foto, data }) => {
      await ke(halaman);
      const tombol = j.page.locator("[data-draf-ai]").first();
      P.nyatakan("S1-J0a", "the AI button is on the page (W12)", await tombol.count() > 0, { ada: await tombol.count() });
      await j.tekan(tombol, 120); await j.page.waitForTimeout(500);
      const k = await keadaanAi(); data("keadaan", k); await foto("s1-j0");
      P.nyatakan("S1-J0", "the AI form opens by keyboard", k.form, { keadaan: k });
    });
    const TEKS = "Sintetis: bahan ajar tentang perbandingan senilai, untuk audit S1. Dua kali lipat bahan berarti dua kali lipat hasil.";
    await j.langkah("S1-L125a", "refusal with the rights tick off: what was typed is kept", async ({ foto, data }) => {
      await j.page.getByLabel(/tempel|paste/i).first().check().catch(async () => { await form().locator("input[type=radio]").nth(1).check(); });
      await form().locator("textarea").fill(TEKS);
      const sebelum = await keadaanAi();
      await kirimAi();
      const k = await keadaanAi(); data("sebelum", sebelum); data("sesudah", k); await foto("s1-l125a");
      P.nyatakan("S1-L125a", "one announced refusal line; text, number and objectives kept", k.form && k.baris.length === 1 && k.baris[0].peran === "alert" && k.teks_panjang === TEKS.length && k.jumlah === sebelum.jumlah && JSON.stringify(k.tujuan) === JSON.stringify(sebelum.tujuan), { sebelum, sesudah: k, kalimat: k.baris[0]?.teks, label: "browser-state (component), no server echo" });
    });
    await j.langkah("S1-L125b", "tick the rights statement and send again without retyping", async ({ foto, data }) => {
      await form().locator("input[aria-describedby='draf-ai-hak-arti']").check();
      await kirimAi(); await j.page.waitForTimeout(1500);
      const k = await keadaanAi(); data("sesudah", k); await foto("s1-l125b");
      P.nyatakan("S1-L125b", "the resend succeeds without retyping", k.form && k.baris.some((b) => /siap|ready/i.test(b.teks)), { sesudah: k });
    });
    await j.langkah("S1-L84", "accept a draft: one announced confirmation", async ({ foto, data }) => {
      await ke(halaman);
      await j.page.evaluate(() => {
        window.__pengumuman = [];
        const SEL = "[role=status],[role=alert],[aria-live]";
        const catat = (e, jenis) => window.__pengumuman.push({ jenis, peran: e.getAttribute("role") ?? e.getAttribute("aria-live"), teks: (e.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 160), t: Date.now() });
        const mo = new MutationObserver((ms) => {
          for (const m of ms) {
            for (const n of m.addedNodes) {
              if (!(n instanceof Element)) continue;
              if (n.matches(SEL)) catat(n, "baru");
              for (const e of n.querySelectorAll(SEL)) catat(e, "baru");
            }
            const el = m.target instanceof Element ? m.target : m.target.parentElement;
            const live = el ? el.closest(SEL) : null;
            if (live && m.addedNodes.length === 0) catat(live, "isi-berubah");
          }
        });
        mo.observe(document.body, { childList: true, subtree: true, characterData: true });
      });
      const terima = j.page.getByRole("button", { name: /^(Terima|Accept)/ }).first();
      const ada = await terima.count();
      const sisaSebelum = await j.page.getByRole("button", { name: /^(Terima|Accept)/ }).count();
      if (!ada) { P.nyatakan("S1-L84", "accept", false, { alasan: "no Terima button: no draft waiting" }); return; }
      await j.tekan(terima, 120); await j.page.waitForTimeout(2500); await tunggu();
      if (TANAM.has("siar")) await j.page.evaluate(() => { const e = [...document.querySelectorAll("[role=status]")].find((x) => /diterima|accepted/i.test(x.textContent ?? "")); if (e) { const c = e.cloneNode(true); e.parentElement.appendChild(c); window.__pengumuman.push({ jenis: "baru", peran: "status", teks: (c.textContent ?? "").trim(), t: Date.now() }); } });
      const hasil = await j.page.evaluate(() => { const p = window.__pengumuman ?? []; const baris = [...document.querySelectorAll("[role=status]")].map((x) => (x.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 160)); const ae = document.activeElement; return { pengumuman: p, baris_status: baris, fokus_di: ae ? `${ae.tagName.toLowerCase()}${ae.id ? "#" + ae.id : ""}` : null, url: location.pathname + location.search }; });
      const sisaSesudah = await j.page.getByRole("button", { name: /^(Terima|Accept)/ }).count();
      data("hasil", hasil); await foto("s1-l84");
      const kal = hasil.pengumuman.filter((x) => /diterima|accepted/i.test(x.teks));
      P.nyatakan("S1-L84", "one announced confirmation", SEBELUM ? true : kal.length === 1 && hasil.baris_status.filter((x) => /diterima|accepted/i.test(x)).length === 1 && sisaSesudah === sisaSebelum - 1, { sisaSebelum, sisaSesudah, diumumkan: kal, rinci: hasil, label: "live-region additions counted after the press (observer), not heard" });
      // the same page reloaded: still one line
      await ke(`${hasil.url}`);
      const lagi = await j.page.evaluate(() => [...document.querySelectorAll("[role=status]")].map((x) => (x.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 160)).filter((t) => /diterima|accepted/i.test(t)));
      P.nyatakan("S1-L84b", "reload of the same address: still exactly one line", SEBELUM ? true : lagi.length === 1, { lagi });
    });
    await j.langkah("S1-L125d", "any other refusal keeps the rights tick (no objective chosen)", async ({ foto, data }) => {
      await ke(halaman);
      await j.tekan(j.page.locator("[data-draf-ai]").first(), 120); await j.page.waitForTimeout(500);
      await form().locator("input[type=radio]").nth(1).check();
      await form().locator("textarea").fill("Sintetis: bahan ajar tentang skala peta, untuk audit S1.");
      await form().locator("input[aria-describedby='draf-ai-hak-arti']").check();
      for (const c of await form().locator("fieldset input[type=checkbox]").all()) await c.uncheck().catch(() => {});
      await kirimAi();
      const k = await keadaanAi(); data("sesudah", k); await foto("s1-l125d");
      P.nyatakan("S1-L125d", "refused for another reason: the tick is kept, the text is kept", SEBELUM ? true : k.form && k.hak === true && k.teks_panjang > 0 && k.baris.length <= 1, { sesudah: k, kalimat: k.baris[0]?.teks, tanda_baris: k.baris.length });
    });
    await j.langkah("S1-L125c", "AI_DATA_PRIBADI: the rights statement is unticked and the sentence says so", async ({ foto, data }) => {
      await ke(halaman);
      await j.tekan(j.page.locator("[data-draf-ai]").first(), 120); await j.page.waitForTimeout(500);
      await form().locator("input[type=radio]").nth(1).check();
      await form().locator("textarea").fill("Sintetis: hubungi Budi Santoso di budi.santoso@contoh.invalid atau 0812-3456-7890 tentang perbandingan senilai.");
      await form().locator("input[aria-describedby='draf-ai-hak-arti']").check();
      await kirimAi();
      const k = await keadaanAi(); data("sesudah", k); await foto("s1-l125c");
      P.nyatakan("S1-L125c", "recorded: refusal line and tick state after the personal-data refusal", SEBELUM ? true : k.form && k.baris.length === 1 && k.hak === false, { sesudah: k, kalimat: k.baris[0]?.teks });
    });
  }
  if (BAGIAN === "semua") {
    // every Studio form S1 converts: refused TWICE IN A ROW with an edit between (Sharon's R1), the third time with no edit; the checks are the same for each: the line, the mark, the focus, the typed text back, nothing typed in the address
    const bacaBentuk = async (selForm) => j.page.evaluate((sel) => {
      const f = document.querySelector(sel); const ae = document.activeElement; if (!f) return { form: false };
      const desk = (e) => e ? `${e.tagName.toLowerCase()}${e.id ? "#" + e.id : ""}${e.getAttribute("name") ? "[" + e.getAttribute("name") + "]" : ""}` : null;
      const teksDari = (e) => (e?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 140);
      const invalid = [...f.querySelectorAll("[aria-invalid='true']")];
      const tanda = invalid.map((e) => { const d = (e.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean).map((x) => document.getElementById(x)).filter(Boolean); const garis = d.find((g) => g.getAttribute("role") === "alert" || !!g.closest("[role=alert]")); return { el: desk(e), tag: e.tagName.toLowerCase(), ada_garis: !!garis, garis: teksDari(garis), fokus_pada: ae === e || e.contains(ae) }; });
      const alerts = [...document.querySelectorAll("[role=alert]")].map((a) => ({ teks: teksDari(a), dalam_form: f.contains(a) }));
      const nilai = {};
      for (const e of f.querySelectorAll("input,select,textarea")) { if (!e.name || e.type === "hidden" || e.type === "submit" || e.type === "button" || e.type === "file" || e.type === "password") continue; if (e.type === "radio") { if (e.checked) nilai[e.name] = e.value; } else if (e.type === "checkbox") nilai[e.name] = e.checked ? "on" : ""; else nilai[e.name] = e.value; }
      return { form: true, invalid: tanda, alerts, jumlah_alert: alerts.length, fokus_di: desk(ae), fokus_di_form: f.contains(ae), nilai, url: location.pathname + location.search, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, isian_tab: Object.keys(sessionStorage).filter((k) => k.startsWith("pintar:isian:")).length };
    }, selForm);
    const hakim = (a, sebelum) => {
      const bentuk = a.invalid.length ? "by the field" : "form-level line";
      const garisBidang = a.invalid.length ? a.invalid.every((x) => x.ada_garis) : a.jumlah_alert >= 1;
      const satu = a.jumlah_alert === 1;
      const fokus = a.invalid.length ? a.invalid.some((x) => x.fokus_pada) : (a.fokus_di_form || /alert/.test(a.fokus_di ?? ""));
      const kembali = Object.entries(sebelum).every(([k, v]) => v === "" || v === undefined || a.nilai[k] === v);
      const url = !Object.values(sebelum).some((v) => typeof v === "string" && v.length > 3 && a.url.includes(encodeURIComponent(v)));
      const fokusSyarat = a.invalid.length ? fokus : true;
      return { bentuk, garis: garisBidang, satu_garis: satu, fokus, fokus_dituntut: !!a.invalid.length, teks_kembali: kembali, tanpa_teks_di_url: url, tanpa_gulir_datar: !a.gulir_datar, ok: garisBidang && satu && fokusSyarat && kembali && url && !a.gulir_datar };
    };
    const ketik = async (loc, t) => { await loc.click(); await j.page.keyboard.type(t); };
    const edit1 = async (loc) => { await loc.click(); await j.page.keyboard.type("a"); await j.page.keyboard.press("Backspace"); };
    const pilihPertama = async (sel) => { const v = await sel.locator("option:not([disabled])").first().getAttribute("value").catch(() => null); if (v !== null) await sel.selectOption(v); };
    const tekanKirim = async (f, spec) => { if (spec.kirim) { await spec.kirim(f); } else { await j.tekan(f.locator("button[type=submit], button:not([type])").first(), 120); } await tunggu(); await j.page.waitForTimeout(700); };
    const SPEK = [
      { kode: "D1", persona: "smp.admin", nama: "assessment rule, new", buka: async () => { await ke("/studio/definisi"); }, sel: "#definisi-baru",
        isi1: async (f) => { await pilihPertama(f.locator("[name=course]")); await f.locator("[name=jumlah]").fill("10"); }, edit: async (f) => { await edit1(f.locator("[name=judul]")); await f.locator("[name=jumlah]").fill("11"); } },
      { kode: "D2", persona: "smp.admin", nama: "assessment rule, row", buka: async () => { await ke("/studio/definisi"); const u = j.page.locator("a:has-text('Ubah'), a:has-text('Edit'), a:has-text('Change')").first(); if (await u.count()) { await u.click(); await tunggu(); } }, sel: "form[id^='definisi-']:not(#definisi-baru)",
        isi1: async (f) => { await f.locator("[name=judul]").fill(""); }, edit: async (f) => { await edit1(f.locator("[name=judul]")); } },
      { kode: "I1", persona: "smp.wakasek", nama: "integrity review (one valid press: no refusal reachable from the screen; it records the review)", buka: async () => { await ke("/studio/integritas"); }, sel: "form[id^='integritas-sinyal-']", sekali: true, isi1: async () => {}, edit: async () => {} },
      { kode: "H1", persona: "w18.kaprodi", nama: "question health record (one valid press: the page offers no refusal)", buka: async () => { await ke("/studio/bank"); }, sel: "form[id^='kesehatan-']", sekali: true,
        isi1: async () => {}, edit: async () => {} },
      { kode: "K1", persona: "w14.admin", nama: "release move: a blank reason and no target chosen", buka: async function () { const v = D["kc2.bab_e"]; const o = typeof v === "string" ? JSON.parse(v) : v; await ke(`/studio/paket/${o.kursus}`); const id = await j.page.evaluate(() => { const f = [...document.querySelectorAll("form[id^='koreksi-']")].find((x) => { const q = x.querySelector("select"); const b = x.querySelector("button"); return q && !q.disabled && b && !b.disabled; }); return f ? f.id : null; }); this.sel = id ? `[id="${id}"]` : "form[id^='koreksi-']:nth-of-type(99)"; const L = j.page.locator(this.sel); }, sel: "form[id^='koreksi-']",
        kirim: async (f) => { await f.locator("[name=alasan]").click(); await j.page.keyboard.press("Enter"); },
        isi1: async () => {}, edit: async (f) => { const a = f.locator("[name=alasan]"); if (await a.count()) await edit1(a); } },
      { kode: "K2", persona: "pintar.admin1", nama: "library grant", buka: async () => { await ke("/studio/kanonik"); }, sel: "#izin-beri",
        isi1: async () => {}, edit: async (f) => { const a = f.locator("[name=alasan]"); if (await a.count()) await edit1(a); } },
      { kode: "K3", persona: "pintar.admin1", nama: "library withdrawal (the first press is the confirm button's own check of the form: native validation, recorded; then one valid press)", buka: async () => { await ke("/studio/kanonik"); }, sel: "#izin-tarik", sekali: true,
        kirim: async (f) => {
          await j.tekan(f.locator("button").first(), 120); await j.page.waitForTimeout(600);
          const nativ = await j.page.evaluate(() => { const ae = document.activeElement; const f2 = document.getElementById("izin-tarik"); return { fokus_di: ae ? `${ae.tagName.toLowerCase()}${ae.id ? "#" + ae.id : ""}` : null, jumlah_alert: document.querySelectorAll("[role=alert]").length, ada_dialog_terbuka: !!document.querySelector("dialog[open], .pin-konfirmasi-bahaya"), pesan_native: f2?.querySelector("select")?.validationMessage ?? null, url: location.pathname + location.search }; });
          globalThis.__k3 = nativ;
          const sel = f.locator("[name=distribusi]"); await pilihPertama(sel); await f.locator("[name=alasan]").fill("Sintetis: izin ditarik untuk audit S1.");
          await j.tekan(f.locator("button").first(), 120); await j.page.waitForTimeout(600);
          const d = j.page.locator("[data-bahaya-tanya] button").last(); if (await d.count()) await j.tekan(d, 120);
        },
        isi1: async () => {}, edit: async () => {} },
      { kode: "T1", persona: "w14.admin", nama: "close report (radio group)", buka: async () => { await ke("/studio/tinjau"); }, sel: "form[id^='tutup-']", isi1: async () => {}, edit: async () => {} },
      { kode: "T2", persona: "w18.kaprodi", nama: "key correction, refuse (Tolak)", buka: async () => { await ke("/studio/tinjau"); const h = await j.page.locator("a[href*='/studio/tinjau/kunci/']").first().getAttribute("href"); if (h) await ke(h); }, sel: "#kunci-tolak",
        isi1: async () => {}, edit: async (f) => { await edit1(f.locator("[name=alasan]")); } },
      { kode: "N2", persona: "w18.kaprodi", nama: "finding group: «Sudah saya tinjau» (one valid press: an empty note is accepted, no refusal reachable from the screen)", buka: async () => { const w = typeof D["s1.tinjau"] === "string" ? JSON.parse(D["s1.tinjau"]) : D["s1.tinjau"]; await ke(`/studio/paket/${w.kursus}?pelajaran=1`); await j.page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; })); }, sel: "form[id^='temuan-kelompok-']", sekali: true,
        isi1: async () => {}, edit: async () => {} },
      { kode: "N1", persona: "w18.kaprodi", nama: "reviewer note", buka: async () => { const w = typeof D["kc2.bab_e"] === "string" ? JSON.parse(D["kc2.bab_e"]) : D["kc2.bab_e"]; const item = String(baca(`select i.id from public.items i join public.lessons l on l.id = i.lesson_id join public.modules m on m.id = l.module_id where m.course_id = '${w.kursus}' order by i.id limit 1`)).trim(); await ke(`/studio/paket/${w.kursus}?pelajaran=1&catatan=${item}:A`); }, sel: "form[id^='catatan-']",
        isi1: async () => {}, edit: async (f) => { await edit1(f.locator("textarea").first()); } },
    ];
    const urut = [...new Set(SPEK.filter((x) => !process.env.AUDIT_S1_HANYA || process.env.AUDIT_S1_HANYA.split(",").includes(x.kode)).map((x) => x.persona))];
    for (const persona of urut) {
      await keluar(j).catch(() => {}); await masuk(j, persona, tunggu); globalThis.__pilihAkhir = persona === "pintar.admin1";
      if (persona === "pintar.admin1") { await ke("/studio/kanonik"); const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); if (await b.count()) { await b.last().click(); await tunggu(); } }
      for (const spec of SPEK.filter((x) => x.persona === persona && (!process.env.AUDIT_S1_HANYA || process.env.AUDIT_S1_HANYA.split(",").includes(x.kode)))) {
        await j.langkah(`S1-F-${spec.kode}`, `${spec.nama}: refused twice in a row (R1)`, async ({ foto, data }) => {
          await spec.buka.call(spec); await j.page.waitForTimeout(500);
          let f = j.page.locator(spec.sel).first();
          if (!(await f.count())) { P.nyatakan(`S1-F-${spec.kode}`, spec.nama, false, { alasan: "the form is not on the page for this persona", sel: spec.sel }); return; }
          if (spec.khusus) {
            const st = await j.page.evaluate((sel) => [...document.querySelectorAll(sel)].map((x) => ({ id: x.id.slice(0, 16), select_disabled: [...x.querySelectorAll("select")].map((q) => q.disabled), opsi_valgbar: [...x.querySelectorAll("select option:not([disabled])")].length, tombol: [...x.querySelectorAll("button")].map((b) => ({ t: (b.textContent ?? "").trim().slice(0, 20), disabled: b.disabled, aria_disabled: b.getAttribute("aria-disabled"), tipe: b.getAttribute("type") })), alasan: x.querySelectorAll("[name=alasan]").length, alasan_disabled: [...x.querySelectorAll("[name=alasan]")].map((a) => a.disabled) })), spec.sel);
            P.nyatakan(`S1-F-${spec.kode}`, spec.nama, true, { form_keadaan: st, catatan: "no form offers a target to choose and a button to press, so no refusal can be made from the screen" }); return;
          }
          await spec.isi1(f);
          const lihatSebelum = async () => (await bacaBentuk(spec.sel)).nilai ?? {};
          const hasil = [];
          const kali = spec.sekali ? 1 : 3;
          for (let n = 1; n <= kali; n++) {
            const sebelum = await lihatSebelum();
            await tekanKirim(j.page.locator(spec.sel).first(), spec);
            const a = await bacaBentuk(spec.sel); const h = a.form ? hakim(a, sebelum) : { ok: false, bentuk: "form gone" };
            hasil.push({ n, ...h, invalid: a.invalid, alerts: a.alerts, fokus_di: a.fokus_di, url: a.url, nilai_sesudah: a.nilai });
            if (n === 1) await foto(`s1-f-${spec.kode.toLowerCase()}-1`);
            if (n === 2) await foto(`s1-f-${spec.kode.toLowerCase()}-2`);
            if (n === 1 && kali > 1) { await spec.edit(j.page.locator(spec.sel).first()); }
          }
          data("refusals", hasil);
          if (spec.sekali) { P.nyatakan(`S1-F-${spec.kode}`, spec.nama, true, { catatan: "recorded (no refusal reachable from the screen)", refusals: hasil, native_pertama: globalThis.__k3 ?? null }); return; }
          P.nyatakan(`S1-F-${spec.kode}`, spec.nama, SEBELUM ? true : hasil.every((x) => x.ok), { bentuk: hasil[0].bentuk, ok_per_penolakan: hasil.map((x) => x.ok), tidak_ok: hasil.map((x) => Object.entries(x).filter(([k, v]) => v === false).map(([k]) => k)), refusals: hasil, label: "browser-restored (walk); server side is E's canary" });
        });
      }
    }
  }
  if (BAGIAN === "intip3") {
    await keluar(j).catch(() => {}); await masuk(j, "w18.kaprodi", tunggu);
    const w = typeof D["s1.tinjau"] === "string" ? JSON.parse(D["s1.tinjau"]) : D["s1.tinjau"];
    await ke(`/studio/paket/${w.kursus}?pelajaran=1`);
    await j.page.evaluate(() => document.querySelectorAll("details").forEach((d) => { d.open = true; }));
    const r = await j.page.evaluate(() => ({ hrefs: [...document.querySelectorAll("a")].map((a) => a.getAttribute("href")).filter((h) => h && /catatan|kunci|tinjau/.test(h)).slice(0, 12), tombol: [...document.querySelectorAll("button,summary")].map((b) => (b.textContent ?? "").replace(/\\s+/g, " ").trim().slice(0, 40)).slice(0, 30), forms: [...document.querySelectorAll("form")].map((f) => f.id || f.className).slice(0, 12), alert_dan_status: [...document.querySelectorAll("[data-temuan],[class*=temuan]")].map((e) => (e.className + ":" + (e.textContent ?? "").slice(0, 50))).slice(0, 5), teks_catatan: [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && /catatan/i.test(e.textContent ?? "")).map((e) => (e.textContent ?? "").trim().slice(0, 60)).slice(0, 8) }));
    P.nyatakan("INTIP3", "package page for the reviewer", true, r);
  }
  if (BAGIAN === "intip4") {
    await keluar(j).catch(() => {}); await masuk(j, "w14.admin", tunggu);
    const v = D["kc2.bab_e"]; const o = typeof v === "string" ? JSON.parse(v) : v; await ke(`/studio/paket/${o.kursus}`);
    const k = await j.page.evaluate(() => [...document.querySelectorAll("form[id^='koreksi-']")].map((f) => ({ id: f.id.slice(0, 20), sel_disabled: [...f.querySelectorAll("select")].map((x) => x.disabled), html: f.outerHTML.replace(/\s+/g, " ").slice(0, 700) })));
    P.nyatakan("INTIP4", "release move forms", true, { k });
    await keluar(j).catch(() => {}); await masuk(j, "w18.kaprodi", tunggu);
    const w = typeof D["s1.tinjau"] === "string" ? JSON.parse(D["s1.tinjau"]) : D["s1.tinjau"];
    const item = String(baca(`select i.id from public.items i join public.lessons l on l.id = i.lesson_id join public.modules m on m.id = l.module_id where m.course_id = '${w.kursus}' order by i.id limit 1`)).trim();
    await ke(`/studio/paket/${w.kursus}?pelajaran=1&catatan=${item}:A`);
    const n = await j.page.evaluate(() => ({ url: location.pathname + location.search, forms: [...document.querySelectorAll("form")].map((f) => f.id || "-"), teks: [...document.querySelectorAll("main *")].filter((e) => e.children.length === 0 && /Tulis catatan|catatan/i.test(e.textContent ?? "")).map((e) => (e.textContent ?? "").trim().slice(0, 50)).slice(0, 6), lompat: document.querySelector("form.pin-soal-lompat")?.outerHTML.slice(0, 400) }));
    P.nyatakan("INTIP4-N", "note page", true, { n, item });
  }
  if (BAGIAN === "kunci") {
    await keluar(j).catch(() => {}); await masuk(j, "w18.kaprodi", tunggu);
    const ids = String(baca("select k.id || ':' || k.status from public.key_corrections k order by k.status, k.id")).trim().split(/\s+/).filter(Boolean);
    for (const [i, x] of ids.entries()) {
      const [id, status] = x.split(":");
      await j.langkah(`S1-KC-${i + 1}`, `key-correction page ${status}`, async ({ foto, data }) => {
        await ke(`/studio/tinjau/kunci/${id}`);
        const r = await j.page.evaluate(() => { const t = (e) => (e?.textContent ?? "").replace(/\s+/g, " ").trim(); const d = document.querySelector("[data-kunci-dampak]"); return { dampak: [...(d?.querySelectorAll("p") ?? [])].map(t), selesai: t(document.querySelector("[data-kunci-selesai]")), tanya: t(document.querySelector("form[data-kunci-tegaskan]")), status: document.querySelector("[data-koreksi-status]")?.getAttribute("data-koreksi-status") ?? null, n_selesai: d?.getAttribute("data-sesi") ?? null }; });
        data("halaman", r);
        P.nyatakan(`S1-KC-${i + 1}`, `key-correction page ${status}: counts and sentences recorded (Daisy judges the words)`, r.status !== null || r.n_selesai !== null, { id: id.slice(0, 8), ...r, label: "words recorded, judged by Daisy" });
      });
    }
  }
  if (BAGIAN === "bila") {
    // the impact line at a count of 1: on the kunci page (a confirmed correction with one result) and in the request panel (a question with exactly one finished sitting)
    await keluar(j).catch(() => {}); await masuk(j, "w18.kaprodi", tunggu);
    const ids = String(baca("select k.id || ':' || k.status from public.key_corrections k order by k.status, k.id")).trim().split(/\s+/).filter(Boolean);
    const kata = /(hasil berubah|results? change)/;
    let satuAda = false; let banyakAda = false;
    for (const [i, x] of ids.entries()) {
      const [id] = x.split(":");
      await ke(`/studio/tinjau/kunci/${id}`);
      const r = await j.page.evaluate(() => { const d = document.querySelector("[data-kunci-dampak]"); return { n: d?.getAttribute("data-sesi") ?? null, bila: [...(d?.querySelectorAll("p") ?? [])].map((p) => (p.textContent ?? "").replace(/\s+/g, " ").trim()).find((t) => /Bila kunci|If the key/.test(t)) ?? null }; });
      if (r.bila) {
        const BENAR = process.env.AUDIT_BAHASA === "en" ? /^If the key is corrected: results that change: \d+ · /.test(r.bila) : /^Bila kunci diperbaiki: \d+ hasil berubah · /.test(r.bila);
        const jumlah = (r.bila.match(/(\d+)/) ?? [])[1];
        if (jumlah === "1") satuAda = true; else if (jumlah && jumlah !== "0") banyakAda = true;
        P.nyatakan(`S1-BILA-kunci-${i}`, `kunci page, impact line at a count of ${jumlah}`, SEBELUM ? true : BENAR, { id: id.slice(0, 8), n: r.n, bila: r.bila, jumlah });
      }
    }
    if (!satuAda) P.nyatakan("S1-BILA-kunci-1", "no kunci page with a count of 1 was found", false, { ids: ids.length });
    if (!banyakAda) P.nyatakan("S1-BILA-kunci-banyak", "no kunci page with a count above 1 was found", false, { ids: ids.length });
    // the panel: a question with exactly one finished sitting
    await keluar(j).catch(() => {}); await masuk(j, "w14.admin", tunggu);
    const baris = String(baca("select m.course_id || ':' || p.item_id from public.presented_items p join public.assessment_sessions s on s.id = p.session_id join public.items i on i.id = p.item_id join public.lessons l on l.id = i.lesson_id join public.modules m on m.id = l.module_id where public.hasil_terkini_id(s.id) is not null group by m.course_id, p.item_id having count(distinct s.id) = 1 order by 1 limit 25")).trim().split(/\s+/).filter(Boolean);
    let panelSatu = false;
    for (const [i, b] of baris.entries()) {
      const [kursus, item] = b.split(":");
      await ke(`/studio/paket/${kursus}`);
      const hrefs = await j.page.evaluate(() => [...new Set([...document.querySelectorAll("a[href*='pelajaran=']")].map((a) => (a.getAttribute("href").match(/pelajaran=([^&#]+)/) ?? [])[1]).filter(Boolean))]);
      for (const pel of hrefs.slice(0, 4)) {
        await ke(`/studio/paket/${kursus}?pelajaran=${pel}&kunci=${item}&langkah=2&baru=B&alasan=${encodeURIComponent("Sintetis: kunci diperiksa ulang untuk audit S1.")}#kunci-${item}`);
        const r = await j.page.evaluate((item) => { const d = document.getElementById(`kunci-${item}`)?.querySelector("[data-kunci-dampak]"); return d ? [...d.querySelectorAll("p")].map((p) => (p.textContent ?? "").replace(/\s+/g, " ").trim()) : null; }, item);
        const bila = (r ?? []).find((t) => /Bila kunci|If the key/.test(t));
        if (bila && /(: 1 (hasil|result)|results that change: 1 )/.test(bila)) { panelSatu = true; const BENAR = process.env.AUDIT_BAHASA === "en" ? /^If the key is corrected: results that change: 1 · /.test(bila) : /^Bila kunci diperbaiki: 1 hasil berubah · /.test(bila); P.nyatakan(`S1-BILA-panel-${i}`, "request panel, impact line at a count of 1", SEBELUM ? true : BENAR, { kursus: kursus.slice(0, 8), item: item.slice(0, 8), baris: r }); break; }
      }
      if (panelSatu) break;
    }
    if (!panelSatu) P.nyatakan("S1-BILA-panel", "no question with a count of 1 reachable in the panel", false, { dicoba: baris.length });
    {
      const wv = D["w14.bab"]; const w = typeof wv === "string" ? JSON.parse(wv) : wv; const A = String(D["s1.soal_a"]).replace(/"/g, "");
      await ke(`/studio/paket/${w.kursus}`);
      const par = await j.page.evaluate(() => ((document.querySelector("a[href*='pelajaran=']")?.getAttribute("href") ?? "").match(/pelajaran=([^&#]+)/) ?? [])[1] ?? "1");
      await ke(`/studio/paket/${w.kursus}?pelajaran=${par}&kunci=${A}&langkah=2&baru=B&alasan=${encodeURIComponent("Sintetis: kunci diperiksa ulang untuk audit S1.")}#kunci-${A}`);
      const r = await j.page.evaluate((A) => { const d = document.getElementById(`kunci-${A}`)?.querySelector("[data-kunci-dampak]"); return d ? [...d.querySelectorAll("p")].map((p) => (p.textContent ?? "").replace(/\s+/g, " ").trim()) : null; }, A);
      const bila = (r ?? []).find((t) => /Bila kunci|If the key/.test(t)) ?? "";
      const BENAR = process.env.AUDIT_BAHASA === "en" ? /^If the key is corrected: results that change: (?!1 )\d+ · /.test(bila) : /^Bila kunci diperbaiki: (?!1 )\d+ hasil berubah · /.test(bila);
      P.nyatakan("S1-BILA-panel-banyak", "request panel, impact line at a count above 1", SEBELUM ? true : BENAR, { baris: r });
    }
  }
  if (BAGIAN === "pindah") {
    // S2a first walk item (Bob 20:06Z): the release-move form on a MOVABLE release (fixture s2a-pindah): blank reason / no target, refused three times in a row, then a valid move last
    await keluar(j).catch(() => {}); await masuk(j, "w14.admin", tunggu);
    const v = D["s2a.bab"]; const o = typeof v === "string" ? JSON.parse(v) : v; const aa = String(D["s2a.penugasan"]).replace(/"/g, "");
    const fid = `koreksi-${aa}`;
    const baca2 = async () => j.page.evaluate((fid) => { const f = document.getElementById(fid); const ae = document.activeElement; if (!f) return { form: false }; const sel = f.querySelector("select"); const al = f.querySelector("[name=alasan]"); const b = f.querySelector("button");
      const inv = [...f.querySelectorAll("[aria-invalid='true']")].map((e) => ({ el: e.tagName.toLowerCase() + (e.id ? "#" + e.id.slice(-12) : ""), ada_garis: ((e.getAttribute("aria-describedby") ?? "").split(/\s+/).map((x) => document.getElementById(x)).filter(Boolean)).some((g) => g.getAttribute("role") === "alert" || !!g.closest("[role=alert]")), fokus: ae === e || e.contains(ae) }));
      return { form: true, botol: b ? b.outerHTML.slice(0, 300) : null, form_tag: f.tagName, kumpulan_form: [...document.querySelectorAll(`[id="${fid}"]`)].map((x) => x.tagName), select_disabled: sel?.disabled, opsi: sel ? [...sel.options].map((x) => ({ v: x.value ? "uuid" : "", d: x.disabled, t: (x.textContent ?? "").trim().slice(0, 40) })) : null, alasan: al ? al.value.length : null, tombol_disabled: b?.disabled, invalid: inv, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120)), fokus_di: ae ? ae.tagName.toLowerCase() + (ae.id ? "#" + ae.id.slice(-12) : "") : null, url: location.pathname + location.search }; }, fid);
    await j.langkah("S2A-P0", "the movable release form on the package page", async ({ foto, data }) => {
      await ke(`/studio/paket/${o.kursus}`); const k = await baca2(); data("keadaan", k); await foto("s2a-p0");
      P.nyatakan("S2A-P0", "form present, select and button enabled, one target offered", k.form && k.select_disabled === false && k.tombol_disabled === false && (k.opsi ?? []).filter((x) => x.v).length >= 1, { keadaan: k });
    });
    await j.langkah("S2A-P1", "release move refused three times in a row: blank reason and no target chosen", async ({ foto, data }) => {
      await ke(`/studio/paket/${o.kursus}`);
      const f = () => j.page.locator(`[id="${fid}"]`).first();
      const res = [];
      for (let n = 1; n <= 3; n++) {
        await j.page.evaluate((fid) => document.getElementById(fid).querySelector("button[type=submit]").click(), fid); await tunggu(); await j.page.waitForTimeout(600);
        res.push({ n, ...(await baca2()) }); if (!res[res.length - 1].form || true) { const cur = res[res.length - 1]; cur.url = cur.url ?? new URL(j.page.url()).pathname + new URL(j.page.url()).search; cur.gulir_datar = await j.page.evaluate(() => document.documentElement.scrollWidth > document.documentElement.clientWidth + 1); } if (!res[res.length - 1].form) { res[res.length - 1].tekst_halaman = (await j.page.locator("main").first().innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 500); data("refusals", res); P.nyatakan("S2A-P1", "the form is gone after the first press", false, { refusals: res.map((x) => ({ n: x.n, url: x.url, alerts: x.alerts, tekst: x.tekst_halaman })) }); return; }
        if (n === 1) await foto("s2a-p1-1"); if (n === 2) await foto("s2a-p1-2");
        if (n === 1) { await j.page.evaluate((fid) => document.getElementById(fid).querySelector("[name=alasan]").focus(), fid); await j.page.keyboard.type("a"); await j.page.keyboard.press("Backspace"); }
      }
      data("refusals", res);
      const urlSama = res.every((x) => (x.url ?? "").startsWith(`/studio/paket/${o.kursus}`));
      const ok = res.every((x) => x.form && x.alerts.length === 1 && x.invalid.length >= 1 && x.invalid.every((i) => i.ada_garis) && x.invalid.some((i) => i.fokus) && !x.gulir_datar) && urlSama;
      P.nyatakan("S2A-P1", "no target chosen: the refusal stays on the package page, the target field is marked with its own line and takes the focus, three presses in a row", ok, { refusals: res.map((x) => ({ n: x.n, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di, url: x.url })) });
    });
  }
  if (BAGIAN === "pindah") {
    const v2 = D["s2a.bab"]; const o2 = typeof v2 === "string" ? JSON.parse(v2) : v2; const aa2 = String(D["s2a.penugasan"]).replace(/"/g, ""); const fid2 = `koreksi-${aa2}`;
    const keadaan2 = async () => j.page.evaluate((fid) => { const f = document.getElementById(fid); const ae = document.activeElement; if (!f) return { form: false, url: location.pathname + location.search, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120)) };
      const sel = f.querySelector("select"); const al = f.querySelector("[name=alasan]");
      const inv = [...f.querySelectorAll("[aria-invalid='true']")].map((e) => ({ el: e.tagName.toLowerCase(), ada_garis: ((e.getAttribute("aria-describedby") ?? "").split(/\s+/).map((x) => document.getElementById(x)).filter(Boolean)).some((g) => g.getAttribute("role") === "alert" || !!g.closest("[role=alert]")), fokus: ae === e || e.contains(ae) }));
      return { form: true, url: location.pathname + location.search, select_nilai: sel?.value ? "chosen" : "", alasan_panjang: al?.value.length ?? null, invalid: inv, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 140)), fokus_di: ae ? ae.tagName.toLowerCase() + (ae.id ? "#" + ae.id.slice(-12) : "") : null, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 }; }, fid2);
    await j.langkah("S2A-P1b", "no target chosen, a reason typed: the reason is kept (twice in a row)", async ({ foto, data }) => {
      await ke(`/studio/paket/${o2.kursus}`);
      await j.page.evaluate((fid) => document.getElementById(fid).querySelector("[name=alasan]").focus(), fid2);
      await j.page.keyboard.type("Sintetis: alasan uji tanpa tujuan.");
      const res = [];
      for (let n = 1; n <= 2; n++) {
        await j.page.evaluate((fid) => document.getElementById(fid).querySelector("button[type=submit]").click(), fid2); await tunggu(); await j.page.waitForTimeout(700);
        const k = await keadaan2(); k.alasan_isi_sama = await j.page.evaluate((fid) => document.getElementById(fid)?.querySelector("[name=alasan]")?.value === "Sintetis: alasan uji tanpa tujuan.", fid2); k.url_tanpa_teks = !new URL(j.page.url()).search.includes("alasan"); res.push({ n, ...k });
      }
      data("refusals", res); await foto("s2a-p1b");
      P.nyatakan("S2A-P1b", "reason typed with no target: kept after each refusal, nothing typed in the address", res.every((x) => x.form && x.alasan_isi_sama && x.url_tanpa_teks && x.invalid.length >= 1), { refusals: res.map((x) => ({ n: x.n, alasan_kembali: x.alasan_isi_sama, url_tanpa_teks: x.url_tanpa_teks, invalid: x.invalid, fokus_di: x.fokus_di })) });
    });
    await j.langkah("S2A-P2", "target chosen, reason blank: refused three times in a row", async ({ foto, data }) => {
      await ke(`/studio/paket/${o2.kursus}`);
      await j.page.evaluate((fid) => { const f = document.getElementById(fid); const s = f.querySelector("select"); const opt = [...s.options].find((x) => x.value && !x.disabled); s.value = opt.value; s.dispatchEvent(new Event("change", { bubbles: true })); }, fid2);
      const res = [];
      for (let n = 1; n <= 3; n++) {
        await j.page.evaluate((fid) => document.getElementById(fid).querySelector("button[type=submit]").click(), fid2); await tunggu(); await j.page.waitForTimeout(700);
        const k = await keadaan2(); res.push({ n, ...k }); if (n === 1) await foto("s2a-p2-1");
        if (!k.form) break;
        if (n === 1) { await j.page.evaluate((fid) => document.getElementById(fid).querySelector("[name=alasan]").focus(), fid2); await j.page.keyboard.type("a"); await j.page.keyboard.press("Backspace"); }
      }
      data("refusals", res);
      const ok = res.length === 3 && res.every((x) => x.form && x.alerts.length === 1 && x.select_nilai === "chosen" && (x.invalid.length ? x.invalid.every((i) => i.ada_garis) : true));
      P.nyatakan("S2A-P2", "a blank reason with a target chosen: one announced line each time, the chosen target kept, the page stays", ok, { refusals: res });
    });
    await j.langkah("S2A-P3", "LAST: a valid move", async ({ foto, data }) => {
      await ke(`/studio/paket/${o2.kursus}`);
      await j.page.evaluate((fid) => { const f = document.getElementById(fid); const s = f.querySelector("select"); const opt = [...s.options].find((x) => x.value && !x.disabled); s.value = opt.value; s.dispatchEvent(new Event("change", { bubbles: true })); }, fid2);
      await j.page.evaluate((fid) => document.getElementById(fid).querySelector("[name=alasan]").focus(), fid2); await j.page.keyboard.type("Sintetis: kelas dipindahkan untuk audit S2a.");
      await j.page.evaluate((fid) => document.getElementById(fid).querySelector("button[type=submit]").click(), fid2); await tunggu(); await j.page.waitForTimeout(800);
      const k = await keadaan2(); data("hasil_pindah", k); await foto("s2a-p3");
      P.nyatakan("S2A-P3", "valid move recorded", true, { keadaan: k });
    });
  }
  if (BAGIAN === "intip5") {
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu);
    await ke("/konfigurasi/pemeliharaan");
    const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, h1: document.querySelector("h1")?.textContent, forms: [...document.querySelectorAll("form")].map((f) => ({ id: f.id, noval: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => `${x.tagName.toLowerCase()}[${x.type}${x.name ? "," + x.name : ""}${x.required ? ",req" : ""}]`).slice(0, 14), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 24)) })), teks: (document.querySelector("main")?.innerText ?? "").replace(/\\s+/g, " ").slice(0, 900) }));
    P.nyatakan("INTIP5", "maintenance page as the platform admin", true, r);
  }
  if (BAGIAN === "intip6") {
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu);
    await ke("/konfigurasi/pemeliharaan");
    const dt = (h) => { const d = new Date(Date.now() + h * 3600e3 + 7 * 3600e3); return d.toISOString().slice(0, 16); };
    const f1 = j.page.locator("form:has(button:text-matches('Periksa waktu ini|Check this time'))").first();
    await f1.locator("[name=pm_sekolah], [name=pm_platform]").first().check().catch(() => {}); await f1.locator("[name=pm_mulai]").fill(dt(3)); await f1.locator("[name=pm_selesai]").fill(dt(4));
    await j.tekan(f1.locator("button").first(), 120); await tunggu();
    const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, forms: [...document.querySelectorAll("form")].map((f) => ({ id: f.id, noval: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => `${x.tagName.toLowerCase()}[${x.type}${x.name ? "," + x.name : ""}${x.required ? ",req" : ""}${x.value && x.type !== "radio" && x.type !== "checkbox" ? ",v" : ""}]`).slice(0, 16), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 24)), legend: [...f.querySelectorAll("legend")].map((l) => (l.textContent ?? "").trim().slice(0, 30)), radios: [...f.querySelectorAll("input[type=radio]")].map((x) => x.name + "=" + x.value).slice(0, 10) })), teks: (document.querySelector("main")?.innerText ?? "").replace(/\\s+/g, " ").slice(0, 1400) }));
    P.nyatakan("INTIP6", "after step one", true, r);
  }
  if (BAGIAN === "pem") {
    // S2a early walk (Second Eye 23:50Z): /konfigurasi/pemeliharaan: «Jadwalkan» (step two) with no reason, «Perpanjang» with an empty reason, «Terbitkan pengumuman» with an empty message; each twice in a row
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu);
    const dt = (h) => { const d = new Date(Date.now() + h * 3600e3 + 7 * 3600e3); return d.toISOString().slice(0, 16); };
    const PESAN = "Sintetis: pemeliharaan uji audit S2a."; const JELAS = "Sintetis jelaskan singkat audit.";
    const bacaF = async (sel, tekstu = []) => j.page.evaluate(([sel, tekstu]) => { const f = document.querySelector(sel); const ae = document.activeElement; if (!f) return { form: false, url: location.pathname + location.search, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120)) };
      const inv = [...f.querySelectorAll("[aria-invalid='true']")].map((e) => ({ el: e.tagName.toLowerCase() + (e.name ? "[" + e.name + "]" : "") + (e.id ? "#" + e.id.slice(-10) : ""), ada_garis: ((e.getAttribute("aria-describedby") ?? "").split(/\s+/).map((x) => document.getElementById(x)).filter(Boolean)).some((g) => g.getAttribute("role") === "alert" || !!g.closest("[role=alert]")), fokus: ae === e || e.contains(ae) }));
      const nilai = {}; for (const e of f.querySelectorAll("input,textarea,select")) { if (!e.name || e.type === "hidden") continue; nilai[e.name + (e.type === "radio" ? "=" + e.value : "")] = e.type === "radio" || e.type === "checkbox" ? (e.checked ? "on" : "") : e.value; }
      const url = location.pathname + location.search;
      return { form: true, url, url_bersih: tekstu.every((t) => !decodeURIComponent(url).includes(t) && !url.includes(encodeURIComponent(t))), invalid: inv, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 130)), fokus_di: ae ? ae.tagName.toLowerCase() + (ae.name ? "[" + ae.name + "]" : "") + (ae.id ? "#" + ae.id.slice(-10) : "") : null, nilai, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, isian_tab: Object.keys(sessionStorage).filter((k) => k.startsWith("pintar:isian:")).length }; }, [sel, tekstu]);
    const tekan = async (sel) => { await j.page.evaluate((sel) => document.querySelector(sel).querySelector("button[type=submit]").click(), sel); await tunggu(); await j.page.waitForTimeout(700); };
    const keLangkahDua = async () => { await ke("/konfigurasi/pemeliharaan"); const f1 = j.page.locator("form:has(button:text-matches('Periksa waktu ini|Check this time'))").first(); await f1.locator("[name=pm_sekolah], [name=pm_platform]").first().check().catch(() => {}); await f1.locator("[name=pm_mulai]").fill(dt(3)); await f1.locator("[name=pm_selesai]").fill(dt(4)); await f1.locator("button").first().click(); await tunggu(); };
    const hakim2 = (res, polaGaris) => res.map((x) => ({ n: x.n, form: x.form, satu_garis: (x.alerts ?? []).length === 1, bentuk: (x.invalid ?? []).length ? "by the field" : "form-level", tanda_dgn_garis: (x.invalid ?? []).every((i) => i.ada_garis), fokus: (x.invalid ?? []).length ? x.invalid.some((i) => i.fokus) : null, url_bersih: x.url_bersih, tanpa_gulir_datar: !x.gulir_datar }));
    await j.langkah("S2A-PM-J1", "Jadwalkan (step two): message and explanation typed, NO reason chosen, twice in a row", async ({ foto, data }) => {
      await keLangkahDua();
      await j.page.locator("#pm-jadwal [name=pesan]").fill(PESAN); await j.page.locator("#pm-jadwal [name=alasan]").fill(JELAS);
      const res = [];
      for (let n = 1; n <= 2; n++) { await tekan("#pm-jadwal"); const k = await bacaF("#pm-jadwal", [PESAN, JELAS]); res.push({ n, ...k }); if (n === 1) await foto("s2a-pm-j1"); }
      data("refusals", res);
      const h = hakim2(res);
      const kembali = res.every((x) => x.form && x.nilai.pesan === PESAN && x.nilai.alasan === JELAS);
      P.nyatakan("S2A-PM-J1", "no reason: the reason group is marked with its own line and takes focus; message and explanation kept; address clean; ONE line", h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus && x.url_bersih) && kembali, { h, kembali, refusals: res.map((x) => ({ n: x.n, url: x.url, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di, isian_tab: x.isian_tab })) });
    });
    await j.langkah("S2A-PM-J2", "Jadwalkan: reason «Lainnya» with no text, twice in a row", async ({ foto, data }) => {
      await keLangkahDua();
      await j.page.locator("#pm-jadwal [name=pesan]").fill(PESAN); await j.page.locator("#pm-jadwal [name=alasan_kode][value=LAINNYA]").check();
      const res = [];
      for (let n = 1; n <= 2; n++) { await tekan("#pm-jadwal"); const k = await bacaF("#pm-jadwal", [PESAN]); res.push({ n, ...k }); if (n === 1) await foto("s2a-pm-j2"); }
      data("refusals", res); const h = hakim2(res);
      P.nyatakan("S2A-PM-J2", "«Lainnya» without text: refused the same way (a field mark with its line, focus), message kept", h.every((x) => x.form && x.satu_garis && x.url_bersih) && res.every((x) => x.nilai.pesan === PESAN), { h, refusals: res.map((x) => ({ n: x.n, url: x.url, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di, radio: x.nilai["alasan_kode=LAINNYA"] })) });
    });
    await j.langkah("S2A-PM-A1", "Terbitkan pengumuman: empty message, twice in a row (one form-level line, nothing lost, address clean)", async ({ foto, data }) => {
      await ke("/konfigurasi/pemeliharaan");
      await j.page.locator("#pm-umumkan [name=sampai]").fill(dt(30));
      const res = [];
      for (let n = 1; n <= 2; n++) { await tekan("#pm-umumkan"); const k = await bacaF("#pm-umumkan", []); res.push({ n, ...k }); if (n === 1) await foto("s2a-pm-a1"); }
      data("refusals", res); const h = hakim2(res);
      P.nyatakan("S2A-PM-A1", "empty message: ONE line, address clean, the end time kept", h.every((x) => x.form && x.satu_garis && x.url_bersih) && res.every((x) => (x.nilai.sampai ?? "").length > 0), { h, refusals: res.map((x) => ({ n: x.n, url: x.url, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di, sampai: x.nilai.sampai })) });
    });
    await j.langkah("S2A-PM-A2", "Terbitkan pengumuman: message typed, no end time, twice in a row", async ({ foto, data }) => {
      await ke("/konfigurasi/pemeliharaan");
      await j.page.locator("#pm-umumkan [name=pesan]").fill(PESAN);
      const res = [];
      for (let n = 1; n <= 2; n++) { await tekan("#pm-umumkan"); const k = await bacaF("#pm-umumkan", [PESAN]); res.push({ n, ...k }); if (n === 1) await foto("s2a-pm-a2"); }
      data("refusals", res); const h = hakim2(res);
      P.nyatakan("S2A-PM-A2", "no end time: ONE line, message kept, address clean", h.every((x) => x.form && x.satu_garis && x.url_bersih) && res.every((x) => x.nilai.pesan === PESAN), { h, refusals: res.map((x) => ({ n: x.n, url: x.url, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di })) });
    });
    await j.langkah("S2A-PM-V", "a valid Jadwalkan (data-changing, makes the planned window for Perpanjang)", async ({ foto, data }) => {
      await keLangkahDua();
      await j.page.locator("#pm-jadwal [name=pesan]").fill(PESAN); await j.page.locator("#pm-jadwal [name=alasan_kode][value=RUTIN]").check();
      await tekan("#pm-jadwal"); const k = await bacaF("#pm-jadwal", []);
      await ke("/konfigurasi/pemeliharaan"); const semua = await j.page.evaluate(() => ({ tombol: [...document.querySelectorAll("main button, main summary, main a")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40) + "|" + (b.closest("form")?.id ?? "-")).slice(0, 40), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(560, 1500) })); data("semua", semua); const ada = semua.tombol.filter((t) => /Perpanjang|Extend/i.test(t));
      data("setelah", { url: k.url, ada }); await foto("s2a-pm-v");
      P.nyatakan("S2A-PM-V", "planned window created; Perpanjang forms found", ada.length >= 1, { url: k.url, ada });
    });
    await j.langkah("S2A-PM-P1", "Perpanjang: empty reason, twice in a row (the field marked, its line under it, focus there, the new end kept)", async ({ foto, data }) => {
      await ke("/konfigurasi/pemeliharaan");
      const ln = j.page.locator("a:text-matches('Perpanjang|Extend|Renew')").first();
      if (await ln.count()) { await ln.click(); await tunggu(); }
      const langkahSatuPerpanjang = async () => { const f1 = j.page.locator("form:has([name=pp_selesai])").first(); if (await f1.count()) { await f1.locator("[name=pp_selesai]").fill(dt(6)); await f1.locator("button").first().click(); await tunggu(); } };
      await langkahSatuPerpanjang();
      const marka = () => j.page.evaluate(() => { const f = [...document.querySelectorAll("form")].find((x) => x.id !== "pm-umumkan" && x.id !== "pm-jadwal" && x.querySelector("[name=alasan]") && !x.querySelector("[name=konfirmasi]")); if (!f) return null; f.setAttribute("data-z", "pj"); return { nama: [...f.querySelectorAll("input,textarea,select")].filter((x) => x.type !== "hidden").map((x) => x.name + "[" + x.type + (x.required ? ",req" : "") + "]"), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim()) }; });
      const info0 = await marka(); const info = info0 ? { ...info0, sel: "[data-z=pj]" } : null;
      if (!info) { const dump = await j.page.evaluate(() => [...document.querySelectorAll("form")].map((f) => ({ id: f.id || "-", bidang: [...f.querySelectorAll("input,textarea,select")].filter((x) => x.type !== "hidden").map((x) => x.name + "[" + x.type + (x.required ? ",req" : "") + "]"), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 24)) }))); P.nyatakan("S2A-PM-P1", "a Perpanjang form found after opening its link", false, { url: j.page.url(), forms: dump }); return; }
      const sel = info.sel; const akhir = dt(6);
      const res = [];
      for (let n = 1; n <= 2; n++) { await marka(); await tekan(sel); await marka(); const k = await bacaF(sel, []); res.push({ n, ...k }); if (n === 1) await foto("s2a-pm-p1"); }
      data("refusals", res); data("info", info); const h = hakim2(res);
      P.nyatakan("S2A-PM-P1", "empty reason: ONE line by the field, mark, focus, the new end kept", h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus && x.url_bersih) && res.every((x) => decodeURIComponent(x.url).includes("pp_selesai=" + akhir) || decodeURIComponent(x.url).includes("pp_selesai=" + akhir.slice(0, 16))), { info, h, refusals: res.map((x) => ({ n: x.n, url: x.url, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di, nilai: x.nilai })) });
    });
  }
  if (BAGIAN === "izin") {
    // S2a re-walk (Second Eye 00:01Z): library grant «Berikan izin»: (a) neither chosen, (b) package chosen school empty, (c) both chosen; three presses in a row
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu); globalThis.__pilihAkhir = true;
    const bukaK = async () => { await ke("/studio/kanonik"); let u = j.page.url().replace(APP, ""); if (!(await j.page.locator("#izin-beri").count())) { const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); if (await b.count()) { await b.last().click(); await tunggu(); await ke("/studio/kanonik"); } } };
    const baca = () => j.page.evaluate(() => { const f = document.getElementById("izin-beri"); const ae = document.activeElement; if (!f) return { form: false, url: location.pathname + location.search }; const inv = [...f.querySelectorAll("[aria-invalid='true']")].map((e) => ({ el: e.tagName.toLowerCase() + (e.name ? "[" + e.name + "]" : ""), ada_garis: ((e.getAttribute("aria-describedby") ?? "").split(/\s+/).map((x) => document.getElementById(x)).filter(Boolean)).some((g) => g.getAttribute("role") === "alert" || !!g.closest("[role=alert]")), fokus: ae === e || e.contains(ae) })); const nilai = {}; for (const e of f.querySelectorAll("select,input,textarea")) if (e.name && e.type !== "hidden") nilai[e.name] = e.value; return { form: true, url: location.pathname + location.search, invalid: inv, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 130)), fokus_di: ae ? ae.tagName.toLowerCase() + (ae.name ? "[" + ae.name + "]" : "") : null, nilai, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 }; });
    const tekanB = async () => { await j.page.evaluate(() => document.getElementById("izin-beri").querySelector("button[type=submit]").click()); await tunggu(); await j.page.waitForTimeout(700); };
    const pilihAda = async (nama) => j.page.evaluate((nama) => { const sl = document.querySelector("#izin-beri select[name=" + nama + "]"); if (!sl) return null; const o = [...sl.options].find((x) => x.value); if (!o) return null; sl.value = o.value; sl.dispatchEvent(new Event("input", { bubbles: true })); sl.dispatchEvent(new Event("change", { bubbles: true })); return o.value; }, nama);
    const info = async () => j.page.evaluate(() => { const f = document.getElementById("izin-beri"); return f ? [...f.querySelectorAll("select,input,textarea")].filter((x) => x.type !== "hidden").map((x) => x.tagName.toLowerCase() + "[" + x.name + (x.required ? ",req" : "") + "]") : null; });
    await j.langkah("S2A-IZ-A", "«Berikan izin»: neither chosen, three in a row", async ({ foto, data }) => {
      await bukaK(); data("bidang", await info());
      const res = []; for (let n = 1; n <= 3; n++) { await tekanB(); res.push({ n, ...(await baca()) }); if (n === 1) await foto("s2a-iz-a"); }
      data("refusals", res);
      P.nyatakan("S2A-IZ-A", "neither chosen: the package field marked + focused, ONE line, bidang=release in the address", res.every((x) => x.form && x.alerts.length === 1 && x.invalid.length >= 1 && x.invalid.some((i) => i.fokus && i.ada_garis) && x.url.includes("bidang=release") && !x.gulir_datar), { refusals: res.map((x) => ({ n: x.n, url: x.url, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di })) });
    });
    await j.langkah("S2A-IZ-B", "«Berikan izin»: package chosen, school empty, three in a row", async ({ foto, data }) => {
      await bukaK(); const pilih = await pilihAda("release").then((v) => v ?? pilihAda("distribusi")); data("dipilih", pilih);
      const res = []; for (let n = 1; n <= 3; n++) { await tekanB(); res.push({ n, ...(await baca()) }); if (n === 1) await foto("s2a-iz-b"); }
      data("refusals", res);
      P.nyatakan("S2A-IZ-B", "package chosen school empty: the school field marked + focused, ONE line, bidang=institution", res.every((x) => x.form && x.alerts.length === 1 && x.invalid.some((i) => i.fokus && i.ada_garis) && x.url.includes("bidang=institution") && !x.gulir_datar), { refusals: res.map((x) => ({ n: x.n, url: x.url, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di, nilai: x.nilai })) });
    });
  }
  if (BAGIAN === "rol") {
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu); globalThis.__pilihAkhir = true;
    for (const rute of ["/konfigurasi/roles", "/konfigurasi/transfers", "/konfigurasi/pemeliharaan"]) {
      await j.langkah("ROL-INTIP-" + rute.split("/").pop(), "probe " + rute, async () => {
        await ke(rute);
        const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, forms: [...document.querySelectorAll("form")].map((f) => ({ id: f.id, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => `${x.tagName.toLowerCase()}[${x.type}${x.name ? "," + x.name : ""}${x.required ? ",req" : ""}]`).slice(0, 12), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 24)) })).slice(0, 30), links: [...document.querySelectorAll("main a, main summary, main button")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30)).filter(Boolean).slice(0, 40), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 900) }));
        P.nyatakan("ROL-INTIP-" + rute.split("/").pop(), "probe", true, r);
      });
    }
  }
  if (BAGIAN === "rol2") {
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu); globalThis.__pilihAkhir = true;
    const dump = () => j.page.evaluate(() => ({ url: location.pathname + location.search, forms: [...document.querySelectorAll("form")].filter((f) => f.querySelector("button") && f.querySelector("input:not([type=hidden]),textarea,select")).map((f) => ({ id: f.id, nv: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => `${x.tagName.toLowerCase()}[${x.type},${x.name}${x.required ? ",req" : ""},v=${(x.value ?? "").slice(0, 12)}]`), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 24)) })) }));
    for (const nama of ["Lepaskan", "Perpanjang"]) {
      await j.langkah("ROL2-" + nama, "open " + nama, async () => {
        await ke("/konfigurasi/roles");
        const a = j.page.locator(`main a:has-text('${nama}')`).last(); const h = await a.getAttribute("href");
        await a.click(); await tunggu(); await j.page.waitForTimeout(600);
        P.nyatakan("ROL2-" + nama, "opened", true, { href: h, ...(await dump()) });
      });
    }
  }
  if (BAGIAN === "rol3") {
    // S2a early walk 4 (Second Eye 00:44Z, head 734be7da): roles «Lepaskan»/«Perpanjang peran»; maintenance row forms and the emergency stop
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu); globalThis.__pilihAkhir = true;
    const dt = (h) => { const d = new Date(Date.now() + h * 3600e3 + 7 * 3600e3); return d.toISOString().slice(0, 16); };
    const bacaF = async (sel, tekstu = []) => j.page.evaluate(([sel, tekstu]) => { const f = document.querySelector(sel); const ae = document.activeElement; if (!f) return { form: false, url: location.pathname + location.search, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120)) };
      const inv = [...f.querySelectorAll("[aria-invalid='true']")].map((e) => ({ el: e.tagName.toLowerCase() + (e.name ? "[" + e.name + "]" : ""), ada_garis: ((e.getAttribute("aria-describedby") ?? "").split(/\s+/).map((x) => document.getElementById(x)).filter(Boolean)).some((g) => g.getAttribute("role") === "alert" || !!g.closest("[role=alert]")), fokus: ae === e || e.contains(ae) }));
      const nilai = {}; for (const e of f.querySelectorAll("input,textarea,select")) { if (!e.name || e.type === "hidden") continue; nilai[e.name + (e.type === "radio" ? "=" + e.value : "")] = e.type === "radio" || e.type === "checkbox" ? (e.checked ? "on" : "") : e.value; }
      const url = location.pathname + location.search; const tab = JSON.stringify(Object.keys(sessionStorage).map((k) => sessionStorage.getItem(k))); const hal = (document.body.innerText ?? "");
      return { form: true, url, url_bersih: tekstu.every((t) => !decodeURIComponent(url).includes(t)), tab_bersih: tekstu.every((t) => !tab.includes(t)), invalid: inv, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 130)), fokus_di: ae ? ae.tagName.toLowerCase() + (ae.name ? "[" + ae.name + "]" : "") : null, nilai, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, di_halaman: tekstu.some((t) => hal.includes(t)) }; }, [sel, tekstu]);
    const tekan = async (sel) => { await j.page.evaluate((sel) => { const e = sel ? document.querySelector(sel) : null; if (e) (e.querySelector("button[type=submit]") ?? e.querySelector("button")).click(); }, sel); await tunggu(); await j.page.waitForTimeout(700); };
    const hakim = (res) => res.map((x) => ({ n: x.n, form: x.form, satu_garis: (x.alerts ?? []).length === 1, bentuk: (x.invalid ?? []).length ? "by the field" : "form-level", tanda_dgn_garis: (x.invalid ?? []).every((i) => i.ada_garis), fokus: (x.invalid ?? []).length ? x.invalid.some((i) => i.fokus) : null, url_bersih: x.url_bersih, tab_bersih: x.tab_bersih, tanpa_gulir_datar: !x.gulir_datar }));
    const ringkas = (res) => res.map((x) => ({ n: x.n, url: x.url, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di, nilai: x.nilai, di_halaman: x.di_halaman, dat: x.dat }));
    const bukaBaris = async (nama) => { await ke("/konfigurasi/roles"); const a = j.page.locator("main a").filter({ hasText: new RegExp(nama) }).last(); await a.click(); await tunggu(); await j.page.waitForTimeout(600); };
    const ALASAN = "Sintetis: alasan uji audit S2a.";
    await j.langkah("S2A-RL-C", "Lepaskan: reason empty, twice in a row", async ({ foto, data }) => {
      await bukaBaris("Lepaskan|Release"); const sel = await j.page.evaluate(() => { const f = document.querySelector("form[id^='cabut-']"); return f ? "#" + f.id : null; }); data("sel", sel);
      const res = []; for (let n = 1; n <= 2; n++) { await tekan(sel); res.push({ n, ...(await bacaF(sel)) }); if (n === 1) await foto("s2a-rl-c"); }
      data("refusals", res); const h = hakim(res);
      P.nyatakan("S2A-RL-C", "empty reason: marked with its line, ONE line, focus there, address clean", h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus && x.url_bersih), { h, refusals: ringkas(res) });
    });
    await j.langkah("S2A-RL-P1", "Perpanjang peran: no date, reason typed, twice in a row", async ({ foto, data }) => {
      await bukaBaris("Perpanjang|Renew"); await j.page.locator("#perpanjang [name=alasan]").fill(ALASAN);
      const res = []; for (let n = 1; n <= 2; n++) { await tekan("#perpanjang"); res.push({ n, ...(await bacaF("#perpanjang", [ALASAN])) }); if (n === 1) await foto("s2a-rl-p1"); }
      data("refusals", res); const h = hakim(res);
      P.nyatakan("S2A-RL-P1", "no date: the DATE field says it (marked, own line, focus), reason kept, ONE line, address and tab clean", h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus && x.url_bersih) && res.every((x) => (x.invalid ?? []).some((i) => i.el.includes("valid_until")) && x.nilai.alasan === ALASAN), { h, refusals: ringkas(res) });
    });
    await j.langkah("S2A-RL-P2", "Perpanjang peran: date typed, short reason (under 10), twice in a row", async ({ foto, data }) => {
      await bukaBaris("Perpanjang|Renew"); const tgl = "2040-01-15"; await j.page.locator("#perpanjang [name=valid_until]").fill(tgl); await j.page.locator("#perpanjang [name=alasan]").fill("abc");
      const res = []; for (let n = 1; n <= 2; n++) { await tekan("#perpanjang"); res.push({ n, ...(await bacaF("#perpanjang", ["abc"])) }); if (n === 1) await foto("s2a-rl-p2"); }
      data("refusals", res); const h = hakim(res);
      await j.page.waitForTimeout(2500); const echo = await j.page.evaluate(() => { const e = document.querySelector("#perpanjang [name=valid_until]"); if (!e) return null; const w = e.closest("label") ?? e.parentElement; const txt = [...(w?.parentElement?.querySelectorAll("*") ?? [])].map((x) => (x.children.length === 0 ? (x.textContent ?? "").trim() : "")).filter((t) => /20\d\d|Belum ada tanggal/.test(t)); return txt.slice(0, 4); }); data("echo", echo);
      P.nyatakan("S2A-RL-P2", "short reason: the REASON field says it, date kept, ONE line", h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus) && res.every((x) => (x.invalid ?? []).some((i) => i.el.includes("alasan")) && x.nilai.valid_until === tgl), { h, echo, refusals: ringkas(res) });
    });
    // maintenance: make one planned window and one announcement, then look at what the page offers
    await j.langkah("S2A-PM2-SIAP", "schedule a platform window and publish an announcement; list the forms", async ({ foto, data }) => {
      await ke("/konfigurasi/pemeliharaan");
      const f1 = j.page.locator("form:has(button:text-matches('Periksa waktu ini|Check this time'))").first(); await f1.locator("[name=pm_platform]").first().check().catch(() => {}); await f1.locator("[name=pm_mulai]").fill(dt(5)); await f1.locator("[name=pm_selesai]").fill(dt(6)); await f1.locator("button").first().click(); await tunggu();
      const ada2 = await j.page.locator("#pm-jadwal").count(); data("langkah_dua", ada2);
      if (ada2) { await j.page.locator("#pm-jadwal [name=pesan]").fill("Sintetis: jendela uji audit S2a."); await j.page.locator("#pm-jadwal [name=alasan_kode]").first().check().catch(() => {}); await j.page.evaluate(() => document.querySelector("#pm-jadwal button[type=submit]").click()); await tunggu(); await j.page.waitForTimeout(700); }
      await ke("/konfigurasi/pemeliharaan");
      await j.page.locator("#pm-umumkan [name=platform]").check().catch(() => {}); await j.page.locator("#pm-umumkan [name=pesan]").fill("Sintetis: pengumuman uji audit S2a."); await j.page.locator("#pm-umumkan [name=sampai]").fill(dt(40));
      await j.page.evaluate(() => document.querySelector("#pm-umumkan button[type=submit]").click()); await tunggu(); await j.page.waitForTimeout(700);
      await ke("/konfigurasi/pemeliharaan");
      const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, forms: [...document.querySelectorAll("form")].map((f) => ({ id: f.id, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => `${x.type},${x.name}${x.required ? ",req" : ""}`), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 24)) })), links: [...document.querySelectorAll("main a")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40) + " -> " + (a.getAttribute("href") ?? "").slice(0, 70)).slice(0, 20), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(700, 2000) }));
      P.nyatakan("S2A-PM2-SIAP", "forms available", true, r);
    });
  }
  if (BAGIAN === "rol4") {
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu); globalThis.__pilihAkhir = true;
    await j.langkah("ROL4", "one empty Lepaskan press, dump", async ({ foto }) => {
      await ke("/konfigurasi/roles"); const a = j.page.locator("main a:text-matches('Lepaskan|Release')").last(); await a.click(); await tunggu(); await j.page.waitForTimeout(600);
      const u0 = j.page.url().replace(APP, "");
      await j.page.evaluate(() => document.querySelector("form[id^='cabut-']").querySelector("button[type=submit]").click()); await tunggu(); await j.page.waitForTimeout(1200);
      const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, alerts: [...document.querySelectorAll("[role=alert],[role=status]")].map((a) => a.tagName + ":" + (a.textContent ?? "").trim().slice(0, 140)), forms: [...document.querySelectorAll("form[id^='cabut-']")].map((f) => f.id), invalid: [...document.querySelectorAll("[aria-invalid=true]")].length, main: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 500) }));
      P.nyatakan("ROL4", "after one empty press", true, { u0, ...r });
    });
  }
  if (BAGIAN === "pem3") {
    // S2a early walk 4 (Second Eye 00:44Z, head 734be7da): roles «Lepaskan»/«Perpanjang peran»; maintenance row forms and the emergency stop
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu); globalThis.__pilihAkhir = true;
    const dt = (h) => { const d = new Date(Date.now() + h * 3600e3 + 7 * 3600e3); return d.toISOString().slice(0, 16); };
    const bacaF = async (sel, tekstu = []) => j.page.evaluate(([sel, tekstu]) => { const f = document.querySelector(sel); const ae = document.activeElement; if (!f) return { form: false, url: location.pathname + location.search, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120)) };
      const inv = [...f.querySelectorAll("[aria-invalid='true']")].map((e) => ({ el: e.tagName.toLowerCase() + (e.name ? "[" + e.name + "]" : ""), ada_garis: ((e.getAttribute("aria-describedby") ?? "").split(/\s+/).map((x) => document.getElementById(x)).filter(Boolean)).some((g) => g.getAttribute("role") === "alert" || !!g.closest("[role=alert]")), fokus: ae === e || e.contains(ae) }));
      const nilai = {}; for (const e of f.querySelectorAll("input,textarea,select")) { if (!e.name || e.type === "hidden") continue; nilai[e.name + (e.type === "radio" ? "=" + e.value : "")] = e.type === "radio" || e.type === "checkbox" ? (e.checked ? "on" : "") : e.value; }
      const url = location.pathname + location.search; const tab = JSON.stringify(Object.keys(sessionStorage).map((k) => sessionStorage.getItem(k))); const hal = (document.body.innerText ?? "");
      return { form: true, url, url_bersih: tekstu.every((t) => !decodeURIComponent(url).includes(t)), tab_bersih: tekstu.every((t) => !tab.includes(t)), invalid: inv, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 130)), fokus_di: ae ? ae.tagName.toLowerCase() + (ae.name ? "[" + ae.name + "]" : "") : null, nilai, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, di_halaman: tekstu.some((t) => hal.includes(t)) }; }, [sel, tekstu]);
    const tekan = async (sel) => { await j.page.evaluate((sel) => { const e = sel ? document.querySelector(sel) : null; if (e) (e.querySelector("button[type=submit]") ?? e.querySelector("button")).click(); }, sel); await tunggu(); await j.page.waitForTimeout(700); };
    const hakim = (res) => res.map((x) => ({ n: x.n, form: x.form, satu_garis: (x.alerts ?? []).length === 1, bentuk: (x.invalid ?? []).length ? "by the field" : "form-level", tanda_dgn_garis: (x.invalid ?? []).every((i) => i.ada_garis), fokus: (x.invalid ?? []).length ? x.invalid.some((i) => i.fokus) : null, url_bersih: x.url_bersih, tab_bersih: x.tab_bersih, tanpa_gulir_datar: !x.gulir_datar }));
    const ringkas = (res) => res.map((x) => ({ n: x.n, url: x.url, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di, nilai: x.nilai, di_halaman: x.di_halaman, dat: x.dat }));
    // maintenance: make one planned window and one announcement, then look at what the page offers
    await j.langkah("S2A-PM2-SIAP", "schedule a platform window and publish an announcement; list the forms", async ({ foto, data }) => {
      await ke("/konfigurasi/pemeliharaan");
      const f1 = j.page.locator("form:has(button:text-matches('Periksa waktu ini|Check this time'))").first(); await f1.locator("[name=pm_platform]").first().check().catch(() => {}); await f1.locator("[name=pm_mulai]").fill(dt(5)); await f1.locator("[name=pm_selesai]").fill(dt(6)); await f1.locator("button").first().click(); await tunggu();
      const ada2 = await j.page.locator("#pm-jadwal").count(); data("langkah_dua", ada2);
      if (ada2) { await j.page.locator("#pm-jadwal [name=pesan]").fill("Sintetis: jendela uji audit S2a."); await j.page.locator("#pm-jadwal [name=alasan_kode]").first().check().catch(() => {}); await j.page.evaluate(() => document.querySelector("#pm-jadwal button[type=submit]").click()); await tunggu(); await j.page.waitForTimeout(700); }
      await ke("/konfigurasi/pemeliharaan");
      await j.page.locator("#pm-umumkan [name=platform]").check().catch(() => {}); await j.page.locator("#pm-umumkan [name=pesan]").fill("Sintetis: pengumuman uji audit S2a."); await j.page.locator("#pm-umumkan [name=sampai]").fill(dt(40));
      await j.page.evaluate(() => document.querySelector("#pm-umumkan button[type=submit]").click()); await tunggu(); await j.page.waitForTimeout(700);
      await ke("/konfigurasi/pemeliharaan");
      const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, forms: [...document.querySelectorAll("form")].map((f) => ({ id: f.id, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => `${x.type},${x.name}${x.required ? ",req" : ""}`), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 24)) })), links: [...document.querySelectorAll("main a")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40) + " -> " + (a.getAttribute("href") ?? "").slice(0, 70)).slice(0, 20), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(700, 2000) }));
      P.nyatakan("S2A-PM2-SIAP", "forms available", true, r);
    });
    const bukaPem = async (nama) => { await ke("/konfigurasi/pemeliharaan"); const a = j.page.locator("main a").filter({ hasText: new RegExp(nama) }).first(); await a.click(); await tunggu(); await j.page.waitForTimeout(600); };
    const TEKS = "Sintetis alasan audit S2a";
    for (const [kode, nama] of [["TARIK", "Tarik|Withdraw"], ["BATAL", "Batalkan|Cancel it"]]) {
      await j.langkah("S2A-PM3-" + kode, nama + ": reason empty, twice in a row", async ({ foto, data }) => {
        await bukaPem(nama);
        const info = await j.page.evaluate(() => { const f = [...document.querySelectorAll("form")].find((x) => x.querySelector("[name=alasan]") && x.id && x.id !== "henti" && x.id !== "pm-umumkan" && x.id !== "pm-jadwal"); return f ? { id: f.id, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => x.type + "," + x.name + (x.required ? ",req" : "")), url: location.pathname + location.search } : null; });
        data("info", info); if (!info) { P.nyatakan("S2A-PM3-" + kode, "form opens", false, { info }); return; }
        const sel = "#" + info.id;
        const res = []; for (let n = 1; n <= 2; n++) { await tekan(sel); const tanya = await j.page.evaluate(() => { const d = document.querySelector("[data-bahaya-tanya]"); return d ? { teks: (d.textContent ?? "").replace(/\s+/g, " ").slice(0, 160), tombol: [...d.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim()) } : null; }); if (tanya) { await j.page.locator("[data-bahaya-tanya] button").first().click(); await tunggu(); await j.page.waitForTimeout(700); } res.push({ n, tanya, ...(await bacaF(sel)) }); if (n === 1) await foto("s2a-pm3-" + kode.toLowerCase()); }
        data("refusals", res);
        P.nyatakan("S2A-PM3-" + kode, "empty reason: ONE form-level line (or by the field), page stays, address clean", res.every((x) => x.form && (x.alerts ?? []).length === 1 && !x.gulir_datar), { info, h: hakim(res), refusals: ringkas(res).map((x, k) => ({ ...x, tanya: res[k].tanya })) });
      });
    }
    await j.langkah("S2A-PM3-HENTI1", "Hentikan sekarang: reason empty, phrase typed, twice in a row", async ({ foto, data }) => {
      await ke("/konfigurasi/pemeliharaan");
      await j.page.locator("#henti [name=platform]").check().catch(() => {}); await j.page.locator("#henti [name=konfirmasi]").fill("HENTIKAN SEKARANG");
      const res = []; for (let n = 1; n <= 2; n++) { await tekan("#henti"); await j.page.waitForTimeout(400); const dlg = await j.page.evaluate(() => ({ dialog: !!document.querySelector("dialog[open], [data-bahaya-tanya]"), tanya: (document.querySelector("[data-bahaya-tanya]")?.textContent ?? "").replace(/\s+/g, " ").slice(0, 120) })); res.push({ n, ...(await bacaF("#henti", ["HENTIKAN SEKARANG"])), dlg }); if (n === 1) await foto("s2a-pm3-henti1"); }
      data("refusals", res);
      P.nyatakan("S2A-PM3-HENTI1", "reason empty: ONE line, page stays, the phrase is NOT back anywhere (field, address, tab, page)", res.every((x) => x.form && x.url_bersih && x.tab_bersih && x.nilai.konfirmasi === ""), { h: hakim(res), refusals: ringkas(res).map((x, k) => ({ ...x, dlg: res[k].dlg, tab_bersih: res[k].tab_bersih })) });
    });
    await j.langkah("S2A-PM3-HENTI2", "Hentikan sekarang: reason typed, wrong phrase, twice in a row", async ({ foto, data }) => {
      await ke("/konfigurasi/pemeliharaan");
      await j.page.locator("#henti [name=platform]").check().catch(() => {}); await j.page.locator("#henti [name=alasan]").fill(TEKS); await j.page.locator("#henti [name=konfirmasi]").fill("SALAH");
      const res = []; for (let n = 1; n <= 2; n++) { await tekan("#henti"); await j.page.waitForTimeout(400); res.push({ n, ...(await bacaF("#henti", ["SALAH"])) }); if (n === 1) await foto("s2a-pm3-henti2"); }
      data("refusals", res);
      P.nyatakan("S2A-PM3-HENTI2", "wrong phrase: refused, reason kept, the typed word NOT back (field empty, address, tab)", res.every((x) => x.form && x.url_bersih && x.tab_bersih && x.nilai.konfirmasi === "" && !x.di_halaman), { h: hakim(res), refusals: ringkas(res) });
    });
  }
  if (BAGIAN === "kt0") {
    for (const akun of ["smp.admin", "w14.admin"]) {
    await keluar(j).catch(() => {}); await masuk(j, akun, tunggu);
    for (const rute of ["/konfigurasi/ketuntasan", "/konfigurasi/pindah"]) {
      await j.langkah("KT0-" + akun + "-" + rute.split("/").pop(), "probe " + rute, async () => {
        await ke(rute);
        const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, forms: [...document.querySelectorAll("form")].map((f) => ({ id: f.id.slice(0, 50), nv: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => `${x.tagName.toLowerCase()}[${x.type},${x.name}${x.required ? ",req" : ""}]`).slice(0, 10), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 24)) })).filter((f) => f.bidang.length || f.tombol.length).slice(0, 25), links: [...document.querySelectorAll("main a, main summary")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40) + " -> " + (a.getAttribute("href") ?? "").slice(0, 60)).slice(0, 25), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 1200) }));
        P.nyatakan("KT0-" + akun + "-" + rute.split("/").pop(), "probe", true, r);
      });
    }
    }
  }
  if (BAGIAN === "kt1") {
    // S2a early walk 4 (Second Eye 00:44Z, head 734be7da): roles «Lepaskan»/«Perpanjang peran»; maintenance row forms and the emergency stop
    await keluar(j).catch(() => {}); await masuk(j, "smp.admin", tunggu);
    const dt = (h) => { const d = new Date(Date.now() + h * 3600e3 + 7 * 3600e3); return d.toISOString().slice(0, 16); };
    const bacaF = async (sel, tekstu = []) => j.page.evaluate(([sel, tekstu]) => { const f = document.querySelector(sel); const ae = document.activeElement; if (!f) return { form: false, url: location.pathname + location.search, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120)) };
      const inv = [...f.querySelectorAll("[aria-invalid='true']")].map((e) => ({ el: e.tagName.toLowerCase() + (e.name ? "[" + e.name + "]" : ""), ada_garis: ((e.getAttribute("aria-describedby") ?? "").split(/\s+/).map((x) => document.getElementById(x)).filter(Boolean)).some((g) => g.getAttribute("role") === "alert" || !!g.closest("[role=alert]")), fokus: ae === e || e.contains(ae) }));
      const nilai = {}; for (const e of f.querySelectorAll("input,textarea,select")) { if (!e.name || e.type === "hidden") continue; nilai[e.name + (e.type === "radio" ? "=" + e.value : "")] = e.type === "radio" || e.type === "checkbox" ? (e.checked ? "on" : "") : e.value; }
      const url = location.pathname + location.search; const tab = JSON.stringify(Object.keys(sessionStorage).map((k) => sessionStorage.getItem(k))); const hal = (document.body.innerText ?? "");
      return { form: true, url, url_bersih: tekstu.every((t) => !decodeURIComponent(url).includes(t)), tab_bersih: tekstu.every((t) => !tab.includes(t)), invalid: inv, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 130)), fokus_di: ae ? ae.tagName.toLowerCase() + (ae.name ? "[" + ae.name + "]" : "") : null, nilai, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, di_halaman: tekstu.some((t) => hal.includes(t)) }; }, [sel, tekstu]);
    const tekan = async (sel) => { await j.page.evaluate((sel) => { const e = sel ? document.querySelector(sel) : null; if (e) (e.querySelector("button[type=submit]") ?? e.querySelector("button")).click(); }, sel); await tunggu(); await j.page.waitForTimeout(700); };
    const hakim = (res) => res.map((x) => ({ n: x.n, form: x.form, satu_garis: (x.alerts ?? []).length === 1, bentuk: (x.invalid ?? []).length ? "by the field" : "form-level", tanda_dgn_garis: (x.invalid ?? []).every((i) => i.ada_garis), fokus: (x.invalid ?? []).length ? x.invalid.some((i) => i.fokus) : null, url_bersih: x.url_bersih, tab_bersih: x.tab_bersih, tanpa_gulir_datar: !x.gulir_datar }));
    const ringkas = (res) => res.map((x) => ({ n: x.n, url: x.url, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di, nilai: x.nilai, di_halaman: x.di_halaman, dat: x.dat }));
    const ALASAN = "Sintetis: alasan uji audit S2a.";
    const bukaKt = async () => { await ke("/konfigurasi/ketuntasan"); await j.page.locator("main a:text-matches('Tetapkan|^Set')").first().click(); await tunggu(); await j.page.waitForTimeout(600); const f = await j.page.evaluate(() => { const f = [...document.querySelectorAll("form")].find((x) => x.querySelector("[name=alasan]")); if (!f) return null; f.setAttribute("data-z", "kt"); return { nv: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => x.type + "," + x.name + (x.required ? ",req" : "")), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim()) }; }); return f; };
    const tekanKt = async () => { globalThis.__ks = await j.page.evaluate(() => { const f = document.querySelector("[data-z=kt]"); if (f) (f.querySelector("button[type=submit]") ?? f.querySelector("button")).click(); return Object.keys(sessionStorage); }); await tunggu(); await j.page.waitForTimeout(2200); };
    const angka = (info) => { const n = (info?.bidang ?? []).map((x) => x.split(",")).find((x) => x[1] !== "alasan" && ["number", "text"].includes(x[0])); return n ? n[1] : null; };
    for (const [kode, nilai] of [["150", "150"], ["0", "0"], ["705", "70.5"]]) {
      await j.langkah("S2A-KT-" + kode, "Batas ketuntasan: mark " + nilai + " with a reason typed, twice in a row", async ({ foto, data }) => {
        const info = await bukaKt(); data("info", info); const nm = angka(info); data("ids", await j.page.evaluate(() => [...document.querySelectorAll("[id^=batas-]")].map((e) => e.tagName.toLowerCase() + "#" + e.id.slice(0, 14) + "(" + e.id.length + ")")));
        if (!nm) { P.nyatakan("S2A-KT-" + kode, "form with a number field found", false, { info }); return; }
        await j.page.locator(`[data-z=kt] [name=${nm}]`).fill(nilai); await j.page.locator("[data-z=kt] [name=alasan]").fill(ALASAN);
        const res = []; for (let n = 1; n <= 2; n++) { await tekanKt(); await j.page.evaluate(() => { const f = [...document.querySelectorAll("form")].find((x) => x.querySelector("[name=alasan]")); if (f) f.setAttribute("data-z", "kt"); }); res.push({ n, ...(await bacaF("[data-z=kt]", [ALASAN])), dat: await j.page.evaluate((ks) => ({ saatKlik: ks, kunci: Object.keys(sessionStorage).filter((k) => k.startsWith("pintar:isian:")), nav: performance.getEntriesByType("navigation")[0]?.type }), globalThis.__ks) }); if (n === 1) await foto("s2a-kt-" + kode); }
        data("refusals", res); const h = hakim(res);
        P.nyatakan("S2A-KT-" + kode, "bad mark: the NUMBER field says it (marked, line, focus), reason kept, form open, ONE line, no browser bubble", h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus && x.url_bersih && x.tab_bersih) && res.every((x) => (x.invalid ?? []).some((i) => i.el.includes(nm)) && x.nilai.alasan === ALASAN), { nm, nv: info.nv, h, refusals: ringkas(res) });
      });
    }
    await j.langkah("S2A-KT-ALASAN", "Batas ketuntasan: valid mark 70, reason empty, twice in a row", async ({ foto, data }) => {
      const info = await bukaKt(); const nm = angka(info); await j.page.locator(`[data-z=kt] [name=${nm}]`).fill("70");
      const res = []; for (let n = 1; n <= 2; n++) { await tekanKt(); await j.page.evaluate(() => { const f = [...document.querySelectorAll("form")].find((x) => x.querySelector("[name=alasan]")); if (f) f.setAttribute("data-z", "kt"); }); res.push({ n, ...(await bacaF("[data-z=kt]")) }); if (n === 1) await foto("s2a-kt-alasan"); }
      data("refusals", res); const h = hakim(res);
      P.nyatakan("S2A-KT-ALASAN", "reason empty: the REASON field says it, the mark kept", h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus) && res.every((x) => (x.invalid ?? []).some((i) => i.el.includes("alasan")) && x.nilai[nm] === "70"), { nm, h, refusals: ringkas(res) });
    });
    await j.langkah("S2A-PD-PROBE", "pindah page: choose a class, list the learner forms", async ({ data }) => {
      await ke("/konfigurasi/pindah");
      const sl = j.page.locator("select[name=dari]").first(); const opsi = await sl.locator("option").allTextContents(); data("opsi", opsi);
      await sl.selectOption({ index: 1 }); await j.page.locator("button:text-matches('Tampilkan murid|Show students')").first().click(); await tunggu(); await j.page.waitForTimeout(700);
      const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, forms: [...document.querySelectorAll("form")].map((f) => ({ id: f.id.slice(0, 48), nv: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => x.tagName.toLowerCase() + "," + x.name + (x.required ? ",req" : "")).slice(0, 8), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 28)) })).filter((f) => f.bidang.length).slice(0, 14), links: [...document.querySelectorAll("main a, main summary")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40) + " -> " + (a.getAttribute("href") ?? "").slice(0, 70)).slice(0, 14) }));
      P.nyatakan("S2A-PD-PROBE", "probe", true, r);
    });
  }
  if (BAGIAN === "pd1") {
    // S2a early walk 4 (Second Eye 00:44Z, head 734be7da): roles «Lepaskan»/«Perpanjang peran»; maintenance row forms and the emergency stop
    await keluar(j).catch(() => {}); await masuk(j, "smp.admin", tunggu);
    const dt = (h) => { const d = new Date(Date.now() + h * 3600e3 + 7 * 3600e3); return d.toISOString().slice(0, 16); };
    const bacaF = async (sel, tekstu = []) => j.page.evaluate(([sel, tekstu]) => { const f = document.querySelector(sel); const ae = document.activeElement; if (!f) return { form: false, url: location.pathname + location.search, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120)) };
      const inv = [...f.querySelectorAll("[aria-invalid='true']")].map((e) => ({ el: e.tagName.toLowerCase() + (e.name ? "[" + e.name + "]" : ""), ada_garis: ((e.getAttribute("aria-describedby") ?? "").split(/\s+/).map((x) => document.getElementById(x)).filter(Boolean)).some((g) => g.getAttribute("role") === "alert" || !!g.closest("[role=alert]")), fokus: ae === e || e.contains(ae) }));
      const nilai = {}; for (const e of f.querySelectorAll("input,textarea,select")) { if (!e.name || e.type === "hidden") continue; nilai[e.name + (e.type === "radio" ? "=" + e.value : "")] = e.type === "radio" || e.type === "checkbox" ? (e.checked ? "on" : "") : e.value; }
      const url = location.pathname + location.search; const tab = JSON.stringify(Object.keys(sessionStorage).map((k) => sessionStorage.getItem(k))); const hal = (document.body.innerText ?? "");
      return { form: true, url, url_bersih: tekstu.every((t) => !decodeURIComponent(url).includes(t)), tab_bersih: tekstu.every((t) => !tab.includes(t)), invalid: inv, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 130)), fokus_di: ae ? ae.tagName.toLowerCase() + (ae.name ? "[" + ae.name + "]" : "") : null, nilai, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, di_halaman: tekstu.some((t) => hal.includes(t)) }; }, [sel, tekstu]);
    const tekan = async (sel) => { await j.page.evaluate((sel) => { const e = sel ? document.querySelector(sel) : null; if (e) (e.querySelector("button[type=submit]") ?? e.querySelector("button")).click(); }, sel); await tunggu(); await j.page.waitForTimeout(700); };
    const hakim = (res) => res.map((x) => ({ n: x.n, form: x.form, satu_garis: (x.alerts ?? []).length === 1, bentuk: (x.invalid ?? []).length ? "by the field" : "form-level", tanda_dgn_garis: (x.invalid ?? []).every((i) => i.ada_garis), fokus: (x.invalid ?? []).length ? x.invalid.some((i) => i.fokus) : null, url_bersih: x.url_bersih, tab_bersih: x.tab_bersih, tanpa_gulir_datar: !x.gulir_datar }));
    const ringkas = (res) => res.map((x) => ({ n: x.n, url: x.url, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di, nilai: x.nilai, di_halaman: x.di_halaman, dat: x.dat }));
    const TEKSB = "Sintetis catatan uji audit S2a";
    const dasar = async () => { await ke("/konfigurasi/pindah"); await j.page.locator("select[name=dari]").first().selectOption({ index: 1 }); await j.page.locator("button:text-matches('Tampilkan murid|Show students')").first().click(); await tunggu(); await j.page.waitForTimeout(700); };
    const tandai = (pola) => j.page.evaluate((pola) => { for (const f of document.querySelectorAll("form[data-z]")) f.removeAttribute("data-z"); const f = [...document.querySelectorAll("form")].find((x) => x.id.includes(pola) || (x.getAttribute("aria-label") ?? "").includes(pola)); if (!f) return null; f.setAttribute("data-z", "pd"); return { id: f.id.slice(0, 50), nv: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => x.tagName.toLowerCase() + "," + x.name + (x.required ? ",req" : "") + (x.tagName === "SELECT" ? ",opsi=" + [...x.options].map((o) => o.text.slice(0, 18)).join("|") : "")), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 30)) }; }, pola);
    const tekanPd = async () => { await j.page.evaluate(() => { const f = document.querySelector("[data-z=pd]"); if (f) (f.querySelector("button[type=submit]") ?? f.querySelector("button")).click(); }); await tunggu(); await j.page.waitForTimeout(1500); };
    const ulang = async (pola) => j.page.evaluate((pola) => { for (const f of document.querySelectorAll("form[data-z]")) f.removeAttribute("data-z"); const f = [...document.querySelectorAll("form")].find((x) => x.id.includes(pola) || (x.getAttribute("aria-label") ?? "").includes(pola) || (pola === "*" && x.querySelector("[name=alasan]"))); if (f) f.setAttribute("data-z", "pd"); return !!f; }, pola);
    await j.langkah("S2A-PD-AK", "Akhiri pendaftaran: no reason chosen, explanation typed, twice in a row", async ({ foto, data }) => {
      await dasar(); await j.page.locator("main a:text-matches('Akhiri pendaftaran|End enrolment')").first().click(); await tunggu(); await j.page.waitForTimeout(700);
      const info = await j.page.evaluate(() => { const f = [...document.querySelectorAll("form")].find((x) => x.querySelector("select:not([name=dari]):not([name=kelas])") && (x.querySelector("textarea") || x.querySelector("input[type=text]"))); if (!f) return null; f.setAttribute("data-z", "pd"); return { id: f.id.slice(0, 50), nv: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => x.tagName.toLowerCase() + "," + x.name + (x.required ? ",req" : "") + (x.tagName === "SELECT" ? ",opsi=" + [...x.options].map((o) => o.text.slice(0, 22)).join("|") : "")), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 30)) }; });
      data("info", info); if (!info) { P.nyatakan("S2A-PD-AK", "form found", false, { info }); return; }
      const teks = await j.page.evaluate(() => { const e = document.querySelector("[data-z=pd] textarea, [data-z=pd] input[type=text]"); return e ? e.name : null; });
      await j.page.locator(`[data-z=pd] [name=${teks}]`).fill(TEKSB);
      const res = []; for (let n = 1; n <= 2; n++) { await tekanPd(); await j.page.evaluate(() => { const f = [...document.querySelectorAll("form")].find((x) => x.querySelector("select:not([name=dari]):not([name=kelas])") && (x.querySelector("textarea") || x.querySelector("input[type=text]"))); if (f) f.setAttribute("data-z", "pd"); }); res.push({ n, ...(await bacaF("[data-z=pd]", [TEKSB])) }); if (n === 1) await foto("s2a-pd-ak"); }
      data("refusals", res); const h = hakim(res);
      P.nyatakan("S2A-PD-AK", "no reason: the reason select says it (marked, line, focus), explanation kept, form open, ONE line", h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus && x.url_bersih && x.tab_bersih) && res.every((x) => (x.invalid ?? []).some((i) => i.el.startsWith("select")) && x.nilai[teks] === TEKSB), { teks, h, refusals: ringkas(res) });
    });
    await j.langkah("S2A-PD-KELUAR", "end two enrolments validly (to make learners who have left)", async ({ data }) => {
      for (let k = 0; k < 2; k++) {
        await dasar(); await j.page.locator("main a:text-matches('Akhiri pendaftaran|End enrolment')").first().click(); await tunggu(); await j.page.waitForTimeout(700);
        const ok = await j.page.evaluate(() => { const f = [...document.querySelectorAll("form")].find((x) => x.querySelector("select:not([name=dari]):not([name=kelas])") && (x.querySelector("textarea") || x.querySelector("input[type=text]"))); if (!f) return false; f.setAttribute("data-z", "pd"); const sl = f.querySelector("select:not([name=dari]):not([name=kelas])"); const o = [...sl.options].find((x) => x.value); sl.value = o.value; sl.dispatchEvent(new Event("change", { bubbles: true })); const t = f.querySelector("textarea, input[type=text]"); t.value = "Sintetis catatan uji audit S2a"; t.dispatchEvent(new Event("input", { bubbles: true })); return true; });
        if (ok) { const b = j.page.locator("[data-z=pd] button").first(); await b.click(); await tunggu(); await j.page.waitForTimeout(700); const d = j.page.locator("[data-bahaya-tanya] button").first(); if (await d.count()) { await d.click(); await tunggu(); await j.page.waitForTimeout(900); } }
      }
      await ke("/konfigurasi/pindah");
      const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, forms: [...document.querySelectorAll("form")].map((f) => ({ id: f.id.slice(0, 48), nv: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => x.tagName.toLowerCase() + "," + x.name + (x.required ? ",req" : "") + (x.tagName === "SELECT" ? ",opsi=" + [...x.options].map((o) => o.text.slice(0, 22)).join("|") : "")).slice(0, 8), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 30)) })).filter((f) => f.bidang.length).slice(0, 12), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(-700) }));
      P.nyatakan("S2A-PD-KELUAR", "page after two exits", true, r);
    });
    const barisKb = async (n) => j.page.evaluate((n) => { for (const f of document.querySelectorAll("form[data-z]")) f.removeAttribute("data-z"); const fs = [...document.querySelectorAll("form[id^='kembali-']")]; if (!fs[n]) return null; fs[n].setAttribute("data-z", "pd"); return fs[n].id; }, n);
    const bacaKb = async (n, tekstu) => { await barisKb(n); const own = await bacaF("[data-z=pd]", tekstu); const lain = await j.page.evaluate((n) => { const fs = [...document.querySelectorAll("form[id^='kembali-']")]; return fs.map((f, k) => ({ k, invalid: f.querySelectorAll("[aria-invalid='true']").length, nilai: [...f.querySelectorAll("input,select")].filter((x) => x.name && x.type !== "hidden").map((x) => x.name + "=" + x.value) })); }, n); return { ...own, baris: lain }; };
    await j.langkah("S2A-PD-KB-JENIS", "Daftarkan kembali: no kind chosen, reason typed, in the first row, twice in a row", async ({ foto, data }) => {
      await ke("/konfigurasi/pindah"); await barisKb(0); await j.page.locator("[data-z=pd] [name=alasan]").fill(TEKSB);
      const res = []; for (let n = 1; n <= 2; n++) { await tekanPd(); res.push({ n, ...(await bacaKb(0, [TEKSB])) }); if (n === 1) await foto("s2a-pd-kb-jenis"); }
      data("refusals", res); const h = hakim(res);
      P.nyatakan("S2A-PD-KB-JENIS", "no kind: the KIND select says it in this row only; reason kept; the other row has no mark", h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus && x.url_bersih) && res.every((x) => (x.invalid ?? []).some((i) => i.el.includes("jenis")) && x.nilai.alasan === TEKSB && x.baris.filter((b) => b.k !== 0).every((b) => b.invalid === 0)), { h, refusals: ringkas(res).map((x, q) => ({ ...x, baris: res[q].baris })) });
    });
    await j.langkah("S2A-PD-KB-ALASAN", "Daftarkan kembali: a kind chosen, no reason, in the second row, twice in a row", async ({ foto, data }) => {
      await ke("/konfigurasi/pindah"); await barisKb(1); await j.page.locator("[data-z=pd] [name=jenis]").selectOption({ index: 1 });
      const res = []; for (let n = 1; n <= 2; n++) { await tekanPd(); res.push({ n, ...(await bacaKb(1, [])) }); if (n === 1) await foto("s2a-pd-kb-alasan"); }
      data("refusals", res); const h = hakim(res);
      P.nyatakan("S2A-PD-KB-ALASAN", "no reason: the REASON field says it in this row only; the kind kept; the other row has no mark", h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus) && res.every((x) => (x.invalid ?? []).some((i) => i.el.includes("alasan")) && x.nilai.jenis !== "" && x.baris.filter((b) => b.k !== 1).every((b) => b.invalid === 0)), { h, refusals: ringkas(res).map((x, q) => ({ ...x, baris: res[q].baris })) });
    });
  }
  if (BAGIAN === "s2bp") {
    // S2b read-only probe: for each persona, entry pages and the pages they link to inside S2b's routes; forms, buttons, links, texts. No press.
    const MASUK = ["/pendataan", "/aktivasi", "/pimpinan", "/dekan/ringkasan"];
    const POLA = /^\/(pendataan|aktivasi|pimpinan|dekan)(\/|$|\?)/;
    const orang = (process.env.AUDIT_S2B_AKUN ?? "smp.admin,smp.kepala,smp.wakasek,w18.dekan,w14.admin,smp.guru8a").split(",");
    for (const akun of orang) {
      if (!D[akun]) { P.nyatakan("S2BP-" + akun, "persona exists", true, { tidak_ada: true }); continue; }
      await keluar(j).catch(() => {}); await masuk(j, akun, tunggu);
      const lihat = new Set(); const antri = [...MASUK];
      while (antri.length && lihat.size < 14) {
        const u = antri.shift(); if (lihat.has(u)) continue; lihat.add(u);
        await j.langkah("S2BP-" + akun + "-" + u.replace(/[^a-z0-9]+/gi, "_").slice(0, 60), akun + " " + u, async () => {
          await ke(u);
          const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, h1: document.querySelector("h1")?.textContent ?? null, forms: [...document.querySelectorAll("main form")].map((f) => ({ id: f.id.slice(0, 40), nv: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].map((x) => `${x.tagName.toLowerCase()}[${x.type},${x.name}${x.required ? ",req" : ""}${x.type === "hidden" ? ",v=" + (x.value ?? "").slice(0, 14) : ""}]`).slice(0, 14), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30)) })).slice(0, 25), nTombol: document.querySelectorAll("main button").length, links: [...new Set([...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href") ?? ""))].filter((h) => h.startsWith("/")).slice(0, 40), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 700) }));
          for (const h of r.links) { const p = h.split("#")[0]; if (POLA.test(p) && !lihat.has(p) && !antri.includes(p) && antri.length < 30) antri.push(p); }
          P.nyatakan("S2BP-" + akun + "-" + u.replace(/[^a-z0-9]+/gi, "_").slice(0, 60), "probe", true, r);
        });
      }
    }
  }
  if (BAGIAN === "s2bd") {
    // Access question on /dekan/ringkasan?simpul=: what the page showed to whom (read-only; no press). Each reader x each school.
    const inst = String(baca("select id || '|' || name from public.institutions order by name")).trim().split("\n").map((l) => l.trim()).filter(Boolean).map((l) => ({ id: l.split("|")[0], nama: l.split("|").slice(1).join("|") }));
    const crypto = await import("node:crypto");
    for (const akun of (process.env.AUDIT_S2BD_AKUN ?? "smp.kepala,smp.guru8a,smp.admin,smp.wakasek,w18.dekan").split(",")) {
      if (!D[akun]) continue;
      await keluar(j).catch(() => {}); await masuk(j, akun, tunggu);
      for (const i of inst) {
        await j.langkah("S2BD-" + akun + "-" + i.id.slice(0, 8), akun + " -> " + i.nama.slice(0, 30), async () => {
          await ke("/dekan/ringkasan?simpul=" + i.id + "&dari=pimpinan");
          const r = await j.page.evaluate(() => { const m = document.querySelector("main"); const t = (m?.innerText ?? "").replace(/\s+/g, " "); return { url: location.pathname + location.search, h1: document.querySelector("h1")?.textContent ?? null, awal: t.slice(0, 260), panjang: t.length, bagian: (t.match(/Bagian [A-Z]/g) ?? []).length, angka_dihitung: t.includes("Angka dihitung"), belum_ada: t.includes("Belum ada angka yang bisa ditampilkan"), cetak: t.includes("Cetak laporan"), jumlah_angka: (t.match(/\d+%|\d+ murid|\d+ dari \d+/g) ?? []).length, t }; });
          const { t, ...sisa } = r; const sidik = crypto.createHash("sha256").update(t).digest("hex").slice(0, 12);
          P.nyatakan("S2BD-" + akun + "-" + i.id.slice(0, 8), "shown", true, { pembaca: akun, sekolah: i.nama, sekolah_id: i.id.slice(0, 8), sidik, ...sisa, ...(process.env.AUDIT_S2BD_TEKS && t.length > 500 ? { teks_penuh: t.replace(/Angka dihitung [^.]*\./, "Angka dihitung <waktu>.") } : {}) });
        });
      }
    }
  }
  if (BAGIAN === "s2bq") {
    const job = String(baca("select id from public.import_jobs order by created_at desc limit 1")).trim();
    for (const [akun, rute] of [["w16a.admin", ["/pendataan", "/pendataan/" + job]], ["w16b.admin", ["/pendataan"]]]) {
      await keluar(j).catch(() => {}); await masuk(j, akun, tunggu);
      for (const u of rute) {
        await j.langkah("S2BQ-" + akun + "-" + u.replace(/[^a-z0-9]+/gi, "_").slice(0, 40), akun + " " + u, async () => {
          await ke(u);
          const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, h1: document.querySelector("h1")?.textContent ?? null, forms: [...document.querySelectorAll("main form")].map((f) => ({ id: f.id.slice(0, 30), nv: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].map((x) => `${x.tagName.toLowerCase()}[${x.type},${x.name}${x.required ? ",req" : ""}]`).slice(0, 10), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30)) })).slice(0, 20), nTombol: document.querySelectorAll("main button").length, teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 1100) }));
          P.nyatakan("S2BQ-" + akun + "-" + u.replace(/[^a-z0-9]+/gi, "_").slice(0, 40), "probe", true, r);
        });
      }
    }
  }
  if (BAGIAN === "s2br") {
    const kls = String(baca("select n.id from public.org_nodes n join public.institutions i on i.id = n.institution_id where i.name = 'SMP Sintetis Cendekia' and n.name = '8A' limit 1")).trim();
    const sek = String(baca("select id from public.institutions where name = 'SMP Sintetis Cendekia'")).trim();
    for (const akun of ["smp.kepala", "smp.wakasek"]) {
      await keluar(j).catch(() => {}); await masuk(j, akun, tunggu);
      for (const u of [`/pimpinan/${sek}/umpan-balik`, `/pimpinan/${kls}/umpan-balik`, `/pimpinan/${kls}/umpan-balik/kelas/${kls}`]) {
        await j.langkah("S2BR-" + akun + "-" + u.slice(-16).replace(/[^a-z0-9]+/gi, "_"), akun + " " + u.slice(0, 40), async () => {
          await ke(u);
          const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, h1: document.querySelector("h1")?.textContent ?? null, forms: [...document.querySelectorAll("main form")].map((f) => ({ id: f.id.slice(0, 30), bidang: [...f.querySelectorAll("input,select,textarea")].map((x) => `${x.tagName.toLowerCase()}[${x.type},${x.name}]`).slice(0, 8), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30)) })).slice(0, 12), tombol: [...document.querySelectorAll("main button")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30)).slice(0, 12), links: [...new Set([...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href") ?? ""))].slice(0, 14), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 700) }));
          P.nyatakan("S2BR-" + akun + "-" + u.slice(-16).replace(/[^a-z0-9]+/gi, "_"), "probe", true, r);
        });
      }
    }
  }
  if (BAGIAN === "s2bf") {
    // S2b baseline on main: Sharon's F1, F2/F3, F4, F6 as walked behaviour (what the page does TODAY). No verdict: the build under walk is the one in /home/user/ard2.
    const crypto = await import("node:crypto");
    const sidik = (t) => crypto.createHash("sha256").update(t).digest("hex").slice(0, 12);
    const norm = (t) => t.replace(/\d{1,2}[.:]\d{2}( WIB| WITA| WIT)?/g, "<t>").replace(/\s+/g, " ").trim();
    // F1: the school code form (Kenari's admin)
    await keluar(j).catch(() => {}); await masuk(j, "w16b.admin", tunggu);
    for (const [nama, kode] of [["F1-200", "X".repeat(200)], ["F1-2", "AB"], ["F1-held", "CDK"], ["F1-canary", "<b>q"]]) {
      await j.langkah("S2BF-" + nama, "school code: " + nama, async ({ data }) => {
        await ke("/pendataan");
        const f = j.page.locator("form:has(input[name=kode])").first(); await f.locator("input[name=kode]").fill(kode);
        await j.page.evaluate(() => { const x = document.querySelector("form input[name=kode]")?.closest("form"); (x?.querySelector("button[type=submit]") ?? x?.querySelector("button"))?.click(); });
        await tunggu(); await j.page.waitForTimeout(900);
        const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 140)), kode_nilai: document.querySelector("input[name=kode]")?.value ?? null }));
        P.nyatakan("S2BF-" + nama, "baseline", true, { ...r, kode_diketik_panjang: kode.length, kode_di_alamat: decodeURIComponent(r.url).includes(kode) });
      });
    }
    // F2/F3: decisions pressed by hand-edited ids (reader smp.kepala, the SMP card)
    await keluar(j).catch(() => {}); await masuk(j, "smp.kepala", tunggu);
    const bs = String(baca("select m.id from public.management_decisions m join public.institutions i on i.id = m.institution_id where i.name like 'PINTAR Boot%' limit 1")).trim();
    const sm = String(baca("select m.id from public.management_decisions m join public.institutions i on i.id = m.institution_id where i.name = 'SMP Sintetis Cendekia' limit 1")).trim();
    const tekanKartu = async (pg, idTangan) => {
      return pg.evaluate((idTangan) => { const f = [...document.querySelectorAll("main form")].find((x) => x.querySelector("select[name=hasil]")); if (!f) return false; const h = f.querySelector("input[name=keputusan]"); if (idTangan !== null) h.value = idTangan; f.querySelector("select[name=hasil]").value = "NO_FURTHER_ACTION"; const t = f.querySelector("textarea[name=catatan]"); if (t) t.value = "Sintetis catatan uji S2b"; (f.querySelector("button[type=submit]") ?? f.querySelector("button")).click(); return true; }, idTangan);
    };
    const bacaH = async (pg) => { const t = await pg.evaluate(() => (document.querySelector("main")?.innerText ?? "")); const u = await pg.evaluate(() => location.pathname + location.search); const a = await pg.evaluate(() => [...document.querySelectorAll("[role=alert]")].map((x) => (x.textContent ?? "").replace(/\s+/g, " ").trim())); return { url: u, alerts: a, teks_sidik: sidik(norm(t)), catatan_di_halaman: t.includes("Sintetis catatan uji S2b") }; };
    const hasilF3 = {};
    for (const [nama, idTangan] of [["a-tidak-ada", crypto.randomUUID()], ["b-sekolah-lain", bs], ["d-canary", "CANARY-<i>x"]]) {
      await j.langkah("S2BF-F3-" + nama, "decision pressed with " + nama, async () => {
        await ke("/pimpinan"); const ada = await tekanKartu(j.page, idTangan); await tunggu(); await j.page.waitForTimeout(900);
        const r = await bacaH(j.page); hasilF3[nama] = r;
        P.nyatakan("S2BF-F3-" + nama, "baseline", true, { kartu_ada: ada, ...r, id_di_alamat: decodeURIComponent(r.url).includes(idTangan) });
      });
    }
    await j.langkah("S2BF-F3-c-sudah-diputus", "decision pressed from a STALE tab after it was decided validly", async () => {
      await ke("/pimpinan"); const p2 = await j.page.context().newPage(); await p2.goto(`${APP}/pimpinan`, { waitUntil: "domcontentloaded" }); await p2.waitForLoadState("networkidle").catch(() => {});
      await tekanKartu(j.page, null); await tunggu(); await j.page.waitForTimeout(900);
      const sah = await bacaH(j.page);
      const ada = await tekanKartu(p2, null); await p2.waitForLoadState("networkidle").catch(() => {}); await p2.waitForTimeout(900);
      const r = await bacaH(p2); hasilF3["c-sudah-diputus"] = r; await p2.close();
      const bandingkan = Object.fromEntries(Object.entries(hasilF3).map(([k, v]) => [k, { url: v.url.replace(/keputusan=[^&]*/, "keputusan=<id>"), alerts: v.alerts, teks_sidik: v.teks_sidik }]));
      const sama = (x, y) => JSON.stringify(bandingkan[x]) === JSON.stringify(bandingkan[y]);
      P.nyatakan("S2BF-F3-c-sudah-diputus", "baseline: three refusals compared (a nonexistent, b another school, c decided)", true, { keputusan_sah_dulu: sah, kartu_basi_ada: ada, ...r, bandingkan, a_sama_b: sama("a-tidak-ada", "b-sekolah-lain"), a_sama_c: sama("a-tidak-ada", "c-sudah-diputus"), id_sekolah_lain: bs.slice(0, 8), id_smp: sm.slice(0, 8) });
    });
  }
  if (BAGIAN === "s2bg") {
    // S2b baseline on main: F4 (pairs and names decided twice) on the preparation job at Flamboyan (w16a.admin)
    await keluar(j).catch(() => {}); await masuk(j, "w16a.admin", tunggu);
    const job = String(baca("select v from dunia.fakta where k = 's2b.pekerjaan'")).trim();
    const forms = (pg) => pg.evaluate(() => ({ url: location.pathname + location.search, h1: document.querySelector("h1")?.textContent ?? null, alerts: [...document.querySelectorAll("[role=alert]")].map((x) => (x.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 140)), forms: [...document.querySelectorAll("main form")].map((f, i) => ({ i, bidang: [...f.querySelectorAll("input[type=hidden]")].filter((x) => !x.name.startsWith("$")).map((x) => x.name + "=" + (x.value ?? "").slice(0, 12)), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 24)) })), tombol: [...document.querySelectorAll("main button")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 28)).slice(0, 14), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 900) }));
    await j.langkah("S2BG-periksa", "the job page, then «Periksa daftar ini»", async () => {
      await ke("/pendataan/" + job); const sebelum = await forms(j.page);
      const bt = j.page.locator("main button:text-matches('Periksa daftar ini|Check this list')"); if (await bt.count()) { await bt.first().click(); await tunggu(); await j.page.waitForTimeout(2500); }
      const sesudah = await forms(j.page);
      P.nyatakan("S2BG-periksa", "after the check", true, { sebelum: { forms: sebelum.forms, tombol: sebelum.tombol }, sesudah });
    });
    await j.langkah("S2BG-pasangan", "a pair decided twice (the second from a stale tab)", async () => {
      await ke("/pendataan/" + job);
      const p2 = await j.page.context().newPage(); await p2.goto(`${APP}/pendataan/${job}`, { waitUntil: "domcontentloaded" }); await p2.waitForLoadState("networkidle").catch(() => {});
      const adaPasangan = (pg) => pg.evaluate(() => [...document.querySelectorAll("main form")].filter((f) => f.querySelector("input[name=keputusan]")).length);
      const n1 = await adaPasangan(j.page); const n2 = await adaPasangan(p2);
      const tekanSama = (pg) => pg.evaluate(() => { const f = [...document.querySelectorAll("main form")].find((x) => x.querySelector("input[name=keputusan][value=SAMA]")); if (!f) return false; f.querySelector("button").click(); return true; });
      const a = await tekanSama(j.page); await tunggu(); await j.page.waitForTimeout(1500); const r1 = await forms(j.page);
      const b = await tekanSama(p2); await p2.waitForLoadState("networkidle").catch(() => {}); await p2.waitForTimeout(1500); const r2 = await forms(p2); await p2.close();
      P.nyatakan("S2BG-pasangan", "baseline", true, { pasangan_tab1: n1, pasangan_tab2: n2, tekan1: a, tekan2: b, setelah_pertama: { url: r1.url, alerts: r1.alerts, forms: r1.forms.length }, setelah_kedua_basi: { url: r2.url, alerts: r2.alerts, forms: r2.forms.length, teks: r2.teks.slice(0, 400) } });
    });
  }
  if (BAGIAN === "s2bt") {
    const sek = String(baca("select id from public.institutions where name like 'PINTAR Boot%'")).trim();
    await keluar(j).catch(() => {}); await masuk(j, "w18.dekan", tunggu);
    for (const u of [`/pimpinan/${sek}`, `/dekan/ringkasan?simpul=${sek}&dari=pimpinan`]) {
      await j.langkah("S2BT-" + u.slice(0, 12).replace(/[^a-z0-9]+/gi, "_"), "w18.dekan " + u.slice(0, 30), async () => {
        await ke(u); const t = await j.page.evaluate(() => (document.querySelector("main")?.innerText ?? "").replace(/[ \t]+/g, " "));
        P.nyatakan("S2BT-" + u.slice(0, 12).replace(/[^a-z0-9]+/gi, "_"), "text", true, { url: u, teks: t.slice(0, 9000) });
      });
    }
  }
  if (BAGIAN === "s2c0") {
    // S2a early walk (Second Eye 07:40Z, b6459e15): where the six converted forms are. Read-only probe.
    const dump = () => j.page.evaluate(() => ({ url: location.pathname + location.search, forms: [...document.querySelectorAll("main form")].filter((f) => f.querySelector("button")).map((f) => ({ id: f.id.slice(0, 40), nv: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => `${x.tagName.toLowerCase()}[${x.type},${x.name}${x.required ? ",req" : ""}]`).slice(0, 8), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30)) })).slice(0, 14), links: [...new Set([...document.querySelectorAll("main a[href]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 26) + " -> " + (a.getAttribute("href") ?? "").slice(0, 60)))].slice(0, 22), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 500) }));
    const rute = { "pintar.admin1": ["/konfigurasi/laporan-masalah", "/konfigurasi/roles", "/konfigurasi/kesempatan", "/konfigurasi/staf"], "smp.admin": ["/konfigurasi/laporan-masalah", "/konfigurasi/staf", "/konfigurasi/kesempatan", "/konfigurasi/roles"] };
    for (const [akun, rr] of Object.entries(rute)) {
      await keluar(j).catch(() => {}); await masuk(j, akun, tunggu); globalThis.__pilihAkhir = akun === "pintar.admin1";
      for (const u of rr) {
        await j.langkah("S2C0-" + akun + "-" + u.split("/").pop(), akun + " " + u, async () => { await ke(u); P.nyatakan("S2C0-" + akun + "-" + u.split("/").pop(), "probe", true, await dump()); });
      }
    }
    // the platform admin's school contexts: which one has «Menunjuk admin sekolah pertama»
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu); globalThis.__pilihAkhir = false;
    await j.page.goto(`${APP}/`).catch(() => {}); await tunggu();
    const nama = await j.page.evaluate(() => [...document.querySelectorAll("[data-pemilih=konteks] button[data-konteks]")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 50)));
    P.nyatakan("S2C0-konteks", "contexts offered", true, { nama });
    for (let k = 0; k < Math.min(nama.length, 14); k++) {
      await j.langkah("S2C0-ctx" + k, "context " + k + " " + nama[k].slice(0, 30), async () => {
        await j.page.goto(`${APP}/`).catch(() => {}); await tunggu(); const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); if (await b.count() <= k) { P.nyatakan("S2C0-ctx" + k, "gone", true, {}); return; }
        await b.nth(k).click(); await tunggu(); await j.page.goto(`${APP}/konfigurasi/roles`).catch(() => {}); await tunggu();
        const r = await j.page.evaluate(() => ({ url: location.pathname, pertama: !!document.querySelector("#form-pertama"), h: [...document.querySelectorAll("main h2,main h3")].map((x) => (x.textContent ?? "").trim().slice(0, 40)).slice(0, 6), konteks: (document.querySelector("[data-pemilih=konteks]")?.innerText ?? "").slice(0, 80) }));
        P.nyatakan("S2C0-ctx" + k, "context probe", true, { nama: nama[k], ...r });
      });
    }
  }
  if (BAGIAN === "s2c1") {
    const dump = () => j.page.evaluate(() => ({ url: location.pathname + location.search, forms: [...document.querySelectorAll("main form")].filter((f) => f.querySelector("button")).map((f) => ({ id: f.id.slice(0, 40), nv: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => `${x.tagName.toLowerCase()}[${x.type},${x.name}${x.required ? ",req" : ""}]`).slice(0, 8), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 30)) })).slice(0, 14), links: [...new Set([...document.querySelectorAll("main a[href]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 26) + " -> " + (a.getAttribute("href") ?? "").slice(0, 70)))].slice(0, 16), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 600) }));
    const bukaKonteks = async (nama) => { await j.page.goto(`${APP}/`).catch(() => {}); await tunggu(); const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); const n = await b.count(); for (let i = 0; i < n; i++) { if ((await b.nth(i).innerText()).includes(nama)) { await b.nth(i).click(); await tunggu(); return true; } } return false; };
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu);
    await j.langkah("S2C1-pertama", "platform admin, school without an Admin sekolah: Peran & akses", async () => { const ok = await bukaKonteks("Tanpa Admin"); await ke("/konfigurasi/roles"); P.nyatakan("S2C1-pertama", "probe", true, { konteks_dipilih: ok, ...(await dump()), pertama: await j.page.evaluate(() => !!document.querySelector("#form-pertama")) }); });
    await j.langkah("S2C1-laporan-pf", "platform admin: Laporan masalah (platform)", async () => { await bukaKonteks("Seluruh platform"); await ke("/konfigurasi/laporan-masalah"); P.nyatakan("S2C1-laporan-pf", "probe", true, await dump()); });
    for (const [akun, u] of [["smp.admin", "/konfigurasi/laporan-masalah"], ["smp.admin", "STAF"], ["w14.admin", "/konfigurasi/kesempatan"]]) {
      await keluar(j).catch(() => {}); await masuk(j, akun, tunggu);
      await j.langkah("S2C1-" + akun + "-" + u.split("/").pop(), akun + " " + u, async () => {
        let to = u;
        if (u === "STAF") { await ke("/konfigurasi/roles"); const h = await j.page.evaluate(() => [...document.querySelectorAll("main a[href*='/konfigurasi/staf?orang=']")].map((a) => a.getAttribute("href"))[0] ?? null); to = h ?? "/konfigurasi/staf"; }
        await ke(to);
        if (/laporan-masalah/.test(u)) { const a = j.page.locator("main a:has-text('Ubah')").first(); if (await a.count()) { await a.click(); await tunggu(); await j.page.waitForTimeout(500); } }
        P.nyatakan("S2C1-" + akun + "-" + u.split("/").pop(), "probe", true, await dump());
      });
    }
  }
  if (BAGIAN === "s2c2") {
    // S2a early walk 4 (Second Eye 00:44Z, head 734be7da): roles «Lepaskan»/«Perpanjang peran»; maintenance row forms and the emergency stop
    
    const dt = (h) => { const d = new Date(Date.now() + h * 3600e3 + 7 * 3600e3); return d.toISOString().slice(0, 16); };
    const bacaF = async (sel, tekstu = []) => j.page.evaluate(([sel, tekstu]) => { const f = document.querySelector(sel); const ae = document.activeElement; if (!f) return { form: false, url: location.pathname + location.search, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120)) };
      const inv = [...f.querySelectorAll("[aria-invalid='true']")].map((e) => ({ el: e.tagName.toLowerCase() + (e.name ? "[" + e.name + "]" : ""), ada_garis: ((e.getAttribute("aria-describedby") ?? "").split(/\s+/).map((x) => document.getElementById(x)).filter(Boolean)).some((g) => g.getAttribute("role") === "alert" || !!g.closest("[role=alert]")), fokus: ae === e || e.contains(ae) }));
      const nilai = {}; for (const e of f.querySelectorAll("input,textarea,select")) { if (!e.name || e.type === "hidden") continue; nilai[e.name + (e.type === "radio" ? "=" + e.value : "")] = e.type === "radio" || e.type === "checkbox" ? (e.checked ? "on" : "") : e.value; }
      const url = location.pathname + location.search; const tab = JSON.stringify(Object.keys(sessionStorage).map((k) => sessionStorage.getItem(k))); const hal = (document.body.innerText ?? "");
      return { form: true, url, url_bersih: tekstu.every((t) => !decodeURIComponent(url).includes(t)), tab_bersih: tekstu.every((t) => !tab.includes(t)), invalid: inv, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 130)), fokus_di: ae ? ae.tagName.toLowerCase() + (ae.name ? "[" + ae.name + "]" : "") : null, nilai, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, di_halaman: tekstu.some((t) => hal.includes(t)) }; }, [sel, tekstu]);
    const tekan = async (sel) => { await j.page.evaluate((sel) => { const e = sel ? document.querySelector(sel) : null; if (e) (e.querySelector("button[type=submit]") ?? e.querySelector("button")).click(); }, sel); await tunggu(); await j.page.waitForTimeout(700); };
    const hakim = (res) => res.map((x) => ({ n: x.n, form: x.form, satu_garis: (x.alerts ?? []).length === 1, bentuk: (x.invalid ?? []).length ? "by the field" : "form-level", tanda_dgn_garis: (x.invalid ?? []).every((i) => i.ada_garis), fokus: (x.invalid ?? []).length ? x.invalid.some((i) => i.fokus) : null, url_bersih: x.url_bersih, tab_bersih: x.tab_bersih, tanpa_gulir_datar: !x.gulir_datar }));
    const ringkas = (res) => res.map((x) => ({ n: x.n, url: x.url, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di, nilai: x.nilai, di_halaman: x.di_halaman, dat: x.dat }));
    const tekanT = async (sel, pola) => { await j.page.evaluate(([sel, pola]) => { const f = document.querySelector(sel); if (!f) return; const b = [...f.querySelectorAll("button")].find((x) => new RegExp(pola, "i").test(x.textContent ?? "")) ?? f.querySelector("button"); b.click(); }, [sel, pola]); await tunggu(); await j.page.waitForTimeout(600); const q = j.page.locator("[data-bahaya-tanya] button"); if (await q.count()) { await q.first().click(); await tunggu(); } await j.page.waitForTimeout(1000); };
    const pilihSatu = (sel, nama, indeks = 1) => j.page.evaluate(([sel, nama, indeks]) => { const e = document.querySelector(sel + " [name=" + nama + "]"); if (!e) return null; const o = [...e.options].filter((x) => x.value)[indeks - 1] ?? null; if (!o) return null; e.value = o.value; e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); return o.value; }, [sel, nama, indeks]);
    const isiT = (sel, nama, v) => j.page.evaluate(([sel, nama, v]) => { const e = document.querySelector(sel + " [name=" + nama + "]"); if (!e) return false; const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set; set.call(e, v); e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); return true; }, [sel, nama, v]);
    const dua = async (nama, sel, pola, tekstu, prep) => { const res = []; for (let n = 1; n <= 2; n++) { let kosong = null; if (prep && n === 2) kosong = await prep(); await tekanT(sel, pola); res.push({ n, kosong, ...(await bacaF(sel, tekstu)) }); } return res; };
    const hasilS = (res) => ({ h: hakim(res), refusals: ringkas2(res) });
    const ADA = (res, nm) => res.every((x) => (x.invalid ?? []).some((i) => i.el.includes(nm)));
    const ADA1 = (res, nm) => (res[0].invalid ?? []).some((i) => i.el.includes(nm));
    const ringkas2 = (res) => res.map((x) => ({ n: x.n, ulang_diisi: x.kosong, url: x.url, alerts: x.alerts, invalid: x.invalid, fokus_di: x.fokus_di, nilai: x.nilai }));
    const refill = (sel, isi) => j.page.evaluate(([sel, isi]) => { const hilang = []; for (const [nama, v] of Object.entries(isi)) { const e = document.querySelector(sel + " [name=" + nama + "]"); if (!e) continue; if (e.value === "" || e.value == null) { hilang.push(nama); const proto = Object.getPrototypeOf(e); const set = Object.getOwnPropertyDescriptor(proto, "value").set; set.call(e, v); e.dispatchEvent(new Event("input", { bubbles: true })); e.dispatchEvent(new Event("change", { bubbles: true })); } } return hilang; }, [sel, isi]);
    // (1) problem-report move: «Ubah status» opens the row's form
    await keluar(j).catch(() => {}); await masuk(j, "smp.admin", tunggu);
    await j.langkah("S2A-C-LAP", "Perbarui status: a status changed, the next step empty, twice in a row", async ({ foto, data }) => {
      await ke("/konfigurasi/laporan-masalah"); const a = j.page.locator("main a:has-text('Ubah'), main a:has-text('Change')").first(); await a.click(); await tunggu(); await j.page.waitForTimeout(600);
      const sel = await j.page.evaluate(() => { const f = document.querySelector("form[id^='form-laporan-']"); return f ? "#" + f.id : null; }); data("sel", sel);
      const st = await j.page.evaluate((sel) => { const e = document.querySelector(sel + " [name=status]"); return { opsi: [...e.options].map((o) => o.value + ":" + o.text.slice(0, 14)), ada: e.value }; }, sel); data("status", st);
      const dipilih = await j.page.evaluate((sel) => { const e = document.querySelector(sel + " [name=status]"); const o = [...e.options].find((x) => x.value && x.value !== e.value); if (!o) return null; e.value = o.value; e.dispatchEvent(new Event("change", { bubbles: true })); return o.value; }, sel);
      const res = await dua("lap", sel, "Perbarui|Update", [], () => refill(sel, { status: dipilih })); data("dipilih", dipilih); const r = hasilS(res);
      P.nyatakan("S2A-C-LAP", "empty next step: the STEP field says it (marked, line, focus), the status kept, form open at the row, ONE line", r.h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus && x.url_bersih) && ADA(res, "langkah") && res[1].kosong.length === 0, { dipilih, status_kembali_press1: res[0].nilai.status, status_pilihan_kembali: res[0].nilai.status === dipilih, ...r });
    });
    // (2) Beri peran
    await keluar(j).catch(() => {}); await masuk(j, "smp.admin", tunggu);
    const FP = "#form-beri-peran";
    await j.langkah("S2A-C-PERAN-TGL", "Berikan peran: person, role and place chosen, the DATE empty, twice in a row", async ({ data }) => {
      await ke("/konfigurasi/roles"); const p = await pilihSatu(FP, "person"); const rl = await pilihSatu(FP, "role"); const sc = await pilihSatu(FP, "scope"); data("pilihan", { p: !!p, rl, sc: !!sc });
      const res = await dua("tgl", FP, "Berikan|Grant", [], () => refill(FP, { person: p, role: rl, scope: sc })); const r = hasilS(res);
      P.nyatakan("S2A-C-PERAN-TGL", "no date: the DATE field says it (marked, line, focus), person/role/place kept, ONE line", r.h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus && x.url_bersih) && ADA1(res, "valid_until") && res[0].nilai.person === p && res[0].nilai.scope === sc && res[1].kosong.length === 0, { person_kembali_setelah_press1: res[1].kosong, ...r });
    });
    await j.langkah("S2A-C-PERAN-ORANG", "Berikan peran: role and place and a date chosen, NO person, twice in a row (the date echo)", async ({ data }) => {
      await ke("/konfigurasi/roles"); const rl = await pilihSatu(FP, "role"); const sc = await pilihSatu(FP, "scope"); await isiT(FP, "valid_until", "2040-01-15");
      const res = await dua("orang", FP, "Berikan|Grant", [], () => refill(FP, { role: rl, scope: sc, valid_until: "2040-01-15" })); const r = hasilS(res);
      const echo = await j.page.evaluate(() => { const e = document.querySelector("#form-beri-peran [name=valid_until]"); const w = e?.closest("label") ?? e?.parentElement; return [...(w?.parentElement?.querySelectorAll("*") ?? [])].map((x) => (x.children.length === 0 ? (x.textContent ?? "").trim() : "")).filter((t) => /20\d\d|Belum ada tanggal/.test(t)).slice(0, 3); });
      P.nyatakan("S2A-C-PERAN-ORANG", "no person: the PERSON field says it, the date kept AND its echo follows", r.h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus && x.url_bersih) && ADA1(res, "person") && res[0].nilai.valid_until === "2040-01-15" && echo.some((t) => /15 Jan 2040/.test(t)), { echo, ulang_diisi: res[1].kosong, ...r });
    });
    await j.langkah("S2A-C-PERAN-TEMPAT", "Berikan peran: a school role with NO place, person and date chosen, twice in a row", async ({ data }) => {
      await ke("/konfigurasi/roles"); const p = await pilihSatu(FP, "person"); const rl = await pilihSatu(FP, "role"); await isiT(FP, "valid_until", "2040-01-15");
      const res = await dua("tempat", FP, "Berikan|Grant", [], () => refill(FP, { person: p, role: rl, valid_until: "2040-01-15" })); const r = hasilS(res);
      P.nyatakan("S2A-C-PERAN-TEMPAT", "no place: the PLACE field says it, person/role/date kept", r.h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus && x.url_bersih) && ADA1(res, "scope") && res[0].nilai.valid_until === "2040-01-15", { rl, ulang_diisi: res[1].kosong, ...r });
    });
    // (4) staff «Akhiri tugas»
    await j.langkah("S2A-C-STAF", "Akhiri tugas di sekolah ini: the reason empty, then too short, twice each", async ({ data }) => {
      await ke("/konfigurasi/roles"); const h = await j.page.evaluate(() => [...document.querySelectorAll("main a[href*='/konfigurasi/staf?orang=']")].map((a) => a.getAttribute("href"))[0] ?? null); await ke(h);
      const FS = "#form-staf-akhiri"; const kat = await pilihSatu(FS, "kategori", 2); const info = await j.page.evaluate(() => { const f = document.querySelector("#form-staf-akhiri"); return { kategori: f.querySelector("[name=kategori]").value, tanggal: f.querySelector("[name=tanggal]").value }; }); data("awal", info);
      const kosong = await dua("staf0", FS, "Akhiri|End", [], () => refill(FS, { kategori: kat }));
      await ke(h); await pilihSatu(FS, "kategori", 2); await isiT(FS, "alasan", "x"); const pendek = await dua("staf1", FS, "Akhiri|End", ["x"], () => refill(FS, { kategori: kat, alasan: "x" }));
      const rk = hasilS(kosong), rp = hasilS(pendek);
      P.nyatakan("S2A-C-STAF", "reason empty and too short: the REASON field says it (marked, line, focus); the short text comes back; category and date: reset to default (by design: recorded)", rk.h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus && x.url_bersih) && ADA1(kosong, "alasan") && ADA1(pendek, "alasan") && pendek[0].nilai.alasan === "x", { kategori_dipilih: kat, awal: info, kosong: rk, pendek: rp, setelah: pendek.map((x) => ({ kategori: x.nilai.kategori, tanggal: x.nilai.tanggal })) });
    });
    // (3) the first administrator (platform admin, a school with no Admin sekolah)
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu);
    await j.langkah("S2A-C-PERTAMA", "Menunjuk admin sekolah pertama: a person chosen, the DATE empty; then a date and NO person, twice each", async ({ data }) => {
      await j.page.goto(`${APP}/`).catch(() => {}); await tunggu(); const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); const n = await b.count(); for (let i = 0; i < n; i++) { if ((await b.nth(i).innerText()).includes("Tanpa Admin")) { await b.nth(i).click(); await tunggu(); break; } }
      await ke("/konfigurasi/roles"); const FQ = "#form-pertama"; const ada = await j.page.locator(FQ).count(); data("ada", ada);
      const p = await pilihSatu(FQ, "person"); const tgl = await dua("pt", FQ, "Berikan|Grant", [], () => refill(FQ, { person: p }));
      await ke("/konfigurasi/roles"); await isiT(FQ, "valid_until", "2040-01-15"); const org = await dua("po", FQ, "Berikan|Grant", [], () => refill(FQ, { valid_until: "2040-01-15" }));
      const rt = hasilS(tgl), ro = hasilS(org);
      P.nyatakan("S2A-C-PERTAMA", "no date: the DATE field says it, person kept; no person: the PERSON field says it, date kept", ada === 1 && ADA1(tgl, "valid_until") && ADA1(org, "person") && org[0].nilai.valid_until === "2040-01-15", { tanpa_tanggal: rt, tanpa_orang: ro });
    });
    // (5) attempt queue: «Tolak» with no reason
    await keluar(j).catch(() => {}); await masuk(j, "w14.admin", tunggu);
    await j.langkah("S2A-C-KES", "Tolak with the reason empty, twice in a row (the reason is not restored here by design)", async ({ data }) => {
      await ke("/konfigurasi/kesempatan"); const sel = await j.page.evaluate(() => { const f = document.querySelector("form[id^='form-k-']"); return f ? "#" + f.id : null; }); data("sel", sel);
      const res = await dua("kes", sel, "Tolak|Decline", []); const r = hasilS(res);
      P.nyatakan("S2A-C-KES", "no reason: the REASON field says it (marked, line, focus), ONE line, form open, address clean", r.h.every((x) => x.form && x.satu_garis && x.bentuk === "by the field" && x.tanda_dgn_garis && x.fokus && x.url_bersih) && ADA(res, "alasan"), { ...r });
    });
  }
  if (BAGIAN === "s2c3") {
    await keluar(j).catch(() => {}); await masuk(j, "smp.admin", tunggu);
    await j.langkah("S2C3", "debug person select", async () => {
      await ke("/konfigurasi/roles");
      const r = await j.page.evaluate(() => { const f = document.querySelector("#form-beri-peran"); const e = f.querySelector("[name=person]"); const o = [...e.options].slice(0, 6).map((x) => x.value.slice(0, 40) + "|" + x.text.slice(0, 20) + "|" + x.disabled + "|" + (x.parentElement.tagName)); const o1 = [...e.options].filter((x) => x.value)[0]; e.value = o1.value; e.dispatchEvent(new Event("change", { bubbles: true })); const fd = new FormData(f); return { n: e.options.length, o, escolhido: o1.value.slice(0, 40), valor_depois: e.value.slice(0, 40), fd_person: String(fd.get("person")).slice(0, 40), nomes: [...fd.keys()].filter((k) => !k.startsWith("$")) }; });
      P.nyatakan("S2C3", "debug", true, r);
    });
  }
  if (BAGIAN === "s2d0") {
    await keluar(j).catch(() => {}); await masuk(j, "smp.admin", tunggu);
    await j.langkah("S2D0", "structure panel probe", async () => {
      await ke("/konfigurasi/struktur");
      const r = await j.page.evaluate(() => ({ url: location.pathname + location.search, h: [...document.querySelectorAll("main h2,main h3")].map((x) => (x.textContent ?? "").trim().slice(0, 40)).slice(0, 8), forms: [...document.querySelectorAll("main form")].map((f) => ({ cls: f.className.slice(0, 30), nv: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => `${x.tagName.toLowerCase()}[${x.type},${x.name}${x.required ? ",req" : ""}#${x.id.slice(0, 18)}]`).slice(0, 6), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 26)) })).slice(0, 16), tombol: [...document.querySelectorAll("main button")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 28)).slice(0, 24), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 700) }));
      P.nyatakan("S2D0", "probe", true, r);
    });
  }
  if (BAGIAN === "s2d") {
    // S2a early walk (Second Eye 07:58Z): the structure panel: refusals by the field, the panel's ONE success line, focus and selection after a success
    const LIHAT = () => j.page.evaluate(() => { const ae = document.activeElement; const txt = (e) => (e?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
      const invalid = [...document.querySelectorAll("[aria-invalid='true']")].map((e) => { const ids = (e.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean); const d = ids.map((x) => document.getElementById(x)).filter(Boolean); return { el: e.tagName.toLowerCase() + "[" + (e.name ?? "") + "]", id: e.id.slice(0, 22), valor: e.value, garis: d.map(txt), garis_alert: d.some((g) => g.getAttribute("role") === "alert" || !!g.closest("[role=alert]")), fokus: ae === e, sel: [e.selectionStart, e.selectionEnd] }; });
      return { url: location.pathname + location.search, alerts: [...document.querySelectorAll("[role=alert]")].map(txt), status: [...document.querySelectorAll("main [role=status]")].map(txt).filter(Boolean), invalid, fokus_di: ae ? ae.tagName.toLowerCase() + (ae.name ? "[" + ae.name + "]" : "") + (ae.id ? "#" + ae.id.slice(0, 24) : "") : null, fokus_sel: ae && typeof ae.selectionStart === "number" ? [ae.selectionStart, ae.selectionEnd, (ae.value ?? "").length] : null, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1, sem_gelembung: [...document.querySelectorAll("main form")].every((f) => f.noValidate) }; });
    const tekanB = async (pola) => { await j.page.evaluate((pola) => { const b = [...document.querySelectorAll("main button")].find((x) => new RegExp(pola, "i").test(x.textContent ?? "")); if (b) b.click(); }, pola); await j.page.waitForTimeout(1300); };
    const isiNama = (sel, v) => j.page.evaluate(([sel, v]) => { const e = document.querySelector(sel); if (!e) return false; const set = Object.getOwnPropertyDescriptor(Object.getPrototypeOf(e), "value").set; set.call(e, v); e.dispatchEvent(new Event("input", { bubbles: true })); return true; }, [sel, v]);
    const dua2 = async (pola) => { const r = []; for (let n = 1; n <= 2; n++) { await tekanB(pola); r.push({ n, ...(await LIHAT()) }); } return r; };
    const baik = (r, nm) => r.every((x) => x.alerts.length >= 1 && x.invalid.some((i) => i.el.includes(nm) && i.garis.length > 0 && i.garis_alert) && x.sem_gelembung && !x.gulir_datar);
    await keluar(j).catch(() => {}); await masuk(j, "smp.admin", tunggu);
    await j.langkah("S2D-BAGIAN", "Tambah Bagian: the name empty, twice in a row", async ({ foto, data }) => {
      await ke("/konfigurasi/struktur"); const r = await dua2("^(Tambah|Add) Bagian"); await foto("s2d-bagian");
      P.nyatakan("S2D-BAGIAN", "empty name: PINTAR's own line, the name field marked and described by the line (alert), no browser bubble", baik(r, "nama"), { r });
    });
    await j.langkah("S2D-TINGKAT", "Tambah Tingkat: a name typed, the year empty, twice in a row", async ({ foto, data }) => {
      await ke("/konfigurasi/struktur"); const ada = await j.page.evaluate(() => [...document.querySelectorAll("main form")].find((f) => f.querySelector("[name=tahun_ajaran]"))?.querySelector("[name=nama]")?.id ?? null);
      await isiNama(`[id='${ada}']`, "Kelas 9 Uji S2a"); const th = await j.page.evaluate(() => document.querySelector("[name=tahun_ajaran]")?.id ?? null); await isiNama(`[id='${th}']`, "");
      const r = await dua2("^(Tambah|Add) Tingkat"); await foto("s2d-tingkat");
      P.nyatakan("S2D-TINGKAT", "year empty: the YEAR field marked with its line; the typed name kept", baik(r, "tahun_ajaran") && r.every((x) => true) && (await j.page.evaluate((id) => document.getElementById(id)?.value, ada)) === "Kelas 9 Uji S2a", { r });
    });
    await j.langkah("S2D-UBAH", "Ubah nama: renamed to empty, twice in a row", async ({ foto, data }) => {
      await ke("/konfigurasi/struktur"); await tekanB("^(Ubah nama|Rename)"); await j.page.waitForTimeout(500);
      const id = await j.page.evaluate(() => document.activeElement?.id ?? null); data("fokus_awal", id);
      const ada = await j.page.evaluate(() => { const e = document.querySelector("input[id^='str-ubah-']"); return e ? e.id : null; }); await isiNama(`[id='${ada}']`, "");
      const r = []; for (let n = 1; n <= 2; n++) { await j.page.evaluate(() => { const f = document.querySelector("form.pin-str-ubah"); f?.querySelector("button[type=submit], button:not([type=button])")?.click(); }); await j.page.waitForTimeout(1300); r.push({ n, ...(await LIHAT()) }); }
      await foto("s2d-ubah");
      P.nyatakan("S2D-UBAH", "empty rename: the name field marked and described by the line, no bubble", baik(r, "nama"), { r });
    });
    await j.langkah("S2D-NONAKTIF", "Nonaktifkan: no reason, twice in a row", async ({ foto, data }) => {
      await ke("/konfigurasi/struktur"); await tekanB("^(Nonaktifkan|Deactivate)"); await j.page.waitForTimeout(500);
      const r = []; for (let n = 1; n <= 2; n++) { await j.page.evaluate(() => { const f = document.querySelector("form.pin-str-tanya"); const bs = [...(f?.querySelectorAll("button") ?? [])]; (bs.find((b) => b.type === "submit") ?? bs[0])?.click(); }); await j.page.waitForTimeout(1300); r.push({ n, ...(await LIHAT()) }); }
      await foto("s2d-nonaktif");
      P.nyatakan("S2D-NONAKTIF", "no reason: the reason field marked and described by the line, no bubble", baik(r, "alasan"), { r });
    });
    await j.langkah("S2D-SUKSES", "success lines: two valid adds, then a refusal; focus and selection", async ({ foto, data }) => {
      await ke("/konfigurasi/struktur");
      const idK = await j.page.evaluate(() => [...document.querySelectorAll("main form")].find((f) => /(Tambah|Add) Kelas/.test(f.textContent ?? ""))?.querySelector("[name=nama]")?.id ?? null); data("idK", idK);
      await isiNama(`[id='${idK}']`, "9Z"); await tekanB("^(Tambah|Add) Kelas"); const a = await LIHAT();
      const foc1 = a.fokus_di; await j.page.keyboard.type("9Y"); await j.page.keyboard.press("Enter"); await j.page.waitForTimeout(1500); const b = await LIHAT();
      await tekanB("^(Tambah|Add) Bagian"); const c = await LIHAT(); await foto("s2d-sukses");
      P.nyatakan("S2D-SUKSES", "ONE success line after the first add; a second success replaces it; a refusal clears it and is said at its form", a.status.length === 1 && b.status.length === 1 && b.status[0] !== a.status[0] && c.status.length === 0 && c.alerts.length >= 1, { apos_primeiro: { status: a.status, fokus: a.fokus_di, sel: a.fokus_sel }, apos_segundo_digitado: { status: b.status, fokus: b.fokus_di, sel: b.fokus_sel }, apos_recusa: { status: c.status, alerts: c.alerts }, foc1 });
    });
  }
  if (BAGIAN === "s2e") {
    // S2a language pair (Second Eye 07:58Z): the same account and school read at id and en: record per page; compared offline (data, links, fields, refusal-free structure) and scanned for Indonesian under en
    const SEKSI = ["struktur", "persiapan", "ketuntasan", "pindah", "peserta", "laporan-masalah", "rollover", "transfers", "intelligence", "roles", "kesempatan", "sertifikat", "audit", "catatan-masuk", "system", "pemeliharaan", "keamanan", "staf"];
    const PETA = [["smp.admin", SEKSI, false], ["w16a.admin", ["transfers", "roles", "pindah"], false], ["w14.admin", ["kesempatan", "struktur", "laporan-masalah", "pindah", "ketuntasan"], false], ["pintar.admin1", ["roles", "pemeliharaan", "laporan-masalah", "system", "audit", "catatan-masuk", "kesempatan"], true]];
    for (const [akun, rr, platform] of PETA) {
      if (!D[akun]) continue;
      await keluar(j).catch(() => {}); await masuk(j, akun, tunggu);
      if (platform) { await j.page.goto(`${APP}/`).catch(() => {}); await tunggu(); const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); const n = await b.count(); if (n) { await b.last().click(); await tunggu(); } }
      for (const sk of rr) {
        const kode = "S2E-" + akun + "-" + sk;
        await j.langkah(kode, akun + " /konfigurasi/" + sk, async () => {
          let alamat = "/konfigurasi/" + sk;
          if (sk === "staf") { await ke("/konfigurasi/roles"); const h = await j.page.evaluate(() => [...document.querySelectorAll("main a[href*='/konfigurasi/staf?orang=']")].map((a) => a.getAttribute("href"))[0] ?? null); if (h) alamat = h; }
          await ke(alamat);
          const r = await j.page.evaluate(() => { const m = document.querySelector("main"); const t = (m?.innerText ?? "").replace(/[ \t]+/g, " "); return { url: location.pathname + location.search, h1: document.querySelector("h1")?.textContent ?? null, lang: document.documentElement.lang, hrefs: [...new Set([...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href") ?? ""))].sort(), forms: [...document.querySelectorAll("main form")].map((f) => (f.id || "") + ":" + [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => x.name).join(",")).sort(), tombol: [...document.querySelectorAll("main button")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim()), nomor: (t.match(/\d+/g) ?? []).sort(), teks: t.slice(0, 7000) }; });
          P.nyatakan(kode, "recorded", true, r);
        });
      }
    }
  }
  if (BAGIAN === "s2c4") {
    // «Minta pindah» (Admin sekolah with one working school): search a school, choose it, choose an enrolment, the reason empty: the refusal's line at the section
    await keluar(j).catch(() => {}); await masuk(j, "w16a.admin", tunggu);
    const dump = () => j.page.evaluate(() => ({ url: location.pathname + location.search, forms: [...document.querySelectorAll("main form")].map((f) => ({ id: f.id.slice(0, 30), nv: f.noValidate, bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => x.tagName.toLowerCase() + "[" + x.type + "," + x.name + "]").slice(0, 6), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 28)) })).filter((f) => f.bidang.length).slice(0, 10), alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 140)), links: [...new Set([...document.querySelectorAll("main a[href]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 24) + " -> " + (a.getAttribute("href") ?? "").slice(0, 60)))].slice(0, 10) }));
    await j.langkah("S2C4", "Minta pindah: search, choose, enrolment, empty reason", async ({ data }) => {
      await ke("/konfigurasi/transfers"); data("awal", await dump());
      const cari = j.page.locator("main input[name=cari_sekolah]").first(); const n = await cari.count();
      if (!n) { const t = await j.page.evaluate(() => [...document.querySelectorAll("main input")].map((x) => x.type + "," + x.name)); P.nyatakan("S2C4", "search field found", false, { t }); return; }
      await cari.fill("KNR"); await j.page.locator("main button:has-text('Cari'), main button:has-text('Find'), main button:has-text('Search')").first().click(); await tunggu(); await j.page.waitForTimeout(800);
      const sesudahCari = await dump(); data("sesudah_cari", sesudahCari);
      // choose the first result link/button, then the enrolment
      const pilih = j.page.locator("main a:has-text('Kenari'), main button:has-text('Kenari'), main button:has-text('KNR')").first(); if (await pilih.count()) { await pilih.click(); await tunggu(); await j.page.waitForTimeout(600); }
      data("setelah_pilih_sekolah", await dump());
      const sel = await j.page.evaluate(() => { const f = [...document.querySelectorAll("main form")].find((x) => x.querySelector("[name=alasan], [name=reason]") && x.querySelector("select")); if (!f) return null; const rd = f.querySelector("input[name=to_institution]"); if (rd) { rd.click(); } const s = f.querySelector("select"); const o = [...s.options].find((x) => x.value); if (o) { s.value = o.value; s.dispatchEvent(new Event("change", { bubbles: true })); } f.setAttribute("data-z", "mp"); return { select: s.name, nilai: s.value, alasan: (f.querySelector("[name=alasan], [name=reason]")?.name) }; });
      data("form", sel);
      const res = []; for (let k = 1; k <= 2; k++) { await j.page.evaluate(() => { const f = document.querySelector("[data-z=mp]") ?? [...document.querySelectorAll("main form")].find((x) => x.querySelector("select") && x.querySelector("[name=alasan], [name=reason]")); (f?.querySelector("button[type=submit]") ?? f?.querySelector("button"))?.click(); }); await tunggu(); await j.page.waitForTimeout(1200); res.push({ n: k, ...(await dump()), nativo: await j.page.evaluate(() => { const f = document.querySelector("[data-z=mp]"); const r = f?.querySelector("input[name=to_institution]"); const rs = f?.querySelector("[name=reason]"); return { radio_marcado: !!r?.checked, razao_vazia: (rs?.value ?? "") === "", razao_invalid: rs?.getAttribute("aria-invalid"), validade: f ? f.checkValidity() : null, fokus: document.activeElement?.tagName + ":" + (document.activeElement?.getAttribute("name") ?? "") }; }) }); }
      P.nyatakan("S2C4", "empty reason: a refusal line is shown at the section", res.every((x) => x.alerts.length >= 1), { form: sel, res });
    });
  }
  if (BAGIAN === "s2i") {
    // S2a standing checks I (Design Rules v1): keyboard, focus indicator, accessible names and headings, forced colours, no horizontal scroll, annotations marker scan
    const PETA = [["smp.admin", ["struktur", "roles", "ketuntasan", "pindah", "laporan-masalah", "transfers"], false], ["pintar.admin1", ["pemeliharaan", "roles"], true], ["w14.admin", ["kesempatan"], false]];
    const kaji = () => j.page.evaluate(async () => {
      const lihat = (e) => { const r = e.getBoundingClientRect(); const st = getComputedStyle(e); return r.width > 0 && r.height > 0 && st.visibility !== "hidden" && st.display !== "none"; };
      const fokusable = [...document.querySelectorAll("main a[href], main button, main input:not([type=hidden]), main select, main textarea, main [tabindex]:not([tabindex='-1'])")].filter((e) => lihat(e) && !e.disabled);
      const nama = (e) => ((e.getAttribute("aria-label") ?? "") || (e.labels && e.labels[0]?.textContent) || e.textContent || e.getAttribute("title") || e.getAttribute("placeholder") || "").replace(/\s+/g, " ").trim();
      const tanpaNama = fokusable.filter((e) => nama(e) === "" && !e.getAttribute("aria-labelledby")).map((e) => e.tagName.toLowerCase() + (e.name ? "[" + e.name + "]" : "")).slice(0, 8);
      const h = [...document.querySelectorAll("h1,h2,h3,h4")].map((e) => Number(e.tagName[1]));
      const loncat = h.some((v, i) => i > 0 && v - h[i - 1] > 1);
      const lm = { main: !!document.querySelector("main,[role=main]"), nav: !!document.querySelector("nav,[role=navigation]"), banner: !!document.querySelector("header,[role=banner]") };
      const gambarTanpaAlt = [...document.querySelectorAll("main img")].filter((i) => !i.hasAttribute("alt")).length;
      const anotasi = [...document.querySelectorAll("[data-design-review],[data-review],[data-annot],[class*='design-review'],[class*='annot'],[class^='catatan'],[class*=' catatan']")].length + [...document.querySelectorAll(".tag")].filter((e) => /^\s*Baru\s*$/i.test(e.textContent ?? "")).length;
      return { n_fokusable: fokusable.length, tanpa_nama: tanpaNama, h_urutan: h.slice(0, 12), h_loncat: loncat, h1: h.filter((v) => v === 1).length, lm, gambar_tanpa_alt: gambarTanpaAlt, anotasi, gulir_datar: document.documentElement.scrollWidth > document.documentElement.clientWidth + 1 };
    });
    const tab = async (maks) => { const jejak = []; await j.page.evaluate(() => document.activeElement?.blur?.()); for (let k = 0; k < maks; k++) { await j.page.keyboard.press("Tab"); const r = await j.page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const st = getComputedStyle(e); const r = e.getBoundingClientRect(); const ind = (st.outlineStyle !== "none" && parseFloat(st.outlineWidth) > 0) || (st.boxShadow && st.boxShadow !== "none") || e.matches(":focus-visible"); return { t: e.tagName.toLowerCase() + (e.name ? "[" + e.name + "]" : "") + (e.id ? "#" + e.id.slice(0, 14) : ""), ind: !!ind, dentro: r.bottom > 0 && r.top < innerHeight, dalam_main: !!e.closest("main"), area: Math.round(r.width) + "x" + Math.round(r.height) }; }); if (!r) { jejak.push(null); break; } jejak.push(r); } return jejak; };
    for (const [akun, rr, platform] of PETA) {
      if (!D[akun]) continue;
      await keluar(j).catch(() => {}); await masuk(j, akun, tunggu);
      if (platform) { await j.page.goto(`${APP}/`).catch(() => {}); await tunggu(); const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); if (await b.count()) { await b.last().click(); await tunggu(); } }
      for (const sk of rr) {
        const kode = "S2I-" + akun + "-" + sk;
        await j.langkah(kode, akun + " " + sk, async ({ foto }) => {
          await ke("/konfigurasi/" + sk); const base = await kaji();
          const jejak = await tab(70); const tanpaMarka = jejak.filter((x) => x && !x.ind).map((x) => x.t); const luar = jejak.filter((x) => x && x.dalam_main && !x.dentro).length;
          const pasti = new Set(jejak.filter(Boolean).map((x) => x.t)).size; const jebakan = jejak.length >= 70 && pasti < 6;
          await j.page.emulateMedia({ forcedColors: "active" }); await j.page.waitForTimeout(300); await foto("forcedcolors-" + sk);
          const fc = await j.page.evaluate(() => { const alvo = [...document.querySelectorAll("main button, main input:not([type=hidden]), main select, main textarea, main a[href]")].filter((e) => e.getBoundingClientRect().width > 0); const semBorda = alvo.filter((e) => { const st = getComputedStyle(e); return !(parseFloat(st.borderTopWidth) > 0 || st.outlineStyle !== "none" || e.tagName === "A"); }).map((e) => e.tagName.toLowerCase() + (e.name ? "[" + e.name + "]" : "")).slice(0, 8); return { n: alvo.length, sem_borda: semBorda, forced: matchMedia("(forced-colors: active)").matches }; });
          await j.page.emulateMedia({ forcedColors: "none" });
          P.nyatakan(kode, "standing checks", !base.gulir_datar && base.tanpa_nama.length === 0 && !base.h_loncat && base.h1 === 1 && base.anotasi === 0 && luar === 0 && !jebakan && tanpaMarka.length === 0, { ...base, tab: { paradas: jejak.length, unicos: pasti, sem_indicador: tanpaMarka.slice(0, 8), fora_da_tela: luar, jebakan, ultimo: jejak.filter(Boolean).slice(-2) }, forcedcolors: fc });
        });
      }
    }
  }
  if (BAGIAN === "s2f") {
    // S2a refreeze (Second Eye 10:42Z, 5e112351): the maintenance schedule's «announce» box end to end (tick, schedule, the NOTICE exists), a refusal with the box ticked (still ticked on step two), and the size of the «Berikan peran» person list
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu); globalThis.__pilihAkhir = true;
    const dt = (h) => { const d = new Date(Date.now() + h * 3600e3 + 7 * 3600e3); return d.toISOString().slice(0, 16); };
    const PESAN = "Sintetis: pengumuman dari jadwal uji S2a.";
    const langkahDua = async () => { await ke("/konfigurasi/pemeliharaan"); const f1 = j.page.locator("form:has(button:text-matches('Periksa waktu ini|Check this time'))").first(); await f1.locator("[name=pm_sekolah], [name=pm_platform]").first().check().catch(() => {}); await f1.locator("[name=pm_mulai]").fill(dt(5)); await f1.locator("[name=pm_selesai]").fill(dt(6)); await f1.locator("button").first().click(); await tunggu(); };
    await j.langkah("S2F-UMUMKAN", "schedule with the announce box ticked: a refusal first (box stays ticked), then a valid schedule (a notice exists afterwards)", async ({ foto, data }) => {
      const avisosAntes = Number(baca("select count(*) from public.broadcast_notices where maintenance_window_id is not null"));
      await langkahDua();
      const kotak = await j.page.evaluate(() => { const f = document.querySelector("#pm-jadwal"); const c = [...(f?.querySelectorAll("input[type=checkbox]") ?? [])].map((x) => ({ nama: x.name, nilai: x.value, id: x.id.slice(0, 20), teks: (x.closest("label")?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 60) })); return c; });
      data("kotak", kotak);
      if (!kotak.length) { P.nyatakan("S2F-UMUMKAN", "an announce box exists on step two", false, { kotak }); return; }
      const nm = kotak[0].nama;
      await j.page.locator(`#pm-jadwal [name=${nm}]`).first().check(); await j.page.locator("#pm-jadwal [name=pesan]").fill(PESAN);
      // refusal: no reason chosen
      await j.page.evaluate(() => document.querySelector("#pm-jadwal button[type=submit]").click()); await tunggu(); await j.page.waitForTimeout(1200);
      const sesudahRecusa = await j.page.evaluate((nm) => ({ url: location.pathname + location.search, alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 120)), kotak_dicentang: document.querySelector("#pm-jadwal [name=" + nm + "]")?.checked ?? null, pesan: document.querySelector("#pm-jadwal [name=pesan]")?.value ?? null }), nm);
      data("sesudah_recusa", sesudahRecusa); await foto("s2f-recusa");
      const antes = await j.page.evaluate((p) => (document.querySelector("main")?.innerText ?? "").includes(p), PESAN);
      await j.page.locator("#pm-jadwal [name=alasan_kode]").first().check().catch(() => {});
      const marcado = await j.page.evaluate((nm) => document.querySelector("#pm-jadwal [name=" + nm + "]")?.checked ?? null, nm);
      await j.page.evaluate(() => document.querySelector("#pm-jadwal button[type=submit]").click()); await tunggu(); await j.page.waitForTimeout(1500);
      await ke("/konfigurasi/pemeliharaan");
      const depois = await j.page.evaluate((p) => { const t = (document.querySelector("main")?.innerText ?? ""); return { aviso_na_pagina: t.includes(p), url: location.pathname + location.search, links: [...document.querySelectorAll("main a")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 40)).filter((x) => /Tarik|Withdraw/.test(x)) }; }, PESAN);
      const avisosDepois = Number(baca("select count(*) from public.broadcast_notices where maintenance_window_id is not null")); const ultimo = baca("select coalesce(message,'') from public.broadcast_notices where maintenance_window_id is not null order by created_at desc limit 1");
      P.nyatakan("S2F-UMUMKAN", "a refusal with the box ticked leaves it ticked; the valid schedule makes the notice", sesudahRecusa.alerts.length >= 1 && sesudahRecusa.kotak_dicentang === true && sesudahRecusa.pesan === PESAN && marcado === true && avisosDepois === avisosAntes + 1, { sesudahRecusa, antes_da_pagina: antes, marcado_antes_de_enviar: marcado, depois, avisos_antes: avisosAntes, avisos_depois: avisosDepois, ultimo_aviso: ultimo.slice(0, 80) });
    });
    await j.langkah("S2F-PERAN-LISTA", "Berikan peran: the size of the person list", async ({ data }) => {
      await ke("/konfigurasi/roles");
      const n = await j.page.evaluate(() => { const e = document.querySelector("#form-beri-peran [name=person]"); return e ? [...e.options].filter((o) => o.value).length : null; });
      P.nyatakan("S2F-PERAN-LISTA", "at most 50 names (this world holds fewer candidates than 50, so the cap itself is not exercised)", n !== null && n <= 50, { nomes: n });
    });
  }
  if (BAGIAN === "d1k") {
    // D1 walk (B1..B8): the Konfigurasi menu index as four personas, captured the same way on main at D1's base and on the D1 head, then compared (compare script outside this file)
    const PERS = [["smp.admin", false], ["pintar.admin1", true], ["w14.admin", false], ["w16a.admin", false]];
    for (const [pers, akhir] of PERS) {
      await keluar(j).catch(() => {}); globalThis.__pilihAkhir = akhir; await masuk(j, pers, tunggu);
      await j.langkah("D1K-" + pers, "Konfigurasi menu index as " + pers + ": rows, boxes, chevrons, print, forced colours, focus, whole-row click", async ({ foto, data }) => {
        await ke("/konfigurasi"); await j.page.waitForTimeout(700);
        const ukur = () => j.page.evaluate(() => {
          const R = (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left * 10) / 10, y: Math.round(r.top * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, kanan: Math.round(r.right * 10) / 10 }; };
          const baris = [...document.querySelectorAll("main a[href^='/konfigurasi']")].filter((a) => a.getBoundingClientRect().height > 0);
          const rows = baris.map((a) => { const sv = [...a.querySelectorAll("svg")].filter((v) => v.getBoundingClientRect().width > 0); const cv = sv[sv.length - 1]; const st = cv ? getComputedStyle(cv) : null; const ar = a.getBoundingClientRect(); return { teks: (a.textContent ?? "").replace(/\s+/g, " ").trim(), href: a.getAttribute("href"), kelas: (a.className || "").toString().slice(0, 60), data: [...a.attributes].filter((x) => x.name.startsWith("data-")).map((x) => x.name), kotak: R(a), chevron: cv ? { ...R(cv), aria_hidden: cv.getAttribute("aria-hidden") ?? cv.closest("[aria-hidden]")?.getAttribute("aria-hidden") ?? null, kanan_dari_baris: Math.round((ar.right - cv.getBoundingClientRect().right) * 10) / 10, stroke: st.stroke, display: st.display } : null }; });
          const teksHalaman = (document.querySelector("main")?.innerText ?? "").replace(/[ \t]+/g, " ");
          const annot = document.querySelectorAll("[data-design-review],[data-review],[data-annot],[class*='design-review'],[class*='annot'],[class^='catatan'],[class*=' catatan']").length + [...document.querySelectorAll(".tag")].filter((e) => /^\s*Baru\s*$/i.test(e.textContent ?? "")).length;
          return { lebar_dok: document.documentElement.scrollWidth, lebar_jendela: window.innerWidth, jumlah: rows.length, rows, tanpa_tautan_teks: [...document.querySelectorAll("main .pin-baris-tautan-teks")].map((e) => (e.textContent ?? "").replace(/\s+/g, " ").trim()), teks_halaman: teksHalaman, annotasi: annot, rataKananChevron: [...new Set(rows.filter((r) => r.chevron).map((r) => r.chevron.kanan_dari_baris))], bagian_ke: [...document.querySelectorAll("[data-bagian-ke]")].length };
        });
        const biasa = await ukur();
        await j.page.emulateMedia({ forcedColors: "active" }); await j.page.waitForTimeout(250);
        const paksa = await j.page.evaluate(() => { const a = [...document.querySelectorAll("main a[href^='/konfigurasi']")].filter((x) => x.getBoundingClientRect().height > 0); return a.map((x) => { const sv = [...x.querySelectorAll("svg")].filter((v) => v.getBoundingClientRect().width > 0); const v = sv[sv.length - 1]; const st = v ? getComputedStyle(v) : null; return { ada_chevron: !!v, stroke: st?.stroke ?? null, display: st?.display ?? null, w: v ? Math.round(v.getBoundingClientRect().width) : 0 }; }); });
        await j.page.emulateMedia({ forcedColors: "none" });
        await j.page.emulateMedia({ media: "print" }); await j.page.waitForTimeout(250);
        const cetak = await j.page.evaluate(() => ({ lebar_dok: document.documentElement.scrollWidth, lebar_jendela: window.innerWidth, terpotong: [...document.querySelectorAll("main a[href^='/konfigurasi']")].filter((a) => a.scrollWidth > a.clientWidth + 1).length, jumlah: [...document.querySelectorAll("main a[href^='/konfigurasi']")].filter((a) => a.getBoundingClientRect().height > 0).length }));
        await j.page.emulateMedia({ media: "screen" });
        // keyboard: tab to the first, a middle and the last row; the focus ring (outline) must lie inside the row box
        const tautan = j.page.locator("main a[href^='/konfigurasi']");
        const n = await tautan.count(); const ring = [];
        for (const i of [0, Math.floor(n / 2), n - 1]) { if (n === 0) break; const a = tautan.nth(i); await a.scrollIntoViewIfNeeded().catch(() => {}); await a.focus(); await j.page.keyboard.press("Shift+Tab"); await j.page.keyboard.press("Tab"); ring.push(await j.page.evaluate(() => { const e = document.activeElement; const st = getComputedStyle(e); const r = e.getBoundingClientRect(); return { href: e.getAttribute("href"), garis: st.outlineStyle + " " + st.outlineWidth, offset: st.outlineOffset, kotak: { kiri: Math.round(r.left), kanan: Math.round(r.right) }, jendela: window.innerWidth }; })); }
        await foto("d1k-" + pers);
        // whole-row click: the far right edge of the first row leads to the row's address
        let klik = null;
        if (n > 0) { klik = []; for (const [i, pos] of [[0, "kanan"], [0, "tengah"], [1, "kanan"]]) { await ke("/konfigurasi"); await j.page.waitForTimeout(500); const a = j.page.locator("main a.pin-baris-tautan, main a[data-bagian-ke]").nth(i); if (!(await a.count())) continue; const href = await a.getAttribute("href"); const b = await a.boundingBox(); await j.page.mouse.click(pos === "kanan" ? b.x + b.width - 3 : b.x + b.width / 2, b.y + b.height / 2); await tunggu(); await j.page.waitForTimeout(500); const u = new URL(j.page.url()); klik.push({ baris: i, di: pos, dari: href, ke: u.pathname + u.search, judul: ((await j.page.locator("h1").first().textContent().catch(() => "")) ?? "").replace(/\s+/g, " ").trim().slice(0, 50) }); } }
        data("biasa", biasa); data("paksa", paksa); data("cetak", cetak); data("cincin", ring); data("klik_tepi_kanan", klik);
        const rk = biasa.rataKananChevron; const sebaran = rk.length ? Math.max(...rk) - Math.min(...rk) : null; const semuaKanan = rk.length === 0 ? false : sebaran <= 1; const tinggiOk = biasa.rows.filter((r) => r.chevron).every((r) => r.kotak.h >= 44); P.nyatakan("D1K-" + pers, "menu index: chevron at the same distance from the row's right edge on every row (spread " + sebaran + " px), every row >= 44 px, no overflow", biasa.jumlah > 0 && semuaKanan && tinggiOk && biasa.lebar_dok <= biasa.lebar_jendela && biasa.annotasi === 0, { sebaran, jumlah: biasa.jumlah, lebar_dok: biasa.lebar_dok, lebar_jendela: biasa.lebar_jendela });
      });
    }
  }
  if (BAGIAN === "d2k") {
    // D2 walk: the decision card «Menunggu Anda» on its adopting pages, captured the same way on main at D2's base and on the D2 head, then compared (compare script outside this file)
    const HAL = [["smp.admin", false, "/konfigurasi"], ["pintar.admin1", true, "/konfigurasi"], ["w14.admin", false, "/konfigurasi"], ["smp.kepala", false, "/pimpinan"], ["smp.wakasek", false, "/pimpinan"], ["smp.guru8a", false, "/mengajar"], ["smp.guru8a", false, "/mengajar/*"], ["w14.admin", false, "/studio"], ["w14.admin", false, "/studio/integritas"], ["w14.guru", false, "/studio"], ["smp.guru8a", false, "/studio"], ["w16a.admin", false, "/konfigurasi"], ["w15.admin", false, "/konfigurasi"], ["w18.dekan", false, "/pimpinan"], ["w18.kaprodi", false, "/pimpinan"], ["w18.dekan", false, "/studio/integritas"], ["sd.admin", false, "/konfigurasi"], ["smp.wakasek", false, "/studio/integritas"]];
    let sebelum = "";
    for (const [pers, akhir, jalur] of HAL) {
      if (sebelum !== pers) { await keluar(j).catch(() => {}); globalThis.__pilihAkhir = akhir; await masuk(j, pers, tunggu); sebelum = pers; }
      await j.langkah("D2K-" + pers + "-" + jalur, "the decision card on " + jalur + " as " + pers, async ({ foto, data }) => {
        let alamat = jalur;
        if (jalur.endsWith("/*")) { await ke("/mengajar"); const a = j.page.locator("main a[href^='/mengajar/']").first(); alamat = (await a.count()) ? await a.getAttribute("href") : "/mengajar"; }
        await ke(alamat); await j.page.waitForTimeout(800);
        const ukur = () => j.page.evaluate(() => {
          const R = (e) => { const r = e.getBoundingClientRect(); return { x: Math.round(r.left * 10) / 10, w: Math.round(r.width * 10) / 10, h: Math.round(r.height * 10) / 10, kanan: Math.round(r.right * 10) / 10 }; };
          const sek = [...document.querySelectorAll("[data-menunggu-anda]")];
          const baris = sek.flatMap((se) => [...se.querySelectorAll("li[data-menunggu-jenis]")].map((li) => {
            const a = li.querySelector("a"); const sv = a ? [...a.querySelectorAll("svg")].filter((v) => v.getBoundingClientRect().width > 0) : []; const cv = sv[sv.length - 1];
            return { jenis: li.getAttribute("data-menunggu-jenis"), n: li.getAttribute("data-n"), teks: (li.textContent ?? "").replace(/\s+/g, " ").trim(), tautan: a ? a.getAttribute("href") : null, kelas_tautan: a ? (a.className ?? "").toString().slice(0, 50) : null, kotak: a ? R(a) : R(li), chevron: cv ? { aria_hidden: cv.getAttribute("aria-hidden") ?? cv.closest("[aria-hidden]")?.getAttribute("aria-hidden") ?? null, kanan_dari_baris: Math.round((a.getBoundingClientRect().right - cv.getBoundingClientRect().right) * 10) / 10 } : null };
          }));
          const kosong = [...document.querySelectorAll("[data-menunggu-kosong]")].map((e) => (e.textContent ?? "").replace(/\s+/g, " ").trim());
          const cetakKelas = sek.map((se) => se.className.toString());
          const main = document.querySelector("main"); const teks = (main?.innerText ?? "").replace(/[ \t]+/g, " ");
          const annot = document.querySelectorAll("[data-design-review],[data-review],[data-annot],[class*='design-review'],[class*='annot'],[class^='catatan'],[class*=' catatan']").length + [...document.querySelectorAll(".tag")].filter((e) => /^\s*Baru\s*$/i.test(e.textContent ?? "")).length;
          return { url: location.pathname + location.search, bagian: sek.length, baris, kosong, cetakKelas, judul: [...document.querySelectorAll("[data-menunggu-anda] h2, [data-menunggu-anda] h3")].map((e) => (e.textContent ?? "").trim()), garis_pimpinan: [...document.querySelectorAll("main p")].map((p) => (p.textContent ?? "").replace(/\s+/g, " ").trim()).filter((x) => /menunggu Anda|waiting for you/i.test(x)).slice(0, 3), lebar_dok: document.documentElement.scrollWidth, lebar_jendela: window.innerWidth, teks_halaman: teks, annotasi: annot, h_scroll: document.documentElement.scrollWidth > window.innerWidth };
        });
        const biasa = await ukur();
        await j.page.emulateMedia({ media: "print" }); await j.page.waitForTimeout(250);
        const cetak = await j.page.evaluate(() => ({ terlihat: [...document.querySelectorAll("[data-menunggu-anda]")].filter((e) => e.getBoundingClientRect().height > 0).length }));
        await j.page.emulateMedia({ media: "screen" });
        await j.page.emulateMedia({ forcedColors: "active" }); await j.page.waitForTimeout(250);
        const paksa = await j.page.evaluate(() => [...document.querySelectorAll("[data-menunggu-anda] li a svg")].filter((v) => v.getBoundingClientRect().width > 0).map((v) => getComputedStyle(v).stroke));
        await j.page.emulateMedia({ forcedColors: "none" });
        await foto("d2k-" + pers + "-" + jalur.replace(/[^a-z]/g, ""));
        data("biasa", biasa); data("cetak", cetak); data("paksa", paksa);
        const rk = biasa.baris.filter((b) => b.chevron).map((b) => b.chevron.kanan_dari_baris); const sebaran = rk.length ? Math.max(...rk) - Math.min(...rk) : 0;
        P.nyatakan("D2K-" + pers + "-" + jalur, "card captured (" + biasa.baris.length + " rows, chevron spread " + sebaran + " px)", sebaran <= 1 && !biasa.h_scroll && biasa.annotasi === 0 && biasa.baris.filter((b) => b.chevron).every((b) => b.kotak.h >= 44) && (jalur !== "/pimpinan" || biasa.garis_pimpinan.length === 0) && new Set(biasa.baris.map((b) => b.jenis)).size === biasa.baris.length, { baris: biasa.baris.length, sebaran, bagian: biasa.bagian, garis_pimpinan: biasa.garis_pimpinan });
      });
    }
  }
  if (BAGIAN === "s2bl") {
    // S2b walk: the leader's pages (Pimpinan, its nodes, class views via the Dekan summary, students), crawled the same way on main at S2b's base and on the S2b head, then compared (compare script outside this file)
    const PERS = [["smp.kepala", false], ["smp.wakasek", false], ["w18.dekan", false], ["w18.kaprodi", false], ["smp.admin", false], ["smp.guru8a", false]];
    const KATA_SEBAB = /terlalu sedikit|belum cukup murid|too few|not enough (students|learners)|dipindah|moved|lebih dari satu (tes|ujian)|more than one test|satu kelas (terlalu|too)/i;
    for (const [pers, akhir] of PERS) {
      await keluar(j).catch(() => {}); globalThis.__pilihAkhir = akhir; await masuk(j, pers, tunggu);
      await j.langkah("S2BL-" + pers, "the leader pages as " + pers, async ({ foto, data }) => {
        const norm = (u) => u.replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "<id>");
        const halaman = [];
        const ukur = async (alamat) => {
          await ke(alamat); await j.page.waitForTimeout(700);
          return j.page.evaluate(() => {
            const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim();
            const main = document.querySelector("main"); const teks = (main?.innerText ?? "").replace(/[ \t]+/g, " ");
            const tujuan = [...document.querySelectorAll("[data-baris-tujuan]")].map((e) => ({ teks: rapi(e.textContent), tertahan: e.hasAttribute("data-belum-dapat") }));
            const kalimat = [...document.querySelectorAll("[data-blok-kalimat]")].map((e) => rapi(e.textContent));
            const lama = [...document.querySelectorAll("[data-tertahan],[data-ditahan],[data-lk-tiada]")].map((e) => rapi(e.textContent));
            const baris = [...document.querySelectorAll("main a.pin-baris-tautan")].map((a) => { const sv = [...a.querySelectorAll("svg")].filter((v) => v.getBoundingClientRect().width > 0); const cv = sv[sv.length - 1]; return { teks: rapi(a.textContent).slice(0, 80), href: a.getAttribute("href"), h: Math.round(a.getBoundingClientRect().height), kanan: cv ? Math.round((a.getBoundingClientRect().right - cv.getBoundingClientRect().right) * 10) / 10 : null, aria: cv ? (cv.getAttribute("aria-hidden") ?? cv.closest("[aria-hidden]")?.getAttribute("aria-hidden")) : null }; });
            const annot = document.querySelectorAll("[data-design-review],[data-review],[data-annot],[class*='design-review'],[class*='annot'],[class^='catatan'],[class*=' catatan']").length + [...document.querySelectorAll(".tag")].filter((e) => /^\s*Baru\s*$/i.test(e.textContent ?? "")).length;
            return { url: location.pathname + location.search, h1: rapi(document.querySelector("h1")?.textContent), tujuan, kalimat, lama, baris, bagian: document.querySelectorAll(".pin-bagian").length, bagian_h: [...document.querySelectorAll(".pin-bagian-judul")].map((e) => e.tagName + ":" + rapi(e.textContent)), huruf: [...document.querySelectorAll(".pin-bagian-huruf")].map((e) => ({ t: rapi(e.textContent), aria_hidden: e.getAttribute("aria-hidden"), baca: rapi(e.getAttribute("aria-label") ?? e.closest(".pin-bagian")?.querySelector(".sr-only,.pin-sr")?.textContent) })), eyebrow: [...document.querySelectorAll(".pin-bagian-eyebrow")].map((e) => rapi(e.textContent)), progress: document.querySelectorAll("[role=progressbar],progress").length, kotak_baris: document.querySelectorAll("[data-kotak],[data-box]").length, annotasi: annot, h_scroll: document.documentElement.scrollWidth > window.innerWidth, teks_halaman: teks, tautan: [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).filter((h) => h && h.startsWith("/")) };
          });
        };
        const cetakUkur = async () => { await j.page.emulateMedia({ media: "print" }); await j.page.waitForTimeout(250); const c = await j.page.evaluate(() => ({ bagian_terlihat: [...document.querySelectorAll(".pin-bagian")].filter((e) => e.getBoundingClientRect().height > 0).length, bagian: document.querySelectorAll(".pin-bagian").length, judul_terlihat: [...document.querySelectorAll(".pin-bagian-judul")].filter((e) => e.getBoundingClientRect().height > 0).length, terpotong: [...document.querySelectorAll("main li, main p")].filter((e) => e.scrollWidth > e.clientWidth + 1).length, lebar: document.documentElement.scrollWidth, jendela: window.innerWidth })); await j.page.emulateMedia({ media: "screen" }); return c; };
        const awal = await ukur("/pimpinan"); halaman.push(awal);
        const simpul = [...new Set(awal.tautan.filter((h) => /^\/pimpinan\/[0-9a-f-]{36}$/.test(h)))].slice(0, 14);
        const ringkas = [...new Set(awal.tautan.filter((h) => h.startsWith("/dekan/ringkasan")))].slice(0, 3);
        const dikunjungi = new Set(); const antre = [...simpul, ...ringkas];
        while (antre.length && halaman.length < 28) {
          const h = antre.shift(); if (dikunjungi.has(h)) continue; dikunjungi.add(h);
          const p = await ukur(h); if (/^\/dekan\/ringkasan/.test(h)) p.cetak = await cetakUkur(); halaman.push(p);
          for (const x of p.tautan) { if ((/^\/pimpinan\/[0-9a-f-]{36}$/.test(x) || /^\/dekan\/ringkasan\?simpul=[0-9a-f-]{36}&dari=pimpinan$/.test(x)) && !dikunjungi.has(x) && !antre.includes(x)) antre.push(x); }
          for (const h2 of [...new Set(p.tautan.filter((x) => /^\/pimpinan\/[0-9a-f-]{36}\/(murid|soal)$|^\/dekan\/ringkasan\?/.test(x)))].slice(0, 3)) { if (!halaman.some((q) => q.url === h2)) halaman.push(await ukur(h2)); }
        }
        if (pers === "smp.admin") { const rg = await ukur("/dekan/ringkasan"); rg.cetak = await cetakUkur(); halaman.push(rg, await ukur("/pendataan")); }
        await foto("s2bl-" + pers);
        const rangkum = halaman.map((p) => ({ enrol: /Murid di kelas ini sekarang|Students in this class now|Students enrolled in this class/i.test(p.teks_halaman), jalur: norm(p.url), huruf: p.huruf, eyebrow: p.eyebrow, cetak: p.cetak ?? null, url: p.url, h1: p.h1, tujuan_n: p.tujuan.length, tertahan_n: p.tujuan.filter((x) => x.tertahan).length, kalimat_n: p.kalimat.length, tujuan: p.tujuan.map((x) => x.teks), kalimat: p.kalimat, lama: p.lama, baris: p.baris, bagian: p.bagian, bagian_h: p.bagian_h, progress: p.progress, kotak: p.kotak_baris, annotasi: p.annotasi, h_scroll: p.h_scroll, sebab: (KATA_SEBAB.exec(p.tujuan.filter((x) => x.tertahan).map((x) => x.teks).concat(p.kalimat).join(" | ")) ?? [null])[0], angka_di_tertahan: p.tujuan.filter((x) => x.tertahan && /\d/.test(x.teks.replace(/^[^.]*\./, ""))).map((x) => x.teks), teks_halaman: p.teks_halaman }));
        data("halaman", rangkum);
        const bad = rangkum.filter((p) => p.h_scroll || p.annotasi || p.sebab || p.angka_di_tertahan.length || p.enrol);
        P.nyatakan("S2BL-" + pers, "leader pages crawled (" + rangkum.length + " pages); no overflow, no annotation, no cause wording, no digits in withheld rows, one block sentence at most per block", rangkum.length > 0 && bad.length === 0, { halaman: rangkum.length, tertahan: rangkum.reduce((a, p) => a + p.tertahan_n, 0), tujuan_max: Math.max(0, ...rangkum.map((p) => p.tujuan_n)), merah: bad.map((p) => ({ jalur: p.jalur, h_scroll: p.h_scroll, annotasi: p.annotasi, sebab: p.sebab, angka: p.angka_di_tertahan, kalimat_n: p.kalimat_n })) });
      });
    }
  }
  if (BAGIAN === "s2bm") {
    // S2b walk (spec section 4): one response for a wrong class id, class views identical for the nobody and one-learner classes, screen-reader read of a lettered section, readiness block neutral and its sentence once, focus rings, reduced motion, print per page
    const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;
    const lingkup = async (pers, akhir) => {
      await keluar(j).catch(() => {}); globalThis.__pilihAkhir = akhir; await masuk(j, pers, tunggu);
      await ke("/pimpinan"); await j.page.waitForTimeout(600);
      const sch = await j.page.evaluate(() => [...new Set([...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).filter((h) => /^\/pimpinan\/[0-9a-f-]{36}$/.test(h)))]);
      let semua = [...sch];
      for (const h of sch.slice(0, 2)) { await ke(h); await j.page.waitForTimeout(600); semua = semua.concat(await j.page.evaluate(() => [...new Set([...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).filter((x) => /^\/pimpinan\/[0-9a-f-]{36}$/.test(x)))])); }
      return [...new Set(semua)];
    };
    const baca1 = async (alamat) => { const r = await j.page.goto(APP + alamat, { waitUntil: "load" }).catch(() => null); await j.page.waitForTimeout(700); return j.page.evaluate((st) => ({ status: st, url: location.pathname + location.search, h1: (document.querySelector("h1")?.textContent ?? "").replace(/\s+/g, " ").trim(), teks: (document.querySelector("main")?.innerText ?? document.body.innerText).replace(/\s+/g, " ").replace(/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g, "<id>").trim() }), r ? r.status() : null); };
    let wakasekLingkup = [], kepalaLingkup = [], bootLingkup = [];
    await j.langkah("S2BM-LINGKUP", "the scope nodes each leader sees", async ({ data }) => {
      kepalaLingkup = await lingkup("smp.kepala", false); wakasekLingkup = await lingkup("smp.wakasek", false); bootLingkup = await lingkup("w18.dekan", false);
      data("kepala", kepalaLingkup.length); data("wakasek", wakasekLingkup.length); data("boot", bootLingkup.length);
      P.nyatakan("S2BM-LINGKUP", "scope lists read", kepalaLingkup.length > 0 && bootLingkup.length > 0, { kepala: kepalaLingkup.length, wakasek: wakasekLingkup.length, boot: bootLingkup.length });
    });
    await j.langkah("S2BM-ID-SALAH", "a wrong class id gives one response: another school's node, an out-of-scope node and a nonexistent id", async ({ foto, data }) => {
      await keluar(j).catch(() => {}); globalThis.__pilihAkhir = false; await masuk(j, "smp.wakasek", tunggu);
      const luar = kepalaLingkup.find((h) => !wakasekLingkup.includes(h));
      const lain = bootLingkup.find((h) => !kepalaLingkup.includes(h));
      const tiada = "/pimpinan/00000000-0000-4000-8000-000000000001";
      const hasil = { sekolahLain: lain ? await baca1(lain) : null, diLuarLingkup: luar ? await baca1(luar) : null, tidakAda: await baca1(tiada) };
      data("hasil", hasil); data("luar_ada", !!luar);
      const s = Object.values(hasil).filter(Boolean); const sama = s.length >= 2 && s.every((x) => x.teks === s[0].teks && x.h1 === s[0].h1 && x.status === s[0].status);
      P.nyatakan("S2BM-ID-SALAH", "the responses for another school's node, an out-of-scope node and a nonexistent id are identical (status, heading, text)", sama, { diuji: s.length, status: s.map((x) => x.status), h1: s.map((x) => x.h1), teks_awal: s.map((x) => x.teks.slice(0, 90)) });
    });
    for (const [pers, akhir] of [["w18.dekan", false], ["smp.kepala", false]]) {
      await keluar(j).catch(() => {}); globalThis.__pilihAkhir = akhir; await masuk(j, pers, tunggu);
      await j.langkah("S2BM-KELAS-" + pers, "class views for the nobody and the one-learner class as " + pers + ": same text apart from the class name", async ({ foto, data }) => {
        await ke("/pimpinan"); const sch = await j.page.evaluate(() => [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).find((h) => /^\/pimpinan\/[0-9a-f-]{36}$/.test(h)));
        if (!sch) { P.nyatakan("S2BM-KELAS-" + pers, "node found", false, {}); return; }
        await ke(sch); await j.page.waitForTimeout(600);
        const anak = await j.page.evaluate(() => [...new Set([...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).filter((x) => /^\/pimpinan\/[0-9a-f-]{36}$/.test(x)))]);
        const kelas = []; 
        for (const h of anak.slice(0, 10)) { await ke(h); await j.page.waitForTimeout(500); kelas.push(await j.page.evaluate(() => ({ url: location.pathname, h1: (document.querySelector("h1")?.textContent ?? "").replace(/\s+/g, " ").trim(), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").trim(), tujuan: document.querySelectorAll("[data-baris-tujuan]").length, tertahan: document.querySelectorAll("[data-belum-dapat]").length, ditahan: [...document.querySelectorAll("[data-tertahan],[data-ditahan],[data-lk-tiada]")].map((e) => (e.textContent ?? "").replace(/\s+/g, " ").trim()) }))); }
        data("kelas", kelas.map((k) => ({ ...k, teks: k.teks.slice(0, 1200) })));
        const tanpaNama = (k) => k.teks.split(k.h1).join("").replace(/\d+/g, "#");
        const pola = new Map(); for (const k of kelas) { const kk = k.ditahan.join(" | ") || "(none)"; pola.set(kk, (pola.get(kk) ?? 0) + 1); }
        const KELASNAMA = /^\d+[A-Z]\b/;
        const kartuMurid = (k) => { const m = k.teks.match(/\bMurid\b(.*?)(Capaian kompetensi|Capaian)/s) ?? k.teks.match(/\bStudents\b(.*?)(Competency|Competence|Achievement)/s); return m ? m[1].replace(k.h1, "<K>").replace(/\s+/g, " ").trim() : null; };
        const hitung = kelas.map((k) => ({ h1: k.h1, ditahan: k.ditahan, kelas: KELASNAMA.test(k.h1), kartu_murid: kartuMurid(k)?.slice(0, 160) ?? null, ada_angka_peserta: KELASNAMA.test(k.h1) && /(Sekarang|Now|So far)\s+\d+\s+(murid|students)|\d+\s+(murid|students)[;,]?\s+(perlu|needs)|di kelas ini|in this class/i.test(k.teks) }));
        const kartuKelas = hitung.filter((x) => x.kelas).map((x) => x.kartu_murid); const kartuSama = new Set(kartuKelas).size <= 1;
        const beda = [...new Set(kelas.flatMap((k) => k.ditahan))];
        P.nyatakan("S2BM-KELAS-" + pers, "class views: withheld lines identical for every class, no participant count (" + kelas.length + " class pages read)", kelas.length > 0 && beda.length <= 1 && hitung.every((x) => !x.ada_angka_peserta) && kartuSama, { kelas: hitung, ragam_kalimat_tertahan: beda, kartu_murid_sama_di_semua_kelas: kartuSama });
      });
    }
    await keluar(j).catch(() => {}); globalThis.__pilihAkhir = false; await masuk(j, "w18.dekan", tunggu);
    await j.langkah("S2BM-BACA-LAYAR", "screen-reader read of a lettered section; readiness block; focus rings; reduced motion; print", async ({ foto, data }) => {
      await ke("/pimpinan"); await j.page.waitForTimeout(800);
      const snap = []; const bagian = j.page.locator(".pin-bagian");
      const nb = await bagian.count();
      for (let i = 0; i < Math.min(nb, 3); i++) snap.push(await bagian.nth(i).ariaSnapshot().catch((e) => "ERR " + e.message));
      const huruf = await j.page.evaluate(() => [...document.querySelectorAll(".pin-bagian")].map((sec) => { const h = sec.querySelector(".pin-bagian-judul"); const hr = sec.querySelector(".pin-bagian-huruf"); return { huruf: (hr?.textContent ?? "").trim(), huruf_aria_hidden: hr?.getAttribute("aria-hidden") ?? null, judul: (h?.textContent ?? "").replace(/\s+/g, " ").trim(), nama_judul: h?.getAttribute("aria-label") ?? null, label_section: sec.getAttribute("aria-label") ?? sec.getAttribute("aria-labelledby"), sr: [...sec.querySelectorAll(".sr-only,.pin-sr-only,[class*='sr-']")].map((e) => (e.textContent ?? "").trim()).slice(0, 3) }; }));
      const nyaring = snap.some((x) => /Bagian A|Section A/i.test(x)) || huruf.some((x) => /Bagian A|Section A/i.test([x.judul, x.nama_judul, ...x.sr].join(" ")));
      // readiness block
      const kesiapan = await j.page.evaluate(() => { const e = document.querySelector(".pin-kesiapan"); if (!e) return null; const st = getComputedStyle(e); const info = getComputedStyle(document.documentElement).getPropertyValue("--status-info-soft").trim(); const bg = st.backgroundColor; const kal = (e.innerText).split(/(?<=\.)\s+/).map((x) => x.trim()).filter((x) => x.length > 25); const dobel = kal.filter((x, i) => kal.indexOf(x) !== i); return { bg, info_soft_token: info, teks: (e.innerText ?? "").replace(/\s+/g, " ").slice(0, 400), kalimat_ganda: dobel, jumlah_kalimat_catatan: (document.querySelector("main")?.innerText.match(/Belum dapat disimpulkan bukan hasil yang buruk|Not being able to conclude yet is not a bad result|not a bad result/gi) ?? []).length }; });
      // focus rings: tab through up to 30 stops; the ring must lie inside the viewport and not be cut by an overflow ancestor
      const cincin = []; await j.page.evaluate(() => document.body.focus());
      for (let i = 0; i < 30; i++) { await j.page.keyboard.press("Tab"); cincin.push(await j.page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const st = getComputedStyle(e); const r = e.getBoundingClientRect(); const lebar = parseFloat(st.outlineWidth) || 0; const off = parseFloat(st.outlineOffset) || 0; const ring = { kiri: r.left - off - lebar, kanan: r.right + off + lebar, atas: r.top - off - lebar, bawah: r.bottom + off + lebar }; let dipotong = null; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s2 = getComputedStyle(a); if (/(hidden|clip|auto|scroll)/.test(s2.overflowX + s2.overflowY)) { const ar = a.getBoundingClientRect(); if (ring.kiri < ar.left - 0.5 || ring.kanan > ar.right + 0.5) { dipotong = a.className.toString().slice(0, 40) || a.tagName; break; } } } return { el: e.tagName + (e.getAttribute("href") ? "[" + e.getAttribute("href").slice(0, 30) + "]" : ""), garis: st.outlineStyle, lebar, dipotong, luar_jendela: ring.kiri < -0.5 || ring.kanan > window.innerWidth + 0.5 }; })); }
      const bocor = cincin.filter((x) => x && (x.dipotong || x.luar_jendela || x.garis === "none" || x.lebar === 0));
      // reduced motion
      await j.page.emulateMedia({ reducedMotion: "reduce" }); await ke("/pimpinan"); await j.page.waitForTimeout(600);
      const gerak = await j.page.evaluate(() => ({ animasi: document.getAnimations().filter((a) => a.playState === "running").length }));
      await j.page.emulateMedia({ reducedMotion: "no-preference" });
      // the ring on the buttons inside .pin-sesi-ket, looked at (screenshot) and measured
      const sesi = j.page.locator(".pin-sesi-ket button").first(); let cincinSesi = null;
      if (await sesi.count()) { await sesi.scrollIntoViewIfNeeded().catch(() => {}); await sesi.focus(); await j.page.keyboard.press("Shift+Tab"); await j.page.keyboard.press("Tab"); cincinSesi = await j.page.evaluate(() => { const e = document.activeElement; const st = getComputedStyle(e); const r = e.getBoundingClientRect(); let dipotong = null; const ring = { kiri: r.left - 2, kanan: r.right + 2 }; for (let a = e.parentElement; a && a !== document.body; a = a.parentElement) { const s2 = getComputedStyle(a); if (/(hidden|clip|auto|scroll)/.test(s2.overflowX + s2.overflowY)) { const ar = a.getBoundingClientRect(); if (ring.kiri < ar.left - 0.5 || ring.kanan > ar.right + 0.5) { dipotong = a.className.toString().slice(0, 40); break; } } } return { el: e.tagName, dalam_sesi: !!e.closest(".pin-sesi-ket"), garis: st.outlineStyle + " " + st.outlineWidth, dipotong }; }); await foto("s2bm-ring-sesi"); }
      data("cincin_sesi", cincinSesi);
      data("snap", snap); data("huruf", huruf); data("kesiapan", kesiapan); data("cincin", cincin); data("gerak", gerak);
      P.nyatakan("S2BM-BACA-LAYAR", "a lettered section announces «Bagian A» / «Section A»; readiness neutral and its sentence once; focus rings whole; no running animation under reduced motion", nyaring && kesiapan !== null && kesiapan.bg !== kesiapan.info_soft_token && kesiapan.kalimat_ganda.length === 0 && bocor.length === 0 && gerak.animasi === 0 && !(cincinSesi && cincinSesi.dipotong), { nyaring, huruf: huruf.slice(0, 5), kesiapan, ring_bocor: bocor.slice(0, 5), gerak, snap0: (snap[0] ?? "").slice(0, 300) });
    });
  }
  if (BAGIAN === "s3a") {
    // S3a walk: the teacher pages as the educator of every class state, then the readers (leader without grant, both roles), then the leader's class report
    const GURU = { email: "siklus-guru@synthetic.pintar.test", password: "Sintetis-SiklusGuru-11!" };
    const KADEP = { email: "siklus-kaprodi@synthetic.pintar.test", password: "Sintetis-SiklusKaprodi-22!" };
    const UUID = /[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}/g;
    const D3 = dunia();
    const id3 = (k) => String(D3[k] ?? "").replace(/"/g, "");
    const kelasSemua = baca("select n.id||'|'||n.name from public.org_nodes n join public.classes c on c.node_id = n.id join public.institutions i on i.id = n.institution_id where i.name = 'Sekolah Sintetis Siklus' order by n.name").split("\n").filter(Boolean).map((l) => l.split("|"));
    const NAMA = new Map(kelasSemua.map(([a, b]) => [a, b]));
    const KEADAAN = [["tanpa_tugas", "s3a.tanpa_tugas"], ["dijadwalkan", "s3a.dijadwalkan"], ["dibuka_belum", "s3a.dibuka_belum"], ["dibuka_semua", "s3a.dibuka_semua"], ["ditutup", "s3a.ditutup"], ["kosong", "s3a.kosong"], ["dua_peran", "s3a.dua_peran"], ["pengembangan", "s3a2.pengembangan"], ["kosong_bertugas", "s3a2.kosong_bertugas"]].map(([n, k]) => [n, id3(k)]).filter(([, v]) => v);
    for (const [id, nama] of kelasSemua) if (!nama.startsWith("S3a ") && !KEADAAN.some(([, v]) => v === id)) KEADAAN.push([/profes|PD|pengembangan/i.test(nama) ? "pd" : "siklus_" + nama.replace(/\W+/g, "_").slice(0, 16), id]);
    const ukur3 = async (alamat, bagianFoto) => {
      await ke(alamat); await j.page.waitForTimeout(700);
      const r = await j.page.evaluate(() => {
        const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim();
        const main = document.querySelector("main");
        const posisi = (sel) => { const e = document.querySelector(sel); if (!e) return null; const all = [...document.querySelectorAll("main *")]; return all.indexOf(e); };
        const kepala = [...document.querySelectorAll("[data-kepala]")];
        const sKepala = kepala[0] ? [...document.querySelectorAll("main *")].indexOf(kepala[0]) : null;
        const sMenunggu = posisi("[data-menunggu-anda]"); const sPemilih = posisi("[data-pemilih-kelas], .pin-pemilih-kelas, form[aria-label*='kelas' i]");
        const baris = [...document.querySelectorAll("main a.pin-baris-tautan")].map((a) => { const sv = [...a.querySelectorAll("svg")].filter((v) => v.getBoundingClientRect().width > 0); const cv = sv[sv.length - 1]; return { teks: rapi(a.textContent).slice(0, 60), href: a.getAttribute("href"), h: Math.round(a.getBoundingClientRect().height), kanan: cv ? Math.round((a.getBoundingClientRect().right - cv.getBoundingClientRect().right) * 10) / 10 : null, aria: cv ? (cv.getAttribute("aria-hidden") ?? cv.closest("[aria-hidden]")?.getAttribute("aria-hidden")) : null, tenang: a.hasAttribute("data-aksi-tenang") ? a.getAttribute("data-aksi-tenang") : null }; });
        const tally = [...document.querySelectorAll("[data-tally]")].map((e) => ({ aria_hidden: e.getAttribute("aria-hidden") ?? e.closest("[aria-hidden]")?.getAttribute("aria-hidden"), role: e.getAttribute("role") }));
        const annot = document.querySelectorAll("[data-design-review],[data-review],[data-annot],[class*='design-review'],[class*='annot'],[class^='catatan'],[class*=' catatan']").length + [...document.querySelectorAll(".tag")].filter((e) => /^\s*Baru\s*$/i.test(e.textContent ?? "")).length;
        return { url: location.pathname + location.search, h1: rapi(document.querySelector("h1")?.textContent), kepala: kepala.map((e) => rapi(e.textContent)), kepala_n: kepala.length, urutan: { kepala: sKepala, menunggu: sMenunggu, pemilih: sPemilih }, aksi_utama: [...document.querySelectorAll("[data-aksi-utama]")].map((e) => ({ v: e.getAttribute("data-aksi-utama"), teks: rapi(e.textContent).slice(0, 40), href: e.getAttribute("href") })), aksi_tenang: [...document.querySelectorAll("[data-aksi-tenang]")].map((e) => ({ v: e.getAttribute("data-aksi-tenang"), teks: rapi(e.textContent).slice(0, 40), href: e.getAttribute("href") })), tombol_pin_btn: document.querySelectorAll("main .pin-btn, main a.pin-btn").length, tally, progress: document.querySelectorAll("[role=progressbar],progress").length, bagian: [...document.querySelectorAll("section.pin-bagian")].map((sec) => { const h = sec.querySelector("h2,h3"); return (h?.tagName ?? "-") + ":" + rapi(h?.textContent).slice(0, 40); }), baris, annotasi: annot, h_scroll: document.documentElement.scrollWidth > window.innerWidth, pita: [...document.querySelectorAll("[data-pita]")].map((e) => ({ p: e.getAttribute("data-pita"), garis: getComputedStyle(e).outlineStyle + " " + getComputedStyle(e).outlineWidth + " | " + getComputedStyle(e).boxShadow.slice(0, 40) })), teks: rapi(main?.innerText).slice(0, 1400), judul_aksi_lama: rapi([...document.querySelectorAll("main .pin-btn")].map((b) => b.textContent).join(" | ")).slice(0, 200) };
      });
      if (bagianFoto) await bagianFoto(r);
      await j.page.emulateMedia({ media: "print" }); await j.page.waitForTimeout(150);
      r.cetak_kepala = await j.page.evaluate(() => [...document.querySelectorAll("[data-kepala]")].filter((e) => e.getBoundingClientRect().height > 0).length);
      await j.page.emulateMedia({ media: "screen" });
      return r;
    };
    await keluar(j).catch(() => {}); await masukEmail(j, GURU, "pribadi"); await lewatiTur(j).catch(() => {});
    await j.langkah("S3A-RUMAH", "the Mengajar home as the educator", async ({ foto, data }) => { const r = await ukur3("/mengajar"); data("rumah", r); await foto("s3a-rumah"); P.nyatakan("S3A-RUMAH", "home drawn (sections " + r.bagian.length + ", row-links " + r.baris.length + ")", r.bagian.length > 0 && !r.h_scroll && r.annotasi === 0, { bagian: r.bagian, baris: r.baris.length, h_scroll: r.h_scroll }); });
    for (const [kead, idk] of KEADAAN) {
      await j.langkah("S3A-KELAS-" + kead, "the class page as the educator, state " + kead + " (" + (NAMA.get(idk) ?? "") + ")", async ({ foto, data }) => {
        if (kead === "dua_peran") { P.nyatakan("S3A-KELAS-" + kead, "walked as the both-roles reader below", true, {}); return; }
        const r = await ukur3("/mengajar/" + idk); data("kelas", r); await foto("s3a-" + kead);
        const utama = r.aksi_utama.length, urutanOk = r.urutan.kepala !== null && (r.urutan.menunggu === null || r.urutan.menunggu < 0 || r.urutan.kepala < r.urutan.menunggu) && (r.urutan.pemilih === null || r.urutan.pemilih < 0 || r.urutan.kepala < r.urutan.pemilih);
        const adaPD = kead === "pd" || kead === "pengembangan"; const sebabKosong = adaPD ? r.kepala_n === 0 : r.kepala_n === 1; const penjagaOk = kead !== "kosong_bertugas" || /belum punya murid|no students yet/i.test((r.kepala[0] ?? ""));
        P.nyatakan("S3A-KELAS-" + kead, "headline once and first (" + r.kepala_n + "), one primary (" + utama + "), tally aria-hidden, no overflow, no annotation", sebabKosong && penjagaOk && (adaPD || urutanOk) && utama === 1 && r.tally.every((t) => t.aria_hidden === "true" && !t.role) && r.progress === 0 && !r.h_scroll && r.annotasi === 0 && r.baris.every((b) => b.h >= 44 && b.aria === "true"), { penjaga_ok: penjagaOk, kepala: r.kepala, utama: r.aksi_utama, tenang: r.aksi_tenang.map((x) => x.v), tally: r.tally, urutan: r.urutan, baris_pendek: r.baris.filter((b) => b.h < 44).map((b) => b.teks), pita: r.pita.slice(0, 3), lama: r.judul_aksi_lama });
      });
    }
    const subhalaman = ["siapkan", "uji-cepat", "uji-cepat/hasil", "siapa", "ulang", "umpan-balik", "langkah", "soal", "bukti"];
    const klsPatokan = KEADAAN.find(([k]) => k.startsWith("siklus_"))?.[1] ?? KEADAAN[0][1];
    const penug = (k, idk) => id3(k) || baca("select id from public.assessment_assignments where node_id = '" + idk + "' order by created_at limit 1");
    for (const [kead, idk, pen] of [["siklus", klsPatokan, penug("", klsPatokan)], ["siklus_post", klsPatokan, baca("select a.id from public.assessment_assignments a join public.assessment_definitions d on d.id = a.assessment_definition_id where a.node_id = '" + klsPatokan + "' and d.mode = 'POST_TEST' limit 1")], ["dibuka_semua", id3("s3a.dibuka_semua"), penug("s3a.dibuka_semua.penugasan", id3("s3a.dibuka_semua"))], ["ditutup", id3("s3a.ditutup"), penug("s3a.ditutup.penugasan", id3("s3a.ditutup"))], ["pengembangan", id3("s3a2.pengembangan"), penug("s3a2.pengembangan.penugasan", id3("s3a2.pengembangan"))], ["kosong", id3("s3a.kosong"), ""]].filter(([, v]) => v)) {
      await j.langkah("S3A-SUB-" + kead, "the sub-pages as the educator of " + kead, async ({ data }) => {
        const out = [];
        for (const sub of subhalaman) { const r = await ukur3("/mengajar/" + idk + "/" + sub + (pen ? "?penugasan=" + pen : "")); out.push({ sub, url: r.url, h1: r.h1, bagian: r.bagian, baris: r.baris.map((b) => ({ h: b.h, kanan: b.kanan, aria: b.aria })), pin_btn: r.tombol_pin_btn, annotasi: r.annotasi, h_scroll: r.h_scroll, teks: r.teks.slice(0, 500) }); }
        await ke("/mengajar/" + idk + "/siapa"); const orang = await j.page.evaluate(() => [...document.querySelectorAll("a[href*='/murid/']")].map((a) => a.getAttribute("href"))[0] ?? null);
        if (orang) { const r = await ukur3(orang); out.push({ sub: "murid", url: r.url, h1: r.h1, bagian: r.bagian, baris: r.baris.length, pin_btn: r.tombol_pin_btn, annotasi: r.annotasi, h_scroll: r.h_scroll, teks: r.teks.slice(0, 500) }); }
        data("sub", out);
        P.nyatakan("S3A-SUB-" + kead, "twelve-route pages drawn, no overflow, no annotation, row-links 44 px", out.every((o) => !o.h_scroll && o.annotasi === 0 && (Array.isArray(o.baris) ? o.baris.every((b) => b.h >= 44 && b.aria === "true") : true)), { halaman: out.map((o) => ({ sub: o.sub, h1: o.h1, bagian: o.bagian?.length, scroll: o.h_scroll })) });
      });
    }
    // readers
    const tanpaId = (t) => t.replace(UUID, "<id>");
    const dapat = async (alamat) => { const r = await j.page.context().request.get(APP + alamat, { maxRedirects: 0 }); const b = await r.text(); const lokasi = r.headers()["location"] ?? null; return { status: r.status(), lokasi: lokasi ? tanpaId(lokasi) : null, badan: tanpaId(b).replace(/<script[\s\S]*?<\/script>/g, "").replace(/\s+/g, " ").slice(0, 600) }; };
    await keluar(j).catch(() => {}); await masukEmail(j, KADEP, "pribadi"); await lewatiTur(j).catch(() => {});
    await j.langkah("S3A-PEMBACA-KADEP", "a head of department WITHOUT the educator grant asks for a class page and its bukti: the answer equals the answer for a nonexistent id", async ({ data }) => {
      await ke("/pimpinan"); await j.page.waitForTimeout(500); const kelas = klsPatokan; const tiada = "00000000-0000-4000-8000-000000000001"; const hasil = {};
      for (const sub of ["", "/bukti"]) { hasil["kelas" + sub] = await dapat("/mengajar/" + kelas + sub); hasil["tiada" + sub] = await dapat("/mengajar/" + tiada + sub); }
      data("hasil", hasil);
      const sama = (a, b) => a.status === b.status && a.lokasi === b.lokasi && a.badan === b.badan;
      P.nyatakan("S3A-PEMBACA-KADEP", "no-grant leader: class and nonexistent id give the same answer on the class page and on bukti", sama(hasil["kelas"], hasil["tiada"]) && sama(hasil["kelas/bukti"], hasil["tiada/bukti"]), { status: Object.fromEntries(Object.entries(hasil).map(([k, v]) => [k, v.status + " " + (v.lokasi ?? "")])) });
    });
    await j.langkah("S3A-PEMBACA-DUA", "a holder of both roles on S3a Dua peran: Mengelola context gives the 307 to the Mengajar chooser; Mengajar context gives the educator view", async ({ foto, data }) => {
      await ke("/pimpinan"); await j.page.waitForTimeout(500); const kelas = id3("s3a.dua_peran"); const mengelola = await dapat("/mengajar/" + kelas); const bukti = await dapat("/mengajar/" + kelas + "/bukti");
      data("mengelola", mengelola); data("mengelola_bukti", bukti);
      await ke("/?untuk=MENGAJAR&alasan=lain&lanjut=" + encodeURIComponent("/mengajar/" + kelas)); await j.page.waitForTimeout(800);
      const sesudah = await j.page.evaluate(() => ({ url: location.pathname + location.search, h1: (document.querySelector("h1")?.textContent ?? "").trim(), kepala: document.querySelectorAll("[data-kepala]").length }));
      data("setelah_pilih", sesudah); await foto("s3a-dua-peran");
      const r = await ukur3("/mengajar/" + kelas).catch(() => null); data("mengajar_konteks", r ? { url: r.url, h1: r.h1, kepala: r.kepala_n } : null);
      P.nyatakan("S3A-PEMBACA-DUA", "Mengelola context: 307 to the Mengajar chooser, no data; then the page is walked", mengelola.status === 307 && /untuk=MENGAJAR/.test(mengelola.lokasi ?? "") && bukti.status === 307, { mengelola: mengelola.status + " " + mengelola.lokasi, bukti: bukti.status, setelah_pilih: sesudah, mengajar_konteks: r ? { url: r.url, kepala: r.kepala_n, h1: r.h1 } : null });
    });
    await j.langkah("S3A-LAPORAN-PEMIMPIN", "the leader's class report through dari=pimpinan keeps the phrase alone: no headline, primary, quiet link or tally of the teacher's page", async ({ data }) => {
      const out = [];
      for (const [kead, idk] of [["siklus", klsPatokan], ["dibuka_semua", id3("s3a.dibuka_semua")]].filter(([, v]) => v)) { const r = await ukur3("/edukator/ringkasan?kelas=" + idk + "&dari=pimpinan"); out.push({ kead, url: r.url, h1: r.h1, kepala: r.kepala_n, utama: r.aksi_utama.length, tenang: r.aksi_tenang.length, tally: r.tally.length, pita: r.pita.slice(0, 3), teks: r.teks.slice(0, 400) }); }
      data("laporan", out);
      P.nyatakan("S3A-LAPORAN-PEMIMPIN", "leader's class report has no teacher blocks", out.length > 0 && out.every((o) => o.kepala === 0 && o.utama === 0 && o.tenang === 0 && o.tally === 0), { laporan: out.map((o) => ({ kead: o.kead, kepala: o.kepala, utama: o.utama, tenang: o.tenang, tally: o.tally, pita: o.pita })) });
    });
  }
  if (BAGIAN === "s3e") {
    // S3a row 4 (R9): the lowest band of the class distribution carries a 2 px ink outline, on the leader's class report (shared component)
    await keluar(j).catch(() => {}); await masuk(j, "w18.dekan", tunggu);
    await j.langkah("S3E-PITA", "the class distribution's bands as the Dean: outline on the lowest band", async ({ foto, data }) => {
      await ke("/pimpinan"); await j.page.waitForTimeout(600);
      const sch = await j.page.evaluate(() => [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).find((h) => /^\/pimpinan\/[0-9a-f-]{36}$/.test(h)));
      await ke(sch); await j.page.waitForTimeout(600);
      const kelas = await j.page.evaluate(() => [...new Set([...document.querySelectorAll("main a[href]")].map((a) => ({ h: a.getAttribute("href"), t: (a.textContent ?? "").trim() })).filter((x) => /^\/pimpinan\/[0-9a-f-]{36}$/.test(x.h)).map((x) => x.h + "|" + x.t))]);
      const hasil = [];
      for (const k of kelas) {
        const [h, nama] = k.split("|"); if (!/^8[PQ]/.test(nama)) continue;
        for (const alamat of [h, "/edukator/ringkasan?kelas=" + h.split("/").pop() + "&dari=pimpinan"]) {
          await ke(alamat); await j.page.waitForTimeout(700);
          const r = await j.page.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const pita = [...document.querySelectorAll("[data-pita]")].map((e) => { const st = getComputedStyle(e); return { p: e.getAttribute("data-pita"), garis: st.outlineStyle + " " + st.outlineWidth + " " + st.outlineColor, kotak: st.boxShadow.slice(0, 60), latar: st.backgroundColor, tepi: st.borderTopWidth + " " + st.borderTopStyle + " " + st.borderTopColor, lebar: Math.round(e.getBoundingClientRect().width) }; }); return { url: location.pathname + location.search, pita, aria_hidden: [...document.querySelectorAll(".pin-lk-pita-batang")].map((e) => e.getAttribute("aria-hidden") ?? e.closest("[aria-hidden]")?.getAttribute("aria-hidden")), legenda: rapi(document.querySelector(".pin-lk-pita-legenda, .pin-lk-pita")?.textContent).slice(0, 200) }; });
          hasil.push({ nama, ...r });
        }
      }
      await foto("s3e-pita"); data("hasil", hasil);
      const ada = hasil.filter((x) => x.pita.length > 0);
      P.nyatakan("S3E-PITA", "bands found (" + ada.length + " pages)", ada.length > 0, { hasil: hasil.map((x) => ({ nama: x.nama, url: x.url, pita: x.pita.map((q) => q.p + ":" + q.garis + "/" + q.tepi), aria: x.aria_hidden })) });
    });
  }
  if (BAGIAN === "s3b") {
    // S3b targeted walk (Second Eye, 381459fb6): the learner's certifying result (tally sentence first, bar after, attempt line, block 05), the PD participant's pages, the shared Bagian look (outline), the sertifikat sessionStorage line
    const KAPRODI = { email: "siklus-kaprodi@synthetic.pintar.test", password: "Sintetis-SiklusKaprodi-22!" };
    const bacaS3b = async () => j.page.evaluate(() => {
      const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const main = document.querySelector("main") ?? document.body;
      const judul = [...main.querySelectorAll("h1,h2,h3,h4")].map((h) => ({ d: Number(h.tagName[1]), t: rapi(h.textContent).slice(0, 70) }));
      let lompat = []; for (let i = 0; i < judul.length; i++) { const prev = i ? judul[i - 1].d : 0; if (judul[i].d > prev + 1) lompat.push(judul[i].t + " (h" + judul[i].d + " after h" + prev + ")"); }
      const h3luar = []; let h2sebelum = false; for (const h of judul) { if (h.d <= 2) h2sebelum = h.d === 2 || h2sebelum; if (h.d === 3 && !h2sebelum) h3luar.push(h.t); }
      const tally = main.querySelector("[data-hitungan]"); let urutan = null, bar = null;
      if (tally) {
        const kids = [...tally.children].map((e) => e.className.split(" ").filter((c) => /^pin-tally/.test(c))[0] + "@" + Math.round(e.getBoundingClientRect().top));
        urutan = kids; const tr = tally.querySelector("[data-tally-batang]"); const sp = tr?.querySelector("span");
        if (tr && sp) { const a = tr.getBoundingClientRect(), b = sp.getBoundingClientRect(); const cs = getComputedStyle(sp); bar = { track: Math.round(a.width * 10) / 10, isi: Math.round(b.width * 10) / 10, rasio: a.width ? Math.round((b.width / a.width) * 1000) / 1000 : null, lebih: b.width > a.width + 0.5, aria_hidden: tr.getAttribute("aria-hidden"), role: tr.getAttribute("role"), latar: cs.backgroundColor, benar: sp.style.getPropertyValue("--benar"), total: sp.style.getPropertyValue("--total"), inline_lebar: sp.style.width || "", tampil: cs.display !== "none" && a.height > 0, print_adjust: cs.printColorAdjust || cs.webkitPrintColorAdjust }; }
      }
      const syarat = [...main.querySelectorAll(".pin-syarat-baris")].map((r) => { const m = r.querySelector(".pin-syarat-tanda"); const cs = m ? getComputedStyle(m) : null; const bb = m?.getBoundingClientRect(); return { teks: rapi(r.textContent).slice(0, 140), tanda: m?.getAttribute("data-tanda"), w: bb && Math.round(bb.width), h: bb && Math.round(bb.height), cincin: cs && (cs.borderTopWidth + " " + cs.borderTopStyle + " " + cs.borderTopColor), latar: cs?.backgroundColor, aria_hidden: m?.getAttribute("aria-hidden") ?? m?.closest("[aria-hidden]")?.getAttribute("aria-hidden") }; });
      const teks = rapi(main.innerText);
      return { url: location.pathname + location.search, h1: rapi(main.querySelector("h1")?.textContent), judul, lompat, h3luar, n_h1: main.querySelectorAll("h1").length, kalimat: rapi(tally?.querySelector(".pin-tally-kalimat")?.textContent), catatan: rapi(tally?.querySelector("[data-percobaan-ke]")?.textContent), urutan, bar, syarat, ringkas: rapi(main.querySelector(".pin-syarat-ringkas")?.textContent), tanyakan: /Tanyakan|Ask/.test(teks), belum_dapat: /Uji Penguasaan ini belum dapat dikerjakan lagi|cannot be taken again/i.test(teks), h_scroll: document.documentElement.scrollWidth > window.innerWidth, teks: teks.slice(0, 1400) };
    });
    const tugasDari = async () => j.page.evaluate(() => [...new Set([...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).filter((h) => /^\/belajar\/[0-9a-f-]{36}$/.test(h)))]);
    const medan = async (nama, foto, data) => {
      // light, forced colours, print: the bar and the marks
      const keadaan = {};
      for (const [k, em] of [["terang", {}], ["paksa", { forcedColors: "active" }], ["cetak", { media: "print" }]]) {
        await j.page.emulateMedia({ forcedColors: "none", media: "screen" }); if (Object.keys(em).length) await j.page.emulateMedia(em); await j.page.waitForTimeout(250);
        keadaan[k] = await j.page.evaluate(() => { const sp = document.querySelector("[data-tally-batang] > span"), tr = document.querySelector("[data-tally-batang]"); const m = [...document.querySelectorAll(".pin-syarat-tanda")].map((e) => { const cs = getComputedStyle(e); return { tanda: e.getAttribute("data-tanda"), tepi: cs.borderTopWidth + " " + cs.borderTopStyle, latar: cs.backgroundColor, warna: cs.color }; });
          return { bar: sp && tr ? { w: Math.round(sp.getBoundingClientRect().width), track: Math.round(tr.getBoundingClientRect().width), latar: getComputedStyle(sp).backgroundColor, tepi_track: getComputedStyle(tr).borderTopWidth + " " + getComputedStyle(tr).borderTopStyle, adjust: getComputedStyle(sp).printColorAdjust || getComputedStyle(sp).webkitPrintColorAdjust } : null, tanda: m }; });
        if (k === "paksa") await foto(nama + "-paksa"); if (k === "cetak") await foto(nama + "-cetak");
      }
      await j.page.emulateMedia({ forcedColors: "none", media: "screen" }); data("media", keadaan); return keadaan;
    };
    const sapuHasil = async (kunci, masukFn) => {
      await keluar(j).catch(() => {}); await masukFn();
      await j.langkah(`S3B-${kunci}-beranda`, `${kunci}: home /belajar`, async ({ foto, data }) => { await ke("/belajar"); const r = await bacaS3b(); r.tugas = await tugasDari(); data("hal", r); await foto(`s3b-${kunci}-beranda`); P.nyatakan(`S3B-${kunci}-beranda`, `home drawn; headings ${r.judul.map((x) => "h" + x.d).join(",")}; h3 outside an h2: ${r.h3luar.length}; skipped levels: ${r.lompat.length}`, r.n_h1 === 1 && r.h3luar.length === 0 && r.lompat.length === 0 && !r.h_scroll, { judul: r.judul, h3luar: r.h3luar, lompat: r.lompat, tugas: r.tugas.length, teks: r.teks.slice(0, 300) }); });
      await ke("/belajar"); const tugas = await tugasDari();
      let n = 0;
      for (const t of tugas.slice(0, 4)) {
        n++;
        for (const sub of ["", "/hasil", "/lanjut", "/peta"]) {
          await j.langkah(`S3B-${kunci}-${n}${sub.replace("/", "-") || "-bab"}`, `${kunci}: ${t.slice(-6)}${sub}`, async ({ foto, data }) => {
            await ke(t + sub); const r = await bacaS3b(); data("hal", r); const md = await medan(`s3b-${kunci}-${n}${sub.replace("/", "-") || "-bab"}`, foto, data); await foto(`s3b-${kunci}-${n}${sub.replace("/", "-") || "-bab"}`);
            const ok = r.n_h1 === 1 && r.h3luar.length === 0 && r.lompat.length === 0 && !r.h_scroll;
            let urut = true; if (r.urutan) { const nm = r.urutan.map((x) => x.split("@")[0]); const ti = (c) => nm.indexOf(c); urut = ti("pin-tally-kalimat") === 0 && ti("pin-tally-batang") === 1 && (ti("pin-tally-catatan") === -1 || ti("pin-tally-catatan") === 2); }
            let rasioOk = true; if (r.bar && r.kalimat) { const m = r.kalimat.match(/(\d+)\D+(\d+)/); if (m) { const ex = Number(m[1]) / Math.max(1, Number(m[2])); rasioOk = Math.abs(r.bar.rasio - ex) < 0.01 && !r.bar.lebih && r.bar.inline_lebar === ""; } }
            P.nyatakan(`S3B-${kunci}-${n}${sub.replace("/", "-") || "-bab"}`, `${t.slice(-6)}${sub}: ${r.url}; tally ${r.kalimat ? "«" + r.kalimat + "»" : "none"}${r.bar ? " bar " + r.bar.rasio : ""}; syarat ${r.syarat.length}; belum_dapat ${r.belum_dapat}; tanyakan ${r.tanyakan}`, ok && urut && rasioOk, { url: r.url, h1: r.h1, judul: r.judul, kalimat: r.kalimat, catatan: r.catatan, urutan: r.urutan, bar: r.bar, syarat: r.syarat, ringkas: r.ringkas, belum_dapat: r.belum_dapat, tanyakan: r.tanyakan, h3luar: r.h3luar, lompat: r.lompat, urut, rasioOk, teks: r.teks.slice(0, 500) });
          });
        }
      }
    };
    const SERT = !!process.env.AUDIT_S3B_SERT;
    if (!SERT) await sapuHasil("rizky", () => masuk(j, "w5.murid", tunggu));
    if (!SERT) await sapuHasil("sinta", () => masuk(j, "w6.murid", tunggu));
    if (!SERT) await sapuHasil("pd", async () => { await masukEmail(j, KAPRODI, "pribadi"); await lewatiTur(j).catch(() => {}); });
    // the bar, probed: the two custom properties set on the live element (a PROBE, not a result): full, half, empty, and a count above the total
    { await keluar(j).catch(() => {}); await masuk(j, "w5.murid", tunggu);
    await j.langkah("S3B-PROBE", "bar probe: --benar/--total set on the live element", async ({ foto, data }) => {
      await ke("/belajar"); await j.page.waitForTimeout(600); const t = (await tugasDari())[0]; data("tugas", { t: t ?? null, url: j.page.url() }); if (t) await ke(t + "/hasil");
      data("sehat", await j.page.evaluate(() => ({ url: location.pathname, batang: document.querySelectorAll("[data-tally-batang]").length, hitungan: document.querySelectorAll("[data-hitungan]").length, teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 300) })));
      const r = await j.page.evaluate(() => { const sp = document.querySelector("[data-tally-batang] > span"), tr = document.querySelector("[data-tally-batang]"); if (!sp || !tr) return null; const out = []; for (const [b, tt] of [[2, 2], [1, 2], [0, 5], [7, 5], [3, 0]]) { sp.style.setProperty("--benar", String(b)); sp.style.setProperty("--total", String(tt)); out.push({ benar: b, total: tt, rasio: Math.round((sp.getBoundingClientRect().width / tr.getBoundingClientRect().width) * 1000) / 1000 }); } return out; });
      data("probe", r); const ok = !!r && r[0].rasio === 1 && r[1].rasio === 0.5 && r[2].rasio === 0 && r[3].rasio <= 1; P.nyatakan("S3B-PROBE", "bar by custom properties: 2/2, 1/2, 0/5, 7/5 (PROBE on the live element)", ok, { probe: r });
    }); }
    // Sharon's one line: a revoke or reissue pressed to success on /konfigurasi/sertifikat, then sessionStorage holds no «pintar:isian:» key
    if (SERT) { try { execFileSync("node", [join(dirname(fileURLToPath(import.meta.url)), "..", "dunia", "terbitkan.mjs")], { stdio: "pipe", encoding: "utf8", env: process.env }); } catch (e) { console.error("terbitkan.mjs failed: " + String(e.stdout ?? "").slice(-200) + String(e.stderr ?? e.message).slice(-200)); }
    await keluar(j).catch(() => {}); await masuk(j, "w14.admin", tunggu);
    await j.langkah("S3B-SERTIFIKAT", "revoke pressed to success; no pintar:isian: key left", async ({ foto, data }) => {
      const kunci = () => j.page.evaluate(() => Object.keys(sessionStorage).filter((k) => k.startsWith("pintar:isian:")));
      await ke("/konfigurasi/sertifikat"); const sebelum = await j.page.evaluate(() => ({ url: location.pathname + location.search, h1: document.querySelector("h1")?.textContent?.trim(), cabut: document.querySelectorAll("form[id^='cabut-']").length, ganti: document.querySelectorAll("form[id^='ganti-'], form[id^='terbit']").length, teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 400), tautan: [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).filter((h) => /sertifikat/.test(h)).slice(0, 6) }));
      data("sebelum", sebelum); await foto("s3b-sertifikat-0");
      // a certificate may need to be opened first
      let form = j.page.locator("form[id^='cabut-']").first();
      if (!(await form.count()) && sebelum.tautan.length) { await ke(sebelum.tautan.find((h) => /sertifikat\/[0-9a-f-]{8}/.test(h)) ?? sebelum.tautan[0]); form = j.page.locator("form[id^='cabut-']").first(); }
      if (!(await form.count())) { P.nyatakan("S3B-SERTIFIKAT", "a revoke form to press", false, { sebelum, catatan: "no revoke form found on the page; the walk could not press it" }); return; }
      await form.locator("textarea").fill("Sintetis: uji jalan S3b"); const dalamSimpan = await kunci();
      await form.locator("button.pin-bahaya").first().click(); await j.page.waitForTimeout(400);
      await j.page.locator("[data-konfirmasi-cabut] button.pin-bahaya-pasti").first().click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1200);
      const sesudah = await j.page.evaluate(() => ({ url: location.pathname + location.search, teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 400) })); const sisa = await kunci();
      data("sesudah", { ...sesudah, kunci_saat_diketik: dalamSimpan, kunci_sesudah: sisa }); await foto("s3b-sertifikat-1");
      P.nyatakan("S3B-SERTIFIKAT", "after the revoke succeeded no pintar:isian: key remains (keys while typing: " + dalamSimpan.length + ", after: " + sisa.length + ")", sisa.length === 0, { dalamSimpan, sisa, sesudah });
    }); }
  }
  if (BAGIAN === "s4k1" || BAGIAN === "s4u") {
    // Daisy S4-K1: what a primary-school learner's page shows for a HELD sitting (the seed's 5S learner; the sitting held by an account suspension that was lifted)
    const SD = { email: "siklus-email@synthetic.pintar.test", password: "Sintetis-SiklusEmail-84!" };
    const D4 = dunia(); const aa = String(D4["sd.penugasan"] ?? "").replace(/"/g, "");
    // reactivation rotates the password (akun_kunci): the learner recovers by the product's own «Lupa kata sandi», the code read from the local mail sink
    const MAIL = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324"; const BARU = "Sintetis-SiklusEmail-Pulih-85!"; const t0 = new Date(Date.now() - 1000);
    await keluar(j).catch(() => {}); await j.page.goto(`${APP}/masuk/lupa`, { waitUntil: "domcontentloaded" }).catch(() => {}); await tunggu();
    const jejak = [];
    const catatLayar = async (n) => jejak.push({ n, url: new URL(j.page.url()).pathname, teks: (await j.page.locator("main").innerText().catch(() => "")).replace(/\s+/g, " ").slice(0, 200) });
    await j.page.locator("#nama").fill(SD.email); await j.page.locator("#nama").press("Enter"); await tunggu(); await catatLayar("kirim");
    let kode = null; for (let i = 0; i < 20 && !kode; i++) { const r = await (await fetch(`${MAIL}/api/v1/search?query=${encodeURIComponent(`to:"${SD.email}"`)}`)).json().catch(() => ({})); const m = (r.messages ?? []).filter((x) => new Date(x.Created) > t0)[0]; if (m) { const d = await (await fetch(`${MAIL}/api/v1/message/${m.ID}`)).json(); kode = /class="pin-kode"[^>]*>([\d\s]+)</.exec(d.HTML ?? "")?.[1]?.replace(/\s+/g, "") ?? null; } if (!kode) await j.page.waitForTimeout(1000); }
    if (kode) { await j.page.locator("#kode").fill(kode); await j.page.locator("#kode").press("Enter"); await tunggu(); await catatLayar("kode");
      const sandi = j.page.locator("main input[type=password]"); const n = await sandi.count(); for (let i = 0; i < n; i++) await sandi.nth(i).fill(BARU); if (n) { await sandi.nth(n - 1).press("Enter"); await tunggu(); await j.page.waitForTimeout(1500); } await catatLayar("sandi"); }
    await j.langkah("S4K1-pulih", "the reactivated learner recovers the password", async ({ data }) => { data("jejak", jejak); P.nyatakan("S4K1-pulih", "recovery code read and a new password set", !!kode, { jejak }); });
    await keluar(j).catch(() => {}); await masukEmail(j, { email: SD.email, password: BARU }, "pribadi"); await lewatiTur(j).catch(() => {});
    const baca4 = async (alamat) => { await ke(alamat); await j.page.waitForTimeout(900); return j.page.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const m = document.querySelector("main") ?? document.body; const penuh = rapi(m.innerText); return { url: location.pathname + location.search, ditahan: /ditahan|on hold/i.test(penuh), lanjutkan: [...m.querySelectorAll("a,button")].map((e) => rapi(e.textContent)).filter((t) => /^(Lanjutkan|Continue|Mulai|Start)\b/.test(t)), anda: [...penuh.matchAll(/\b(Anda|Gurumu|Kamu|kamu)\b/g)].map((x) => penuh.slice(Math.max(0, x.index - 40), x.index + 20)).slice(0, 8), judul: [...m.querySelectorAll("h1,h2,h3")].map((h) => "h" + h.tagName[1] + " " + rapi(h.textContent)), teks: penuh.slice(0, 700), tautan: [...m.querySelectorAll("a[href]")].map((a) => rapi(a.textContent).slice(0, 50) + " -> " + a.getAttribute("href")).slice(0, 8), tombol: [...m.querySelectorAll("button")].map((b) => rapi(b.textContent)).slice(0, 6) }; }); };
    await ke("/belajar"); await j.page.waitForTimeout(900);
    const tugas = await j.page.evaluate(() => [...new Set([...document.querySelectorAll("main a[href]")].map((a) => (a.getAttribute("href").match(/^\/belajar\/([0-9a-f-]{36})/) ?? [])[1]).filter(Boolean))]);
    const daftar = [["beranda", "/belajar"], ...tugas.slice(0, 2).flatMap((t, i) => [["bab" + i, "/belajar/" + t], ["pemetaan" + i, "/belajar/" + t + "/pemetaan"], ["penguasaan" + i, "/belajar/" + t + "/penguasaan"]]), ["asesmen", "/belajar/asesmen/" + aa]];
    for (const [nama, alamat] of daftar) {
      await j.langkah("S4K1-" + nama, "held sitting: " + nama, async ({ foto, data }) => { const r = await baca4(alamat); data("hal", r); await foto("s4k1-" + nama); P.nyatakan("S4K1-" + nama, "page drawn (recorded, not judged)", true, r); });
    }
    // the chapter page's own button, pressed: where a held sitting's «Lanjutkan» lands
    if (tugas[0]) await j.langkah("S4K1-tekan", "press the chapter page's continue button", async ({ foto, data }) => {
      await ke("/belajar/" + tugas[0]); await j.page.waitForTimeout(600);
      const tb = j.page.locator("main a, main button").filter({ hasText: /^(Lanjutkan|Continue)/ }).first();
      if (!(await tb.count())) { const r0 = { tombol_ada: false }; data("hal", r0); P.nyatakan("S4K1-tekan", "no continue button on the chapter page", true, r0); return; }
      const teksTombol = (await tb.textContent())?.trim(); await tb.click(); await tunggu(); await j.page.waitForTimeout(900);
      const r = await j.page.evaluate(() => { const t = (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").trim(); return { url: location.pathname, teks: t.slice(0, 300), ditahan: /ditahan|on hold/i.test(t) }; });
      const hasil = { tombol_ada: true, tombol: teksTombol, ...r }; data("hal", hasil); await foto("s4k1-tekan"); P.nyatakan("S4K1-tekan", "the button was pressed (recorded, not judged)", true, hasil);
    });
  }
  if (BAGIAN === "s3br") {
    // Bob's re-walk on d08ea53a: revoke and reissue (refusal: the typed text comes back, nothing kept in the tab; success: no «pintar:isian:» key left); print of the result page keeps the bar's and the met mark's colours
    const AUDIT = join(dirname(fileURLToPath(import.meta.url)), "..");
    execFileSync("node", [join(AUDIT, "dunia", "terbitkan.mjs")], { stdio: "pipe", encoding: "utf8", env: process.env });
    execFileSync(join(AUDIT, "dunia", "muat.sh"), ["--fiksasi", "s3b-nama"], { stdio: "pipe", encoding: "utf8", env: process.env });
    const kunci = () => j.page.evaluate(() => Object.keys(sessionStorage).filter((k) => k.startsWith("pintar:isian:")));
    const bersih = async () => { await j.page.waitForFunction(() => !Object.keys(sessionStorage).some((k) => k.startsWith("pintar:isian:")), null, { timeout: 5000 }).catch(() => {}); await j.page.waitForTimeout(600); return kunci(); };
    // what the tab held AT the press: a listener on the document (it runs after the form's own) copies the entries aside, so the control shows the entry was really written; nothing is intercepted
    const tekanDanIntip = async (klik) => { await j.page.evaluate(() => { sessionStorage.removeItem("walk:saat"); document.addEventListener("submit", () => sessionStorage.setItem("walk:saat", JSON.stringify(Object.fromEntries(Object.keys(sessionStorage).filter((k) => k.startsWith("pintar:isian:")).map((k) => [k, sessionStorage.getItem(k)])))), { once: true }); }); await klik(); await j.page.waitForTimeout(800); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500); return j.page.evaluate(() => JSON.parse(sessionStorage.getItem("walk:saat") ?? "null")); };
    const pilih = async (nama) => { await ke("/konfigurasi/sertifikat"); const a = j.page.locator("main tr", { hasText: nama }).locator("a[href*='pilih=']").first(); const href = await a.getAttribute("href"); await a.click(); await j.page.waitForURL(/pilih=/, { timeout: 15000 }).catch(() => {}); await tunggu(); return (href.match(/pilih=([0-9a-f-]{36})/) ?? [])[1]; };
    const nilai = async (sel, mau) => { await j.page.waitForFunction(([s2, t]) => document.querySelector(s2)?.value === t, [sel, mau], { timeout: 5000 }).catch(() => {}); return j.page.locator(sel).inputValue().catch(() => "(no field)"); };
    const galat = () => j.page.evaluate(() => (document.querySelector("main [role=alert], main .pin-bidang-galat, main [aria-invalid=true]")?.closest(".pin-bidang")?.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 160));
    await keluar(j).catch(() => {}); await masuk(j, "w14.admin", tunggu);
    await j.langkah("S3BR-CABUT", "revoke: refused twice (spaces only), then success", async ({ foto, data }) => {
      const id = await pilih("Citra"); const sel = `#cabut-${id} textarea[name="alasan"]`; const catat = [];
      for (const [nama, teks] of [["tolak1", "   "], ["tolak2", "      "], ["sukses", "Sintetis: uji jalan S3b, pencabutan"]]) {
        await j.page.locator(sel).fill(teks); await j.page.locator(`#cabut-${id} button.pin-bahaya`).first().click(); await j.page.locator("[data-konfirmasi-cabut]").waitFor({ timeout: 10000 });
        const saat = await tekanDanIntip(() => j.page.locator("[data-konfirmasi-cabut] button.pin-bahaya-pasti").click());
        const teksKembali = nama === "sukses" ? null : await nilai(sel, teks); const sisa = await bersih();
        catat.push({ nama, url: new URL(j.page.url()).search, saat_kirim: saat, teks_kembali: teksKembali, sisa, galat: await galat(), keadaan: await j.page.evaluate(() => (document.querySelector("#cabut .pin-facts div:last-child dd")?.textContent ?? "").trim()) }); await foto("s3br-cabut-" + nama);
      }
      data("cabut", catat);
      const ok = catat.every((c) => c.saat_kirim && typeof c.saat_kirim === "object" && Object.keys(c.saat_kirim).length === 1 && c.sisa.length === 0) && catat[0].teks_kembali === "   " && catat[1].teks_kembali === "      " && /ALASAN_WAJIB/.test(catat[0].url) && /ALASAN_WAJIB/.test(catat[1].url) && /hasil=ok/.test(catat[2].url);
      P.nyatakan("S3BR-CABUT", "revoke: the entry is written at each press; refusals bring the text back and keep nothing; success leaves no key", ok, { catat });
    });
    await j.langkah("S3BR-GANTI", "reissue: refused twice (under 10 characters), then success", async ({ foto, data }) => {
      const id = await pilih("Ratih"); const sel = `#ganti-${id} textarea[name="alasan"]`; const catat = [];
      for (const [nama, teks] of [["tolak1", "pendek"], ["tolak2", "singkat"], ["sukses", "Sintetis: nama pemegang diperbaiki"]]) {
        await j.page.locator(sel).fill(teks);
        const saat = await tekanDanIntip(() => j.page.locator(`#ganti-${id} button[type="submit"]`).click());
        const teksKembali = nama === "sukses" ? null : await nilai(sel, teks); const sisa = await bersih();
        catat.push({ nama, url: new URL(j.page.url()).search, saat_kirim: saat, teks_kembali: teksKembali, sisa, galat: await galat(), keadaan: await j.page.evaluate(() => (document.querySelector("#cabut .pin-facts div:last-child dd")?.textContent ?? "").trim()) }); await foto("s3br-ganti-" + nama);
      }
      data("ganti", catat);
      const ok = catat.every((c) => c.saat_kirim && typeof c.saat_kirim === "object" && Object.keys(c.saat_kirim).length === 1 && c.sisa.length === 0) && catat[0].teks_kembali === "pendek" && catat[1].teks_kembali === "singkat" && /hasil=gagal/.test(catat[0].url) && /hasil=gagal/.test(catat[1].url) && /hasil=ok/.test(catat[2].url);
      P.nyatakan("S3BR-GANTI", "reissue: the entry is written at each press; refusals bring the text back and keep nothing; success leaves no key", ok, { catat });
    });
    // print: a real PDF with backgrounds OFF (the browser's default), and a control with the declaration forced back to economy
    for (const [siapa, kunciOrang] of [["lulus", "w5.murid"], ["belum", "w6.murid"]]) {
      await keluar(j).catch(() => {}); await masuk(j, kunciOrang, tunggu);
      await j.langkah("S3BR-CETAK-" + siapa, "print of the result page (" + siapa + ")", async ({ data }) => {
        await ke("/belajar"); await j.page.waitForTimeout(600);
        const t = await j.page.evaluate(() => [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).find((h) => /^\/belajar\/[0-9a-f-]{36}$/.test(h)));
        await ke(t + "/hasil"); await j.page.waitForTimeout(600); await j.page.emulateMedia({ media: "print" }); await j.page.waitForTimeout(250);
        const gaya = await j.page.evaluate(() => [...document.querySelectorAll("[data-tally-batang], [data-tally-batang] > span, .pin-syarat-tanda")].map((e) => ({ apa: e.className || e.tagName, tanda: e.getAttribute("data-tanda"), adjust: getComputedStyle(e).printColorAdjust, latar: getComputedStyle(e).backgroundColor })));
        await j.page.emulateMedia({ media: null });
        const keluaran = process.env.AUDIT_OUT; await j.page.pdf({ path: join(keluaran, `cetak-${siapa}-${lebar}.pdf`), format: "A4", printBackground: false });
        await j.page.addStyleTag({ content: ".pin-tally-batang, .pin-tally-batang > span, .pin-syarat-tanda { -webkit-print-color-adjust: economy !important; print-color-adjust: economy !important; }" });
        await j.page.pdf({ path: join(keluaran, `cetak-${siapa}-${lebar}-kontrol-economy.pdf`), format: "A4", printBackground: false });
        data("gaya", gaya);
        P.nyatakan("S3BR-CETAK-" + siapa, "bar, track and marks compute print-color-adjust: exact", gaya.length >= 3 && gaya.every((g) => g.adjust === "exact"), { gaya });
      });
    }
  }
  if (BAGIAN === "s4p") {
    // S4 day-one leader-surface check (Bob, 22 Dec 04:02Z): what S4's five pages, and what a leader can open from them, show each leader; /pemeliharaan's lines as staff read them
    const AUDIT = join(dirname(fileURLToPath(import.meta.url)), "..");
    const fiks = (n) => execFileSync(join(AUDIT, "dunia", "muat.sh"), ["--fiksasi", n], { stdio: "pipe", encoding: "utf8", env: process.env });
    const RAHASIA = "Sintetis: laporan guru 7Q";
    const orang = baca("select string_agg(display_name, '|') from public.persons").split("|").filter((x) => x && x.length > 3);
    const lihat = async (alamat) => { await ke(alamat); await j.page.waitForTimeout(600); return j.page.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const m = document.querySelector("main") ?? document.body; const luar = [...document.querySelectorAll("header a[href], nav a[href], aside a[href]")].map((a) => a.getAttribute("href")); return { url: location.pathname + location.search, h1: rapi(m.querySelector("h1")?.textContent), teks: rapi(m.innerText).slice(0, 1600), tautan: [...new Set([...m.querySelectorAll("a[href]")].map((a) => a.getAttribute("href")))], cangkang: [...new Set(luar)] }; }); };
    const namaDi = (teks, sendiri) => orang.filter((n) => n !== sendiri && teks.includes(n));
    // plant: the teacher's own report and photo
    await keluar(j).catch(() => {}); await masuk(j, "smp.guru8a", tunggu);
    await j.langkah("S4P-TANAM", "the teacher sends a problem report and sets a photo (what no leader may see on these pages)", async ({ data }) => {
      await ke("/lapor"); await j.page.locator("textarea[name=lakukan]").fill(RAHASIA); await j.page.locator("textarea[name=harapan]").fill(RAHASIA + " harapan"); await j.page.locator("textarea[name=terjadi]").fill(RAHASIA + " terjadi");
      await j.page.locator("form.pin-lapor button[type=submit]").click(); await tunggu(); await j.page.waitForTimeout(1200);
      const milik = await lihat("/lapor/saya");
      await ke("/akun"); const berkas = j.page.locator("main input[type=file]").first();
      if (await berkas.count()) { await berkas.setInputFiles({ name: "foto.png", mimeType: "image/png", buffer: Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAgAAAAICAIAAABLbSncAAAAE0lEQVR4nGP4z8CAFWEXHbQSACj/P8Fu7N9hAAAAAElFTkSuQmCC", "base64") }); await j.page.waitForTimeout(3500); await j.page.waitForLoadState("networkidle").catch(() => {}); }
      const jalur = baca("select p.photo_path from public.persons p join public.accounts a on a.person_id = p.id join auth.users u on u.id = a.auth_user_id where u.email = 'guru8a.cendekia@dunia.pintar.test'").trim();
      const sendiri = jalur ? (await j.page.context().request.get(`${APP}/api/assets/read-url?path=${encodeURIComponent(jalur)}`)).status() : null;
      data("tanam", { laporan_tampil: milik.teks.includes("Diterima") || milik.teks.includes("Received"), jalur_ada: !!jalur, baca_sendiri: sendiri, teks: milik.teks.slice(0, 300) });
      P.nyatakan("S4P-TANAM", "plant in place: own report listed; own photo readable (control)", (milik.teks.includes("Diterima") || milik.teks.includes("Received")) && sendiri === 200, { jalur_ada: !!jalur, baca_sendiri: sendiri, teks: milik.teks.slice(0, 300) });
    });
    const jalurGuru = baca("select p.photo_path from public.persons p join public.accounts a on a.person_id = p.id join auth.users u on u.id = a.auth_user_id where u.email = 'guru8a.cendekia@dunia.pintar.test'").trim();
    for (const kunci of ["w18.dekan", "w18.kaprodi", "smp.kepala", "smp.wakasek"]) {
      await keluar(j).catch(() => {}); await masuk(j, kunci, tunggu);
      const sendiri = D[kunci]?.nama ?? baca(`select display_name from public.persons p join public.accounts a on a.person_id = p.id join auth.users u on u.id = a.auth_user_id where u.email = '${D[kunci].email}'`).trim();
      for (const [nama, alamat] of [["akun", "/akun"], ["lapor", "/lapor"], ["saya", "/lapor/saya"], ["pemeliharaan", "/pemeliharaan"], ["evaluasi", "/evaluasi"]]) {
        await j.langkah(`S4P-${kunci}-${nama}`, `${kunci}: ${alamat}`, async ({ foto, data }) => {
          const r = await lihat(alamat); const lain = namaDi(r.teks, sendiri); const angka = [...new Set(r.teks.match(/\d+([.,:]\d+)?/g) ?? [])];
          const buka = []; for (const h of r.tautan.filter((x) => x.startsWith("/") && !x.startsWith("/api/") && !x.startsWith("/keluar"))) { const d = await lihat(h.split("#")[0]); buka.push({ dari: h, url: d.url, h1: d.h1, nama_lain: namaDi(d.teks, sendiri).length, rahasia: d.teks.includes(RAHASIA) }); }
          data("hal", { ...r, angka, nama_lain: lain, buka }); if (nama === "saya" || nama === "akun") await foto(`s4p-${kunci}-${nama}`);
          P.nyatakan(`S4P-${kunci}-${nama}`, `nothing of another person on ${alamat} (teacher's report text, other names)`, !r.teks.includes(RAHASIA) && lain.length === 0, { url: r.url, h1: r.h1, angka, nama_lain: lain, rahasia: r.teks.includes(RAHASIA), buka, teks: r.teks.slice(0, 500), cangkang: r.cangkang });
        });
      }
      await j.langkah(`S4P-${kunci}-foto`, `${kunci}: read-url for the teacher's photo`, async ({ data }) => {
        const st = jalurGuru ? (await j.page.context().request.get(`${APP}/api/assets/read-url?path=${encodeURIComponent(jalurGuru)}`)).status() : null;
        data("status", st); P.nyatakan(`S4P-${kunci}-foto`, "another person's photo: status recorded", st !== null, { status: st });
      });
    }
    // /pemeliharaan as staff: planned, emergency (platform), class stop; then the «back» page
    for (const kunci of ["w18.dekan", "smp.kepala", "smp.guru8a"]) {
      await keluar(j).catch(() => {}); await masuk(j, kunci, tunggu);
      for (const [keadaan, fk] of [["rencana", "s4-pm-rencana"], ["darurat", "s4-pm-darurat"], ...(kunci === "smp.guru8a" ? [["darurat-kelas", "s4-pm-darurat-kelas"]] : [])]) {
        await j.langkah(`S4P-PM-${kunci}-${keadaan}`, `${kunci}: /pemeliharaan, ${keadaan}`, async ({ foto, data }) => {
          fiks(fk); const r = await lihat("/pemeliharaan"); data("hal", r); await foto(`s4p-pm-${kunci}-${keadaan}`);
          fiks("s4-pm-akhiri"); const balik = await lihat("/pemeliharaan");
          P.nyatakan(`S4P-PM-${kunci}-${keadaan}`, "page recorded (words judged from the record)", true, { url: r.url, h1: r.h1, teks: r.teks, kembali_url: balik.url, kembali: balik.teks.slice(0, 500) });
        });
      }
    }
  }
  if (BAGIAN === "s4kw") {
    // Pete (22 Dec): the key correction's impact list on a must-be-right question: «Target» and the summary, with the score beside them
    for (const kunci of ["smp.wakasek", "smp.admin"]) {
      await keluar(j).catch(() => {}); await masuk(j, kunci, tunggu);
      await j.langkah(`S4KW-${kunci}`, `${kunci}: the pending key correction's impact list`, async ({ foto, data }) => {
        const urai = (v) => (typeof v === "string" ? JSON.parse(v) : v); const kor = urai(dunia()["s4.koreksi"]); const id = kor?.koreksi ?? kor?.id ?? kor?.correction;
        const course = urai(dunia()["w3.bab"]).kursus; data("kor", { id, kunci_hasil: Object.keys(kor ?? {}) });
        await ke(kunci === "smp.wakasek" ? "/studio/tinjau/kunci/" + id : "/studio/paket/" + course); await j.page.waitForTimeout(900);
        const r = await j.page.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const tabel = [...document.querySelectorAll("main table")].map((t) => [...t.querySelectorAll("tr")].map((tr) => [...tr.children].map((c) => rapi(c.textContent)).join(" | "))); const teks = rapi(document.querySelector("main")?.innerText); const k = [...teks.matchAll(/target|Lulus|kelulusan|75%|60%|60 ?%/gi)].map((m) => teks.slice(Math.max(0, m.index - 80), m.index + 60)).slice(0, 12); return { url: location.pathname, tabel, sekitar: k }; });
        data("hal", r); const det = j.page.locator("main table").first(); if (await det.count()) await det.scrollIntoViewIfNeeded().catch(() => {}); await foto("s4kw-" + kunci);
        P.nyatakan(`S4KW-${kunci}`, "impact list recorded", r.tabel.length > 0, r);
      });
    }
  }
  if (BAGIAN === "s4kls") {
    // S4 spec row D (Bob, 22 Dec 04:57Z): is «Karena Anda ada di kelas ini, PINTAR juga tidak dapat Anda pakai di kelas lain» true for a teacher of two classes and for a teacher with another role?
    const AUDIT = join(dirname(fileURLToPath(import.meta.url)), "..");
    const fiks = (n) => execFileSync(join(AUDIT, "dunia", "muat.sh"), ["--fiksasi", n], { stdio: "pipe", encoding: "utf8", env: process.env });
    const urai = (v) => (typeof v === "string" && /^[{[]/.test(v) ? JSON.parse(v) : v);
    const k8a = String(dunia()["smp.kelas8a"]).replace(/"/g, ""), k8b = String(dunia()["smp.kelas8b"]).replace(/"/g, "");
    const lihat = async (alamat) => { await ke(alamat); await j.page.waitForTimeout(700); return j.page.evaluate(() => ({ url: location.pathname, h1: (document.querySelector("h1")?.textContent ?? "").trim(), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").replace(/Dr\. dr\..*$/, "").slice(0, 900) })); };
    for (const [kasus, kunci, henti, lain] of [["dua-kelas", "smp.guru8a", "s4-pm-darurat-kelas", ["/mengajar", "/mengajar/" + k8b]], ["peran-lain", "smp.guru8b", "s4-pm-darurat-kelas-b", ["/mengajar", "/pimpinan"]]]) {
      await keluar(j).catch(() => {}); await masuk(j, kunci, tunggu);
      await j.langkah("S4KLS-" + kasus, kasus + ": a stop on one class", async ({ foto, data }) => {
        const sebelum = []; for (const a of lain) sebelum.push({ a, ...(await lihat(a)) });
        fiks(henti);
        const halaman = await lihat("/pemeliharaan"); await foto("s4kls-" + kasus);
        const selama = []; for (const a of lain) selama.push({ a, ...(await lihat(a)) });
        fiks("s4-pm-akhiri"); const sesudah = []; for (const a of lain) sesudah.push({ a, ...(await lihat(a)) });
        const baris = /Karena Anda ada di kelas ini|Because you are in this class/.test(halaman.teks);
        data("hal", { halaman, baris, sebelum, selama, sesudah });
        P.nyatakan("S4KLS-" + kasus, "the other-classes line drawn, and every other place refused during the stop", baris && selama.every((x) => x.url === "/pemeliharaan") && sebelum.every((x) => x.url !== "/pemeliharaan"), { baris, halaman, sebelum: sebelum.map((x) => ({ a: x.a, url: x.url, h1: x.h1 })), selama: selama.map((x) => ({ a: x.a, url: x.url, h1: x.h1 })), sesudah: sesudah.map((x) => ({ a: x.a, url: x.url, h1: x.h1 })) });
      });
    }
  }
  if (BAGIAN === "s4e2") {
    // S4 spec E2 (Bob, 22 Dec 05:07Z): send a refused value; is what was typed still there? Decision card, the two identity forms, the school code «A-1»
    const AUDIT = join(dirname(fileURLToPath(import.meta.url)), "..");
    const fiks = (n) => execFileSync(join(AUDIT, "dunia", "muat.sh"), ["--fiksasi", n], { stdio: "pipe", encoding: "utf8", env: process.env });
    const teksUtama = () => j.page.evaluate(() => (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " "));
    const tekan = async (lok) => { let kirim = 0; const h = (r) => { if (r.method() === "POST") kirim++; }; j.page.on("request", h); await lok.click(); await tunggu(); await j.page.waitForTimeout(1500); j.page.off("request", h); return kirim; };
    if (!process.env.AUDIT_S4E2_KODE) { await keluar(j).catch(() => {}); await masuk(j, "w18.dekan", tunggu);
    await j.langkah("S4E2-KEPUTUSAN", "decision card: a refused «Catat keputusan»", async ({ foto, data }) => {
      await ke("/pimpinan"); let form = j.page.locator("form.pin-kp-form").first();
      if (!(await form.count())) { const h = await j.page.evaluate(() => [...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).find((x) => /pilih=|keputusan/.test(x))); if (h) await ke(h); form = j.page.locator("form.pin-kp-form").first(); }
      if (!(await form.count())) { data("hal", { konteks }); P.nyatakan("S4E2-KEPUTUSAN", "a decision form to send", false, { url: j.page.url(), teks: (await teksUtama()).slice(0, 600) }); return; }
      const idForm = await form.locator("input[name=keputusan]").inputValue(); const opsi = await form.locator("select[name=hasil] option").evaluateAll((o) => o.map((x) => x.value));
      await form.locator("select[name=hasil]").selectOption(opsi[opsi.length - 1]); await form.locator("textarea[name=catatan]").fill("Sintetis: catatan keputusan 9Z, jangan hilang.");
      // a failed write, no tampering: another database session holds the decision's row, so the person's own send times out
      const tahan = spawn("psql", [process.env.SUPABASE_DB_URL, "-X", "-q", "-c", "begin; select id from public.management_decisions for update; select pg_sleep(40); rollback;"], { stdio: "ignore" }); await j.page.waitForTimeout(1500);
      const kirim = await tekan(form.locator("button[type=submit]").first()); await j.page.waitForURL(/galat=|hasil=/, { timeout: 45000 }).catch(() => {}); await j.page.waitForTimeout(1500); tahan.kill("SIGKILL");
      const g = j.page.locator(`form.pin-kp-form:has(input[name=keputusan][value="${idForm}"])`);
      const sesudah = { url: j.page.url().replace(/^https?:\/\/[^/]+/, ""), form_ada: await g.count(), catatan: (await g.count()) ? await g.locator("textarea[name=catatan]").inputValue() : null, hasil: (await g.count()) ? await g.locator("select[name=hasil]").inputValue() : null, dipilih: opsi[opsi.length - 1], baris: (await teksUtama()).match(/.{0,40}(belum|tidak|gagal|pemeliharaan)[^.]{0,120}\./i)?.[0] ?? null };
      data("hal", { kirim, ...sesudah }); await foto("s4e2-keputusan");
      P.nyatakan("S4E2-KEPUTUSAN", "the send failed and was answered (recorded)", kirim > 0 && /galat=1/.test(sesudah.url), { kirim, ...sesudah });
    }); }
    const HANYA_KODE = !!process.env.AUDIT_S4E2_KODE;
    const platform = async () => { await ke("/"); const b = j.page.locator("button[data-konteks]").filter({ hasText: /Seluruh platform|Whole platform|All schools|platform/i }).first(); const semua = await j.page.locator("button[data-konteks]").allInnerTexts(); if (await b.count()) { await b.click(); await tunggu(); return true; } return semua; };
    await keluar(j).catch(() => {}); await masuk(j, "pintar.admin1", tunggu); const konteks = await platform();
    for (const [bagian, nama] of (HANYA_KODE ? [] : [["username", "a username already taken"], ["nama", "a name left as it is"]])) {
      await j.langkah("S4E2-ORANG-" + bagian, "/aktivasi/orang: " + nama, async ({ foto, data }) => {
        await ke("/aktivasi/orang"); const tautan = await j.page.evaluate(() => [...document.querySelectorAll("main a[href*='pilih=']")].map((a) => a.getAttribute("href")));
        let ada = false; for (const t of tautan.slice(0, 8)) { await ke(t.split("#")[0]); if (await j.page.locator(`form[data-koreksi="${bagian}"]`).count()) { ada = true; break; } }
        if (!ada) { P.nyatakan("S4E2-ORANG-" + bagian, "the form to send", false, { tautan: tautan.length, teks: (await teksUtama()).slice(0, 400) }); return; }
        const f = j.page.locator(`form[data-koreksi="${bagian}"]`); const semula = await f.locator("input[name=nilai]").inputValue();
        const lain = baca("select u.username from public.person_usernames u order by u.username limit 20").split("\n").find((x) => x && x !== semula) ?? "";
        const nilai = bagian === "username" ? lain : semula; const alasan = "Sintetis: alasan koreksi 9Z, jangan hilang.";
        await f.locator("input[name=nilai]").fill(nilai); await f.locator("input[name=alasan]").fill(alasan);
        const kirim = await tekan(f.locator("button[type=submit]").first());
        const g = j.page.locator(`form[data-koreksi="${bagian}"]`);
        const sesudah = { url: j.page.url().replace(/^https?:\/\/[^/]+/, "").replace(/orang=[0-9a-f-]+/, "orang=<id>"), diketik_nilai: nilai, semula, nilai_sesudah: (await g.count()) ? await g.locator("input[name=nilai]").inputValue() : null, alasan_sesudah: (await g.count()) ? await g.locator("input[name=alasan]").inputValue() : null, baris: (await g.count()) ? ((await g.innerText()).replace(/\s+/g, " ").match(/(Sudah|Nama|Username|Belum|Tidak)[^.]{0,120}\.(?!.*(Sudah|Belum|Tidak))/)?.[0] ?? (await g.innerText()).replace(/\s+/g, " ").slice(-160)) : null };
        data("hal", { kirim, ...sesudah }); await foto("s4e2-orang-" + bagian);
        P.nyatakan("S4E2-ORANG-" + bagian, "the refused send was answered (recorded)", kirim > 0 && /hasil=gagal/.test(sesudah.url), { kirim, ...sesudah });
      });
    }
    for (const siapa of ["siklus-admin"]) {
      await keluar(j).catch(() => {}); await masukEmail(j, { email: "siklus-admin@synthetic.pintar.test", password: "Sintetis-SiklusAdmin-33!" }, "pribadi"); await lewatiTur(j).catch(() => {});
      await j.langkah("S4E2-KODE-" + siapa, "/pendataan: school code «A-1»", async ({ foto, data }) => {
        await ke("/pendataan"); let kode = j.page.locator("input[name=kode]").first();
        if (!(await kode.count())) { const t = await j.page.evaluate(() => [...document.querySelectorAll("a[href*='pendataan?sekolah=']")].map((a) => a.getAttribute("href"))); data("sekolah", t.length); for (const h of t.slice(0, 16)) { await ke(h.split("#")[0]); kode = j.page.locator("input[name=kode]").first(); if (await kode.count()) break; } }
        if (!(await kode.count())) { data("hal", { ada: false }); P.nyatakan("S4E2-KODE-" + siapa, "the code form is offered to this reader (recorded)", true, { ada: false, url: j.page.url().replace(/^https?:\/\/[^/]+/, ""), teks: (await teksUtama()).slice(0, 300) }); return; }
        await kode.fill("A-1"); const kirim = await tekan(kode.locator("xpath=ancestor::form[1]").locator("button[type=submit]").first());
        const r = await kode.evaluate((e) => ({ pesan_browser: e.validationMessage, valid: e.validity.valid, nilai: e.value })).catch(() => null);
        const baris = /huruf atau angka|3 karakter|bentuk/i.test(await teksUtama()) ? (await teksUtama()).match(/.{0,80}(huruf atau angka|3 karakter).{0,80}/i)?.[0] : null;
        data("hal", { ada: true, kirim, ...r, baris_pintar_alert: await j.page.locator("main [role=alert]").allInnerTexts() }); await foto("s4e2-kode-" + siapa);
        P.nyatakan("S4E2-KODE-" + siapa, "the press is recorded", true, { ada: true, kirim, ...r, baris, alert: await j.page.locator("main [role=alert]").allInnerTexts() });
      });
    }
  }
  if (BAGIAN === "s4e3") {
    // Sharon (22 Dec 05:15Z): (1) a STAFF account set-up in the wizard, walked to its card; (2) the non-staff /lapor page on screen
    const BARU = { email: "guru.baru.s4@dunia.pintar.test", password: "Sintetis-GuruBaru-S4-72!" }; const SANDI = "Sintetis-GuruBaruJadi-73!";
    await keluar(j).catch(() => {});
    await j.langkah("S4E3-KARTU", "a new teacher sets up their account and reaches the card", async ({ foto, data }) => {
      const page = j.page; const jejak = []; const kartu = []; page.on("response", async (r) => { if (/\/api\/akun\/kartu(\?|$)/.test(r.url())) kartu.push({ status: r.status(), ok: await r.json().then((b) => b.ok).catch(() => null) }); });
      const teks = () => page.evaluate(() => (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 700));
      const catat = async (n) => jejak.push({ n, url: new URL(page.url()).pathname, teks: (await teks()).slice(0, 220) });
      await page.goto(`${APP}/masuk`).catch(() => {}); await tunggu(); await pilihBahasa(j);
      await page.locator("#identitas").fill(BARU.email); await page.locator("#password").fill(BARU.password); await page.keyboard.press("Enter");
      await page.waitForURL((u) => u.pathname.startsWith("/aktifkan"), { timeout: 30000 }); await tunggu(); await catat("mulai");
      await page.locator("#username").fill("guru.baru.s4"); await page.getByRole("button", { name: /^(Simpan username|Save the username|Save username)/ }).first().click();
      await page.locator("#ulang").waitFor({ timeout: 20000 }); await page.locator("#password").fill(SANDI); await page.locator("#ulang").fill(SANDI); await page.getByRole("button", { name: /^(Simpan password|Save the password|Save password)/ }).first().click();
      await page.locator("#pin-ulang").waitFor({ timeout: 20000 }); await page.locator("#pin").fill("7391"); await page.locator("#pin-ulang").fill("7391"); await page.keyboard.press("Enter");
      const benar = page.getByRole("button", { name: /^(Sudah benar|That's right|It's right|Correct)/ }).first(); await benar.waitFor({ timeout: 20000 }); await catat("nama"); await benar.click();
      await page.getByRole("link", { name: /Masuk ke PINTAR|Go to PINTAR|Sign in to PINTAR/ }).first().waitFor({ timeout: 20000 }); await tunggu(); await catat("selamat"); await foto("s4e3-selamat");
      const isi = await teks(); const adaKartu = await page.locator(".pin-kd-muka, [data-kartu], svg[data-qr], main canvas, main .pin-kd").count();
      data("hal", { jejak, kartu, adaKartu, selamat: isi });
      P.nyatakan("S4E3-KARTU", "the staff welcome screen draws the card read from /api/akun/kartu", kartu.some((k) => k.status === 200 && k.ok) && adaKartu > 0 && /[0-9A-Z]{4} [0-9A-Z]{4}/.test(isi), { jejak, kartu, adaKartu, selamat: isi });
    });
    await keluar(j).catch(() => {}); await masuk(j, "w5.murid", tunggu);
    await j.langkah("S4E3-LAPOR-MURID", "/lapor as a learner", async ({ foto, data }) => {
      await ke("/lapor"); await j.page.waitForTimeout(600);
      const r = await j.page.evaluate(() => ({ url: location.pathname, h1: (document.querySelector("h1")?.textContent ?? "").trim(), teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").replace(/Dr\. dr\..*$/, ""), isian: document.querySelectorAll("main form textarea, main form input[type=file]").length, form: document.querySelectorAll("form.pin-lapor").length }));
      data("hal", r); await foto("s4e3-lapor-murid");
      P.nyatakan("S4E3-LAPOR-MURID", "a learner reads tell-your-teacher and gets no form", r.form === 0 && r.isian === 0 && /guru|teacher/i.test(r.teks), r);
    });
  }
  if (BAGIAN === "s4led") {
    // Bob (22 Dec 05:20Z): eleven ledger rows with no closing evidence; per row one line, GONE or STILL THERE, with the capture. Recorded facts only; judged by reading the record and the picture.
    const K = (k) => String(dunia()[k] ?? "").replace(/"/g, ""); const urai = (v) => (typeof v === "string" ? JSON.parse(v) : v);
    const ukurJudul = () => j.page.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const out = [];
      for (const h of document.querySelectorAll("h1, h2, .pin-h1")) { const r = h.getBoundingClientRect(); if (!r.width || !r.height) continue; const tops = new Set(); const pecah = []; const w = document.createTreeWalker(h, NodeFilter.SHOW_TEXT); let n; while ((n = w.nextNode())) { const re = /\S+/g; let m; while ((m = re.exec(n.textContent))) { const g = document.createRange(); g.setStart(n, m.index); g.setEnd(n, m.index + m[0].length); const rs = [...g.getClientRects()].filter((x) => x.width > 0); rs.forEach((x) => tops.add(Math.round(x.top))); if (new Set(rs.map((x) => Math.round(x.top))).size > 1) pecah.push(m[0]); } } out.push({ tag: h.tagName, t: rapi(h.textContent).slice(0, 60), baris: tops.size, pecah, lebih: h.scrollWidth > h.clientWidth + 1 }); }
      const remah = []; for (const sep of document.querySelectorAll(".pin-scope .pin-sep")) { const prev = sep.previousElementSibling ?? sep.parentElement.previousElementSibling?.lastElementChild; if (!prev) continue; const rs = [...prev.getClientRects()]; const akhir = rs[rs.length - 1] ?? prev.getBoundingClientRect(); const a = sep.getBoundingClientRect(); if (a.top >= akhir.bottom - 2) remah.push(rapi(sep.parentElement.textContent).slice(0, 120)); }
      return { url: location.pathname, judul: out, remah_di_awal_baris: remah, ada_remah: document.querySelectorAll(".pin-scope .pin-sep").length, geser: document.documentElement.scrollWidth > window.innerWidth }; });
    const halaman = async (daftar) => { const hasil = []; for (const a of daftar) { await ke(a); await j.page.waitForTimeout(500); hasil.push({ a: a.replace(/[0-9a-f-]{36}/, "<id>"), ...(await ukurJudul()) }); } return hasil; };
    const taut = (re) => j.page.evaluate((src) => [...new Set([...document.querySelectorAll("main a[href]")].map((a) => a.getAttribute("href")).filter((h) => new RegExp(src).test(h)))], re);
    if (lebar < 1000) {
      const k8a = K("smp.kelas8a");
      for (const [siapa, daftar] of [["smp.guru8a", ["/mengajar", "/mengajar/" + k8a, "/mengajar/" + k8a + "/bukti", "/mengajar/" + k8a + "/langkah", "/mengajar/" + k8a + "/siapkan", "/mengajar/" + k8a + "/umpan-balik", "/studio", "/akun", "/lapor"]], ["smp.admin", ["/konfigurasi", "/konfigurasi/staf", "/konfigurasi/sertifikat", "/konfigurasi/kesempatan", "/konfigurasi/rollover", "/konfigurasi/transfers", "/pendataan", "/aktivasi"]], ["w18.dekan", ["/pimpinan", "/dekan/ringkasan"]], ["w18.guru", ["/mengajar", "/mengajar/" + K("w18.kelas_p"), "/mengajar/" + K("w18.kelas_p") + "/bukti", "/mengajar/" + K("w18.kelas_p") + "/langkah"]], ["w5.murid", ["/belajar", "/akun", "/lapor"]], ["sd.admin", ["/konfigurasi/roles"]]].filter(([siapa]) => process.env.AUDIT_S4LED_SISA === "2" ? ["w5.murid", "sd.admin"].includes(siapa) : process.env.AUDIT_S4LED_SISA === "1" ? siapa === "w18.guru" : !["w5.murid", "sd.admin"].includes(siapa))) {
        await keluar(j).catch(() => {}); await masuk(j, siapa, tunggu);
        await j.langkah("LED-JUDUL-" + siapa, siapa + ": page titles and breadcrumbs", async ({ foto, data }) => {
          let d = [...daftar]; if (siapa === "w18.dekan") { await ke("/pimpinan"); d = d.concat((await taut("^/pimpinan/[0-9a-f-]{36}$")).slice(0, 3)); }
          if (siapa === "w18.guru") { await ke(d[2]); d = d.concat((await taut("ulang\\?penugasan=")).slice(0, 1)); }
          if (siapa === "w5.murid") { await ke("/belajar"); const t = (await taut("^/belajar/[0-9a-f-]{36}$"))[0]; if (t) d = d.concat([t, t + "/hasil"]); }
          if (siapa === "sd.admin") { await ke("/konfigurasi/roles"); const t = (await taut("staf\\?orang="))[0]; if (t) d.push(t); }
          const h = await halaman(d); data("hal", h);
          if (process.env.AUDIT_S4LED_SISA === "2") for (const [i] of h.entries()) { await ke(d[i]); await foto("led-320-" + siapa + "-" + i); }
          if (siapa === "w18.guru") for (const [i, x] of h.entries()) if (x.ada_remah) { await ke(d[i]); await foto("led-remah-" + i); }
          for (const x of h) if (x.judul.some((t) => t.pecah.length || t.lebih || t.baris > 3) || x.remah_di_awal_baris.length) { await ke(d[h.indexOf(x)]); await foto("led-" + siapa + "-" + h.indexOf(x)); }
          P.nyatakan("LED-JUDUL-" + siapa, "titles and breadcrumbs measured", true, { hal: h });
        });
      }
    } else {
    // ── 1280
    await keluar(j).catch(() => {}); await masuk(j, "w18.dekan", tunggu);
    if (!process.env.AUDIT_S4LED_SISA) await j.langkah("LED-DEKAN", "Kepala sekolah: /pimpinan, the school pages and the summary (L-97, L-98, L-138, L-139)", async ({ foto, data }) => {
      await ke("/pimpinan"); const sekolah = (await taut("^/pimpinan/[0-9a-f-]{36}$")).slice(0, 5); const hasil = [];
      const baca1 = async (a, nama) => { await ke(a); await j.page.waitForTimeout(800); const r = await j.page.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const m = document.querySelector("main") ?? document.body; const teks = rapi(m.innerText); const ctx = (re) => [...teks.matchAll(re)].map((x) => teks.slice(Math.max(0, x.index - 90), x.index + x[0].length + 60)).slice(0, 8);
          return { url: location.pathname, h1: rapi(m.querySelector("h1")?.textContent), strip: ctx(/—(?= ?·| \d| murid| learner)|—\s*·/g), legenda: ctx(/berarti|means?\b|data belum cukup|not enough data/gi), sepuluh: ctx(/(dari|of) 10\b|10 (murid|learners)/gi), tertahan: ctx(/tidak ditampilkan|belum ditampilkan|not shown|withheld/gi), judul: [...m.querySelectorAll("h2,h3,.pin-eyebrow,.pin-ml")].map((h) => rapi(h.textContent)).filter(Boolean).slice(0, 40), daftar_kosong: [...m.querySelectorAll("ul,ol,[role=list]")].filter((u) => u.offsetParent !== null && !u.querySelector("li,[role=listitem]")).map((u) => u.className).slice(0, 6), bagian: [...m.querySelectorAll("section,[role=region]")].map((e) => ({ label: e.getAttribute("aria-label") ?? rapi(document.getElementById(e.getAttribute("aria-labelledby") ?? "")?.textContent).slice(0, 40), judul: rapi(e.querySelector("h2,h3")?.textContent).slice(0, 40) })).slice(0, 14), teks: teks.slice(0, 1500) }; }); await foto("led-dekan-" + nama); hasil.push(r); };
      await baca1("/pimpinan", "pimpinan"); for (let i = 0; i < sekolah.length; i++) await baca1(sekolah[i], "simpul" + i); await baca1("/dekan/ringkasan", "ringkasan");
      const pohon = []; await ke("/pimpinan"); pohon.push((await j.page.locator("main").ariaSnapshot()).slice(0, 2500)); if (sekolah[0]) { await ke(sekolah[0]); pohon.push((await j.page.locator("main").ariaSnapshot()).slice(0, 2500)); }
      // the class table's cells, by kind; and the school summary the page itself links to
      await ke("/pimpinan"); await j.page.waitForTimeout(800);
      const sel = await j.page.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); return [...document.querySelectorAll("main table")].map((tb) => ({ kolom: [...tb.querySelectorAll("thead th")].map((h) => rapi(h.textContent).slice(0, 40)), baris: [...tb.querySelectorAll("tbody tr")].map((tr) => ({ nama: rapi(tr.querySelector("th")?.textContent).slice(0, 40), sel: [...tr.querySelectorAll("td")].map((td) => td.querySelector("[data-kisi-ditahan]") ? "DITAHAN" : rapi(td.textContent) === "—" ? "kosong" : "angka") })) })); });
      const tautRingkas = await j.page.evaluate(() => [...document.querySelectorAll("main a[href]")].filter((a) => /ringkasan sekolah|school summary/i.test(a.textContent)).map((a) => a.getAttribute("href"))[0] ?? null);
      let ringkas = null; if (tautRingkas) { await ke(tautRingkas); await j.page.waitForTimeout(900); ringkas = await j.page.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const m = document.querySelector("main") ?? document.body; return { url: location.pathname + location.search.replace(/[0-9a-f-]{36}/g, "<id>"), judul: [...m.querySelectorAll("h1,h2,h3,[data-huruf],.pin-bagian-huruf")].map((h) => rapi(h.textContent)).filter(Boolean).slice(0, 40), teks: rapi(m.innerText).slice(0, 2600), daftar_kosong: [...m.querySelectorAll("ul,ol,[role=list]")].filter((u) => u.offsetParent !== null && !u.querySelector("li,[role=listitem]")).map((u) => u.className).slice(0, 6) }; }); await foto("led-dekan-ringkasan-sekolah"); ringkas.pohon = (await j.page.locator("main").ariaSnapshot()).slice(0, 3000); }
      await ke("/pimpinan"); await j.page.waitForTimeout(600); const huruf = await j.page.evaluate(() => (document.querySelector("main")?.innerText ?? "").split("\n").map((x) => x.trim()).filter(Boolean).reduce((a, x, i, arr) => { if (/^[A-H]$/.test(x)) a.push(x + " " + (arr.slice(i + 1).find((y) => !/^[A-H]$/.test(y) && !/^(Bagian|Section) [A-H]$/i.test(y)) ?? "")); return a; }, []));
      data("hal", hasil); data("pohon", pohon); data("sel", sel); data("ringkas", ringkas); data("huruf", huruf); P.nyatakan("LED-DEKAN", "leader pages recorded", hasil.length > 1, { hal: hasil, pohon, sel, ringkas, huruf, tautRingkas: tautRingkas && tautRingkas.replace(/[0-9a-f-]{36}/g, "<id>") });
    });
    await keluar(j).catch(() => {}); await masuk(j, "sd.admin", tunggu);
    await j.langkah("LED-STAF", "/konfigurasi/staf role cards at 1280 (L-153)", async ({ foto, data }) => {
      await ke("/konfigurasi/roles"); await j.page.waitForTimeout(600); const t = await taut("staf\\?orang="); data("tautan", t.length); const semua = []; for (let i = 0; i < Math.min(t.length, 6); i++) { await ke(t[i]); await j.page.waitForTimeout(400); semua.push(await j.page.evaluate(() => [...document.querySelectorAll("li.pin-staf-peran")].map((li) => { const rapi = (x) => (x ?? "").replace(/\s+/g, " ").trim(); const baris = (e) => Math.round(e.getBoundingClientRect().height / parseFloat(getComputedStyle(e).lineHeight)); const k = li.getBoundingClientRect(); const anak = [li.querySelector(".pin-title"), ...li.querySelectorAll(".pin-rowmeta > span"), li.querySelector(":scope > .pin-meta")].filter(Boolean); const tumpang = []; for (let a = 0; a < anak.length; a++) for (let b = a + 1; b < anak.length; b++) { const x = anak[a].getBoundingClientRect(), y = anak[b].getBoundingClientRect(); if (Math.min(x.right, y.right) - Math.max(x.left, y.left) > 2 && Math.min(x.bottom, y.bottom) - Math.max(x.top, y.top) > 2) tumpang.push([a, b]); } return { lebar_kartu: Math.round(k.width), bagian: anak.map((e) => ({ t: rapi(e.textContent).slice(0, 60), lebar: Math.round(e.getBoundingClientRect().width), baris: baris(e) })), tumpang }; }))); if (i === 0) await foto("led-staf-0"); }
      data("peran", semua);
      await foto("led-staf"); P.nyatakan("LED-STAF", "role cards measured", semua.some((x) => x.length), { peran: semua });
    });
    await keluar(j).catch(() => {}); await masuk(j, "w16a.admin", tunggu);
    if (!process.env.AUDIT_S4LED_SISA) await j.langkah("LED-KENAIKAN", "the year-end review (L-95, L-137)", async ({ foto, data }) => {
      const page = j.page; await ke("/konfigurasi/rollover");
      const pilih = async (nama, cocok) => { const c = page.getByRole("combobox", { name: nama }).first(); await c.waitFor({ timeout: 20000 }); const v = await c.locator("option").evaluateAll((o, src) => o.find((x) => new RegExp(src).test(x.textContent))?.value, cocok); if (v !== undefined) await c.selectOption(v); return v !== undefined; };
      await pilih(/^Kelas$|^Class$/i, "7A"); await page.getByRole("button", { name: /^(Lanjut|Continue|Next)$/i }).first().click(); await tunggu();
      await pilih(/Naikkan semua ke|Move everyone up to/i, "8A"); await page.getByRole("button", { name: /^(Terapkan|Apply)$/i }).first().click(); await tunggu();
      const qori = String(urai(dunia()["w16.murid1"])?.nama ?? ""); if (qori) await pilih(new RegExp(qori), "Up to 8A|Naik ke 8A").catch(() => {});
      await page.getByRole("button", { name: /^(Tinjau hasil|Review the outcome)/i }).first().click(); await page.getByRole("button", { name: /Konfirmasi kenaikan kelas|Confirm the promotion/i }).waitFor({ timeout: 30000 }); await tunggu();
      const r = await page.evaluate(() => { const rapi = (x) => (x ?? "").replace(/\s+/g, " ").trim(); const teks = rapi(document.querySelector("main")?.innerText); const ctx = (re) => [...teks.matchAll(re)].map((x) => teks.slice(Math.max(0, x.index - 80), x.index + x[0].length + 60)); return { naik: ctx(/naik ke 8A|up to 8A/gi), tahu: ctx(/Saya tahu|I know/g), teks: teks.slice(0, 1400) }; });
      data("hal", r); await foto("led-kenaikan"); P.nyatakan("LED-KENAIKAN", "review drawn", r.naik.length > 0, r);
    });
    await keluar(j).catch(() => {}); await masuk(j, "smp.guru8a", tunggu);
    if (!process.env.AUDIT_S4LED_SISA) await j.langkah("LED-CEPAT", "Uji Cepat result page wording (L-145)", async ({ foto, data }) => {
      const page = j.page; const k8a = K("smp.kelas8a"); await ke("/mengajar/" + k8a + "/uji-cepat");
      const tampil = page.getByRole("button", { name: /^(Tampilkan soal bab ini|Show this chapter's questions)/ }).first(); if (await tampil.count()) { await tampil.click(); await tunggu(); }
      const butir = page.locator("input[type=checkbox][name=butir]"); const n = Math.min(3, await butir.count()); for (let i = 0; i < n; i++) await butir.nth(i).check();
      await page.getByRole("button", { name: /^(Lanjut ke tinjauan|Continue to review)/ }).first().click(); await tunggu();
      await page.getByRole("button", { name: /^(Sediakan Uji Cepat sekarang|Make the Quick Assessment available now)/ }).first().click(); await tunggu(); await j.page.waitForTimeout(1000);
      const lihat = async () => page.evaluate(() => { const teks = (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " "); const ctx = (re) => [...teks.matchAll(re)].map((x) => teks.slice(Math.max(0, x.index - 60), x.index + x[0].length + 40)).slice(0, 6); return { url: location.pathname + location.search.replace(/[0-9a-f-]{36}/g, "<id>"), handed: ctx(/handed in|hand in/gi), submitted: ctx(/submitted|submit/gi), teks: teks.slice(0, 900) }; });
      await ke("/mengajar/" + k8a + "/uji-cepat"); const berjalan = await lihat(); const h = await taut("penugasan="); let hasil = null; const pid = (h.map((x) => x.match(/penugasan=([0-9a-f-]{36})/)).find(Boolean) ?? [])[1]; if (pid) { await ke("/mengajar/" + k8a + "/uji-cepat/hasil?penugasan=" + pid); hasil = await lihat(); await foto("led-cepat-hasil"); }
      data("hal", { berjalan, hasil }); P.nyatakan("LED-CEPAT", "result page recorded", !!hasil, { berjalan, hasil });
    });
    await keluar(j).catch(() => {}); await masuk(j, "smp.wakasek", tunggu);
    if (!process.env.AUDIT_S4LED_SISA) await j.langkah("LED-KUNCI", "the key correction's step-2 explanation lines (L-73)", async ({ foto, data }) => {
      const kor = urai(dunia()["s4.koreksi"]); await ke("/studio/tinjau/kunci/" + (kor?.koreksi ?? kor?.id ?? kor?.correction)); await j.page.waitForTimeout(800);
      const r = await j.page.evaluate(() => { const teks = [...document.querySelectorAll("main p, main li, main div")].filter((e) => !e.querySelector("p,li,div,table")).map((p) => ({ t: (p.textContent ?? "").replace(/\s+/g, " ").trim(), baris: Math.round(p.getBoundingClientRect().height / parseFloat(getComputedStyle(p).lineHeight || "20")) })).filter((x) => /Pilihan [A-D]|Option [A-D]|Choice [A-D]/.test(x.t)); return { baris_penjelasan: teks }; });
      data("hal", r); await foto("led-kunci"); P.nyatakan("LED-KUNCI", "explanation lines recorded", r.baris_penjelasan.length > 0, r);
    });
    }
  }
  if (BAGIAN === "s3f") {
    // S3a targeted walk: the professional-learning class's bukti and langkah (the word «murid»), the school class's bukti and langkah, Siapkan's row-link and «Disediakan»
    const GURU = { email: "siklus-guru@synthetic.pintar.test", password: "Sintetis-SiklusGuru-11!" };
    const D3 = dunia(); const id3 = (k) => String(D3[k] ?? "").replace(/"/g, "");
    await keluar(j).catch(() => {}); await masukEmail(j, GURU, "pribadi"); await lewatiTur(j).catch(() => {});
    const baca3 = async (alamat) => { await ke(alamat); await j.page.waitForTimeout(700); return j.page.evaluate(() => { const rapi = (t) => (t ?? "").replace(/\s+/g, " ").trim(); const teks = rapi(document.querySelector("main")?.innerText); const ctx = (re) => [...teks.matchAll(re)].map((m) => teks.slice(Math.max(0, m.index - 50), m.index + m[0].length + 50)); return { url: location.pathname + location.search, h1: rapi(document.querySelector("h1")?.textContent), murid: ctx(/\bmurid\b/gi), peserta: ctx(/\bpeserta\b/gi), students: ctx(/\bstudents?\b/gi), participants: ctx(/\bparticipants?\b/gi), teks: teks.slice(0, 900), baris: [...document.querySelectorAll("main a.pin-baris-tautan")].map((a) => ({ t: rapi(a.textContent).slice(0, 70), href: a.getAttribute("href"), h: Math.round(a.getBoundingClientRect().height) })), disediakan: ctx(/Disediakan|Made available/g), h_scroll: document.documentElement.scrollWidth > window.innerWidth }; }); };
    const pd = id3("s3a2.pengembangan"); const sek = baca("select n.id from public.org_nodes n join public.institutions i on i.id = n.institution_id where i.name = 'Sekolah Sintetis Siklus' and n.name = '5S' limit 1"); const tanpa = id3("s3a.tanpa_tugas");
    for (const [nama, idk] of [["pd", pd], ["sekolah", sek]]) for (const sub of ["bukti", "langkah", ""]) {
      await j.langkah("S3F-" + nama + "-" + (sub || "kelas"), nama + " class: /" + sub, async ({ data }) => { const r = await baca3("/mengajar/" + idk + (sub ? "/" + sub : "")); data("hal", r); P.nyatakan("S3F-" + nama + "-" + (sub || "kelas"), "page drawn; murid matches " + r.murid.length + ", peserta matches " + r.peserta.length, !r.h_scroll && r.h1 !== "", { h1: r.h1, murid: r.murid.slice(0, 4), peserta: r.peserta.length, teks: r.teks.slice(0, 260) }); });
    }
    await j.langkah("S3F-SIAPKAN", "Siapkan: the offered release is a row-link and «Disediakan» works", async ({ foto, data }) => {
      const hasil = [];
      for (const [nama, idk] of [["tanpa_tugas", tanpa], ["sekolah", sek]]) { const r = await baca3("/mengajar/" + idk + "/siapkan"); hasil.push({ nama, h1: r.h1, baris: r.baris, disediakan: r.disediakan, teks: r.teks.slice(0, 300) }); }
      // click the first offered row-link on the class without material, then read the state
      await ke("/mengajar/" + tanpa + "/siapkan"); const a = j.page.locator("main a.pin-baris-tautan[href*='siapkan'], main a.pin-baris-tautan").first();
      let klik = null; if (await a.count()) { const href = await a.getAttribute("href"); await a.click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800); klik = await j.page.evaluate(() => ({ url: location.pathname + location.search, teks: (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 400), tombol: [...document.querySelectorAll("main button")].map((b) => (b.textContent ?? "").trim()).slice(0, 6) })); klik.dari = href; }
      await foto("s3f-siapkan"); data("hasil", hasil); data("klik", klik);
      P.nyatakan("S3F-SIAPKAN", "an offered release is a row-link", hasil.some((h) => h.baris.length > 0), { hasil: hasil.map((h) => ({ nama: h.nama, baris: h.baris.length, disediakan: h.disediakan.length })), klik: klik && { dari: klik.dari, url: klik.url, tombol: klik.tombol } });
    });
  }
  if (BAGIAN === "peta") {
    const pilihKonteks = async () => { const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); const n = await b.count(); const nama = []; for (let i = 0; i < Math.min(n, 12); i++) nama.push(RAPI(await b.nth(i).innerText().catch(() => ""))); return { n, nama }; };
    const kk = (n) => { const v = D[n]; const o = typeof v === "string" ? JSON.parse(v) : (v ?? {}); return o.kursus; };
    const daftar = [["w14.admin", ["/studio/paket/" + kk("w14.bab")]], ["w18.kaprodi", ["/studio/tinjau", "/studio/bank", "/studio/paket/" + String((typeof D["s1.tinjau"] === "string" ? JSON.parse(D["s1.tinjau"]) : D["s1.tinjau"] ?? {}).kursus)]], ["smp.guru8a", ["/studio", "/studio/bank"]], ["pintar.admin1", ["/studio/kanonik"]]];
    for (const [kunci, rute] of daftar) {
      if (!D[kunci]) { P.nyatakan(`PETA-${kunci}`, `persona ${kunci}`, true, { tidak_ada_di_dunia: true }); continue; }
      await keluar(j).catch(() => {}); await masuk(j, kunci, tunggu);
      const konteks = await pilihKonteks();
      for (const r of rute) {
        await ke(r); let u = j.page.url().replace(APP, "");
        let kons = null;
        if (u.startsWith("/?") || u === "/" || u.includes("lanjut=")) { kons = await pilihKonteks(); const b = j.page.locator("[data-pemilih=konteks] button[data-konteks]"); if (kunci === "pintar.admin1" && await b.count()) { const namaAkhir = RAPI(await b.last().innerText().catch(() => "")); kons = { ...(kons ?? {}), dipilih: namaAkhir }; await b.last().click(); await tunggu(); await ke(r); u = j.page.url().replace(APP, ""); } else if (await b.count()) { await b.first().click(); await tunggu(); await ke(r); u = j.page.url().replace(APP, ""); } }
        const f = await j.page.evaluate(() => [...document.querySelectorAll("form")].filter((x) => x.id).map((x) => ({ id: x.id.length > 40 ? x.id.slice(0, 40) : x.id, noval: x.noValidate, tombol: [...x.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 20)).slice(0, 3) })));
        const extra = await j.page.evaluate(() => ({ h1: document.querySelector("h1")?.textContent ?? null, tombol: [...document.querySelectorAll("main button, main summary")].map((b) => (b.textContent ?? "").replace(/\\s+/g, " ").trim().slice(0, 40)).filter(Boolean).slice(0, 16), teks: (document.querySelector("main")?.innerText ?? "").replace(/\\s+/g, " ").slice(0, 500) }));
        P.nyatakan(`PETA-${kunci}-${r}`, `forms on ${r} as ${kunci}`, true, { akhir: u, konteks: kons, form: f, extra });
      }
    }
  }
  if (BAGIAN === "r1") {
    // R1 (Sharon, Bob 08:26Z): refuse, edit, refuse AGAIN with the same code and field: the line, the mark (aria-invalid), the focus and the restored text, each looked for. With script and without, wide and narrow.
    const baca = async (pg) => pg.evaluate(() => {
      const f = document.getElementById("definisi-baru"); const ae = document.activeElement; const e = document.getElementById("definisi-baru-judul"); const jm = document.getElementById("definisi-baru-jumlah");
      const d = (e?.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean); const garis = d.map((x) => document.getElementById(x)).filter(Boolean);
      return { garis_ada: garis.some((g) => g.getAttribute("role") === "alert" || !!g.closest("[role=alert]")), garis_teks: garis.map((g) => (g.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 100)), jumlah_alert: [...document.querySelectorAll("[role=alert]")].length,
        tanda_invalid: e?.getAttribute("aria-invalid") === "true", fokus_di_judul: ae === e, fokus_di: ae ? `${ae.tagName.toLowerCase()}${ae.id ? "#" + ae.id : ""}` : null, judul: e?.value ?? null, jumlah: jm?.value ?? null, url: location.pathname + location.search, form: !!f };
    });
    const isiAwal = async (pg) => { const sel = pg.locator("#definisi-baru-course"); const opsi = await sel.locator("option:not([disabled])").first().getAttribute("value").catch(() => null); if (opsi) await sel.selectOption(opsi, { timeout: 8000 }).catch(async () => { await pg.evaluate((v) => { const e = document.getElementById("definisi-baru-course"); e.value = v; }, opsi); }); await pg.locator("#definisi-baru-jumlah").click({ clickCount: 3 }); await pg.keyboard.type("10"); };
    const kirim = async (pg) => { await pg.locator("#definisi-baru button[type=submit], #definisi-baru button:not([type])").first().click(); await pg.waitForLoadState("networkidle").catch(() => {}); await pg.waitForTimeout(1500); };
    await j.langkah("S1-R1-js", "R1 with script: refuse, edit the same field, refuse again, again", async ({ foto, data }) => {
      await ke("/studio/definisi"); await isiAwal(j.page); await kirim(j.page); const a1 = await baca(j.page);
      await j.page.locator("#definisi-baru-judul").focus(); await j.page.keyboard.type("a"); await j.page.keyboard.press("Backspace"); await j.page.locator("#definisi-baru-jumlah").fill("11"); await kirim(j.page); const a2 = await baca(j.page); await foto("s1-r1-js-2");
      await kirim(j.page); const a3 = await baca(j.page);
      data("percobaan", { a1, a2, a3 });
      const empat = (a, jumlah) => ({ garis: a.garis_ada && a.jumlah_alert === 1, tanda: a.tanda_invalid, fokus: a.fokus_di_judul, teks_dipulihkan: a.jumlah === jumlah });
      const e1 = empat(a1, "10"), e2 = empat(a2, "11"), e3 = empat(a3, "11");
      P.nyatakan("S1-R1-js", "second and third refusal of the same code and field: line, mark, focus, restored text", SEBELUM ? true : [e1, e2, e3].every((e) => Object.values(e).every(Boolean)), { pertama: e1, kedua: e2, ketiga: e3, mentah: { a1, a2, a3 }, label: "which of the four is missing, per refusal" });
    });
    await j.langkah("S1-R1-tanpa", "R1 without script (JavaScript off): refuse, edit, refuse again", async ({ foto, data }) => {
      const kuki = await j.page.context().cookies();
      const ctx = await j.page.context().browser().newContext({ javaScriptEnabled: false, viewport: { width: lebar, height: 900 } });
      await ctx.addCookies(kuki);
      const pg = await ctx.newPage();
      try {
        await pg.goto(`${APP}/studio/definisi`, { waitUntil: "domcontentloaded" }); await pg.waitForTimeout(800);
        data("awal", { url: pg.url().replace(APP, ""), judul: await pg.title(), ada_form: await pg.locator("#definisi-baru").count(), opsi: await pg.locator("#definisi-baru-course option").count() });
        await isiAwal(pg); await kirim(pg); const a1 = await baca(pg);
        await pg.locator("#definisi-baru-judul").click(); await pg.keyboard.type("a"); await pg.keyboard.press("Backspace"); await pg.locator("#definisi-baru-jumlah").click({ clickCount: 3 }); await pg.keyboard.type("11"); await kirim(pg); const a2 = await baca(pg);
        data("percobaan", { a1, a2 });
        P.nyatakan("S1-R1-tanpa", "without script: what each refusal shows (recorded; focus and restored text cannot be expected without script)", true, { pertama: { garis: a1.garis_ada, tanda: a1.tanda_invalid, fokus: a1.fokus_di_judul, jumlah: a1.jumlah }, kedua: { garis: a2.garis_ada, tanda: a2.tanda_invalid, fokus: a2.fokus_di_judul, jumlah: a2.jumlah }, mentah: { a1, a2 } });
      } finally { await ctx.close(); }
    });
  }
  if (BAGIAN === "r2") {
    await keluar(j).catch(() => {}); await masuk(j, "w14.admin", tunggu);
    await j.langkah("S1-R2", "R2: close a report without choosing a reason (radio group sebab)", async ({ foto, data }) => {
      await ke("/studio/tinjau");
      const ada = await j.page.evaluate(() => [...document.querySelectorAll("form[id^='tutup-']")].map((f) => f.id));
      if (!ada.length) { P.nyatakan("S1-R2", "a close form is on the page", false, { alasan: "no tutup- form for w14.admin" }); return; }
      const fid = ada[0];
      // keyboard: tab to the send button of the form and press it
      const tb = j.page.locator(`#${fid} button[type=submit], #${fid} button:not([type])`).first();
      await j.tekan(tb, 120); await tunggu(); await j.page.waitForTimeout(800);
      const k = await j.page.evaluate((fid) => {
        const f = document.getElementById(fid); const ae = document.activeElement; const fs = f?.querySelector("fieldset"); const radios = [...(f?.querySelectorAll("input[type=radio]") ?? [])];
        const d = (fs?.getAttribute("aria-describedby") ?? "").split(/\s+/).filter(Boolean); const garis = d.map((x) => document.getElementById(x)).filter(Boolean);
        const desk = (el) => el ? `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}${el.getAttribute?.("name") ? "[" + el.getAttribute("name") + "]" : ""}` : null;
        return { url: location.pathname + location.search, fokus_di: desk(ae), fokus_dalam_form: !!f && f.contains(ae), fokus_di_body: ae === document.body,
          invalid_pada_fieldset: fs?.getAttribute("aria-invalid") === "true", invalid_pada_radio: radios.map((r) => r.getAttribute("aria-invalid") === "true"), fieldset_id: fs?.id || null, describedby_fieldset: d,
          garis: garis.map((g) => ({ id: g.id, alert: g.getAttribute("role") === "alert" || !!g.closest("[role=alert]"), teks: (g.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 140) })), alerts: [...document.querySelectorAll("[role=alert]")].map((a) => (a.textContent ?? "").replace(/\s+/g, " ").trim().slice(0, 140)), id_sasaran_fokus_ada: !!document.getElementById(fid.replace("tutup-", "tutup-") + "-sebab") };
      }, fid);
      await j.page.keyboard.press("Tab"); const tab1 = await j.page.evaluate(() => { const a = document.activeElement; return a ? `${a.tagName.toLowerCase()}${a.id ? "#" + a.id : ""}${a.getAttribute("name") ? "[" + a.getAttribute("name") + "]" : ""}` : null; });
      const sr = RAPI(await j.page.locator(`#${fid}`).ariaSnapshot().catch(() => ""));
      data("keadaan", k); data("sr", sr.slice(0, 900)); await foto("s1-r2");
      P.nyatakan("S1-R2", "where focus goes and where aria-invalid sits after a refusal of the radio group", true, { form: fid, keadaan: k, tab_berikutnya: tab1, pohon_aksesibilitas: sr.slice(0, 900), label: "recorded for the fix (evidence, not a verdict)" });
    });
  }
  if (BAGIAN === "intip2") {
    await keluar(j).catch(() => {}); await masuk(j, "smp.guru8a", tunggu);
    const wv = D["w12.paket"]; const w = typeof wv === "string" ? JSON.parse(wv) : (wv ?? {});
    await ke(`/studio/paket/${w.kursus}`);
    const info = await j.page.evaluate(() => { const b = document.querySelector("[data-draf-ai], form.pin-draf-ai, details"); return { url: location.pathname + location.search, h1: document.querySelector("h1")?.textContent, drafai: !!document.querySelector("[data-draf-ai]"),
      teks_ai: [...document.querySelectorAll("button, summary, a")].map((x) => (x.textContent ?? "").trim()).filter((t) => /AI|draf/i.test(t)).slice(0, 10), tautan_pel: [...document.querySelectorAll("a[href*='pelajaran=']")].map((a) => a.getAttribute("href")).slice(0, 4) }; });
    P.nyatakan("INTIP2-0", "the package page for the W12 author", true, { info, w });
    const h = await j.page.evaluate(() => (document.querySelector("[data-draf-ai]")?.outerHTML ?? "").slice(0, 3000)); P.nyatakan("INTIP2-1", "DrafAi markup", true, { h });
  }
  if (BAGIAN === "intip") {
    for (const [kunci, rute] of [["w14.admin", "/studio/definisi"], ["w14.admin", "/studio/unggah"], ["w14.admin", "/studio/kanonik"], ["w14.admin", "/studio/bank"], ["w14.admin", "/studio/integritas"], ["w14.admin", "/studio/tinjau"], ["w14.admin", "/studio"], ["pintar.admin1", "/studio/kanonik"]]) {
      if (kunci !== "w14.admin") { await keluar(j).catch(() => {}); await masuk(j, kunci, tunggu); }
      await ke(rute);
      const f = await j.page.evaluate(() => [...document.querySelectorAll("form")].map((f) => ({ id: f.id, noval: f.noValidate, aksi: f.getAttribute("action") ?? "(fn)", bidang: [...f.querySelectorAll("input,select,textarea")].filter((x) => x.type !== "hidden").map((x) => `${x.tagName.toLowerCase()}#${x.id}[${x.name}${x.required ? ",req" : ""}]`).slice(0, 14), tombol: [...f.querySelectorAll("button")].map((b) => (b.textContent ?? "").trim().slice(0, 24)) })));
      P.nyatakan(`INTIP-${rute}`, `forms on ${rute} as ${kunci}`, true, { url: j.page.url().replace(APP, ""), judul: await j.page.title(), forms: f });
    }
  }
  await j.selesai(); merahSemua += P.merah();
}
console.log(`ar-s1: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: `S1-r1 walk ${BAGIAN}`, mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-s1.jsonl", batas: "the screen reader is read through the browser's accessibility tree, not a live reader" });
console.log(`S1 check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-s1.jsonl"); let merah = 0;
  return {
    nyatakan(id, titik, ok, rincian) { if (!ok) merah++; appendFileSync(berkas, JSON.stringify({ id, titik, hasil: ok ? "HIJAU" : "MERAH", ...rincian, waktu: new Date().toISOString() }) + "\n"); return ok; },
    merah: () => merah,
  };
}
async function masuk(j, kunci, tunggu) {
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

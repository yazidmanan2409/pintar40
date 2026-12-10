// AR-E · E4a, the OWNER's page and the crafted addresses (Bob 09:36Z; Sharon's finding: «Koreksi» is drawn only while a move is possible, with the outcome
// line inside). World: dua-sekolah(+koreksi,+kelas-c) and kelas-sendiri-koreksi (the bootstrap school's OWN package corrected: R1, R2 a minute later, a
// not-started class 9Z on R1). Judges (ar-e4a-pemilik.jsonl).   node audit/perjalanan/ar-e4a-pemilik.mjs   (AUDIT_BAHASA=en for EN)
//   OWN-1  the owner school's admin on /studio/paket/<course>: the form for class 9Z (enabled, R2 an option with its date and time)
//   OWN-2  crafted addresses (?bagian=koreksi&hasil=gagal&baris=<id>&kode=RELEASE_MOVE_TARGET_UNAVAILABLE) naming a row not on the page and another
//          school's assignment id: the outcome line is not drawn
//   OWN-3  the stale press (the harness makes R2 no longer PUBLISHED after the form loaded, then the admin presses): heading «Pindahkan penugasan ke
//          terbitan lain» and under it the WHOLE line, in #koreksi; the class stays on R1; after a RELOAD the line is gone and nothing else changed
//   OWN-4  crafted addresses on the page that now has no form: nothing drawn, not even the heading
//   REC-1  the same crafted addresses on Pustaka (/studio/kanonik) of a receiving school whose target was withdrawn (no form left): nothing drawn
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = (process.env.AUDIT_BAHASA ?? "id") === "en";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const JUDUL = EN ? "Move an assignment to another release" : "Pindahkan penugasan ke terbitan lain";
const BARIS = EN ? "This release can no longer be chosen for this class. Reload the page to see the choices available now." : "Terbitan tujuan ini sudah tidak dapat dipilih untuk kelas ini. Muat ulang halaman untuk melihat pilihan yang ada sekarang.";
const KATA_BASI = EN ? "This release can no longer be chosen for this class" : "Terbitan tujuan ini sudah tidak dapat dipilih untuk kelas ini";
const KATA_PALSU = EN ? "PINTAR ran into a problem" : "Ada kendala di PINTAR";
const STEMPEL = /\d{1,2}\s+[A-Za-z]{3,9}\.?\s+\d{4},?\s+\d{1,2}[.:]\d{2}/;
const TANAM = new Set((process.env.AUDIT_E4A_PEMILIK_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const sql = (q) => execFileSync("psql", [process.env.SUPABASE_DB_URL, "-X", "-qAt", "-v", "ON_ERROR_STOP=1", "-c", q], { encoding: "utf8" }).trim();
let D;
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat("dua-sekolah", "jeda", "dua-sekolah-koreksi", "dua-sekolah-kelas-c", "kelas-sendiri-koreksi");
  D = dunia();
  const J = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
  const id = (k) => String(D[k]).replace(/"/g, "");
  const KURSUS = id("own.kursus"), R1 = id("own.r1"), R2 = id("own.r2"), LA = id("own.tugas");
  const LA_LAIN = J("ds.a.tugas8c").learning_assignment, LA_B = J("ds.b.tugas8c").learning_assignment, RB2 = id("ds.r2");
  const ACAK = "00000000-0000-4000-8000-0000000000aa";
  const j = await jalan({ perjalanan: "ar-e4a-pemilik", lebar, zona: "WIB", nama: "AR-E E4a · the owner's page and crafted addresses", label: ["bukti SYNTHETIC, dunia dua sekolah + kelas sendiri (sintetis)"] });
  const P = pemeriksa(j);
  const pra = baca(`select (select plp_release_id from public.learning_assignments where id = '${LA}') = '${R1}' and (select status from public.plp_releases where id = '${R2}') = 'PUBLISHED'`);
  P.nyatakan("PRE-OWN", "database", pra === "t", { kelas_9Z_di_R1_dan_R2_terbit: pra });
  const buka = async (p, jalur) => {
    await masuk(j, p);
    await j.page.goto(`${APP}${jalur}`); await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
    await j.page.waitForTimeout(600);
    const pemilih = j.page.locator("[data-pemilih=konteks] button[data-konteks]");
    if (new URL(j.page.url()).pathname === "/" && await pemilih.count() > 0) {
      await pemilih.first().click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500);
      await j.page.goto(`${APP}${jalur}`); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800);
    }
  };
  const teksBagian = async () => RAPI(await j.page.locator("#koreksi").count() ? await j.page.locator("#koreksi").first().innerText() : "");
  const teksBody = async () => RAPI(await j.page.locator("body").innerText());
  const alamatAneh = (jalur, baris) => `${jalur}${jalur.includes("?") ? "&" : "?"}bagian=koreksi&hasil=gagal&baris=${baris}&kode=RELEASE_MOVE_TARGET_UNAVAILABLE#koreksi`;
  const aneh = async (jalur, baris, p, bukanJudul) => {
    await j.page.goto(`${APP}${alamatAneh(jalur, baris)}`); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1200);
    if (TANAM.has("bocor")) await j.page.evaluate(([g, h]) => { const m = document.querySelector("main") ?? document.body; const e = document.createElement("h2"); e.textContent = h; m.appendChild(e); const p = document.createElement("p"); p.textContent = g; m.appendChild(p); }, [BARIS, JUDUL]);
    const t = await teksBody(), b = await teksBagian();
    return { garis: t.includes(KATA_BASI), judul_di_bagian: b.includes(JUDUL), judul_di_halaman: t.includes(JUDUL), form: await j.page.locator("form[id^=koreksi-]").count(), url: new URL(j.page.url()).pathname };
  };
  const JALUR = `/studio/paket/${KURSUS}`;
  await j.langkah("OWN-1", "the owner school's admin opens its package: the move form for class 9Z", async ({ foto, data }) => {
    await buka("w14.admin", JALUR);
    const f = await j.page.evaluate((id) => { const fm = document.getElementById(`koreksi-${id}`); if (!fm) return { ada: false };
      const sel = fm.querySelector("select"), tb = fm.querySelector("button[type=submit], button:not([type])");
      return { ada: true, selNonaktif: !!sel?.disabled, tbNonaktif: !!tb?.disabled, opsi: [...(sel?.querySelectorAll("option") ?? [])].map((o) => ({ nilai: o.value, nonaktif: o.disabled, teks: o.textContent.replace(/\s+/g, " ").trim() })) }; }, LA);
    data("kendali_9Z", f); data("words_bagian", (await teksBagian()).slice(0, 2500)); await foto("own-form");
    const o2 = f.opsi?.find((o) => o.nilai === R2);
    P.nyatakan("OWN-1", "form 9Z", f.ada && !f.selNonaktif && !f.tbNonaktif && !!o2 && !o2.nonaktif && STEMPEL.test(o2.teks), { kendali: f });
  });
  await j.langkah("OWN-2", "crafted addresses on the owner's page (a row not on the page; another school's assignment): no outcome line", async ({ data }) => {
    const a = await aneh(JALUR, ACAK), b = await aneh(JALUR, LA_LAIN);
    data("baris_tidak_ada", a); data("tugas_sekolah_lain", b);
    P.nyatakan("OWN-2", "crafted addresses (form present)", !a.garis && !b.garis, { baris_tidak_ada: a, tugas_sekolah_lain: b });
  });
  await j.langkah("OWN-3", "the stale press on the owner's page, then a reload", async ({ foto, data }) => {
    await buka("w14.admin", JALUR);
    const f = j.page.locator(`#koreksi-${LA}`);
    if (await f.count() === 0) { P.nyatakan("OWN-3", "stale press", false, { form_9Z: 0 }); return; }
    await f.locator("select").selectOption(R2);
    await f.locator("input[name=alasan]").fill("Sintetis: tekan setelah terbitan tidak terbit lagi (audit).");
    // the harness's hand: the target release is no longer PUBLISHED (the lifecycle's only step from it)
    sql(`do $$ begin alter table public.plp_releases disable trigger user; update public.plp_releases set status = 'SUPERSEDED' where id = '${R2}'; alter table public.plp_releases enable trigger user; end $$`);
    await f.locator("button[type=submit], button:not([type])").first().click();
    await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(2500);
    if (TANAM.has("hapus")) await j.page.evaluate(([g, h]) => { document.querySelectorAll("#koreksi p, #koreksi h2, #koreksi div").forEach((e) => { const t = e.textContent.trim(); if (t === g || t === h) e.remove(); }); }, [BARIS, JUDUL]);
    const t = await teksBody(), b = await teksBagian();
    const kini = baca(`select plp_release_id from public.learning_assignments where id = '${LA}'`);
    data("url_penuh", j.page.url().replace(APP, "")); data("words_bagian", b.slice(0, 1500)); data("words_halaman", t.slice(0, 2500)); await foto("own-basi");
    P.nyatakan("OWN-3-garis", "the line after the stale press", b.includes(JUDUL) && b.includes(BARIS) && !t.includes(KATA_PALSU) && kini === R1, { judul_di_bagian: b.includes(JUDUL), garis_lengkap_di_bagian: b.includes(BARIS), ada_baris_palsu: t.includes(KATA_PALSU), kelas_di_R1: kini === R1 });
    const LEAD = EN ? "Not saved." : "Belum tersimpan."; // studio.hasil.gagal: the outcome's lead goes on a reload with its heading and line
    const tanpa = (x) => RAPI(x.split(BARIS).join(" ").split(JUDUL).join(" ").split(LEAD).join(" "));
    const sebelum = tanpa(t);
    await j.page.goto(`${APP}${JALUR}`); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500);
    const tm = await teksBody(), kiniMuat = baca(`select plp_release_id from public.learning_assignments where id = '${LA}'`);
    await foto("own-basi-muat-ulang");
    P.nyatakan("OWN-3-muat-ulang", "after a reload", !tm.includes(KATA_BASI) && tanpa(tm) === sebelum && kiniMuat === R1, { garis_hilang: !tm.includes(KATA_BASI), sisanya_sama: tanpa(tm) === sebelum, kelas_di_R1: kiniMuat === R1 });
  });
  await j.langkah("OWN-4", "crafted addresses on the owner's page that now has no form: nothing drawn, not even the heading", async ({ data }) => {
    const a = await aneh(JALUR, ACAK), b = await aneh(JALUR, LA_LAIN);
    data("baris_tidak_ada", a); data("tugas_sekolah_lain", b);
    P.nyatakan("OWN-4", "crafted addresses (no form)", !a.garis && !b.garis && !a.judul_di_halaman && !b.judul_di_halaman && a.form === 0 && b.form === 0, { baris_tidak_ada: a, tugas_sekolah_lain: b });
  });
  await j.langkah("REC-1", "a receiving school whose target was withdrawn: crafted addresses on Pustaka draw nothing, not even the heading", async ({ data, foto }) => {
    const dist = baca(`select rd.id from public.release_distributions rd where rd.institution_id = '${id("ds.b.sekolah")}' and rd.plp_release_id = '${RB2}' and rd.status = 'ACTIVE' limit 1`);
    if (dist) sql(`do $$ begin perform dunia.sebagai('pintar.admin1'); perform public.withdraw_release_distribution('${dist}'::uuid, 'Sintetis: ditarik (audit)'); perform dunia.sebagai(null); end $$`);
    await buka("ds.b.admin", "/studio/kanonik");
    const a = await aneh("/studio/kanonik", ACAK), b = await aneh("/studio/kanonik", LA_B), c = await aneh("/studio/kanonik", LA_LAIN);
    data("baris_tidak_ada", a); data("tugas_sendiri_tanpa_form", b); data("tugas_sekolah_lain", c); await foto("rec-aneh");
    // the school's own assignment id with no form left DOES carry the outcome line (that is the fix); a row not on the page and another school's draw nothing
    P.nyatakan("REC-1", "crafted addresses on Pustaka", !!dist && !a.garis && !c.garis && !a.judul_di_halaman && !c.judul_di_halaman && a.form === 0 && c.form === 0, { distribusi_ditarik: !!dist, baris_tidak_ada: a, tugas_sekolah_lain: c, tugas_sendiri_dicatat: b });
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e4a-pemilik: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E4a owner-page check", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e4a-pemilik.jsonl", batas: [
  "the not-started class 9Z on the original release is ARRANGED by the world builder (one guarded update, guard enabled again): after a key correction the product moves every not-started class",
  "the target 'no longer PUBLISHED' is the harness's own hand (the release set to SUPERSEDED), the withdrawal on Pustaka is the product's own call",
].join("; ") });
console.log(`E4a owner check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e4a-pemilik.jsonl");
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

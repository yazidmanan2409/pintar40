// AR-E · E5 (Bob 09:18Z; migration 20270131170000, PR #75): the Perpindahan list (/konfigurasi/transfers). When a transfer's source enrolment has closed the RECEIVING school sees only the
// neutral line (galat.transfer_tak_dapat_dijalankan), no «Jalankan» form and no sender fact; the SENDING school sees its true cause (galat.transfer_source_closed); «Jalankan» appears only for an
// AUTHORIZED transfer that can run. World: the base world (W16: Flamboyan A, Kenari B) + fixture pindah-e5 (Qori REQUESTED, Rangga AUTHORIZED usable, Sekar AUTHORIZED with her source closed).
// Judges (ar-e5.jsonl).   node audit/perjalanan/ar-e5.mjs   (AUDIT_BAHASA=en for EN; AUDIT_E5_TANAM=bocor plant, DOM only)
//   E5-1  receiver (Kenari's admin): Rangga's row has the form (usable), Sekar's row shows ONLY the neutral line (data-pindah-tertahan=TRANSFER_NOT_EXECUTABLE), no form, none of the sender's cause words
//   E5-2  sender (Flamboyan's admin): Sekar's row shows the TRUE cause (TRANSFER_SOURCE_CLOSED), no form; Rangga's EXECUTABLE row shows «Jalankan» to the sender too (Bob 09:33Z: both schools)
//   E5-3  a non-AUTHORIZED transfer (Qori, REQUESTED): no «Jalankan» form for either school
//   E5-4  a learner, a teacher and a signed-out visitor: no transfer list
//   E5-5  last, data-changing: the receiving admin presses on Rangga's row while the source is usable: the transfer is EXECUTED
// Plant (DOM only): bocor writes the true cause into the receiver's closed row and a form into Sekar's row, and a list into the learner's page: E5-1 and E5-4 red.
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = (process.env.AUDIT_BAHASA ?? "id") === "en";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_E5_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
// the Konfigurasi page body follows the SCHOOL's language, not the account's toggle: in an EN run its chrome is English and this section stays Indonesian (seen on 4647d18b and
// on main; reported, not an E5 matter), so the words are accepted in either language and the language the page drew is recorded
const NETRAL_ID = "Perpindahan ini tidak dapat dijalankan saat ini. Tanyakan kepada admin sekolah asal.", NETRAL_EN = "This transfer cannot be carried out right now. Ask the sending school's admin.";
const SEBAB_ID = "Pendaftaran murid ini di sekolah asalnya sudah ditutup", SEBAB_EN = "This student's enrolment at the sending school closed";
const NETRAL = [NETRAL_ID, NETRAL_EN];
const SEBAB = [SEBAB_ID, SEBAB_EN];
const memuat = (t, daftar) => daftar.some((x) => (t ?? "").includes(x));
let D;
let merahSemua = 0;
for (const lebar of LEBAR) {
  muat("pindah-e5");
  D = dunia();
  const id = (k) => String(D[k]).replace(/"/g, "");
  const T = { req: id("e5.t_req"), ok: id("e5.t_ok"), closed: id("e5.t_closed") };
  const j = await jalan({ perjalanan: "ar-e5", lebar, zona: "WIB", nama: "AR-E E5 · the Perpindahan list says only that a transfer cannot be carried out", label: ["bukti SYNTHETIC, dunia dasar W16 + pindah-e5 (sintetis)"] });
  const P = pemeriksa(j);
  const st = (tid) => baca(`select t.status::text || ':' || e.status::text from public.transfers t join public.enrollments e on e.id = t.from_enrollment_id where t.id = '${tid}'`);
  const pra = [st(T.req), st(T.ok), st(T.closed)].join(",");
  P.nyatakan("PRE-E5", "database", pra === "REQUESTED:ACTIVE,AUTHORIZED:ACTIVE,AUTHORIZED:ENDED", { transfers: pra });
  const buka = async (p) => {
    await keluar(j).catch(() => {});
    if (p) await masuk(j, p);
    await j.page.goto(`${APP}/konfigurasi/transfers`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
    await j.page.waitForTimeout(700);
    // the page follows the account's own language: the walk asks for EN by the language toggle when the page came up in ID
    if (p && EN && await j.page.evaluate(() => document.documentElement.lang !== "en")) {
      const en = j.page.getByRole("button", { name: "EN", exact: true }).first();
      if (await en.count()) { await en.click().catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1200); }
    }
    const pemilih = j.page.locator("[data-pemilih=konteks] button[data-konteks]");
    if (p && new URL(j.page.url()).pathname === "/" && await pemilih.count() > 0) { await pemilih.first().click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500); await j.page.goto(`${APP}/konfigurasi/transfers`).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800); }
  };
  const baris = (tid) => j.page.evaluate((tid) => {
    const li = document.getElementById(`pindah-${tid}`);
    if (!li) return { ada: false };
    const tahan = li.querySelector("[data-pindah-tertahan]");
    const forms = [...li.querySelectorAll("form")].filter((f) => f.querySelector("input[name=transfer]") && !f.querySelector("input[name=reason]"));
    return { ada: true, kode: tahan?.getAttribute("data-pindah-tertahan") ?? null, garis: (tahan?.textContent ?? "").replace(/\s+/g, " ").trim() || null, form_jalankan: forms.length, teks: li.innerText.replace(/\s+/g, " ").trim() };
  }, tid);
  await j.langkah("E5-1", "the receiving school's admin: the usable transfer runs, the closed one is only 'cannot be carried out'", async ({ foto, data }) => {
    await buka("w16b.admin");
    if (TANAM.has("bocor")) await j.page.evaluate(([tid, sebab]) => { const li = document.getElementById(`pindah-${tid}`); if (!li) return; li.querySelectorAll("[data-pindah-tertahan]").forEach((e) => { e.textContent = sebab; e.setAttribute("data-pindah-tertahan", "TRANSFER_SOURCE_CLOSED"); }); const f = document.createElement("form"); f.innerHTML = '<input name="transfer" value="x"><button type="submit">x</button>'; li.appendChild(f); }, [T.closed, SEBAB_ID]);
    const ok = await baris(T.ok), tutup = await baris(T.closed);
    data("baris_usable", ok); data("baris_tertutup", tutup); await foto("e5-penerima");
    P.nyatakan("E5-1", "receiver's list", ok.ada && ok.form_jalankan === 1 && !ok.kode && tutup.ada && tutup.kode === "TRANSFER_NOT_EXECUTABLE" && NETRAL.includes(tutup.garis) && tutup.form_jalankan === 0 && !memuat(tutup.teks, SEBAB), { usable: { form: ok.form_jalankan, kode: ok.kode }, tertutup: { kode: tutup.kode, garis: tutup.garis, form: tutup.form_jalankan, sebab_pengirim: memuat(tutup.teks, SEBAB), bahasa_garis: NETRAL.indexOf(tutup.garis) === 0 ? "ID" : NETRAL.indexOf(tutup.garis) === 1 ? "EN" : null } });
  });
  await j.langkah("E5-2", "the sending school's admin: the closed transfer says its true cause", async ({ foto, data }) => {
    await buka("w16a.admin");
    const tutup = await baris(T.closed), ok = await baris(T.ok);
    data("baris_tertutup", tutup); data("baris_usable", ok); await foto("e5-pengirim");
    P.nyatakan("E5-2", "sender's list", tutup.ada && tutup.kode === "TRANSFER_SOURCE_CLOSED" && memuat((tutup.garis ?? "").slice(0, 90), SEBAB) && tutup.form_jalankan === 0 && ok.ada && ok.form_jalankan === 1 && !ok.kode, { tertutup: { kode: tutup.kode, awal_garis: (tutup.garis ?? "").slice(0, 80), form: tutup.form_jalankan }, usable_pengirim: { form: ok.form_jalankan, kode: ok.kode } });
  });
  await j.langkah("E5-3", "a transfer that is not AUTHORIZED has no «Jalankan» for either school", async ({ foto, data }) => {
    const hasil = {};
    for (const [p, nm] of [["w16b.admin", "penerima"], ["w16a.admin", "pengirim"]]) { await buka(p); const r = await baris(T.req); hasil[nm] = { ada: r.ada, form: r.form_jalankan, kode: r.kode }; await foto(`e5-req-${nm}`); }
    data("hasil", hasil);
    P.nyatakan("E5-3", "REQUESTED transfer", Object.values(hasil).every((h) => h.ada && h.form === 0 && !h.kode), { baris: hasil });
  });
  await j.langkah("E5-4", "a learner, a teacher and a signed-out visitor see no transfer list", async ({ foto, data }) => {
    const hasil = {};
    for (const [p, nm] of [["w16.murid4", "murid"], ["w16a.guru", "guru"], [null, "tanpa-masuk"]]) {
      await buka(p);
      if (TANAM.has("bocor") && nm === "murid") await j.page.evaluate(() => { const li = document.createElement("li"); li.id = "pindah-x"; li.textContent = "Qori"; document.body.appendChild(li); });
      hasil[nm] = { url: new URL(j.page.url()).pathname, daftar: await j.page.locator("li[id^=pindah-]").count(), form: await j.page.locator("li[id^=pindah-] form").count() };
      await foto(`e5-${nm}`);
    }
    data("hasil", hasil);
    P.nyatakan("E5-4", "no access", Object.values(hasil).every((h) => h.daftar === 0 && h.form === 0), { akses: hasil });
  });
  if (!TANAM.size) await j.langkah("E5-5", "the receiving admin presses «Jalankan» on the usable transfer (data-changing, last)", async ({ foto, data }) => {
    await buka("w16b.admin");
    const f = j.page.locator(`#pindah-${T.ok} form`).filter({ has: j.page.locator("input[name=transfer]") }).first();
    await f.locator("button[type=submit], button:not([type])").first().click();
    await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(2500);
    const st = baca(`select status::text from public.transfers where id = '${T.ok}'`);
    data("status_sesudah", st); data("words_halaman", RAPI(await j.page.locator("main").first().innerText()).slice(0, 1500)); await foto("e5-sesudah-jalankan");
    P.nyatakan("E5-5", "press while usable", st === "EXECUTED", { status: st });
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e5: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E5 check", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e5.jsonl", batas: [
  "the transfers are requested and accepted by the product's own calls; the closing of Sekar's source enrolment at Flamboyan is the harness's hand (status ENDED), as a rollover or the learner leaving does",
  "the receiving admin of Kenari and the sending admin of Flamboyan are each the one school's admin; a person with authority over BOTH schools is not walked",
].join("; ") });
console.log(`E5 check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e5.jsonl");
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

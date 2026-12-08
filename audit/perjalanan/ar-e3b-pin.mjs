// AR-E · E3b (Bob 08:45Z): EVERY PIN-recovery refusal on /masuk/lupa (the PINTAR ID + PIN path) carries Sharon's line «lupa.pin.reset_sekolah»
// ([data-l76]) directly under the refusal's own sentence. Like AR-D2's this JUDGES (ar-e3b-pin.jsonl). Signed out, keyboard and form only.
// World: the base world + fixture e3b-pin (Wulan: PIN set, set-up not done → AKUN_BELUM_AKTIF; Rizky's ID taken up the ladder to SUSPENDED);
// the world is reloaded between the two phases (the per-address limit is five tries in 15 minutes) and per width.
//   node audit/perjalanan/ar-e3b-pin.mjs   (AUDIT_BAHASA=en for EN)
// Refusals walked (each: E3B-<code> = the refusal's sentence is shown AND the line stands directly under it with the exact words):
//   phase A: ID_TIDAK_SAH, PIN_KOSONG, PIN_TIDAK_COCOK (an unknown ID; Intan's wrong PIN; Joko's school-reset PIN), PIN_TERKUNCI (Intan's third
//            wrong), PIN_TUNGGU (the sixth try from this address)
//   phase B: PIN_DITANGGUHKAN (Rizky), AKUN_BELUM_AKTIF (Wulan's right PIN), PEMULIHAN_BERAKHIR (Intan's right PIN, then w10-pemulihan-berakhir)
// Each refusal is first confirmed to be the one meant (its own words, ID or EN): a wrong refusal is a precondition red, not a pass.
// Plant (DOM only; never on an evidence run), AUDIT_E3B_PIN_TANAM=hapus: the line is emptied after each refusal: every E3B-* turns red.
import { appendFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, BAHASA, LEBAR, dunia, jalan, lupakanSesi, muatUlang, pilihBahasa } from "./lib.mjs";

const EN = BAHASA === "en";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const TANAM = new Set((process.env.AUDIT_E3B_PIN_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
const GARIS = EN ? "If your school has recently reset your PIN, recover your account by email or ask your school administrator."
                 : "Bila PIN Anda baru diatur ulang oleh sekolah, pulihkan lewat email atau tanyakan kepada admin sekolah.";
const KATA = {
  ID_TIDAK_SAH: /Periksa PINTAR ID: 8 huruf|Check the PINTAR ID: 8 letters/,
  PIN_KOSONG: /Ketik PIN Anda: 4 angka|Type your PIN: 4 digits/,
  PIN_TIDAK_COCOK: /PINTAR ID atau PIN tidak cocok|The PINTAR ID or the PIN doesn't match/,
  PIN_TERKUNCI: /ditutup sementara setelah beberapa PIN|is locked for a while after several PINs/,
  PIN_TUNGGU: /Terlalu banyak percobaan dari jaringan ini|Too many tries from this network/,
  PIN_DITANGGUHKAN: /dihentikan setelah terlalu banyak PIN|has been stopped after too many PINs/,
  AKUN_BELUM_AKTIF: /belum selesai diaktifkan|hasn't finished activation/,
  PEMULIHAN_BERAKHIR: /Waktu untuk membuat password baru sudah habis|The time to make a new password has run out/,
};
const J = (D, k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
let merahSemua = 0;
for (const lebar of LEBAR) {
  const j = await jalan({ perjalanan: "ar-e3b-pin", lebar, zona: "WIB", nama: "AR-E E3b · every PIN-recovery refusal carries the school-reset line", label: ["bukti SYNTHETIC di sekolah dunia (sintetis)", "keadaan fiksasi: kunci PIN dimajukan sampai ditangguhkan; Wulan belum selesai (sintetis)"] });
  const P = pemeriksa(j);
  const page = j.page;
  const kePin = async () => {
    await lupakanSesi(page).catch(() => {});
    await page.goto(`${APP}/masuk/lupa`); await page.waitForLoadState("networkidle").catch(() => {});
    await pilihBahasa(j).catch(() => {});
    await page.goto(`${APP}/masuk/lupa`); await page.waitForLoadState("networkidle").catch(() => {});
    await page.getByRole("button", { name: /PINTAR ID/ }).first().click();
    await page.locator("#id").waitFor({ timeout: 20000 });
  };
  const nilai = async (kode, foto, data) => {
    if (TANAM.has("hapus")) await page.evaluate(() => document.querySelectorAll("[data-l76]").forEach((e) => { e.textContent = ""; }));
    const r = await page.evaluate(() => { const a = document.getElementById("pin-err"); const n = a?.nextElementSibling;
      return { tolak: a?.innerText ?? null, garis_sesudah: n && n.hasAttribute("data-l76") ? n.innerText : null, garis_ada: !!document.querySelector("[data-l76]") }; });
    data(`words_${kode}`, r);
    await foto(`e3b-${kode.toLowerCase()}`);
    const benar = KATA[kode].test(RAPI(r.tolak));
    if (!benar) { P.nyatakan(`PRE-E3B-${kode}`, "/masuk/lupa", false, { tolak: r.tolak, catatan: "not the refusal meant: the step is void for this code" }); return; }
    P.nyatakan(`E3B-${kode}`, "/masuk/lupa", RAPI(r.garis_sesudah) === GARIS, r);
  };
  const coba = async (kode, id, pin, foto, data) => {
    await page.locator("#id").fill(id); await page.locator("#pin").fill(pin);
    await page.locator("#pin").press("Enter");
    await page.waitForTimeout(1500);
    await page.locator("#pin-err").waitFor({ timeout: 15000 }).catch(() => {});
    if (kode) await nilai(kode, foto, data);
  };
  // phase A
  muat("e3b-pin");
  let D = dunia();
  const intan = J(D, "w2.murid_pin"), joko = J(D, "w2.murid_reset");
  await j.langkah("E3B-A", "phase A: format refusals, wrong PINs, the lock, the address limit", async ({ foto, data }) => {
    await kePin();
    await coba("ID_TIDAK_SAH", "AB12", "4829", foto, data);
    await coba("PIN_KOSONG", "ZZ9ZZ9ZZ", "12", foto, data);
    await coba("PIN_TIDAK_COCOK", "ZZ9ZZ9ZZ", "4829", foto, data);
    await coba(null, intan.pintar_id, "1357", foto, data);
    await coba(null, joko.pintar_id, "7392", foto, data);
    await coba(null, intan.pintar_id, "2468", foto, data);
    await coba("PIN_TERKUNCI", intan.pintar_id, "1470", foto, data);
    await coba("PIN_TUNGGU", "ZZ8ZZ8ZZ", "4829", foto, data);
  });
  // phase B
  muat("e3b-pin");
  D = dunia();
  const intanB = J(D, "w2.murid_pin"), wulan = J(D, "w2.murid_baru");
  await j.langkah("E3B-B", "phase B: suspended, not yet activated, the time running out", async ({ foto, data }) => {
    await kePin();
    await coba("PIN_DITANGGUHKAN", String(D["e3b.tangguh.id"]).replace(/"/g, ""), "4829", foto, data);
    await coba("AKUN_BELUM_AKTIF", wulan.pintar_id, String(D["e3b.belum.pin"]).replace(/"/g, ""), foto, data);
    await coba(null, intanB.pintar_id, String(D["w2.murid_pin.pin"]).replace(/"/g, ""), foto, data);
    await page.locator("#ulang").waitFor({ timeout: 20000 });
    execFileSync(join(AKAR_RUN, "audit", "dunia", "muat.sh"), ["--fiksasi", "w10-pemulihan-berakhir"], { stdio: "pipe", encoding: "utf8" });
    await page.locator("#password").fill("Sintetis-IntanE3b-67!"); await page.locator("#ulang").fill("Sintetis-IntanE3b-67!");
    await page.locator("#ulang").press("Enter");
    await page.locator("#id").waitFor({ timeout: 20000 }).catch(() => {});
    await page.locator("#pin-err").waitFor({ timeout: 15000 }).catch(() => {});
    await nilai("PEMULIHAN_BERAKHIR", foto, data);
  });
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-e3b-pin: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-E E3b PIN-recovery check", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-e3b-pin.jsonl", batas: [
  "LAYANAN_TIDAK_TERSEDIA (the service cannot be asked) and PERMINTAAN_DITOLAK (no origin) are not produced: no product-side way to force them",
  "PIN_DITANGGUHKAN's state is made by the product's own recovery_by_pin with the lock's end moved to the past between levels (time moved forward, as w10-kunci)",
].join("; ") });
console.log(`E3b check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-e3b-pin.jsonl");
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

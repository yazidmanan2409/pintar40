// AR-KC2 (Bob 08:09Z): a department-scoped head of department reaches the key-correction confirm, /studio/tinjau/kunci/[koreksi], and can confirm
// (the confirm control form[data-kunci-tegaskan] is on the page). A head holds two pairs: they land on the purpose chooser «/?lanjut=…» and
// press one (the first), as a person would; probe ar-kc2-pilih.mjs showed both pairs lead to the control (09:5xZ). Like AR-D2's this JUDGES
// (ar-kc2.jsonl). World: ard2-kisi + kc1-kisi + kc2-kisi + kc3-kisi (kc3.koreksi_menunggu: proposed by kc3.admin2, PENDING).
//   node audit/perjalanan/ar-kc2.mjs   (AUDIT_BAHASA=en for EN; AUDIT_KC2_TANPA_MUAT=1 when the world is loaded)
// Assertions: PRE-KC2-kepala (database: the product's own rule, koreksi_penegas, lets at least one head confirm in the correction's school;
//   a head it does not admit is not judged), KC2-<p>-sampai (the head reaches the page and the confirm control is there), KC2-kontrol-admin (control, green on
//   main: the school admin w14.admin reaches it), KC2-guru-tidak / KC2-murid-tidak (must-not: a teacher and a learner find no confirm control).
// Plant (DOM only; never on an evidence run), AUDIT_KC2_TANAM=sampai: a confirm control is written into the teacher's and the learner's page.
import { appendFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { tulisPaket, kodeKeluar } from "./paket.mjs";
import { APP, LEBAR, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";

const TANAM = new Set((process.env.AUDIT_KC2_TANAM ?? "").split(",").map((x) => x.trim()).filter(Boolean));
const MULAI_RUN = new Date().toISOString();
const OUT_RUN = process.env.AUDIT_OUT ?? "audit-out/perjalanan";
const AKAR_RUN = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
let GERBANG;
try { GERBANG = gerbang({ appDir: AKAR_RUN, out: OUT_RUN }); } catch (e) { console.error(e.message); process.exit(3); }
const muat = (...f) => { muatUlang(...f); try { GERBANG.migrasi = periksaMigrasi(AKAR_RUN); } catch (e) { console.error(e.message); process.exit(3); } };
if (!process.env.AUDIT_KC2_TANPA_MUAT) muat("ard2-kisi", "kc1-kisi", "kc2-kisi", "kc3-kisi");
const D = dunia();
const KOREKSI = String(D["kc3.koreksi_menunggu"]).replace(/"/g, "");
const orang = (k) => (typeof D[k] === "string" ? JSON.parse(D[k]) : D[k]).person;
const KEPALA = ["w14.kaprodi", "w18.kaprodi"];
const BOLEH = Object.fromEntries(KEPALA.map((p) => [p, baca(`select public.koreksi_penegas('${orang(p)}'::uuid, k.institution_id) from public.key_corrections k where k.id = '${KOREKSI}'`) === "t"]));
let merahSemua = 0;
for (const lebar of LEBAR) {
  const j = await jalan({ perjalanan: "ar-kc2", lebar, zona: "WIB", nama: "AR-KC2 · a head of department reaches the key-correction confirm", label: ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)", "keadaan fiksasi KC1/KC3: satu koreksi menunggu (sintetis)"] });
  const P = pemeriksa(j);
  const status = baca(`select status from public.key_corrections where id = '${KOREKSI}'`);
  P.nyatakan("PRE-KC2-menunggu", "database", status === "PENDING", { status });
  P.nyatakan("PRE-KC2-kepala", "database: koreksi_penegas", KEPALA.some((p) => BOLEH[p]), { boleh_menegaskan: BOLEH });
  for (const [p, peran] of [["w14.admin", "kontrol"], ...KEPALA.filter((x) => BOLEH[x]).map((x) => [x, "kepala"]), ["w18.guru", "guru"], ["kc3.n1", "murid"]]) {
    await j.langkah(`KC2-${p}`, `${p} opens /studio/tinjau/kunci/{pending correction}`, async ({ foto, data }) => {
      await masuk(j, p);
      await j.page.goto(`${APP}/studio/tinjau/kunci/${KOREKSI}`); await j.page.waitForLoadState("networkidle").catch(() => {});
      await j.page.waitForFunction(() => !/Memuat halaman|Loading the page/i.test(document.body.innerText), null, { timeout: 30000 }).catch(() => {});
      await j.page.waitForTimeout(600);
      // the purpose chooser (C4): a person with more than one pair is asked which; «?lanjut=» keeps the page. The first pair is pressed, as a person would.
      const pemilih = j.page.locator("[data-pemilih=konteks] button[data-konteks]");
      if (new URL(j.page.url()).pathname === "/" && await pemilih.count() > 0) {
        data("url_pemilih", j.page.url().replace(APP, "")); data("pasangan_ditekan", await pemilih.first().getAttribute("data-konteks"));
        await pemilih.first().click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1500);
      }
      if (TANAM.has("sampai") && (peran === "guru" || peran === "murid")) await j.page.evaluate(() => { const f = document.createElement("form"); f.setAttribute("data-kunci-tegaskan", ""); const b = document.createElement("button"); b.textContent = "Tegaskan"; f.appendChild(b); (document.querySelector("main") ?? document.body).appendChild(f); });
      const jalur = new URL(j.page.url()).pathname;
      const kendali = await j.page.locator("form[data-kunci-tegaskan] button").count();
      data("url_akhir", jalur); data("kendali_tegaskan", kendali);
      data("words_halaman", (await j.page.locator("body").innerText()).replace(/\s+/g, " ").trim().slice(0, 3000));
      await foto(`kc2-${p.replace(/\./g, "-")}`);
      const sampai = jalur.startsWith("/studio/tinjau/kunci/") && kendali > 0;
      if (peran === "kontrol") P.nyatakan("KC2-kontrol-admin", jalur, sampai, { url_akhir: jalur, kendali_tegaskan: kendali });
      else if (peran === "kepala") P.nyatakan(`KC2-${p}-sampai`, jalur, sampai, { url_akhir: jalur, kendali_tegaskan: kendali });
      else P.nyatakan(`KC2-${peran}-tidak`, jalur, kendali === 0, { url_akhir: jalur, kendali_tegaskan: kendali });
      await keluar(j);
    });
  }
  await j.selesai();
  merahSemua += P.merah();
}
console.log(`ar-kc2: ${merahSemua} red assertion(s)`);
const SAH_RUN = tulisPaket({ out: OUT_RUN, nama: "AR-KC2 check", mulai: MULAI_RUN, gerbang: GERBANG, jsonl: "ar-kc2.jsonl", batas: [
  "the heads judged are those the product's own rule (koreksi_penegas) admits for the correction's school; a head it does not admit is recorded in PRE-KC2-kepala and not walked (the precondition fails only when no head is admitted)",
  "«can confirm» is read as the confirm control on the page; pressing it is not walked here (it would decide the world's one pending correction)",
].join("; ") });
console.log(`KC2 check: ${SAH_RUN}`);
process.exit(kodeKeluar(SAH_RUN));

function pemeriksa(j) {
  const berkas = join(j.out, "ar-kc2.jsonl");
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

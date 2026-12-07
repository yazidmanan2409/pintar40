// AR-C rows 5, 5b and 5c: the recapture for Daisy's judgement (Bob 01:39Z), at 390 and 320 by default, ID. A harness:
// it records, it does not judge. Each state on a fresh world (muatUlang with its fixtures), on the product at APP_URL.
//   node audit/perjalanan/arc-layar-daisy.mjs [state …]      (no state: every one)
//   AUDIT_HALAMAN=02,03,04 limits each state to the pages whose ids start with those prefixes (e.g. Daisy's R5-D/R5-E pages)
//   dimas-campur       fixture j3-pemetaan-campur: Dimas, Pemetaan Awal 1 of 3, certifying «Lulus.»   01-bab, 02-peta
//   sinta-belum        the world as loaded: Sinta, certifying «Belum lulus.»                          02-peta
//   sinta-ulang        fixture w7a: Sinta's retake approved, begun and open                            02-peta
//   sinta-disisihkan   fixture j3-disisihkan: her certifying sitting set aside (row 5b TIDAK_DIHITUNG)  hasil, beranda, lanjut, hasil-belajar
//   putri-tanpa-resmi  fixture j3-tanpa-resmi: a PREVIEW sitting in a school that is not synthetic
//                      (row 5b TANPA_HASIL_RESMI)                                                    hasil, beranda, lanjut, hasil-belajar
//   atur-5c            the teacher's «Atur» for Galih: W2 untimed with a close (w9-tanpa-batas-tutup),
//                      W3 untimed with no close (w9-tanpa-batas)                                      atur-w2, atur-w3
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { APP, dunia, jalan, lewatiTur, masukEmail, muatUlang, keluar, pilihBahasa } from "./lib.mjs";

const LEBAR = (process.env.AUDIT_LEBAR ?? "390,320").split(",").map(Number).filter(Boolean);
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
const fiksasi = (f) => execFileSync(join(dirname(fileURLToPath(import.meta.url)), "..", "dunia", "muat.sh"), ["--fiksasi", f], { stdio: "ignore" });
const OFFICIAL = "bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)";

const KEADAAN = {
  "dimas-campur": { fiks: ["j3-pemetaan-campur"], murid: "j3.murid_campur", bab: "j3.bab", halaman: [["01-bab", ""], ["02-peta", "/peta"]],
                    label: [OFFICIAL, "keadaan fiksasi: murid tambahan dengan Pemetaan Awal campuran (sintetis)"] },
  "sinta-belum": { fiks: [], murid: "j3.murid_resmi", bab: "j3.bab", halaman: [["02-peta", "/peta"]], label: [OFFICIAL] },
  "sinta-ulang": { fiks: ["w7a"], murid: "j3.murid_resmi", bab: "j3.bab", halaman: [["02-peta", "/peta"]],
                   label: [OFFICIAL, "keadaan fiksasi W7a (ulang disetujui, dimulai, terbuka)"] },
  "sinta-disisihkan": { fiks: ["j3-disisihkan"], murid: "j3.murid_resmi", bab: "j3.bab",
                        halaman: [["01-hasil", "/hasil"], ["02-beranda", "@/belajar"], ["03-lanjut", "/lanjut"], ["04-hasil-belajar", "@/belajar/hasil"]],
                        label: [OFFICIAL, "keadaan fiksasi: pengerjaan disisihkan oleh tinjauan integritas (sintetis)"] },
  "putri-tanpa-resmi": { fiks: ["j3-tanpa-resmi"], murid: "j3.murid_pratinjau", bab: "j3.bab",
                         halaman: [["01-hasil", "/hasil"], ["02-beranda", "@/belajar"], ["03-lanjut", "/lanjut"], ["04-hasil-belajar", "@/belajar/hasil"]],
                         label: ["keadaan fiksasi: pengerjaan pratinjau, bukan bukti resmi (sintetis)"] },
};
const pilihan = process.argv.slice(2).length ? process.argv.slice(2) : [...Object.keys(KEADAAN), "atur-5c"];
const ringkas = [];

for (const nama of pilihan) {
  for (const lebar of LEBAR) {
    if (nama === "atur-5c") { ringkas.push(await atur5c(lebar)); continue; }
    const k = KEADAAN[nama];
    if (!k) { console.error(`unknown state ${nama}`); process.exit(2); }
    muatUlang(...k.fiks);
    const D = dunia();
    const T = D[k.bab].tugas;
    const j = await jalan({ perjalanan: `arc-daisy-${nama}`, lebar, zona: "WIB", nama: `AR-C · ${nama}`, label: k.label });
    await j.langkah("D0", "sign in", async () => {
      await j.page.goto(`${APP}/masuk`); await pilihBahasa(j);
      await masukEmail(j, D[k.murid]); await lewatiTur(j);
    });
    const hanya = (process.env.AUDIT_HALAMAN ?? "").split(",").filter(Boolean);
    for (const [id, jalur] of k.halaman.filter(([id]) => !hanya.length || hanya.some((h) => id.startsWith(h)))) {
      await j.langkah(id, id, async ({ foto, data }) => {
        await j.page.goto(`${APP}${jalur.startsWith("@") ? jalur.slice(1) : `/belajar/${T}${jalur}`}`);
        await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(600);
        await lewatiTur(j);   // Bob 04:00Z: the first-visit tour dismissed on every page, not only after sign-in
        // and its after-note («Tur akan muncul lagi saat Anda masuk berikutnya …») acknowledged, so nothing covers the page
        const mengerti = j.page.getByRole("button", { name: /^(Mengerti|Got it|OK)$/i }).first();
        if (await mengerti.isVisible().catch(() => false)) { await mengerti.click().catch(() => {}); await j.page.waitForTimeout(400); }
        await foto(id);
        data("words", RAPI(await j.page.locator("main").innerText().catch(() => "")).slice(0, 900));
      });
    }
    await j.langkah("D9", "sign out", async () => { await keluar(j); });
    ringkas.push(await j.selesai());
  }
}
console.log(`arc-layar-daisy: ${ringkas.length} walk(s)`);
process.exit(0);

async function atur5c(lebar) {
  muatUlang("w9-tanpa-batas-tutup");
  const D = dunia();
  const guru = D["smp.guru8a"], galih = D["w9.murid"], K = D["smp.kelas8a"], UP = D["w3.bab"].up;
  const j = await jalan({ perjalanan: "arc-daisy-atur-5c", lebar, zona: "WIB", nama: "AR-C row 5c · guru 8A",
    label: ["keadaan fiksasi: pengerjaan tanpa batas waktu (dibuat melewati penjaga hari ini); W2 dengan jadwal ditutup, W3 tanpa"] });
  const buka = async () => {
    await j.page.goto(`${APP}/mengajar/${K}/siapa?penugasan=${UP}`);
    await j.page.waitForLoadState("networkidle").catch(() => {});
    const a = j.page.getByRole("link", { name: new RegExp(`^(Atur|Manage)\\s*·\\s*${galih.nama}`) }).first();
    if (await a.count()) { await a.click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800); }
  };
  await j.langkah("W2", "untimed, the schedule's close kept", async ({ foto, data }) => {
    await j.page.goto(`${APP}/masuk`); await pilihBahasa(j);
    await masukEmail(j, guru); await lewatiTur(j);
    await buka(); await foto("atur-w2");
    data("words", RAPI(await j.page.locator("main").innerText().catch(() => "")).slice(0, 900));
  });
  await j.langkah("W3", "untimed, no close", async ({ foto, data }) => {
    fiksasi("w9-tanpa-batas");
    await buka(); await foto("atur-w3");
    data("words", RAPI(await j.page.locator("main").innerText().catch(() => "")).slice(0, 900));
    await keluar(j);
  });
  return j.selesai();
}

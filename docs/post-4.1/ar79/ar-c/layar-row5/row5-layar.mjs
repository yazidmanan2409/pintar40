// AR-C row 5 captures for Daisy (local only, never committed to ar79/ar-c): the chapter page and /peta at 1280, 390 and
// 320, ID, on the audit builder's J2/J3 world (audit/dunia/13-j2-j3.sql). A harness: it records, it does not judge.
//   node audit/perjalanan/row5-layar.mjs <state>
//   state  sinta-belum   the world as loaded: Sinta, «Belum lulus.» by the gate (certifying), her Pemetaan Awal all right
//          sinta-ulang   the world + fixture w7a: a retake approved, begun and open; her first result in force
//          hana-lulus    Hana after J2's walk to «Lulus.» (run j2.mjs with AUDIT_SAMPAI=L6 first; this does not reload)
//          dimas-campur  the world + fixture j3-pemetaan-campur: Dimas, Pemetaan Awal 1 of 3 (CDK8-2, CDK8-3 not KUAT), certifying «Lulus.»
import { APP, dunia, jalan, lewatiTur, masukEmail, muatUlang, keluar, LEBAR } from "./lib.mjs";

const KEADAAN = process.argv[2];
const LABEL = ["bukti OFFICIAL di tenant bootstrap dev/CI (sintetis)", `AR-C row 5 · ${KEADAAN}`];
const orang = { "sinta-belum": ["j3.murid_resmi", "j3.bab"], "sinta-ulang": ["j3.murid_resmi", "j3.bab"], "hana-lulus": ["j2.murid_resmi", "j2.bab"], "dimas-campur": ["j3.murid_campur", "j3.bab"] }[KEADAAN];
if (!orang) { console.error("state: sinta-belum | sinta-ulang | hana-lulus | dimas-campur"); process.exit(2); }

if (KEADAAN === "sinta-belum") muatUlang();
if (KEADAAN === "sinta-ulang") muatUlang("w7a");
if (KEADAAN === "dimas-campur") muatUlang("j3-pemetaan-campur");
const D = dunia();
const murid = D[orang[0]];
const T = D[orang[1]].tugas;

for (const lebar of LEBAR) {
  const j = await jalan({ perjalanan: `row5-${KEADAAN}`, lebar, nama: `AR-C row 5 · ${KEADAAN}`, label: LABEL });
  await j.langkah("R1", "sign in", async ({ foto }) => {
    await masukEmail(j, murid);
    await lewatiTur(j);
  });
  for (const [id, jalur, nm] of [["R2", `/belajar/${T}`, "bab"], ["R3", `/belajar/${T}/peta`, "peta"], ["R4", `/belajar/${T}/hasil`, "hasil"]]) {
    await j.langkah(id, nm, async ({ foto, data }) => {
      await j.page.goto(`${APP}${jalur}`);
      await foto(nm);
      const html = await j.page.content();
      data("saran_penguasaan", /data-saran="penguasaan"/.test(html));
      data("saran_pemetaan", /data-saran="pemetaan"/.test(html));
      data("sudah_kuat", (await j.teks()).includes("Sudah kuat"));
      data("baca_kode", [...html.matchAll(/data-baca-kode="([^"]+)"/g)].map((m) => m[1]));
      data("eyebrow", [...new Set(html.match(/Saran dari [^<\\"]*/g) ?? [])].slice(0, 4));
    });
  }
  await j.langkah("R5", "sign out", async () => { await keluar(j); });
  await j.selesai();
}

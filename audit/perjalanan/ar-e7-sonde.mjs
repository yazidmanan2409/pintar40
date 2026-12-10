// E7 reachability PROBE (Bob 06:21Z; records, judges nothing): who reaches /studio/tinjau and what it shows, in the two-school world (dua-sekolah + koreksi).
// A receiving school's admin that cannot reach it is the fact Sharon needs. node audit/perjalanan/ar-e7-sonde.mjs (AUDIT_BAHASA=en for EN)
import { writeFileSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { APP, baca, dunia, jalan, keluar, lewatiTur, masukEmail, muatUlang, pilihBahasa } from "./lib.mjs";
const RAPI = (t) => (t ?? "").replace(/\s+/g, " ").trim();
if (!process.env.AUDIT_E7_TANPA_MUAT) muatUlang("dua-sekolah", "dua-sekolah-koreksi");
const D = dunia();
const j = await jalan({ perjalanan: "ar-e7-sonde", lebar: 1280, zona: "WIB", nama: "AR-E E7 probe · who reaches /studio/tinjau", label: ["sonde, tidak menilai (sintetis)"] });
const hasil = [];
async function masuk(kunci) {
  for (let r = 0; r < 2; r++) { for (let i = 0; i < 5; i++) { if (new URL(j.page.url()).pathname.startsWith("/masuk") && await j.page.locator("#identitas").isVisible().catch(() => false)) break; await j.page.goto(`${APP}/masuk`, { waitUntil: "domcontentloaded" }).catch(() => {}); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800); } if (r === 0) await pilihBahasa(j); }
  await masukEmail(j, D[kunci]); await lewatiTur(j);
}
for (const k of ["kanon.admin", "ds.a.admin", "ds.a.kaprodi", "ds.a.guru", "ds.b.admin"]) {
  await j.langkah(`E7S-${k}`, `${k} opens /studio/tinjau`, async ({ foto, data }) => {
    await masuk(k);
    await j.page.goto(`${APP}/studio/tinjau`); await j.page.waitForLoadState("networkidle").catch(() => {});
    await j.page.waitForTimeout(800);
    const pemilih = j.page.locator("[data-pemilih=konteks] button[data-konteks]");
    if (new URL(j.page.url()).pathname === "/" && await pemilih.count() > 0) { await pemilih.first().click(); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(1200); await j.page.goto(`${APP}/studio/tinjau`); await j.page.waitForLoadState("networkidle").catch(() => {}); await j.page.waitForTimeout(800); }
    const r = { orang: k, url: new URL(j.page.url()).pathname, teks: RAPI(await j.page.locator("body").innerText()).slice(0, 700) };
    hasil.push(r); data("hasil", r); await foto(`e7s-${k.replace(/\./g, "-")}`);
    await keluar(j);
  });
}
await j.selesai();
const out = process.env.AUDIT_OUT ?? "audit-out/perjalanan"; mkdirSync(out, { recursive: true });
writeFileSync(join(out, "e7-sonde.json"), JSON.stringify(hasil, null, 2));
for (const r of hasil) console.log(`${r.orang.padEnd(14)} ${r.url}  ${r.teks.slice(0, 200)}`);
process.exit(0);

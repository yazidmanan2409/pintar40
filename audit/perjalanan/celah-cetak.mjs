// A8, print: the certificate and the class-card sheet, printed as a printer would (no backgrounds).
// The card sheet's PDF holds synthetic PINs: it stays outside the evidence folder.
import { execFileSync } from "node:child_process";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { muatUlang } from "./lib.mjs";
import { APP, OUT, browser, lewati, masuk, orang, tenang } from "./bantu.mjs";

muatUlang();
const KARTU_SAJA = process.env.KARTU_SAJA === "1";
execFileSync("node", [join(dirname(fileURLToPath(import.meta.url)), "..", "dunia", "terbitkan.mjs")], { stdio: "pipe", env: process.env });
if (!KARTU_SAJA) {
const m = await masuk(orang("w14.murid_terbit")); await lewati(m);
await m.goto(APP + "/belajar"); await tenang(m); await lewati(m);
const bab = await m.locator("main a[href^='/belajar/']").evaluateAll((a) => a.map((x) => x.getAttribute("href")).find((h) => /^\/belajar\/[0-9a-f-]{36}$/.test(h)));
await m.goto(APP + `${bab}/sertifikat`); await tenang(m); await m.waitForTimeout(2000); await lewati(m);
console.log("sertifikat:", (await m.locator("main").innerText()).replace(/\s+/g, " ").slice(0, 200));
await m.screenshot({ path: join(OUT, "layar", "24-sertifikat-layar.png"), fullPage: true });
await m.pdf({ path: join(OUT, "layar", "24-sertifikat.pdf"), format: "A4" });
await m.emulateMedia({ forcedColors: "active" }); await m.setViewportSize({ width: 1280, height: 1600 }); await m.waitForTimeout(800); await m.screenshot({ path: join(OUT, "layar", "24-sertifikat-paksa.png") });
}
const a = await masuk(orang("sd.admin")); await lewati(a);
await a.goto(APP + "/aktivasi"); await tenang(a); await lewati(a);
await a.goto(APP + "/pendataan"); await tenang(a); await lewati(a);
await a.locator("#pin-tempel").fill("nama\nBimo Sintetis"); await a.waitForTimeout(1500); await tenang(a);
const pilih = async (nama, cocok) => { const sel = a.getByLabel(nama, { exact: true }).first(); const opsi = await sel.locator("option").allInnerTexts(); await sel.selectOption({ label: opsi.find((x) => cocok.test(x)) }); };
await pilih("Tempat", /· 4A ·/); await pilih("Peran", /^Murid$/);
await a.getByRole("button", { name: "Lanjut ke pemeriksaan" }).click(); await tenang(a);
for (const n of [/Periksa daftar ini/, /Ya, catat orang-orang ini/]) { await a.getByRole("button", { name: n }).first().click(); await tenang(a); await a.waitForTimeout(2500); }
await a.goto(APP + "/aktivasi"); await tenang(a); await lewati(a);
await a.getByRole("button", { name: /^Buat kartu untuk kelas ini/ }).first().click(); await a.getByText(/PIN hanya ditampilkan sekali/).first().waitFor({ timeout: 60000 });
await a.pdf({ path: process.env.KARTU_PDF, format: "A4" });
console.log("kartu:", (await a.getByRole("button", { name: /Cetak/ }).count()), "tombol cetak");
await browser.close();

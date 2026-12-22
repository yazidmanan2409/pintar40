// C87-2, forms 7 and 8 («Laporkan kunci keliru»): can the browser refuse them at all?
import { appendFileSync } from "node:fs";
import { join } from "node:path";
import { muatUlang } from "./lib.mjs";
import { APP, OUT, browser, lewati, masuk, orang, tenang } from "./bantu.mjs";

if (process.env.CELAH_MUAT !== "0") muatUlang("s3b-pd", "mulai-kelas");
const periksa = async (nama, p) => {
  const d = await p.locator("main form:has(input[name=sebab])").evaluateAll((els) => els.map((f) => ({ valid: f.checkValidity(), dipilih_awal: !!f.querySelector("input[name=sebab]:checked"), maks_catatan: f.querySelector("textarea")?.maxLength ?? null, wajib_catatan: f.querySelector("textarea")?.required ?? null })));
  const r = { nama, formulir: d.length, semua_sah_seperti_dibuka: d.every((x) => x.valid && x.dipilih_awal && !x.wajib_catatan), contoh: d[0] ?? null };
  appendFileSync(join(OUT, "borang.jsonl"), JSON.stringify(r) + "\n"); console.log(JSON.stringify(r));
};
const buka = async (p, path) => { await p.goto(APP + path); await tenang(p); await lewati(p); };
const g = await masuk(orang("w14.guru")); await lewati(g); await buka(g, "/mengajar");
const kelas = await g.locator("main a[href^='/mengajar/']").first().getAttribute("href");
await buka(g, `${kelas.split("?")[0]}/bukti`); const soal = await g.locator("main a[href*='/soal']").first().getAttribute("href").catch(() => null);
if (soal) { await buka(g, soal); await periksa("B07 guru", g); } else console.log("B07: no «Lihat per soal» link");
const k = await masuk(orang("w18.kaprodi")); await lewati(k); await buka(k, "/pimpinan");
let soalP = await k.locator("main a[href$='/soal']").first().getAttribute("href", { timeout: 3000 }).catch(() => null);
for (const u of await k.locator("main a[href^='/pimpinan/']").evaluateAll((a) => a.map((x) => x.getAttribute("href")))) {
  if (soalP) break; await buka(k, u); soalP = await k.locator("main a[href*='/soal']").first().getAttribute("href", { timeout: 3000 }).catch(() => null);
}
console.log("soal:", soalP?.replace(/[0-9a-f-]{36}/g, "<id>"));
if (soalP) { await buka(k, soalP); const lapor = await k.locator("main a[href*='buka=']").first().getAttribute("href", { timeout: 3000 }).catch(() => null); if (lapor) await buka(k, lapor); await periksa("B08 kepala departemen", k); }
await browser.close();

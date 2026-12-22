// C-34 (L-128): an intake with errors in it. Is the row number on screen the row number in the file, and is there a name?
// A small synthetic file with a blank line, one row with no name and one NIS used twice. Records facts.
import { appendFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { gerbang, periksaMigrasi } from "./gerbang.mjs";
import { APP, dunia, jalan, muatUlang } from "./lib.mjs";

const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
const OUT = process.env.AUDIT_OUT ?? "audit-out/c34";
let G;
try { G = gerbang({ appDir: AKAR, out: OUT }); } catch (e) { console.error(e.message); process.exit(3); }
muatUlang(); G.migrasi = periksaMigrasi(AKAR);
const D = dunia(); const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
const j = await jalan({ perjalanan: "c34", lebar: 1280, nama: "pendataan dengan baris bersalah", label: ["bukti SYNTHETIC"] });
const p = j.page;
const catat = (data) => { appendFileSync(join(j.out, "c34.jsonl"), JSON.stringify(data) + "\n"); console.log("SAMPAI", data.langkah); };
const tenang = async () => { await p.waitForLoadState("networkidle", { timeout: 8000 }).catch(() => {}); await p.waitForTimeout(1200); await p.getByRole("button", { name: /^Lewati tur$/ }).first().click({ timeout: 500 }).catch(() => {}); };
const rekam = async (langkah) => { await p.screenshot({ path: join(j.out, `${langkah}.png`), fullPage: true }); catat({ langkah, teks: await p.evaluate(() => (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 900)) }); };
// line numbers as a spreadsheet counts them: 1 is the heading
const BARIS = ["Nama,NIS,Tanggal lahir", "Anak Sintetis Satu,9001,2012-01-05", "", "Anak Sintetis Dua,9002,2012-02-06", ",9003,2012-03-07", "Anak Sintetis Empat,9004,2012-04-08", "Anak Sintetis Lima,9002,2012-05-09"];
const berkas = join(j.out, "daftar.csv"); writeFileSync(berkas, BARIS.join("\n") + "\n");
try {
  const who = orang("smp.admin");
  await p.goto(APP + "/masuk"); await p.waitForLoadState("networkidle").catch(() => {});
  await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
  await p.waitForURL((u) => !u.pathname.startsWith("/masuk")); await tenang();
  if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: /^Komputer pribadi saya/i }).check({ force: true }); await p.getByRole("button", { name: /^Simpan pilihan/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat"); await tenang(); }
  await p.goto(APP + "/pendataan"); await tenang(); await rekam("1-halaman");
  const kode = p.locator("main input[name=kode]"); if (await kode.count()) { await kode.first().fill("CDK"); await kode.first().press("Enter"); await tenang(); await rekam("1b-kode"); }
  await p.locator("input[type=file]").first().setInputFiles(berkas); await tenang();
  const tempat = p.locator("#pin-medan-node_id"); const nilai = await tempat.locator("option").evaluateAll((os) => os.find((o) => o.value.startsWith("t:") && /8M|8B|8A/.test(o.textContent))?.value);
  if (nilai) await tempat.selectOption(nilai);
  await rekam("2-dipetakan");
  await p.getByRole("button", { name: /^Lanjut ke pemeriksaan/ }).first().click(); await tenang();
  const periksa = p.getByRole("button", { name: /^Periksa daftar ini/ }).first(); if (await periksa.count()) { await periksa.click(); await tenang(); await p.waitForTimeout(3000); }
  await rekam("3-hasil-pemeriksaan");
} catch (e) { catat({ langkah: "GAGAL-SKRIP", pesan: String(e.message).slice(0, 600) }); await p.screenshot({ path: join(j.out, "gagal.png"), fullPage: true }).catch(() => {}); }
await j.selesai();
process.exit(0);

// can a leader do what the withheld class report tells them: open the class's «Lihat bukti»?
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { appendFileSync } from "node:fs";
import { gerbang } from "./gerbang.mjs";
import { APP, dunia, jalan } from "./lib.mjs";
const AKAR = join(dirname(fileURLToPath(import.meta.url)), "..", "..");
gerbang({ appDir: AKAR, out: process.env.AUDIT_OUT });
const D = dunia(); const orang = (k) => (typeof D[k] === "string" && D[k].startsWith("{") ? JSON.parse(D[k]) : D[k]);
const j = await jalan({ perjalanan: "lihat", lebar: 1280, nama: "pimpinan membuka bukti kelas", label: ["bukti SYNTHETIC"] });
const p = j.page; const who = orang("smp.kepala"); const kelas = String(D["smp.kelas8a"]).replace(/"/g, "");
await p.goto(APP + "/masuk"); await p.waitForLoadState("networkidle").catch(() => {});
await p.locator("#identitas").fill(who.email); await p.locator("#password").fill(who.password); await p.keyboard.press("Enter");
await p.waitForURL((u) => !u.pathname.startsWith("/masuk")); await p.waitForTimeout(1500);
if (new URL(p.url()).pathname === "/perangkat") { await p.getByRole("radio", { name: /^Komputer pribadi saya/i }).check({ force: true }); await p.getByRole("button", { name: /^Simpan pilihan/i }).first().click(); await p.waitForURL((u) => u.pathname !== "/perangkat"); }
for (const [n, path] of [["ringkasan", `/edukator/ringkasan?kelas=${kelas}&dari=pimpinan`], ["bukti", `/mengajar/${kelas}/bukti`], ["kelas", `/mengajar/${kelas}`]]) {
  await p.goto(APP + path); await p.waitForLoadState("networkidle").catch(() => {}); await p.waitForTimeout(1500);
  const teks = await p.evaluate(() => (document.querySelector("main")?.innerText ?? "").replace(/\s+/g, " ").slice(0, 300));
  const tautan = await p.locator("main a[href*='/mengajar/']").count();
  await p.screenshot({ path: join(j.out, `${n}.png`), fullPage: true });
  appendFileSync(join(j.out, "lihat.jsonl"), JSON.stringify({ langkah: n, tautan_mengajar: tautan, teks }) + "\n");
}
await j.selesai(); process.exit(0);
